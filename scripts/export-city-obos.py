"""Export a city after Bengaluru to the browser contracts (Task A10).

    python3 scripts/export-city-obos.py --city amsterdam            # write public/heat-map/data/<area>*.json
    python3 scripts/export-city-obos.py --city amsterdam --check    # re-export in memory; fail unless byte-identical
    python3 scripts/export-city-obos.py --city hyderabad [--check]

Modelled on `export-bangalore-obos.py` and reading the `_city` contracts. The browser fetches
six artefacts per area: `{id}.json`, `-roads.json`, `-water.json`, `-trees.json`,
`-terrain.json` and `-surface.png` (the PNG is written by `export-surface-rasters.py`, not here).

THE FRAME. `b` rows are [h, x, z, x, z, ...] with z = the local y, i.e. NORTH, exactly as
Bengaluru's (`rasterizeWardBuilt` reads the odd entries as the northward metres `to_local`
produces). Terrain is stored row 0 = SOUTH and exported row 0 = NORTH, because `terrain.ts`
reads row 0 = NORTH: ONE flip, here, and guard G8 (check-city-frame.py) pins it.

HYDERABAD adds, and only Hyderabad (Amsterdam's bytes do not move):
  - per-building height provenance, the browser contract of `height-provenance.ts`: `heightTiers` becomes the ORDERED key list,
    `hs` an index into it per row, `hb` the 80 % band [lo, hi] or null (defined on the `ob25d` rung only, valid to 40 m);
    the counts move to `heightTierCounts`; and `hRefs`, SPARSE, only where a row has one: `{"<row index>": ["https://..."]}`, the
    citation URLs of a `published` or `floors` height, so the card can link the source it says exists (AUDIT-final M5). Written
    only when non-empty, so a file with no such row keeps its bytes;
  - the ODbL `LICENCE_BLOCK` (data/licence/odbl-block.json, the file `src/scripts/standards/odbl.ts` reads) on every
    Overture-derived file: buildings, roads, water;
  - the card fields (QA M3), SPARSE and only when non-empty, from the committed `<area>-cards.json` (written by fetch-city.py beside the
    buildings file, so this export reads no raw data): `bNames` `{"<row index>": "<name>"}` and `hFloors` `{"<row index>": <floors>}`, the
    floor count behind a `floors`-rung height (refused unless floors x a use-based storey height gives the row's h), and `hFloorsApprox`
    `["<row index>", ...]`, the floors rows whose count is project-wide or a range midpoint (the card says "Floors ≈");
  - on the trees file, CHMv2's modification statement and "source imagery © 2016 Vantor" after the canopy source;
  - `<area>-provenance.json` (QA M10), Kolkata's per-building footprint provenance shape (build-footprint-provenance.py), row-indexed
    against `b`, for the /attribution per-ward footprint table;
  - on the terrain, the GLO-30 modified-data credit and the liability sentence (Copernicus WorldDEM-30 licence, Art. 6 b-e)
    instead of Amsterdam's AHN4 note.

`--check` is the determinism gate: every document is built in memory, serialised exactly as it
is written, and compared byte for byte with the file on disk. Nothing here reads the clock.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import sys
from typing import Any, Final, NamedTuple, cast

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _city                                             # noqa: E402
import _src_glo30                                        # noqa: E402
import _src_obheights as obh                             # noqa: E402
import _src_overture as ovt                              # noqa: E402
import _trees                                            # noqa: E402
from _city import (Area, CityBuilding, CityBuildingsFile, CityCanopyFile, CityContextFile, CityId,   # noqa: E402
                   CityTerrainFile, HSource, Metres)
from _types import TreeInstanceJSON                      # noqa: E402

#: The browser's `w` values: KEYS INTO `ROAD_WIDTH_M`, not measurements (see export-bangalore-obos.py).
W_MAJOR: Final = 2
W_MINOR: Final = 1

#: `height-provenance.ts` H_SOURCES, in its order: the index space of `hs`.
H_TIERS: Final[tuple[HSource, ...]] = ("published", "floors", "ob25d", "ob25d-unverified", "fill")
#: The rungs that carry a citation (`hRef`), and must.
CITED: Final[frozenset[HSource]] = frozenset({"published", "floors"})
#: The 80 % band exists on the `ob25d` rung only, which ends here (the laser check covered buildings under about 40 m).
BAND_TOP_M: Final = Metres(40.0)

LICENCE_BLOCK_PATH: Final = os.path.join(_city.ROOT, "data", "licence", "odbl-block.json")

AHN4_NOTE: Final = ("AHN4 DTM 0.5 m (Het Waterschapshuis, CC0) area-averaged onto the solver mesh; metres relative to datumM "
                    "(the mesh mean), rows north-first; no data under buildings or water is filled from the nearest valid "
                    "neighbour; not smoothed, so smoothSpanM equals rawSpanM; NOT used by the simulation")
GLO30_NOTE: Final = ("Copernicus DEM GLO-30, a digital SURFACE model (rooftops and tree canopy are in the heights; not bare earth), "
                     "area-averaged onto the solver mesh; metres relative to datumM (the mesh mean), rows north-first; nothing "
                     "removed or corrected; not smoothed, so smoothSpanM equals rawSpanM; indicative; NOT used by the simulation")
#: Founder decision D8, verbatim: the methods card's ground sentence (src/data/hyderabad-copy.ts TERRAIN_NOTE), appended to the
#: GLO-30 note. Plain, with no per-area figures: tests/unit/hyderabad-artefacts.test.mjs pins the note's tail to TERRAIN_NOTE.
GLO30_GROUND_NOTE: Final = ("Ground height comes from a 30 m satellite surface model that includes roofs and trees; here it sits "
                            "about 1–3 m above laser-measured ground.")
#: Wave 2 (founder: "X per area from frame-guard.json"): the same sentence with the square's own figure in place of "1–3 m". X is the median
#: height of the GLO-30 mesh above the ICESat-2 ground line at that square's samples (check-city-frame.py --measure, `groundAboveLaserM`),
#: to the nearest 0.5 m and at least 0.5 m. The three wave-1 squares keep the D8 sentence as it shipped.
GLO30_GROUND_RANGE: Final = "about 1–3 m"
FRAME_GUARD: Final = os.path.join(_city.data_dir("hyderabad"), "frame-guard.json")


def half_metres(x: float) -> str:
    """Nearest 0.5 m, halves up (never banker's rounding), at least 0.5: 0.42 -> "0.5", 1.5 -> "1.5", 3.14 -> "3", 4.32 -> "4.5"."""
    if not x >= 0.0:
        raise ValueError(f"the surface model sits {x} m BELOW the laser ground: the ground sentence would be false")
    return f"{max(0.5, math.floor(x * 2.0 + 0.5) / 2.0):g}"


def ground_note(area: Area, frame_guard: str = FRAME_GUARD) -> str:
    if area.id not in _city.HYDERABAD_WAVE2:
        return GLO30_GROUND_NOTE
    with open(frame_guard, encoding="utf-8") as fh:
        x = float(json.load(fh)["groundAboveLaserM"][area.id])
    return GLO30_GROUND_NOTE.replace(GLO30_GROUND_RANGE, f"about {half_metres(x)} m")


#: Copernicus WorldDEM-30 licence, Art. 6(c), verbatim: required in any notice covering a distribution, modified or not.
GLO30_LIABILITY: Final = ("The organisations in charge of the Copernicus programme by law or by delegation do not incur any "
                          "liability for any use of the Copernicus WorldDEM-30.")
#: Art. 6(d) and (e) in plain words: they bind whoever redistributes this file.
GLO30_TERMS: Final = ("Licence for the use of the Copernicus WorldDEM-30 (free, full and open). Whoever redistributes these "
                      "heights must keep the credit and the liability sentence above, and must not suggest that the European "
                      "Union, ESA or any other body in charge of the Copernicus programme endorses that use.")
GLO30_LICENCE_URI: Final = ("https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/"
                            "License-COPDEM-30.pdf")


class Contract(NamedTuple):
    """What a city's browser files carry beyond the shared shape. A NamedTuple, not a dataclass: check-city-frame.py (G8) loads
    this file through importlib without registering it in sys.modules, where a postponed-annotation dataclass cannot resolve."""
    #: hs / hb / ordered heightTiers on the buildings file
    provenance: bool
    #: the ODbL LICENCE_BLOCK on the Overture-derived files
    odbl: bool
    #: bNames / hFloors on the buildings file and the footprint provenance file, from `<area>-cards.json`
    cards: bool


CONTRACTS: Final[dict[CityId, Contract]] = {
    "amsterdam": Contract(provenance=False, odbl=False, cards=False),
    "hyderabad": Contract(provenance=True, odbl=True, cards=True),
}


def load(area: Area, layer: str) -> Any:
    with open(os.path.join(_city.data_dir(area.city), f"{area.id}-{layer}.json"), encoding="utf-8") as fh:
        return json.load(fh)


def licence_block() -> dict[str, Any]:
    with open(LICENCE_BLOCK_PATH, encoding="utf-8") as fh:
        return cast("dict[str, Any]", json.load(fh))


def band(b: CityBuilding) -> list[float] | None:
    """The row's 80 % band, or None. Refuses a band off the `ob25d` rung or above its 40 m top, and an `ob25d` row without one."""
    hb = b.get("hb")
    if (hb is not None) != (b["hSource"] == "ob25d"):
        raise ValueError(f"{b['src_id']}: hSource {b['hSource']!r} with hb {hb!r}: the band belongs to the ob25d rung alone")
    if hb is None:
        return None
    lo, hi = (round(float(v), 1) for v in hb)
    if not (0.0 <= lo <= hi and float(b["h"]) <= BAND_TOP_M):
        raise ValueError(f"{b['src_id']}: band {hb} on h = {b['h']} m is outside the contract (0 <= lo <= hi, h <= {BAND_TOP_M} m)")
    return [lo, hi]


def refs(b: CityBuilding) -> list[str] | None:
    """The row's citation URLs (the data file joins several with ' ; '), or None. Refuses a citation off the published/floors rungs,
    a published/floors row without one, and anything but an https URL."""
    ref = b.get("hRef")
    if (ref is not None) != (b["hSource"] in CITED):
        raise ValueError(f"{b['src_id']}: hSource {b['hSource']!r} with hRef {ref!r}: a citation belongs to {sorted(CITED)} alone")
    if ref is None:
        return None
    urls = [u.strip() for u in ref["url"].split(";") if u.strip()]
    if not urls or not all(u.startswith("https://") and not any(c in u for c in ' "<>') for u in urls):
        raise ValueError(f"{b['src_id']}: hRef url {ref['url']!r} is not a list of https URLs")
    return urls


#: Storey heights a floors-rung height may be built from (`_src_obheights.STOREY_M`), and the rounding `floors_height` applies.
STOREYS_M: Final = tuple(float(v) for v in obh.STOREY_M.values())


def floors_of(b: CityBuilding, cards: obh.CardsFile) -> int | None:
    """The row's floor count, or None. Refuses one off the `floors` rung, a `floors` row without one, and a count that x no use-based
    storey height gives the row's h."""
    fl = cards["floors"].get(b["src_id"])
    if (fl is not None) != (b["hSource"] == "floors"):
        raise ValueError(f"{b['src_id']}: hSource {b['hSource']!r} with floors {fl!r}: a floor count belongs to the floors rung alone")
    if fl is None:
        return None
    if not (isinstance(cast(object, fl), int) and fl > 0 and any(abs(round(fl * s, 2) - float(b["h"])) < 0.005 for s in STOREYS_M)):
        raise ValueError(f"{b['src_id']}: {fl!r} floors x no storey height in {STOREYS_M} gives h = {b['h']} m")
    return fl


def name_of(b: CityBuilding, cards: obh.CardsFile) -> str | None:
    n = cards["names"].get(b["src_id"])
    if n is not None and (n != " ".join(n.split()) or not n or "<" in n or ">" in n):
        raise ValueError(f"{b['src_id']}: name {n!r} is not normalised text")
    return n


def floors_approx(cards: obh.CardsFile) -> frozenset[str]:
    """The src_ids whose floor count is project-wide or a range midpoint; each must be a floors row of the cards file."""
    approx = frozenset(cards["floorsApprox"])
    if stray := sorted(approx - set(cards["floors"])):
        raise ValueError(f"floorsApprox names rows with no floor count: {stray[:3]}")
    return approx


def exported(src: CityBuildingsFile) -> list[int]:
    """Indices into the data file's `b` of the rows the browser gets (a row whose ring is not a polygon is dropped)."""
    return [i for i, b in enumerate(src["b"]) if len(b["p"]) >= 6]


def buildings_doc(area: Area, src: CityBuildingsFile, cards: obh.CardsFile | None = None) -> dict[str, Any]:
    contract = CONTRACTS[area.city]
    rows: list[list[float]] = []
    hs: list[int] = []
    hb: list[list[float] | None] = []
    hrefs: dict[str, list[str]] = {}
    names: dict[str, str] = {}
    floors: dict[str, int] = {}
    approx_rows: list[str] = []
    approx = floors_approx(cards) if cards is not None else frozenset()
    for i in exported(src):
        b = src["b"][i]
        rows.append([round(float(b["h"]), 2), *[round(float(v), 1) for v in b["p"]]])
        if contract.provenance:
            hs.append(H_TIERS.index(b["hSource"]))
            hb.append(band(b))
            if (urls := refs(b)) is not None:
                hrefs[str(len(rows) - 1)] = urls
        if cards is not None:
            if (n := name_of(b, cards)) is not None:
                names[str(len(rows) - 1)] = n
            if (fl := floors_of(b, cards)) is not None:
                floors[str(len(rows) - 1)] = fl
                if b["src_id"] in approx:
                    approx_rows.append(str(len(rows) - 1))
    doc: dict[str, Any] = {
        "name": area.id,
        "type": "",                          # zone labels live on the registry row; carried empty for shape parity
        "center": [area.centre.lat, area.centre.lon],
        "sizeM": float(area.size_m),
        "count": len(rows),
        "source": src["source"],
        "heightsNote": src["heightNote"],
        "heightTiers": src["heightTiers"],
    }
    if contract.provenance:
        counts = {t: hs.count(i) for i, t in enumerate(H_TIERS)}
        if counts != src["heightTiers"]:
            raise ValueError(f"{area.id}: exported rungs {counts} disagree with the data file's heightTiers {src['heightTiers']}")
        doc |= {"heightTiers": list(H_TIERS), "heightTierCounts": counts}
    if contract.odbl:
        doc["licence"] = licence_block()
    doc["b"] = rows
    if contract.provenance:
        doc |= {"hs": hs, "hb": hb}
        if hrefs:
            doc["hRefs"] = hrefs
    if names:
        doc["bNames"] = names
    if floors:
        doc["hFloors"] = floors
    if approx_rows:
        doc["hFloorsApprox"] = approx_rows
    return doc


def provenance_doc(area: Area, src: CityBuildingsFile, cards: obh.CardsFile) -> dict[str, Any]:
    """Kolkata's `{ward}-provenance.json` shape (build-footprint-provenance.py), row-indexed against the exported `b`."""
    if len(cards["src"]) != len(src["b"]) or len(cards["confidence"]) != len(src["b"]):
        raise ValueError(f"{area.id}: the cards file has {len(cards['src'])} rows against {len(src['b'])} buildings: re-run fetch-city.py --layer buildings")
    keep = exported(src)
    srcs = [cards["src"][i] for i in keep]
    keys = {k for k, _ in obh.DATASETS.values()}
    if unknown := sorted(set(srcs) - keys):
        raise ValueError(f"{area.id}: footprint datasets {unknown} are not in DATASETS")
    return {
        "ward": area.id,
        "count": len(srcs),
        "unknown": 0,
        "source": src["source"],
        "note": ("Footprint provenance per building, row-indexed against {ward}.json's `b`. "
                 "`traced` sources were drawn by a human against imagery; the rest are model "
                 "output. -1 means the source published no confidence for THAT row, never "
                 "low confidence; coverage varies by source AND by ward."),
        "datasets": {k: {"key": v[0], "traced": v[1]} for k, v in obh.DATASETS.items()},
        "counts": {k: srcs.count(k) for k, _ in obh.DATASETS.values() if k in srcs},
        "src": srcs,
        "confidence": [cards["confidence"][i] for i in keep],
    }


def roads_doc(area: Area, ctx: CityContextFile) -> dict[str, Any]:
    ways = [{"w": W_MAJOR if r["cls"] in ovt.MAJOR_ROAD_CLASSES else W_MINOR, "p": r["line"]}
            for r in ctx["roads"] if r.get("line")]
    doc: dict[str, Any] = {"ward": area.id, "count": len(ways), "source": ctx["source"]}
    if CONTRACTS[area.city].odbl:
        doc["licence"] = licence_block()
    return doc | {"ways": ways}


def water_doc(area: Area, ctx: CityContextFile) -> dict[str, Any]:
    polys: list[dict[str, Any]] = []
    lines: list[dict[str, Any]] = []
    covered = 0
    for x in ctx["water"]:
        if x.get("p"):
            polys.append({"k": x["cls"], "p": x["p"]})
        elif x.get("line"):
            if x.get("covered"):
                covered += 1                 # under a road or slab: invisible from above, counted not drawn
                continue
            lines.append({"k": x["cls"], "p": x["line"]})
    doc: dict[str, Any] = {"ward": area.id, "count": len(polys), "source": ctx["source"], "fieldM": float(area.size_m)}
    if CONTRACTS[area.city].odbl:
        doc["licence"] = licence_block()
    return doc | {"polys": polys, "lines": lines, "coveredDropped": covered}


#: Hyderabad's served trees credit (Fable final audit NIT 2): CHMv2's CC BY 4.0 modification statement and its imagery notice, as the page's
#: credits panel words them (src/data/city-credits.ts).
CHM_MODIFIED: Final = ("; modified: tree positions and crowns placed from the 10 m canopy-height grid, clipped to the study area; "
                       "source imagery © 2016 Vantor")


def trees_doc(area: Area, canopy: CityCanopyFile, retrieved: str) -> dict[str, Any]:
    trees: list[TreeInstanceJSON] = canopy["trees"]
    # THIS file's own header: the names its city draws from (Amsterdam: broadleaf only), not Kolkata's three.
    names = _trees.names_for(area.species_draw())
    return {
        "ward": area.id, "grid": canopy["grid"], "sizeM": float(area.size_m), "retrieved": retrieved,
        "source": canopy["source"] + (CHM_MODIFIED if area.city == "hyderabad" else ""), "densityRefM": canopy["densityRefM"],
        "cols": list(_trees.COLS), "speciesNames": list(names),
        "trees": _trees.encode_trees(trees, names),
    }


def _patch_note(src: CityTerrainFile) -> str:
    """One sentence on the post-AHN4 pit patch, or '' where the terrain was not patched."""
    patch = src.get("postAhn4Patch")
    if not patch:
        return ""
    buildings = cast("list[object]", patch["buildings"])
    return (f"; lifted to 3D BAG's current ground under and around {len(buildings)} building(s) first built after the AHN4 flight "
            f"(open construction pits in the 2020 DTM; {patch['cellsChanged']} mesh cells changed)")


def terrain_text(area: Area, src: CityTerrainFile) -> dict[str, str]:
    """The terrain's note, and for GLO-30 the credit, liability sentence and terms its licence requires on any redistribution."""
    if area.city == "amsterdam":
        return {"note": AHN4_NOTE + _patch_note(src)}
    if area.city == "hyderabad":
        if src.get("attribution") != _src_glo30.ATTRIBUTION:
            raise ValueError(f"{area.id}: the terrain file does not carry the GLO-30 modified-data credit")
        return {"note": f"{GLO30_NOTE}. {ground_note(area)}", "credit": _src_glo30.ATTRIBUTION, "liability": GLO30_LIABILITY,
                "licence": GLO30_TERMS, "licenceUri": GLO30_LICENCE_URI}
    raise ValueError(f"{area.id}: no terrain note for city {area.city!r}")


def terrain_doc(area: Area, src: CityTerrainFile) -> dict[str, Any]:
    """Row 0 NORTH, metres relative to `meanM`, exaggeration 1.0. Render-only: no simulation layer reads it."""
    n = int(src["n"])
    datum = float(src["meanM"])
    rows = [src["h"][r * n:(r + 1) * n] for r in range(n)]
    rel = [round(float(v) - datum, 2) for row in reversed(rows) for v in row]
    ordered = sorted(rel)
    span = round(ordered[int(0.95 * (len(ordered) - 1))] - ordered[int(0.05 * (len(ordered) - 1))], 1)
    return {
        "ward": area.id, "source": src["source"], "n": n, "sizeM": float(src["sizeM"]),
        "datumM": datum, "exaggeration": 1.0, "rawSpanM": span, "smoothSpanM": span,
        "confidence": "indicative",
        **terrain_text(area, src),
        "h": rel,
    }


def documents(area: Area) -> dict[str, dict[str, Any]]:
    """Every JSON artefact of the area, by file name, built in memory."""
    b = cast(CityBuildingsFile, load(area, "buildings"))
    ctx = cast(CityContextFile, load(area, "context"))
    canopy = cast(CityCanopyFile, load(area, "canopy"))
    terrain = cast(CityTerrainFile, load(area, "terrain"))
    cards = cast(obh.CardsFile, load(area, "cards")) if CONTRACTS[area.city].cards else None
    out: dict[str, dict[str, Any]] = {
        f"{area.id}.json": buildings_doc(area, b, cards),
        f"{area.id}-roads.json": roads_doc(area, ctx),
        f"{area.id}-water.json": water_doc(area, ctx),
        f"{area.id}-trees.json": trees_doc(area, canopy, b["retrieved"]),
        f"{area.id}-terrain.json": terrain_doc(area, terrain),
    }
    if cards is not None:
        out[f"{area.id}-provenance.json"] = provenance_doc(area, b, cards)
    return out


def serialise(doc: dict[str, Any]) -> str:
    return json.dumps(doc, separators=(",", ":"))


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--city", required=True, choices=sorted(CONTRACTS))
    ap.add_argument("--check", action="store_true", help="re-export in memory and require byte equality with the files on disk")
    args = ap.parse_args(argv)
    bad: list[str] = []
    for area in (a for a in _city.AREAS.values() if a.city == args.city):
        docs = documents(area)
        for name, doc in docs.items():
            text = serialise(doc)
            path = os.path.join(_city.PUBLIC, name)
            if args.check:
                if not os.path.isfile(path):
                    bad.append(f"{name}: not exported")
                else:
                    with open(path, encoding="utf-8") as fh:
                        if fh.read() != text:
                            bad.append(f"{name}: differs from a fresh export")
            else:
                os.makedirs(_city.PUBLIC, exist_ok=True)
                with open(path, "w", encoding="utf-8") as fh:
                    fh.write(text)
                print(f"  {name:<28} {len(text) / 1e3:9.1f} kB")
        c = docs[f"{area.id}.json"]["count"], docs[f"{area.id}-roads.json"]["count"], docs[f"{area.id}-water.json"]["count"], len(docs[f"{area.id}-trees.json"]["trees"])
        print(f"  {area.id}: {c[0]:,} buildings · {c[1]:,} ways · {c[2]} water polys · {c[3]:,} trees · "
              f"ground span {docs[f'{area.id}-terrain.json']['rawSpanM']} m")
    if bad:
        print("\n".join(f"  FAIL {m}" for m in bad))
        return 1
    if args.check:
        print("  export is byte-identical to a fresh run")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
