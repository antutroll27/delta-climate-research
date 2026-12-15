"""Fetch one area of a city after Bengaluru and write its committed artefacts.

    taskpolicy -b python3 scripts/fetch-city.py --city amsterdam --layer buildings
    taskpolicy -b python3 scripts/fetch-city.py --city amsterdam --layer terrain
    taskpolicy -b python3 scripts/fetch-city.py --city amsterdam --layer context
    taskpolicy -b python3 scripts/fetch-city.py --city amsterdam --layer canopy   # needs buildings + context first
    taskpolicy -b python3 scripts/fetch-city.py --city hyderabad --layer terrain,context,canopy   # comma list; fixed order
    python3 scripts/fetch-city.py --self-test            # offline, runs in `npm run test:py`

LAYERS IMPLEMENTED SO FAR: `buildings` (3D BAG, A5), `terrain` (AHN, A6) and `context` (Overture
water / green / roads, A7) and `canopy` (Meta/WRI CHM v2 trees, A8). The guards are
scripts/check-city-frame.py (A9); a layer that does nothing is
not offered. Raw downloads go to `_city.raw_dir(city)` (on OBOSLab, never committed);
processed JSON goes to `data/cities/<city>/` and is committed.

HYDERABAD (P2a): terrain is `_src_glo30` (the staged Copernicus GLO-30 surface model), context is clipped from the sha-verified LOCAL Overture
archive (never S3: the release leaves the bucket in January 2027), canopy is the shared CHM reader with a two-tile mosaic for the one square
that straddles a seam. `buildings` (P2b-2) is `_src_obheights`: Overture footprints from the archive, the five-rung heights ladder
(published > floors > Open Buildings 2.5D median > the same median above 40 m > fill) and the UT-GLOBUS cross-check. Run it before `canopy`.

Kolkata and Bengaluru have their own frozen pipelines (`fetch-buildings.py`,
`fetch-bangalore.py`) and are not touched by this script.
"""
from __future__ import annotations

import argparse
import datetime
import itertools
import json
import os
import sys
from typing import Final, cast

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _city                                           # noqa: E402  (path set above)
import _src_3dbag as bag                               # noqa: E402
import _src_dem as dem                                 # noqa: E402
import _src_glo30 as glo30                             # noqa: E402
import _src_overture as ovt                            # noqa: E402
import _src_canopy as canopy                           # noqa: E402
import _src_obheights as obh                           # noqa: E402
from _city import Area, CityBuilding, CityBuildingsFile, CityTerrainFile   # noqa: E402

TODAY = datetime.date.today().isoformat()

#: Cities whose Overture context is clipped from a local archive in `<raw>/overture/` instead of scanned from S3.
ARCHIVE_CITIES: Final = frozenset({"hyderabad"})
LAYERS: Final = ("buildings", "terrain", "context", "canopy")


def out_path(area: Area, layer: str) -> str:
    return os.path.join(_city.data_dir(area.city), f"{area.id}-{layer}.json")


def write_json(path: str, doc: object) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, separators=(",", ":"), ensure_ascii=False)
        fh.write("\n")


# ── buildings ──────────────────────────────────────────────────────────────

