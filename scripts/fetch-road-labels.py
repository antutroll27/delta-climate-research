"""OSM street names per ward -> public/heat-map/data/{ward}-road-labels.geojson.

WHY A SEPARATE ARTEFACT, AND WHY GeoJSON. Two deliberate breaks with the
{ward}-roads.json contract, both load-bearing:

  * GeoJSON, not the {w, p} shape — it is handed straight to map.addSource with
    no transformation code at all.
  * lon/lat, not ward metres — the labels then never enter our local frame, so
    they cannot inherit a frame bug. After 2026-08-05 that property is worth
    more than the consistency: the render drew every ward MIRRORED for a day
    because a frame error had nothing independent to disagree with. These labels
    are drawn by MapLibre from lon/lat, in the basemap's own frame, so if our
    geometry ever drifts again the names will visibly separate from the roads.

WHY ONLY THE MAJOR CLASS. Measured over the Ballygunge window (447 highway ways):

    primary      30/31   97%        residential   47/280   17%
    tertiary     10/10  100%        service        2/110    2%
    secondary     5/7    71%        footway         0/4     0%

Labelling 47 of 280 residential ways does not label the residential streets — it
silently asserts that the other 233 are unnamed lanes, which is a claim about
Kolkata that OSM coverage does not support. It is also the class whose drawn
width is `assumed` rather than derived (see road-ribbon.ts). Label what we
measured.

NAME TAG. `name` only. In this window name:en, name:bn, name:hi and int_name are
all 0/447, and ZERO `name` values contain a non-ASCII character — so there is no
bilingual tagging to disambiguate and no encoding hazard to guard against. A
`name:en`-first strategy would update nothing.

THIS DOES NOT REGENERATE {ward}-roads.json. The committed Ballygunge artefact has
500 ways against 447 in a fresh survey; regenerating would move buildSpatial's
corridorKm and corridorSorted, and those feed published tree counts, cost and
cooling. `--check` reports that delta instead of acting on it, which closes the
"committed without a generator" debt (scripts/fetch-water.py:9-13) without moving
a published number.

    python3 scripts/fetch-road-labels.py            # all three wards
    python3 scripts/fetch-road-labels.py --check    # asserts over the committed files
    python3 scripts/fetch-road-labels.py --ward ballygunge   # one ward

HYDERABAD (`--city hyderabad [--check]`) never calls Overpass. Its names come from the sha-pinned local Overture
2026-11-18.0 transportation/segment archive (`names.primary`, OpenStreetMap's `name`), the same archive the area's
`-roads.json` is clipped from, so a label sits on a drawn road by construction; guard G10 of check-city-frame.py proves
it numerically (and that a flipped, mirrored, transposed or 100 m shifted copy fails). Same classes as Kolkata (a link
keeps its parent class with a `_link` suffix), same 40 m stub floor, lon/lat at 6 dp, the ODbL licence block. A way
is kept if any vertex lies inside the area square. `--check` asserts the same contract offline and, when the
archive is staged, that a fresh build is byte-identical to the committed file.
"""
from __future__ import annotations

import argparse
from typing import Any, Final, cast
import json
import re
import os
import sys
import time

import requests

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import _types  # noqa: E402  (path first — scripts are not a package)
import _city  # noqa: E402
import _src_overture as ovt  # noqa: E402
import _src_obheights as obh  # noqa: E402

ROOT = os.path.join(HERE, "..")
OUT_DIR = os.path.join(ROOT, "public", "heat-map", "data")
#: Overpass mirrors, tried in order. The main instance 504s under load often
#: enough that a single-endpoint fetcher is not reproducible, and a producer that
#: only works on a good day is not a producer.
OVERPASS_ENDPOINTS = (
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
)
SOURCE = "OpenStreetMap via Overpass (ODbL)"

#: The clip box is `_types.osm_clip_m(ward)` -- the one fetch-water.py and
#: fetch-roads.py use -- so every OSM artefact covers the same ground. It was a
#: 760.0 constant here until Ballygunge became an 1800 m square.

