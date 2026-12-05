#!/usr/bin/env python3
"""Derive OBOS's national land-boundary layer from Natural Earth's India point-of-view countries.

    python3 scripts/build-india-pov-boundaries.py --ne <ne_10m_admin_0_countries_ind.zip>   # (re)generate
    python3 scripts/build-india-pov-boundaries.py --check                                   # offline guard (test:py)
    python3 scripts/build-india-pov-boundaries.py --self-test                               # the guard catches a bad line

WHY THIS EXISTS. India's Criminal Law (Amendment) Act 1961 s.2(2) penalises publishing a map of India that does not
conform to the Survey of India. The rule here is that every map OBOS publishes draws its country lines from Natural
Earth's India-POV layer, `ne_10m_admin_0_countries_ind`, and never from OSM/OpenMapTiles de facto lines, which run the
LoC and the LAC across India's official territory (about 1,860 km, measured 2026-12-06). The basemap styles therefore
have their country-boundary layers hidden (src/scripts/climate-engine/basemap-boundaries.ts) and the map draws THIS
file instead.

THE RECIPE. For every pair of NE polygons whose outlines touch, take the shared edge (outline of A intersected with
outline of B), union all shared edges, and `line_merge` them. An outline segment with no neighbour is coastline and is
dropped, so the output is land boundaries only. NE's polygons share their vertices exactly, so no snapping tolerance is
needed (a 1e-5 degree buffer was tried and gave the identical total length, 50x slower).

TWO RESOLUTIONS, ONE FILE. Inside the South Asia window (where the three Indian cities and Hyderabad live, and where the
boundary matters legally) lines are simplified to 0.003 deg (~330 m); the rest of the world, kept so Amsterdam does not
lose its borders when the OSM lines are hidden, to 0.015 deg (~1.7 km). Budget: 150 KB gzipped.

PROVENANCE. NE is public domain ("Made with Natural Earth"). The input zip's sha256 is pinned below and written into the
output's `obos:source`. The India polygon alone is vendored beside the output (data/basemap/) so that `--check` can run
in CI with no download.
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import os
import sys
import tempfile
import zipfile
from dataclasses import dataclass
from typing import Final, Literal, NamedTuple, TypedDict, cast

import shapefile
from pyproj import Transformer
from shapely import STRtree, set_precision
from shapely.geometry import LineString, MultiLineString, Point, box, mapping, shape
from shapely.geometry.base import BaseGeometry
from shapely.ops import linemerge, transform, unary_union

HERE: Final = os.path.dirname(os.path.abspath(__file__))
ROOT: Final = os.path.join(HERE, "..")
OUT_PATH: Final = os.path.join(ROOT, "public", "heat-map", "basemap", "india-pov-land-boundaries.geojson")
IND_PATH: Final = os.path.join(ROOT, "data", "basemap", "ne-india-pov-ind-polygon.geojson")

#: The one input this file is derived from. A different zip is refused, not warned about.
NE_ZIP_SHA256: Final = "36a54ee97a509325e98eb44fd91bc7e53b0c5139cf10039918042bbd64102192"
NE_ZIP_NAME: Final = "ne_10m_admin_0_countries_ind.zip"
NE_SOURCE_URL: Final = "https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_0_countries_ind.zip"

GZIP_BUDGET_BYTES: Final = 150 * 1024
#: west, south, east, north. Generous: Pakistan to Myanmar, Sri Lanka to Tajikistan.
SOUTH_ASIA: Final = (60.0, 5.0, 100.0, 40.0)
TOL_SOUTH_ASIA_DEG: Final = 0.003
TOL_WORLD_DEG: Final = 0.015
DECIMALS_SOUTH_ASIA: Final = 4
DECIMALS_WORLD: Final = 3
#: The data guard: no drawn segment may lie deeper inside India's official polygon than this.
INSIDE_LIMIT_M: Final = 1000.0
#: Survey-of-India territory the guard also requires to be INSIDE the source polygon (lon, lat, name).
MUST_BE_INSIDE_IND: Final = (
    (79.3, 35.0, "Aksai Chin"),
    (74.3, 35.9, "Gilgit"),
    (73.47, 34.37, "Muzaffarabad"),
    (91.86, 27.59, "Tawang"),
    (76.50, 36.00, "Shaksgam"),
)
#: India NSF LCC, metres: the CRS the p0 audit measured in.
METRIC_CRS: Final = 7755
#: The vendored India polygon is snapped to 1e-6 deg (~0.1 m): NE's own digitising error is metres, and it halves the file.
IND_GRID_DEG: Final = 1e-6

Lonlat = tuple[float, float]
Mode = Literal["generate", "check", "self-test"]


class Source(TypedDict):
    name: str
    url: str
    sha256: str
    licence: str


class Meta(TypedDict):
    source: Source
    recipe: str
    simplify_deg: dict[str, float]
    south_asia_window: list[float]
    generator: str


@dataclass(frozen=True)
class Country:
    a3: str
    geom: BaseGeometry


class Violation(NamedTuple):
    what: str
    metres: float


# ── reading the Natural Earth zip ───────────────────────────────────────────────────────────────────────────

def sha256_of(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for block in iter(lambda: fh.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def read_countries(zip_path: str) -> tuple[Country, ...]:
    """Every NE polygon, keyed by ADM0_A3. Extracted into a fresh temp dir; pyshp reads the loose files."""
    with tempfile.TemporaryDirectory(prefix="ne-ind-") as tmp, zipfile.ZipFile(zip_path) as zf:
        stem = NE_ZIP_NAME.removesuffix(".zip")
        for ext in ("shp", "shx", "dbf"):
            member = f"{stem}.{ext}"
            with zf.open(member) as src, open(os.path.join(tmp, member), "wb") as dst:
                dst.write(src.read())
        reader = shapefile.Reader(os.path.join(tmp, stem))
        names = [str(f[0]) for f in reader.fields[1:]]
        out: list[Country] = []
        for sr in reader.iterShapeRecords():
            rec = dict(zip(names, sr.record))
            geom = shape(sr.shape.__geo_interface__)
            if not geom.is_valid:
                geom = geom.buffer(0)
            out.append(Country(str(rec["ADM0_A3"]), geom))
        reader.close()
    return tuple(out)


# ── the recipe ──────────────────────────────────────────────────────────────────────────────────────────────

def shared_edges(countries: tuple[Country, ...]) -> list[LineString]:
    """Outline segments shared by two polygons (land boundaries); a segment with no neighbour is coastline."""
    outlines = [c.geom.boundary for c in countries]
    tree = STRtree(outlines)
    found: list[BaseGeometry] = []
    for i, a in enumerate(outlines):
        for j in tree.query(a):
            if int(j) <= i:
                continue
            both = a.intersection(outlines[int(j)])
            if both.is_empty:
                continue
            found.append(both)
    lines: list[LineString] = []
    for g in found:
        for part in getattr(g, "geoms", [g]):
            if isinstance(part, LineString) and part.length > 0:
                lines.append(part)
    return lines


def merge_lines(lines: list[LineString]) -> list[LineString]:
    merged = linemerge(MultiLineString(_flat(unary_union(lines))))
    return _flat(merged)


def _flat(g: BaseGeometry) -> list[LineString]:
    parts = list(getattr(g, "geoms", [g]))
    return [p for p in parts if isinstance(p, LineString) and p.length > 0]


def _round(line: LineString, tol: float, decimals: int) -> list[Lonlat]:
    simple = line.simplify(tol, preserve_topology=True)
    pts: list[Lonlat] = []
    for x, y in simple.coords:
        p = (round(float(x), decimals), round(float(y), decimals))
        if not pts or pts[-1] != p:
            pts.append(p)
    return pts


def tiered(lines: list[LineString]) -> list[list[Lonlat]]:
    """South Asia at TOL_SOUTH_ASIA_DEG, the rest of the world at TOL_WORLD_DEG. The two halves meet at the window edge."""
    window = box(*SOUTH_ASIA)
    whole = unary_union(lines)
    inside = _flat(whole.intersection(window))
    outside = _flat(whole.difference(window))
    out = [_round(g, TOL_SOUTH_ASIA_DEG, DECIMALS_SOUTH_ASIA) for g in inside]
    out += [_round(g, TOL_WORLD_DEG, DECIMALS_WORLD) for g in outside]
    return [p for p in out if len(p) >= 2]


def coastline_segments(lines: list[list[Lonlat]], countries: tuple[Country, ...]) -> list[Lonlat]:
    """Midpoints of output segments that do not touch TWO country polygons, i.e. coastline (or stray) segments. A land
    boundary touches both its sides; the tolerance is the simplification tolerance of the segment's tier, doubled."""
    polys = [c.geom for c in countries]
    tree = STRtree(polys)
    window = box(*SOUTH_ASIA)
    bad: list[Lonlat] = []
    for line in lines:
        for (x0, y0), (x1, y1) in zip(line, line[1:]):
            mid = Point((x0 + x1) / 2, (y0 + y1) / 2)
            tol = 2 * (TOL_SOUTH_ASIA_DEG if window.contains(mid) else TOL_WORLD_DEG)
            near = sum(1 for k in tree.query(mid.buffer(tol)) if polys[int(k)].distance(mid) <= tol)
            if near < 2:
                bad.append((round(mid.x, 3), round(mid.y, 3)))
    return bad