def fetch_buildings_hyderabad(area: Area) -> None:
    raw = _city.raw_dir(area.city)
    rule = obh.load_rule(os.path.join(_city.data_dir(area.city), "height-rule.json"))
    gate: obh.Gate = {}
    unapplied: list[str] = []
    valued: dict[str, obh.ValueRefusal] = {}
    ov_path = os.path.join(_city.data_dir(area.city), "anchor-overrides.json")
    overrides = obh.read_overrides(ov_path)
    anchors = obh.read_anchors(os.path.join(raw, "heights", "landmark-heights-all-nocomment.csv"), os.path.join(raw, "heights", "towers-audited.csv"),
                               gate=gate, dated=obh.read_completion_sources(ov_path), value_refused=valued)
    anchors = obh.apply_overrides(anchors, [o for o in overrides if o.table == "v1"], gate, unapplied)
    held = {k: v for k, v in sorted(gate.items()) if v is not None}
    print(f"  completion gate held {len(held)} v1 footprints {held}; values refused {dict(sorted(valued.items()))}; overrides not applied {unapplied}")
    if obh.is_wave2(area):
        skipped: dict[str, list[str]] = {}
        wave2 = obh.read_wave2_anchors([os.path.join(raw, "heights", n) for n in obh.WAVE2_CSVS], skipped=skipped)
        anchors = obh.apply_overrides(obh.anchors_for(area, anchors, wave2), [o for o in overrides if o.table == "wave2"])
        print(f"  wave-2 anchors {len(wave2)} footprint ids; rows skipped by reason {dict((k, len(v)) for k, v in sorted(skipped.items()))}")
    anchors = obh.attach_quotes(anchors, obh.read_quotes(ov_path))
    fell: list[str] = []
    anchors = obh.require_completion(anchors, obh.read_completion_quotes(ov_path), fell)
    print(f"  anchors with no completion quote (satellite rung instead): {len(fell)}")
    doc, rep = obh.build_area(area, raw, TODAY, rule, anchors)
    problems = validate_buildings_file(area, doc)
    assert not problems, problems
    write_json(out_path(area, "buildings"), doc)
    dropped: dict[obh.NameDrop, list[str]] = {}
    cards = obh.area_cards(area, raw, doc, anchors, dropped, obh.read_withheld(os.path.join(_city.data_dir(area.city), "name-withheld-ids.json")),
                           obh.read_display_fixes(os.path.join(_city.data_dir(area.city), "name-display-fixes.json")).buildings)
    write_json(out_path(area, "cards"), cards)
    print(f"  card names withheld by reason { {k: len(v) for k, v in sorted(dropped.items())} }")
    print(f"  cards: {len(cards['names'])} named rows, {len(cards['floors'])} floors rows, sources "
          f"{ {k: cards['src'].count(k) for k in sorted(set(cards['src']))} }")
    hs = [r["h"] for r in doc["b"]]
    p50, p95 = bag.percentiles(hs, (50.0, 95.0))
    print(f"\nwrote {out_path(area, 'buildings')} ({os.path.getsize(out_path(area, 'buildings')) / 1e6:.1f} MB)")
    print(f"  Overture footprints in the square {rep.footprints}   rows {rep.rows}   split multipolygons {rep.split_multi}   slivers dropped {rep.dropped_small}")
    print(f"  rungs {rep.tiers}   fill fraction {rep.fill_fraction:.4f}")
    print(f"  OB median accepted {rep.ob_accepted}   UT-GLOBUS matched {rep.ut_matched}   flagged (|h - hCheck| > {float(_city.DISAGREE_M):g} m) {rep.flagged}")
    print(f"  INTERNAL QA, OB max > 1.5 x median: {rep.qa_max_over_median}")
    print(f"  parity with ob_stats.csv: {rep.parity_compared} footprints compared, {rep.parity_mismatches} mismatches")
    print(f"  h p50 {p50:.2f} m  p95 {p95:.2f} m  max {max(hs):.2f} m")