#: The classes we DRAW as majors (road-ribbon.ts's w = 2) and therefore label.
#: `_link` ramps are included: they carry their parent's name and dropping them
#: leaves a visible gap where a flyover meets the road it belongs to.
MAJOR = ("primary", "primary_link", "secondary", "secondary_link",
         "tertiary", "tertiary_link", "trunk", "trunk_link", "motorway", "motorway_link")

#: Below this a labelled way is a stub — a slip road or a fragment left by an
#: editor split — and `symbol-placement: line` cannot fit text on it anyway.
MIN_LENGTH_M = 40.0


def query(ward: _types.Ward) -> dict[str, Any]:
    w, s, e, n = _types.ward_bounds(ward, pad_m=_types.OSM_CLIP_PAD_M)
    bbox = f"{s},{w},{n},{e}"
    classes = "|".join(MAJOR)
    q = f"""[out:json][timeout:90];
way["highway"~"^({classes})$"]["name"]({bbox});
out tags geom;"""
    last = ""
    for attempt in range(2):
        for url in OVERPASS_ENDPOINTS:
            try:
                r = requests.post(url, data=q.encode(),
                                  headers={"User-Agent": "delta-climate-research road-label fetch"},
                                  timeout=180)
            except requests.RequestException as exc:
                last = f"{url}: {type(exc).__name__}"
                continue
            if r.status_code == 200 and r.text.lstrip().startswith("{"):
                return cast(dict[str, Any], r.json())
            last = f"{url}: HTTP {r.status_code}"
        time.sleep(15 * (attempt + 1))
    sys.exit(f"  every Overpass mirror failed for {ward.id} — last: {last}")


def length_m(ward: _types.Ward, geom: list[dict[str, Any]]) -> float:
    """Great-circle-free length in local metres — the window is 1.4 km."""
    mx, my = _types.m_per_deg(ward.centre.lat)
    total = 0.0
    for a, b in zip(geom, geom[1:]):
        total += (((b["lon"] - a["lon"]) * mx) ** 2 + ((b["lat"] - a["lat"]) * my) ** 2) ** 0.5
    return total


def in_window(ward: _types.Ward, geom: list[dict[str, Any]]) -> bool:
    """Keep a way if ANY vertex is inside the clip box — a road that merely
    passes through still deserves its name where it crosses."""
    mx, my = _types.m_per_deg(ward.centre.lat)
    clip = _types.osm_clip_m(ward)
    for p in geom:
        x = (p["lon"] - ward.centre.lon) * mx
        y = (p["lat"] - ward.centre.lat) * my
        if abs(x) <= clip and abs(y) <= clip:
            return True
    return False


def build(ward: _types.Ward) -> dict[str, Any]:
    data = query(ward)
    features = []
    for el in data.get("elements", []):
        tags = el.get("tags", {})
        name = tags.get("name")
        geom = el.get("geometry") or []
        if not name or len(geom) < 2:
            continue
        if not in_window(ward, geom):
            continue
        if length_m(ward, geom) < MIN_LENGTH_M:
            continue
        feature: dict[str, Any] = {
            "type": "Feature",
            "properties": {"name": name, "cls": tags["highway"]},
            "geometry": {
                "type": "LineString",
                # 6 dp is ~0.11 m — past the precision an OSM trace carries, and
                # it keeps the artefact small enough to ship uncompressed.
                "coordinates": [[round(p["lon"], 6), round(p["lat"], 6)] for p in geom],
            },
        }
        features.append(feature)
    features.sort(key=lambda f: (f["properties"]["name"], f["geometry"]["coordinates"][0]))
    return {
        "type": "FeatureCollection",
        "ward": ward.id,
        "source": SOURCE,
        "note": ("Major classes only. OSM names 97% of primary and 100% of tertiary ways "
                 "here but 17% of residential and 2% of service, so labelling the minor "
                 "classes would imply the unnamed majority have no name."),
        "count": len(features),
        "names": sorted({f["properties"]["name"] for f in features}),
        "features": features,
    }


def out_path(ward_id: str) -> str:
    return os.path.join(OUT_DIR, f"{ward_id}-road-labels.geojson")