def feature_collection(lines: list[list[Lonlat]], sha256: str) -> dict[str, object]:
    meta: Meta = {
        "source": {
            "name": "Natural Earth ne_10m_admin_0_countries_ind (India point of view)",
            "url": NE_SOURCE_URL,
            "sha256": sha256,
            "licence": "Public domain. Made with Natural Earth.",
        },
        "recipe": "shared edges of NE polygon outlines (coastline dropped), unary_union, line_merge, simplify",
        "simplify_deg": {"south_asia": TOL_SOUTH_ASIA_DEG, "world": TOL_WORLD_DEG},
        "south_asia_window": list(SOUTH_ASIA),
        "generator": "scripts/build-india-pov-boundaries.py",
    }
    return {
        "type": "FeatureCollection",
        "obos:meta": meta,
        "features": [{
            "type": "Feature",
            "properties": {"kind": "land-boundary"},
            "geometry": {"type": "MultiLineString", "coordinates": [[list(p) for p in line] for line in lines]},
        }],
    }


def dumps(obj: object) -> str:
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=True) + "\n"


# ── the guard ───────────────────────────────────────────────────────────────────────────────────────────────

def to_metric(g: BaseGeometry) -> BaseGeometry:
    tr = Transformer.from_crs(4326, METRIC_CRS, always_xy=True)
    return transform(tr.transform, g)