def fetch_buildings(area: Area) -> None:
    if area.city == "hyderabad":
        fetch_buildings_hyderabad(area)
        return
    raw = os.path.join(_city.raw_dir(area.city), "3dbag")
    tiles = bag.list_tiles(area, raw)
    print(f"{len(tiles)} tiles of 3D BAG {bag.RELEASE} touch the box + {bag.TILE_PAD_M:.0f} m "
          f"({sum(t.n_buildings for t in tiles)} buildings in them)")
    paths = []
    for i, t in enumerate(tiles, 1):
        paths.append(bag.fetch_tile(t, raw))
        print(f"  [{i:2d}/{len(tiles)}] {t.tile_id}", flush=True)
    scratch = os.path.join(raw, "scratch")
    raws = list(itertools.chain.from_iterable(bag.read_tile(p, scratch) for p in paths))
    # GROUND PLAUSIBILITY (P2b audit B1): 3D BAG's ground for a few buildings is implausibly low (repeated -6.729, -3.310, -4.784 m NAP values), which makes them
    # 3-9 m too tall. Repair only where the neighbours disagree; see _src_3dbag.ground_decision. The AHN4 DTM/DSM are the area's own cached tiles.
    ahn = os.path.join(_city.raw_dir(area.city), "ahn")
    dtm, tf = dem.mosaic("dtm_05m", area, ahn)
    dsm, _ = dem.mosaic("dsm_05m", area, ahn)
    tr = bag.rd_transformer()[0]
    scope = []
    for rb in raws:
        c = rb.footprint.centroid
        cx, cy = _city.to_local(area, *tr.transform(c.x, c.y))
        scope.append(abs(cx) <= area.size_m / 2.0 and abs(cy) <= area.size_m / 2.0)
    raws, ground = bag.repair_grounds(raws, dtm, tf, dsm, scope)
    print(f"  ground plausibility: {ground.buildings} buildings in the square, {ground.repaired} repaired "
          f"({ground.widened} from a widened ring, up to {ground.max_drop_m:.1f} m lower), outcomes {dict(ground.outcomes)}")
    rows, st, mix = bag.build_rows(area, iter(raws))
    _, op_desc, op_acc = bag.rd_transformer()
    hs = [r["h"] for r in rows]
    p50, p95 = bag.percentiles(hs, (50.0, 95.0))
    doc = bag.make_buildings_doc(area, rows, st, mix, TODAY)
    if ground.repaired:
        doc["heightNote"] += (f" GROUND PLAUSIBILITY: for {ground.repaired} building(s) 3D BAG's ground was more than {bag.GROUND_DROP_M:g} m below the median of the "
                              f"{bag.GROUND_MIN_NEIGHBOURS}+ buildings within {bag.GROUND_NEIGHBOUR_R_M:g} m (or, with fewer neighbours, a building older than the AHN4 "
                              f"survey whose AHN4 height agrees); their ground is the 5th percentile of the AHN4 DTM ring around the footprint (hSource "
                              f"'3dbag-p70-ahn4-ground'). Never raises a height; never leaves a part under {bag.MIN_REPAIRED_HEIGHT_M:g} m; never applied to "
                              f"buildings from {bag.AHN4_FLIGHT_YEAR} on.")
    tiers = doc["heightTiers"]
    write_json(out_path(area, "buildings"), doc)
    size_mb = os.path.getsize(out_path(area, "buildings")) / 1e6
    print(f"\nwrote {out_path(area, 'buildings')} ({size_mb:.1f} MB)")
    print(f"  raw buildings read   {st.raw_buildings}   centroid inside square {st.inside_square}")
    print(f"  rows written         {st.rows}   (multi-part buildings split: {st.multipart_buildings})")
    print(f"  fill (2.5 m)         {st.fill_rows} = {st.fill_rows / max(1, st.rows):.4f}")
    print(f"  dropped < {_city.MIN_RING_M2:.0f} m2     {st.dropped_small}   empty part pieces {st.dropped_empty_piece}"
          f"   holes dropped {st.holes_dropped}   negative h clamped to 0: {st.clamped_negative}")
    print(f"  h p50 {p50:.2f} m  p95 {p95:.2f} m  max {max(hs):.2f} m  mean {sum(hs) / len(hs):.2f} m")
    print(f"  quality=false rows   {sum(1 for r in rows if not r['quality'])}")
    print(f"  height tiers         {tiers}")
    print(f"  point-cloud mix      {dict(sorted(mix.items()))}")
    print(f"  RD->WGS84 operation  {op_desc} (accuracy {op_acc:g} m)")


# ── terrain ────────────────────────────────────────────────────────────────