def write(doc: dict[str, Any]) -> None:
    path = out_path(doc["ward"])
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, ensure_ascii=False, separators=(",", ":"), sort_keys=False)
        fh.write("\n")
    print(f"  {os.path.relpath(path, ROOT)}  {doc['count']} ways  "
          f"{len(doc['names'])} distinct names  {os.path.getsize(path)/1024:.1f} KB")


def check() -> int:
    """Assert over the committed artefacts. Offline — no Overpass call."""
    bad = 0
    for ward in _types.WARDS.values():
        path = out_path(ward.id)
        if not os.path.exists(path):
            print(f"  MISSING {os.path.relpath(path, ROOT)}"); bad += 1; continue
        doc = json.load(open(path, encoding="utf-8"))
        mx, my = _types.m_per_deg(ward.centre.lat)
        clip = _types.osm_clip_m(ward)
        if doc["count"] != len(doc["features"]):
            print(f"  {ward.id}: count {doc['count']} != {len(doc['features'])} features"); bad += 1
        for f in doc["features"]:
            p = f["properties"]
            if not p.get("name"):
                print(f"  {ward.id}: a feature carries no name"); bad += 1; break
            if p.get("cls") not in MAJOR:
                print(f"  {ward.id}: class {p.get('cls')!r} is not a major class — "
                      f"labelling minor roads is an editorial decision, not a fetch bug")
                bad += 1; break
            inside = any(
                abs((lon - ward.centre.lon) * mx) <= clip + 1
                and abs((lat - ward.centre.lat) * my) <= clip + 1
                for lon, lat in f["geometry"]["coordinates"])
            if not inside:
                print(f"  {ward.id}: {p['name']!r} lies wholly outside the clip box"); bad += 1; break
        print(f"  {ward.id}: {doc['count']} ways, {len(doc['names'])} names — ok"
              if bad == 0 else f"  {ward.id}: FAILED")
    return bad


# ── Hyderabad: the local Overture archive ───────────────────────────────────

HYD_SOURCE = ("OpenStreetMap contributors via Overture Maps 2026-11-18.0 (ODbL 1.0): transportation/segment names.primary, "
              "from a local archive")
HYD_NOTE = ("Major classes only (motorway, trunk, primary, secondary, tertiary and their links). OpenStreetMap names few "
            "residential and service streets here, so labelling the minor classes would imply the unnamed majority have no name.")
#: Kolkata's MAJOR base classes, as Overture spells them (a link is subclass='link').
HYD_BASE = ("motorway", "trunk", "primary", "secondary", "tertiary")


def hyd_archive() -> str:
    return ovt.context_parquet(os.path.join(_city.raw_dir("hyderabad"), "overture"), "roads", "2026-11-18.0")


def hyd_areas() -> list[_city.Area]:
    return [a for a in _city.AREAS.values() if a.city == "hyderabad"]


def hyd_inside(area: _city.Area, coords: list[list[float]], slack_m: float = 0.0) -> bool:
    half = area.size_m / 2.0 + slack_m
    return any(abs(x) <= half and abs(y) <= half for x, y in (_city.to_local(area, lon, lat) for lon, lat in coords))


#: Founder sensitivity rule (wave 2, 6 Dec 2026): in Hussain Sagar-Necklace Road the only labels are the lake, Tank Bund and Necklace Road,
#: so its road labels keep those two roads and drop every other name (NTR Marg, Raj Bhavan Road, the flyovers, ...). Other areas: all names.
HYD_LABEL_ALLOW: Final[dict[str, re.Pattern[str]]] = {"hussain-sagar": re.compile(r"^(Lower |Upper )?Tank Bund Road$|^Necklace Road$")}


def hyd_label_allowed(area_id: str, name: str) -> bool:
    allow = HYD_LABEL_ALLOW.get(area_id)
    return allow is None or allow.match(name) is not None