def load_geojson_geometry(path: str) -> BaseGeometry:
    with open(path, encoding="utf-8") as fh:
        gj = cast(dict[str, object], json.load(fh))
    feats = cast(list[dict[str, object]], gj["features"])
    return shape(cast(dict[str, object], feats[0]["geometry"]))


def violations(lines: BaseGeometry, india: BaseGeometry) -> list[Violation]:
    """Everything wrong with `lines` against the India polygon: length drawn deeper than INSIDE_LIMIT_M inside it,
    and any must-be-inside point that the polygon does not contain."""
    bad: list[Violation] = []
    for lon, lat, name in MUST_BE_INSIDE_IND:
        if not india.contains(Point(lon, lat)):
            bad.append(Violation(f"{name} ({lon}, {lat}) is not inside the India-POV polygon", 0.0))
    deep = to_metric(india).buffer(-INSIDE_LIMIT_M)
    inside_m = to_metric(lines).intersection(deep).length
    if inside_m > 50.0:  # 50 m of slack: simplification noise on a line that runs along the polygon's own edge
        bad.append(Violation("drawn line lies deeper than 1 km inside the India-POV polygon", inside_m))
    return bad


def check() -> int:
    india = load_geojson_geometry(IND_PATH)
    with open(OUT_PATH, encoding="utf-8") as fh:
        text = fh.read()
    doc = cast(dict[str, object], json.loads(text))
    meta = cast(Meta, doc["obos:meta"])
    failures: list[str] = []
    if meta["source"]["sha256"] != NE_ZIP_SHA256:
        failures.append(f"output was not derived from the pinned NE zip ({meta['source']['sha256'][:8]}...)")
    gz = len(gzip.compress(text.encode(), 9))
    if gz > GZIP_BUDGET_BYTES:
        failures.append(f"output is {gz:,} B gzipped, over the {GZIP_BUDGET_BYTES:,} B budget")
    lines = load_geojson_geometry(OUT_PATH)
    if len(_flat(lines)) < 200:
        failures.append(f"output has only {len(_flat(lines))} lines; the world has hundreds of land borders")
    failures += [f"{v.what} ({v.metres:,.0f} m)" if v.metres else v.what for v in violations(lines, india)]
    for f in failures:
        print(f"  FAIL  {f}", file=sys.stderr)
    if failures:
        return 1
    print(f"  ok  india-pov-land-boundaries: {len(_flat(lines))} lines, {gz / 1024:.0f} KB gz, "
          f"no line >{INSIDE_LIMIT_M:.0f} m inside the India-POV polygon, 5/5 Survey-of-India points inside")
    return 0