def post_ahn4_patches(area: Area) -> tuple[dem.GroundPatch, ...]:
    """Buildings that stand today but did not when AHN4 was flown, with 3D BAG's current ground at each.

    Needs the buildings file (its hCheck is half the evidence) and the raw 3D BAG tiles (the BAG
    construction year, the current ground and the exact RD footprint). Offline: both are cached.
    """
    bpath = out_path(area, "buildings")
    if not os.path.isfile(bpath):
        raise SystemExit(f"{bpath} is missing: run --layer buildings first (the terrain patch reads its hCheck)")
    with open(bpath, encoding="utf-8") as fh:
        rows = cast(CityBuildingsFile, json.load(fh))["b"]
    raw3d = os.path.join(_city.raw_dir(area.city), "3dbag")
    paths = sorted(os.path.join(raw3d, f) for f in os.listdir(raw3d) if f.endswith(".gpkg.gz"))
    scratch = os.path.join(raw3d, "scratch")
    seen: dict[str, bag.RawBuilding] = {}
    for rb in itertools.chain.from_iterable(bag.read_tile(p, scratch) for p in paths):
        seen.setdefault(rb.src_id, rb)
    years = {k: v.build_year for k, v in seen.items()}
    patches: list[dem.GroundPatch] = []
    for sid in sorted(dem.post_ahn4_ids(rows, years)):
        rb = seen[sid]
        if rb.ground_nap is None or rb.build_year is None:
            continue
        patches.append(dem.GroundPatch(sid, rb.footprint, rb.ground_nap, rb.build_year))
    return tuple(patches)


def fetch_terrain(area: Area) -> None:
    doc: CityTerrainFile
    if area.city == "hyderabad":
        doc, report = glo30.build_terrain(area, os.path.join(_city.raw_dir(area.city), "glo30"), TODAY)
    else:
        raw = os.path.join(_city.raw_dir(area.city), "ahn")
        patches = post_ahn4_patches(area)
        print(f"post-AHN4 buildings whose DTM is patched: {len(patches)} {[p.src_id[-8:] for p in patches]}")
        doc, report = dem.build_terrain(area, raw, TODAY, patches)
    write_json(out_path(area, "terrain"), doc)
    print(f"\nwrote {out_path(area, 'terrain')}")
    for line in report:
        print("  " + line)


# ── context ────────────────────────────────────────────────────────────────

def fetch_context(area: Area) -> None:
    raw = os.path.join(_city.raw_dir(area.city), "overture")
    if area.city in ARCHIVE_CITIES:
        clips = ovt.clip_archive(area, raw, os.path.join(raw, area.id))
        for c in clips:
            print(f"  {c.name:<8} clipped {c.rows:,} features from the archive"
                  + (f" (sha256 {c.source_sha256[:12]} verified)" if c.source_sha256 else " (theme not archived: empty)"))
        doc, st = ovt.build_context(area, os.path.join(raw, area.id), source=ovt.SOURCE_ARCHIVE,
                                    archive={c.name: c.source_sha256 for c in clips if c.source_sha256})
    else:
        ovt.download_context(area, raw)
        doc, st = ovt.build_context(area, raw)
    problems = ovt.validate_context_file(area, doc)
    assert not problems, problems
    write_json(out_path(area, "context"), doc)
    print(f"\nwrote {out_path(area, 'context')} ({os.path.getsize(out_path(area, 'context')) / 1e6:.2f} MB)")
    print(f"  Overture {area.release()}; raw features read {st.scanned}")
    print(f"  water polygons {st.water_polygons}   water lines {st.water_lines} (covered {st.water_lines_covered})")
    print(f"  green polygons {st.green_polygons}   road segments {st.road_segments}")
    print(f"  major roads (primary+secondary) {st.road_major} = {st.major_share:.1%}   "
          f"(Kolkata 2.5-9.0 %, Bengaluru 3.7-13.7 %)")


# ── canopy ─────────────────────────────────────────────────────────────────

def read_doc(area: Area, layer: str) -> object:
    path = out_path(area, layer)
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: run --layer {layer} first (canopy drops trees inside buildings and roads)")
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def fetch_canopy(area: Area) -> None:
    ctx = cast(_city.CityContextFile, read_doc(area, "context"))
    bdoc = cast(CityBuildingsFile, read_doc(area, "buildings"))
    doc, path = canopy.build_canopy(area, ctx, bdoc, vrt_dir=os.path.join(_city.raw_dir(area.city), "chm"))
    write_json(out_path(area, "canopy"), doc)
    print(f"\nwrote {out_path(area, 'canopy')} ({os.path.getsize(out_path(area, 'canopy')) / 1e6:.2f} MB)")
    print(f"  CHM tile {path}")
    print(f"  cover >= {doc['coverThresholdM']:.0f} m at ~1 m: {doc['coverFrac']:.1%}")
    print(f"  candidates {doc['candidates']}  dropped in roads {doc['droppedInRoads']}  "
          f"dropped in buildings {doc['droppedInBuildings']}  kept {doc['count']}")
    mix: dict[str, int] = {}
    for t in doc["trees"]:
        mix[t["species"]] = mix.get(t["species"], 0) + 1
    print(f"  species {dict(sorted(mix.items()))}")