#: Label normalisation (Hyderabad only; Kolkata's path never calls it). It only re-spells what OSM already says, never a name it does not.
#: "No" / "No." / "Number" before a digit -> "No. "; en/em dashes and " - " between words -> " - "; a purely lower-case word -> Capitalised
#: (a connective stays lower-case unless first; an acronym is upper-cased). Each ACRONYM below is upper-case in the Overture names.
HYD_ACRONYMS: Final = frozenset({"ADP", "AG", "BK", "DLF", "GTS", "HCU", "HITEC", "IDL", "ISB", "MCH", "PR"})
HYD_CONNECTIVES: Final = frozenset({"of", "the", "and", "in", "on", "at", "to", "by", "for"})
_NO_TOKEN: Final = re.compile(r"\b(?:no|number)\b\.?\s*(?=\d)", re.IGNORECASE)
_NO_SUFFIX: Final = re.compile(r"\bNo\. (\d+)([a-z])\b")
_DASH: Final = re.compile(r"\s*[\u2013\u2014]\s*|\s+-\s+")
_LOWER_WORD: Final = re.compile(r"(?<![\w'])[a-z][a-z]*(?![\w'])")
#: Overture class/subclass of a way that is a driveway or service lane, not a street: dropped from the label set by class.
HYD_NOT_STREET_CLASS: Final = frozenset({"service", "driveway", "parking_aisle", "alley"})
#: ...and the one OSM mis-tag the class cannot see: "Deloitte driveway" is highway=tertiary with no subclass in the archive, so its name's last word decides.
_DRIVEWAY_NAME: Final = re.compile(r"\bdriveway$", re.IGNORECASE)


def _cap_word(m: re.Match[str], first: bool) -> str:
    w = m.group(0)
    if w.upper() in HYD_ACRONYMS:
        return w.upper()
    return w if (w in HYD_CONNECTIVES and not first) else w.capitalize()


def hyd_normalise(raw: str) -> str | None:
    """One spelling for one street: None when the name is empty."""
    name = obh.clean_name(raw)
    if name is None:
        return None
    name = _NO_TOKEN.sub("No. ", name)
    name = _NO_SUFFIX.sub(lambda m: f"No. {m.group(1)}{m.group(2).upper()}", name)
    name = _DASH.sub(" - ", name)
    return _LOWER_WORD.sub(lambda m: _cap_word(m, m.start() == 0), name)


def hyd_is_driveway(cls: str | None, sub: str | None, name: str) -> bool:
    return cls in HYD_NOT_STREET_CLASS or sub in HYD_NOT_STREET_CLASS or _DRIVEWAY_NAME.search(name) is not None