def self_test() -> int:
    """The guard must fail on the exact defect it exists for: a de facto line drawn across Indian territory."""
    india = load_geojson_geometry(IND_PATH)
    loc = LineString([(73.0, 34.2), (74.0, 34.6), (75.5, 34.9), (77.0, 35.3)])  # through Gilgit-Baltistan, inside IND
    if not any("deeper than 1 km" in v.what for v in violations(loc, india)):
        print("  FAIL  guard did not flag a line through Gilgit-Baltistan", file=sys.stderr)
        return 1
    far = LineString([(88.0, 22.0), (92.0, 22.5)])  # Kolkata to Bangladesh: well inside India for a stretch
    if not violations(far, india):
        print("  FAIL  guard did not flag a line through West Bengal", file=sys.stderr)
        return 1
    print("  ok  guard flags de facto lines inside India-POV")
    return 0


# ── generate ────────────────────────────────────────────────────────────────────────────────────────────────

def generate(zip_path: str) -> int:
    got = sha256_of(zip_path)
    if got != NE_ZIP_SHA256:
        print(f"  refusing {zip_path}: sha256 {got} is not the pinned {NE_ZIP_SHA256}", file=sys.stderr)
        return 2
    countries = read_countries(zip_path)
    india = next(c for c in countries if c.a3 == "IND")
    lines = tiered(merge_lines(shared_edges(countries)))
    coast = coastline_segments(lines, countries)
    if coast:   # the national-line layer is land boundaries only; a coastline segment means the recipe broke
        print(f"  FAIL  {len(coast)} segment(s) touch fewer than two countries (coastline), e.g. {coast[:5]}", file=sys.stderr)
        return 1
    text = dumps(feature_collection(lines, got))
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as fh:
        fh.write(text)
    # The India polygon alone, at full NE precision, so the CI guard needs no download.
    ind_doc = {"type": "FeatureCollection", "features": [{
        "type": "Feature", "properties": {"ADM0_A3": "IND", "obos:source-sha256": got},
        "geometry": mapping(set_precision(india.geom, IND_GRID_DEG))}]}
    os.makedirs(os.path.dirname(IND_PATH), exist_ok=True)
    with open(IND_PATH, "w", encoding="utf-8") as fh:
        fh.write(dumps(ind_doc))
    gz = len(gzip.compress(text.encode(), 9))
    print(f"  wrote {OUT_PATH.replace(os.path.abspath(ROOT) + os.sep, '')}: {len(lines)} lines, "
          f"{len(text):,} B raw, {gz:,} B gz")
    return check()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ne", help=f"path to {NE_ZIP_NAME} (sha256 is pinned)")
    ap.add_argument("--check", action="store_true", help="verify the committed output against the committed India polygon")
    ap.add_argument("--self-test", action="store_true", help="prove the guard flags a line across Indian territory")
    args = ap.parse_args()
    mode: Mode = "self-test" if args.self_test else "check" if args.check else "generate"
    if mode == "self-test":
        return self_test()
    if mode == "check":
        return check()
    if not args.ne:
        ap.error("--ne is required to generate")
    return generate(cast(str, args.ne))


if __name__ == "__main__":
    sys.exit(main())