# ── self-test (offline) ────────────────────────────────────────────────────

def validate_buildings_file(area: Area, doc: CityBuildingsFile) -> list[str]:
    """Contract checks on a written buildings file: shape, h >= 0, every p inside the box + 50 m (Hyderabad: + 150 m)."""
    bad: list[str] = []
    hyd = area.city == "hyderabad"
    allowed = ("published", "floors", "ob25d", "ob25d-unverified", "fill") if hyd else ("3dbag-p70", "3dbag-p70-ahn4-ground", "fill")
    # A footprint is clipped by centroid, so a long building on the edge reaches past the square (Hyderabad: one runs 63 m over).
    lim = area.size_m / 2.0 + (150.0 if hyd else 50.0)
    if doc["count"] != len(doc["b"]):
        bad.append(f"count {doc['count']} != len(b) {len(doc['b'])}")
    for i, b in enumerate(doc["b"]):
        if len(b["p"]) < 6 or len(b["p"]) % 2:
            bad.append(f"row {i}: ring has {len(b['p'])} numbers")
            break
        if len(b["lonlat"]) * 2 != len(b["p"]):
            bad.append(f"row {i}: lonlat and p disagree in length")
            break
        if b["h"] < 0:
            bad.append(f"row {i}: h {b['h']} < 0")
            break
        if max(abs(v) for v in b["p"]) > lim:
            bad.append(f"row {i}: vertex outside +-{lim:.0f} m")
            break
        if b["hSource"] not in allowed:
            bad.append(f"row {i}: hSource {b['hSource']}")
            break
        if hyd and (("hb" in b) != (b["hSource"] == "ob25d") or ("hRef" in b) != (b["hSource"] in ("published", "floors"))):
            bad.append(f"row {i}: hb / hRef do not match hSource {b['hSource']}")
            break
        if "hb" in b and not 0.0 <= b["hb"][0] <= b["h"] <= b["hb"][1]:
            bad.append(f"row {i}: band {b['hb']} does not bracket h {b['h']} from 0")
            break
    if sum(doc["heightTiers"].values()) != doc["count"]:
        bad.append("heightTiers do not sum to count")
    if hyd and list(doc["heightTiers"]) != list(obh.HEIGHT_TIERS):
        bad.append(f"heightTiers keys {list(doc['heightTiers'])} are not the ladder {list(obh.HEIGHT_TIERS)}")
    if hyd and sum(1 for b in doc["b"] if b["hSource"] == "fill") != doc["heightTiers"].get("fill"):
        bad.append("heightTiers.fill does not match the rows")
    return bad