def hyd_self_test() -> None:
    cases = {"Road No 2": "Road No. 2", "Road No.2": "Road No. 2", "Road No. 2": "Road No. 2", "road no 2": "Road No. 2",
             "Road no. 10": "Road No. 10", "road no 10b": "Road No. 10B", "Road No 46A": "Road No. 46A", "Road Number 52": "Road No. 52",
             "Road number 39": "Road No. 39", "AG Colony Road No.1": "AG Colony Road No. 1", "Road No 78, Jubilee Hills": "Road No. 78, Jubilee Hills",
             "lane no 2": "Lane No. 2", "brahmanvadi street number 1": "Brahmanvadi Street No. 1", "Banjara Hills Road Number 3": "Banjara Hills Road No. 3",
             "Street 6": "Street 6", "Nomad Road": "Nomad Road", "No Parking Road": "No Parking Road",
             "Cyber Towers\u2013Madhapur Main Road": "Cyber Towers - Madhapur Main Road", "Cyber Towers - Madhapur Main Road": "Cyber Towers - Madhapur Main Road",
             "HITEC City\u2013Kondapur Main Road": "HITEC City - Kondapur Main Road", "Bio-Diversity Park Level 1 Flyover": "Bio-Diversity Park Level 1 Flyover",
             "Kothaguda-Kondapur Flyover": "Kothaguda-Kondapur Flyover", "dlf gachibowli": "DLF Gachibowli", "DLF road": "DLF Road",
             "Golden Mile Extention road": "Golden Mile Extention Road", "law college road": "Law College Road",
             "HCU main road (University of Hyderabad)": "HCU Main Road (University of Hyderabad)", "Yousufguda main road": "Yousufguda Main Road",
             "Shri ram Universal school road": "Shri Ram Universal School Road", "  Necklace   Road ": "Necklace Road", "tank bund road": "Tank Bund Road"}
    for raw, want in cases.items():
        assert hyd_normalise(raw) == want, (raw, hyd_normalise(raw), want)
        assert hyd_normalise(want) == want, f"not idempotent: {want!r}"
    assert hyd_normalise("   ") is None
    assert len({hyd_normalise(n) for n in ("Road No 3", "Road No. 3", "Road No.3", "road no 3", "Road Number 3")}) == 1
    assert len({hyd_normalise(n) for n in ("Yousufguda Main Road", "Yousufguda Main road", "Yousufguda main road")}) == 1
    drive: list[tuple[str, str | None, str, bool]] = [("service", None, "Brigade Towers Driveway", True), ("tertiary", "driveway", "X", True),
                                                      ("tertiary", None, "Deloitte driveway", True), ("secondary", None, "Service Road", False),
                                                      ("tertiary", None, "Driveway Road", False), ("primary", "link", "Outer Ring Road", False)]
    for dcls, dsub, dname, dwant in drive:
        assert hyd_is_driveway(dcls, dsub, dname) is dwant, (dcls, dsub, dname)
    # the Hussain Sagar allow-list is applied to the NORMALISED name
    for raw in ("Tank Bund Road", "tank bund road", "Lower Tank Bund Road", "Necklace Road", "necklace road"):
        n = hyd_normalise(raw)
        assert n is not None and hyd_label_allowed("hussain-sagar", n), raw
    for raw in ("NTR Marg", "Raj Bhavan Road", "Punjagutta Flyover", "Tank Bund Road Extension"):
        n = hyd_normalise(raw)
        assert n is not None and not hyd_label_allowed("hussain-sagar", n), raw
        assert hyd_label_allowed("jubilee-hills", n)