def self_test() -> None:
    import numpy as np
    import shapely
    from shapely.geometry import Polygon

    area = _city.AREAS["canal-ring"]
    tr, op_desc, op_acc = bag.rd_transformer()
    assert op_acc <= 1.0, f"RD->WGS84 operation {op_desc!r} is coarser than 1 m ({op_acc})"

    # GeoPackage blob decoder: with and without an envelope, and a refusal of a non-GP blob.
    sq = Polygon([(120800, 486300), (120810, 486300), (120810, 486310), (120800, 486310)])
    wkb = shapely.to_wkb(sq)
    for env_ind, env_len in ((0, 0), (1, 32), (3, 48)):
        blob = b"GP" + bytes([0, 1 | (env_ind << 1)]) + (28992).to_bytes(4, "little") + b"\0" * env_len + wkb
        assert bag.gpkg_geometry(blob).equals(sq)
    try:
        bag.gpkg_geometry(b"XX" + b"\0" * 20)
    except ValueError:
        pass
    else:
        raise AssertionError("a non-GP blob must be refused")

    # Height rule: ordinary, insufficient point cloud, missing ground.
    part = bag.Part(0, sq, 10.5)
    def mk(ground: float | None, insufficient: bool) -> bag.RawBuilding:
        return bag.RawBuilding("x", sq, (part,), ground, True, insufficient, "ahn5", 2023)

    assert bag._roof_height(mk(0.5, False), part) == (10.0, "3dbag-p70")
    assert bag._roof_height(mk(0.5, True), part) == (2.5, "fill")
    assert bag._roof_height(mk(None, False), part) == (2.5, "fill")
    assert bag._roof_height(mk(0.5, False), None) == (2.5, "fill")

    # A square 10 m building at the RD image of the area centre, through the whole row path.
    cx, cy = _city.transformer_to_local_crs(area).transform(area.centre.lon, area.centre.lat)
    near = Polygon([(cx + 100, cy + 100), (cx + 112, cy + 100), (cx + 112, cy + 108), (cx + 100, cy + 108)])
    b = bag.RawBuilding("NL.IMBAG.Pand.test", near, (bag.Part(0, near, 9.5),), 0.5, True, False, "ahn5", 2023)
    rows, stats, mix = bag.build_rows(area, iter([b, b]))        # the duplicate must be dropped
    assert stats.raw_buildings == 1 and stats.rows == 1 and mix == {"ahn5-2023": 1}, stats
    r = rows[0]
    assert r["h"] == 9.0 and r["hSource"] == "3dbag-p70" and r["quality"] is True
    xs, ys = r["p"][0::2], r["p"][1::2]
    assert 12.0 - 1e-6 <= (max(xs) - min(xs)) <= 12.0 + 0.2 and 8.0 - 0.2 <= (max(ys) - min(ys)) <= 8.0 + 0.2, (xs, ys)
    # NORTH CHECK: the building was 100 m NORTH (and east) of the centre in RD; the local frame must agree.
    assert 90 < sum(ys) / len(ys) < 112 and 90 < sum(xs) / len(xs) < 115, (sum(xs) / 4, sum(ys) / 4)
    # G2 in miniature: each vertex's own lonlat reproduces p to < 0.05 m.
    for k, (lon, lat) in enumerate(r["lonlat"]):
        x, y = _city.to_local(area, lon, lat)
        assert abs(x - r["p"][2 * k]) < 0.05 and abs(y - r["p"][2 * k + 1]) < 0.05
    assert _city.ring_area(r["p"]) > 90.0

    # A footprint whose vertices carry Z (some tiles do) must give the same row as the 2-D one.
    near_z = Polygon([(x, y, 1.0) for x, y in near.exterior.coords])
    rz, _, _ = bag.build_rows(area, iter([bag.RawBuilding("z", near_z, (bag.Part(0, near, 9.5),), 0.5, True, False, "ahn5", 2023)]))
    assert rz[0]["p"] == r["p"], "a 3-D footprint changed the row"

    # A two-part building splits into two rows with their own heights; outside-the-square is clipped out.
    left = Polygon([(cx + 100, cy + 100), (cx + 106, cy + 100), (cx + 106, cy + 108), (cx + 100, cy + 108)])
    right = Polygon([(cx + 106, cy + 100), (cx + 112, cy + 100), (cx + 112, cy + 108), (cx + 106, cy + 108)])
    two = bag.RawBuilding("NL.IMBAG.Pand.two", near, (bag.Part(0, left, 5.5), bag.Part(1, right, 20.5)),
                          0.5, True, False, "ahn5", 2023)
    far = Polygon([(cx + 5000, cy), (cx + 5010, cy), (cx + 5010, cy + 10), (cx + 5000, cy + 10)])
    out = bag.RawBuilding("NL.IMBAG.Pand.far", far, (bag.Part(0, far, 9.5),), 0.5, True, False, "ahn5", 2023)
    rows2, st2, _ = bag.build_rows(area, iter([two, out]))
    assert st2.inside_square == 1 and st2.multipart_buildings == 1 and sorted(x["h"] for x in rows2) == [5.0, 20.0], st2

    # An invalid (bow-tie) part ring makes GEOS raise on the intersection; the row is rebuilt on repaired copies and the repair is counted.
    bow = Polygon([(cx + 100, cy + 100), (cx + 112, cy + 108), (cx + 112, cy + 100), (cx + 100, cy + 108)])
    tie = bag.RawBuilding("NL.IMBAG.Pand.tie", near, (bag.Part(0, bow, 5.5), bag.Part(1, right, 20.5)), 0.5, True, False, "ahn5", 2023)
    rows3, st3, _ = bag.build_rows(area, iter([tie]))
    assert st3.invalid_repaired >= 1 and st3.rows >= 1 and rows3, st3
    # The committed file, when present, passes its own contract.
    path = out_path(area, "buildings")
    note = "no committed buildings file yet"
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as fh:
            doc = cast(CityBuildingsFile, json.load(fh))
        problems = validate_buildings_file(area, doc)
        assert not problems, problems
        note = f"{doc['count']} buildings in the committed file satisfy the contract"
    tpath = out_path(area, "terrain")
    if os.path.isfile(tpath):
        with open(tpath, encoding="utf-8") as fh:
            tdoc = cast(CityTerrainFile, json.load(fh))
        problems = dem.validate_terrain_file(area, tdoc)
        assert not problems, problems
        note += f"; terrain file n={tdoc['n']} satisfies the contract"
    cpath = out_path(area, "context")
    if os.path.isfile(cpath):
        with open(cpath, encoding="utf-8") as fh:
            cdoc = cast(_city.CityContextFile, json.load(fh))
        problems = ovt.validate_context_file(area, cdoc)
        assert not problems, problems
        note += f"; context file ({len(cdoc['water'])} water, {len(cdoc['green'])} green, {len(cdoc['roads'])} roads) satisfies the contract"
    # Hyderabad's committed files, when present, pass their own contracts (terrain by `_src_glo30`, context by `_src_overture`, buildings above).
    for ha in (a for a in _city.AREAS.values() if a.city == "hyderabad"):
        hp = out_path(ha, "terrain")
        if os.path.isfile(hp):
            with open(hp, encoding="utf-8") as fh:
                problems = glo30.validate_terrain_file(ha, cast(CityTerrainFile, json.load(fh)))
            assert not problems, (ha.id, problems)
        hp = out_path(ha, "buildings")
        if os.path.isfile(hp):
            with open(hp, encoding="utf-8") as fh:
                problems = validate_buildings_file(ha, cast(CityBuildingsFile, json.load(fh)))
            assert not problems, (ha.id, problems)
        hp = out_path(ha, "context")
        if os.path.isfile(hp):
            with open(hp, encoding="utf-8") as fh:
                problems = ovt.validate_context_file(ha, cast(_city.CityContextFile, json.load(fh)))
            assert not problems, (ha.id, problems)
    bag.self_test()
    dem.self_test()
    glo30.self_test()
    ovt.self_test()
    obh.self_test()
    canopy.self_test()
    print(f"fetch-city self-test: ok ({note}); RD->WGS84 '{op_desc}' accuracy {op_acc:g} m")


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description="Fetch one area of a city after Bengaluru.")
    ap.add_argument("--self-test", action="store_true", help="offline checks; no network, no cache needed")
    ap.add_argument("--city", choices=["amsterdam", "hyderabad"], help="city id")
    ap.add_argument("--layer", default="all", help=f"one of {', '.join(LAYERS)}, all, or a comma list (run in the fixed order {' > '.join(LAYERS)})")
    ap.add_argument("--area", help="area id (default: every area of the city)")
    args = ap.parse_args(argv)
    if args.self_test:
        self_test()
        return 0
    if not args.city:
        ap.error("--city is required (or use --self-test)")
    areas = [a for a in _city.AREAS.values() if a.city == args.city and (args.area in (None, a.id))]
    if not areas:
        ap.error(f"no area {args.area!r} in city {args.city!r}")
    asked = set(LAYERS) if args.layer == "all" else set(args.layer.split(","))
    if asked - set(LAYERS):
        ap.error(f"unknown layer(s) {sorted(asked - set(LAYERS))}; choose from {', '.join(LAYERS)}, all")
    for a in areas:
        if "buildings" in asked:
            fetch_buildings(a)
        if "terrain" in asked:
            fetch_terrain(a)
        if "context" in asked:
            fetch_context(a)
        if "canopy" in asked:
            fetch_canopy(a)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