def hyd_build(area: _city.Area) -> dict[str, Any]:
    import duckdb
    import shapely
    src = hyd_archive()
    if (got := ovt._sha256(src)) != ovt.ARCHIVE_SHA256["roads"]:
        raise SystemExit(f"{src}: sha256 {got} != pinned {ovt.ARCHIVE_SHA256['roads']}")
    w, s, e, n = _city.bounds(area, 100.0)
    rows = duckdb.connect().execute(
        f"SELECT id, names.primary, class, subclass, geometry FROM read_parquet('{src}') "
        f"WHERE subtype = 'road' AND class IN {HYD_BASE} AND names.primary IS NOT NULL "
        f"AND bbox.xmin <= {e} AND bbox.xmax >= {w} AND bbox.ymin <= {n} AND bbox.ymax >= {s} ORDER BY id").fetchall()
    fixes = hyd_fixes()
    hit: set[str] = set()
    features: list[dict[str, Any]] = []
    for _id, primary, cls, sub, geom in rows:
        name = hyd_normalise(str(primary))
        if name is not None and str(_id) in fixes.roads:
            fixed = obh.apply_fix(fixes.roads, str(_id), name)
            if fixes.road_area[str(_id)] == area.id:
                hit.add(str(_id))
            name = fixed
        g = shapely.from_wkb(bytes(geom))
        if name is None or hyd_is_driveway(str(cls), None if sub is None else str(sub), name) or g.geom_type != "LineString" \
                or not hyd_label_allowed(area.id, name):
            continue
        coords = [[round(float(x), 6), round(float(y), 6)] for x, y in g.coords]
        local = [_city.to_local(area, lon, lat) for lon, lat in coords]
        length = sum(((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5 for (ax, ay), (bx, by) in zip(local, local[1:]))
        if len(coords) < 2 or length < MIN_LENGTH_M or not hyd_inside(area, coords):
            continue
        features.append({"type": "Feature", "properties": {"name": name, "cls": f"{cls}_link" if sub == "link" else str(cls)},
                         "geometry": {"type": "LineString", "coordinates": coords}})
    features.sort(key=lambda f: (f["properties"]["name"], f["geometry"]["coordinates"][0], f["geometry"]["coordinates"][-1]))
    with open(os.path.join(_city.ROOT, "data", "licence", "odbl-block.json"), encoding="utf-8") as fh:
        licence = json.load(fh)
    if not hit and any(a == area.id for a in fixes.road_area.values()):
        raise SystemExit(f"{area.id}: a road-label display fix matched no segment of the archive: stale")
    note = HYD_NOTE + (f" {len(set(fixes.roads[i].new for i in hit))} label spelling(s) corrected for display by data/cities/hyderabad/name-display-fixes.json, "
                       "the source data untouched." if hit else "")
    return {"type": "FeatureCollection", "ward": area.id, "source": HYD_SOURCE, "note": note, "licence": licence,
            "count": len(features), "names": sorted({f["properties"]["name"] for f in features}), "features": features}


def hyd_fixes() -> obh.DisplayFixes:
    return obh.read_display_fixes(os.path.join(_city.data_dir("hyderabad"), "name-display-fixes.json"))


def hyd_text(doc: dict[str, Any]) -> str:
    return json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n"


def hyd_check() -> int:
    """Offline: the contract over the committed files. With the archive staged: a fresh build is byte-identical."""
    hyd_self_test()
    bad = 0
    staged = os.path.isfile(hyd_archive())
    for area in hyd_areas():
        path = out_path(area.id)
        if not os.path.isfile(path):
            print(f"  MISSING {os.path.relpath(path, ROOT)}"); bad += 1; continue
        with open(path, encoding="utf-8") as fh:
            text = fh.read()
        doc = json.loads(text)
        feats = doc["features"]
        ok = (doc["ward"] == area.id and doc["count"] == len(feats) and doc["names"] == sorted({f["properties"]["name"] for f in feats})
              and all(f["properties"]["name"] == hyd_normalise(f["properties"]["name"]) and f["properties"]["cls"] in MAJOR
                      and not hyd_is_driveway(None, None, f["properties"]["name"])
                      and len(f["geometry"]["coordinates"]) >= 2 and hyd_inside(area, f["geometry"]["coordinates"], 1.0)
                      and hyd_label_allowed(area.id, f["properties"]["name"]) for f in feats))
        if not ok:
            print(f"  {area.id}: the committed labels break the contract"); bad += 1
        olds = {fx.old for i, fx in hyd_fixes().roads.items() if hyd_fixes().road_area[i] == area.id}
        if olds & {f["properties"]["name"] for f in feats}:
            print(f"  {area.id}: a label still carries a name the display fixes correct: {sorted(olds & set(doc['names']))}"); bad += 1
        if staged and hyd_text(hyd_build(area)) != text:
            print(f"  {area.id}: differs from a fresh build of the archive"); bad += 1
        print(f"  {area.id}: {doc['count']} ways, {len(doc['names'])} names" + ("" if staged else " (archive not staged: determinism skipped)"))
    return bad


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--check", action="store_true",
                    help="assert over the committed artefacts, without fetching")
    ap.add_argument("--self-test", action="store_true", help="the Hyderabad label-normalisation cases")
    ap.add_argument("--ward", choices=sorted(_types.WARDS), default=None)
    ap.add_argument("--city", choices=["hyderabad"], default=None, help="build from the local Overture archive (no network)")
    args = ap.parse_args()
    if args.self_test:
        hyd_self_test()
        print("fetch-road-labels self-test ok")
        return 0
    if args.city == "hyderabad":
        if args.check:
            return 1 if hyd_check() else 0
        for area in hyd_areas():
            doc = hyd_build(area)
            with open(out_path(area.id), "w", encoding="utf-8") as fh:
                fh.write(hyd_text(doc))
            print(f"  {area.id}: {doc['count']} ways, {len(doc['names'])} names, {os.path.getsize(out_path(area.id)) / 1024:.1f} KB")
        return 0
    if args.check:
        return 1 if check() else 0
    os.makedirs(OUT_DIR, exist_ok=True)
    for ward in ([_types.WARDS[args.ward]] if args.ward else _types.WARDS.values()):
        write(build(ward))
        time.sleep(2)   # Overpass asks for a pause between queries
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
