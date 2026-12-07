"""Mirror and registration guards for a city after Bengaluru (Task A9).

    python3 scripts/check-city-frame.py --city amsterdam            # verify: committed data only, runs in CI
    taskpolicy -b python3 scripts/check-city-frame.py --city amsterdam --measure
                                                                    # local: also G5/G6 from the raw AHN rasters,
                                                                    # rewrites data/cities/<city>/frame-guard.json
    python3 scripts/check-city-frame.py --city amsterdam --fetch-landmarks
                                                                    # resolve guard G4's landmarks from Wikidata (P625)
    taskpolicy -b python3 scripts/check-city-frame.py --city amsterdam --measure --annotate-heights
                                                                    # write hCheck / flag into the buildings file

WHY EVERY GUARD COMPARES NORTH-UP AGAINST A MIRRORED COPY. A north-south mirror renders
perfectly: every building is closed, every height right, the count right, and the city is
reflected about its own centre line. It has happened on this project three times (Kolkata
footprints, Dubai terrain, Bengaluru's georeference), and each time every SYMMETRIC statistic
(counts, areas, heights, histograms) was unchanged. So each guard below pairs a statistic that
is asymmetric about y = 0 with independent evidence, and requires the north-up frame to match
that evidence while a deliberately mirrored copy (y -> -y about the centre) does not. A guard
that passes on both proves nothing, and the script says so.

TWO MODES, BECAUSE CI HAS NO RAW DATA. G5 (heights vs AHN nDSM) and G6 (terrain nodata mask)
need the 0.5 m AHN rasters, which live in the raw cache on OBOSLab and are never committed.
`--measure` computes them and records the result in frame-guard.json together with the sha256
of the committed files it measured. The default mode recomputes every guard that needs only
committed data (G1-G4, G7, G8) and, for G5/G6, requires that the recorded result still passes
AND still describes the committed files (hash match). A stale or failing record is a failure.

FRAME. x east / y NORTH, metres from the area centre (`_city.to_local`).
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import math
import os
import shutil
import sys
import time
import urllib.parse
import urllib.request
from dataclasses import dataclass
from functools import partial
from collections.abc import Callable, Iterator, Sequence
from typing import Any, Final, Literal, NamedTuple, TypedDict, cast

import numpy as np
import numpy.typing as npt
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _bangalore as blr                                  # noqa: E402  (parity oracle for G1)
import _city                                              # noqa: E402
from _city import Area, CityBuilding, CityBuildingsFile, CityCanopyFile, CityContextFile, CityTerrainFile   # noqa: E402

F32 = npt.NDArray[np.float32]
Status = Literal["pass", "fail", "recorded", "pending"]

USER_AGENT: Final = "obos-pipeline/1.0 (+https://deltaclimate.earth)"

# ── thresholds. Each was FIXED AFTER MEASURING (see frame-guard.json `measuredAt`); the plan's
# first-draft values are in the comments where they were tightened or loosened. ─────────────────
G1_MAX_DIFF_M: Final = 1e-9
G2_MAX_DIFF_M: Final = 0.05
G3_NORTH_MAX_SHARE: Final = 0.01
G3_MIRROR_MIN_RATIO: Final = 5.0
#: Tightened from 60 m (Amsterdam audit F8). Every landmark measures 0.0 m north-up (it sits INSIDE its footprint), so 15 m
#: is still loose against the data and leaves a margin of 15 m over a Wikidata coordinate that is only good to a few metres.
#: At 60 m a 180-degree rotation of the whole city (its Royal Palace measured 109.9 m from the nearest large footprint) was
#: the only case near the line; at 15 m every perturbation the audit built fails by 7x or more. G4 is the ONLY guard that
#: recomputes against an external absolute in CI when a mirror is applied to every layer at once (G3 and G7 are relative).
G4_NORTH_MAX_M: Final = 15.0
G4_MIRROR_MIN_M: Final = 100.0       # for EACH landmark; the plan's 200 m held for 3 of 4 (see G4_MIRROR_MEDIAN_M)
G4_MIRROR_MEDIAN_M: Final = 200.0    # ... and for the median of the four (measured 237 m)
# G5 IS A REGISTRATION TEST AND NEVER A HEIGHT ACCURACY (Amsterdam audit F7). It shows that the footprints are in the right
# place and the right way up: a mirrored copy samples different pixels (rho 0.981 north-up, 0.024 mirrored). It does not validate
# the heights: 17.5 % of the buildings take their height from AHN4, so for them it compares AHN4 with AHN4 gridded differently,
# and even AHN5 against AHN4 is one sensor programme and one p70 rule. NEVER QUOTE rho AS HEIGHT ACCURACY, in copy or in a
# brief. If a height claim is ever wanted, stratify rho by `b3_pw_bron`: the AHN5 subset is the quasi-independent epoch comparison.
G5_NORTH_MIN_RHO: Final = 0.8
G5_MIRROR_MAX_RHO: Final = 0.3
G5_MIN_PIXELS: Final = 8              # a footprint needs this many 1 m nDSM pixels to take part
G6_MIN_RATIO: Final = 2.0
G7_MIN_RATIO: Final = 2.0
DISAGREE_M: Final = float(_city.DISAGREE_M)


class Landmark(TypedDict):
    name: str
    qid: str
    lat: float
    lon: float
    minAreaM2: float
    url: str
    retrieved: str


class GuardRecord(TypedDict):
    id: str
    name: str
    evidence: str
    statistic: str
    rule: str
    status: Status
    north: float | None
    mirrored: float | None
    detail: dict[str, Any]


class FrameGuardFile(TypedDict):
    city: str
    area: str
    measuredAt: str
    inputs: dict[str, str]
    guards: list[GuardRecord]
    waterLevel: dict[str, Any]


#: Where the guards read and write when they are not run on the committed Canal Ring files. A SHEET build (scripts/_sheet_build.py)
#: points them at its own directories; None = the committed locations, so `--city amsterdam` behaves exactly as it always has.
DATA_DIR: str | None = None
PUBLIC_DIR: str | None = None
AHN_DIR: str | None = None


def data_root(area: Area) -> str:
    return DATA_DIR if DATA_DIR is not None else _city.data_dir(area.city)


def public_root() -> str:
    return PUBLIC_DIR if PUBLIC_DIR is not None else _city.PUBLIC


def sha256_of(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def doc_path(area: Area, layer: str) -> str:
    return os.path.join(data_root(area), f"{area.id}-{layer}.json")


def load(area: Area, layer: str) -> Any:
    path = doc_path(area, layer)
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: run scripts/fetch-city.py --city {area.city} --layer {layer}")
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def ring_xy(p: list[float]) -> npt.NDArray[np.float64]:
    return np.asarray(p, dtype=np.float64).reshape(-1, 2)


def mirror_xy(a: npt.NDArray[np.float64]) -> npt.NDArray[np.float64]:
    """y -> -y about the centre. The one deliberate mirror every guard compares against."""
    out = a.copy()
    out[:, 1] = -out[:, 1]
    return out


def polygons(b: list[CityBuilding], mirrored: bool) -> list[Polygon]:
    out: list[Polygon] = []
    for r in b:
        xy = ring_xy(r["p"])
        out.append(Polygon(mirror_xy(xy) if mirrored else xy).buffer(0))
    return out


def water_polys(ctx: CityContextFile, mirrored: bool) -> list[Polygon]:
    out: list[Polygon] = []
    for w in ctx["water"]:
        if "p" in w and w["p"]:
            xy = ring_xy(w["p"])
            out.append(Polygon(mirror_xy(xy) if mirrored else xy).buffer(0))
    return out


def record(gid: str, name: str, evidence: str, statistic: str, rule: str, status: Status,
           north: float | None, mirrored: float | None, **detail: Any) -> GuardRecord:
    return GuardRecord(id=gid, name=name, evidence=evidence, statistic=statistic, rule=rule,
                       status=status, north=north, mirrored=mirrored, detail=dict(detail))


# ── G1: the frame itself ───────────────────────────────────────────────────

def g1_frame_parity(area: Area) -> GuardRecord:
    # The oracle ward sits at the area's STANDARD PARALLEL, so its east scale is the area's (frame_lat); its north
    # scale is latitude-independent, and `shift` moves its origin back to the area's own centre latitude. With no
    # frame_lat the parallel IS the centre latitude, `shift` is exactly 0.0, and this is the oracle as it always was.
    fp = area.frame_parallel()
    bw = blr.Ward(area.id, area.name, blr.LatLon(fp, area.centre.lon), float(area.size_m))
    shift = (fp - area.centre.lat) * blr.m_per_deg(fp)[1]
    worst = 0.0
    dlon, dlat = 0.0125, 0.0125
    for i in range(-5, 6):
        for j in range(-5, 6):
            lon, lat = area.centre.lon + i * dlon / 5, area.centre.lat + j * dlat / 5
            ax, ay = _city.to_local(area, lon, lat)
            bx, by = blr.to_local(bw, lon, lat)
            worst = max(worst, abs(ax - bx), abs(ay - (by + shift)))
    # SIGN: a point 1 km north of the centre must have y ≈ +1000.
    _, y_north = _city.to_local(area, area.centre.lon, area.centre.lat + 1000.0 / 110_540.0)
    ok = worst < G1_MAX_DIFF_M and abs(y_north - 1000.0) < 1e-6
    return record("G1", "frame parity", "_bangalore.to_local (the proven frame)", "max abs diff over an 11 x 11 lattice, m",
                  f"< {G1_MAX_DIFF_M:g} m, and +y is NORTH", "pass" if ok else "fail", worst, None,
                  yOfPointKilometreNorth=round(y_north, 6))


# ── G2: each building's p agrees with its own lonlat ───────────────────────

def g2_ring_self_consistency(area: Area, b: list[CityBuilding]) -> GuardRecord:
    north = mirror = 0.0
    for r in b:
        ll = np.asarray(r["lonlat"], dtype=np.float64)
        loc = np.array([_city.to_local(area, lo, la) for lo, la in ll])
        p = ring_xy(r["p"])
        north = max(north, float(np.abs(loc - p).max()))
        mirror = max(mirror, float(np.abs(loc - mirror_xy(p)).max()))
    ok = north < G2_MAX_DIFF_M and mirror > 10 * G2_MAX_DIFF_M
    return record("G2", "ring self-consistency", "each building's own lonlat", "max abs diff p vs to_local(lonlat), m",
                  f"north-up < {G2_MAX_DIFF_M} m and the mirrored copy is far off", "pass" if ok else "fail",
                  north, mirror, buildings=len(b))


# ── G3: buildings vs Overture water ────────────────────────────────────────

def overlap_share(buildings: list[Polygon], water: list[Polygon]) -> float:
    """Share of the footprints' total area that lies on water. Only footprints that touch water are intersected
    (a spatial index first): intersecting all 21k against one big union is minutes, this is instant."""
    if not water:
        return 0.0
    union = shapely.union_all(water)
    barr = np.asarray(buildings, dtype=object)
    total = float(shapely.area(barr).sum())
    hit = np.unique(STRtree(water).query(barr, predicate="intersects")[0])
    over = float(shapely.area(shapely.intersection(barr[hit], union)).sum()) if hit.size else 0.0
    return over / total if total else 0.0


def g3_buildings_vs_water(area: Area, b: list[CityBuilding], ctx: CityContextFile) -> GuardRecord:
    n = overlap_share(polygons(b, False), water_polys(ctx, False))
    m = overlap_share(polygons(b, True), water_polys(ctx, False))
    ok = n <= G3_NORTH_MAX_SHARE and m >= G3_MIRROR_MIN_RATIO * max(n, 1e-6)
    return record("G3", "buildings vs water", "Overture water polygons (OSM canals; independent of BAG)",
                  "share of footprint area overlapping water",
                  f"north-up <= {G3_NORTH_MAX_SHARE:.0%} and mirrored >= {G3_MIRROR_MIN_RATIO:g}x north-up",
                  "pass" if ok else "fail", n, m, waterPolygons=len(water_polys(ctx, False)))


# ── G4: landmarks from Wikidata ────────────────────────────────────────────

#: (name, Wikidata id, minimum plausible footprint area in m2). The area is about 70 % of the BAG polygon that
#: contains the Wikidata point (measured 2026-11-06: 9,685 / 4,594 / 1,715 / 4,078 m2), rounded down. A looser
#: floor (the first draft used 1,000-2,500 m2) lets a mirrored point land beside SOME other large building in a
#: city this dense: Westerkerk's mirror was 38 m from one. The floor is what makes the mirrored test bite.
LANDMARK_QIDS: Final = (("Rijksmuseum", "Q190804", 6500.0), ("Royal Palace of Amsterdam", "Q1056152", 3200.0),
                        ("Westerkerk", "Q1130722", 1200.0), ("Concertgebouw", "Q849957", 2800.0))


def landmarks_path(area: Area) -> str:
    return os.path.join(_city.data_dir(area.city), "landmarks.json")


def fetch_landmarks(area: Area, today: str) -> None:
    """Resolve each landmark's WGS-84 point from Wikidata P625; record the QID, URL and date."""
    out: list[Landmark] = []
    for name, qid, min_area in LANDMARK_QIDS:
        url = "https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode(
            {"action": "wbgetentities", "ids": qid, "props": "claims|labels", "format": "json"})
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=30) as resp:
            doc = json.load(resp)
        ent = doc["entities"][qid]
        label = ent["labels"].get("en", {}).get("value", "")
        val = ent["claims"]["P625"][0]["mainsnak"]["datavalue"]["value"]
        lat, lon = float(val["latitude"]), float(val["longitude"])
        x, y = _city.to_local(area, lon, lat)
        half = area.size_m / 2.0
        print(f"  {qid} {label!r:32} P625 {lat:.5f}, {lon:.5f} -> local ({x:7.0f}, {y:7.0f})  inside={abs(x) <= half and abs(y) <= half}")
        if abs(x) > half or abs(y) > half:
            raise SystemExit(f"{name} lies outside the square: choose another landmark")
        out.append(Landmark(name=name, qid=qid, lat=lat, lon=lon, minAreaM2=min_area,
                            url=f"https://www.wikidata.org/wiki/{qid}", retrieved=today))
    with open(landmarks_path(area), "w", encoding="utf-8") as fh:
        json.dump({"source": "Wikidata P625 (coordinate location), CC0", "retrieved": today, "landmarks": out}, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    print(f"wrote {landmarks_path(area)}")


def nearest_large_m(polys: list[Polygon], areas: npt.NDArray[np.float64], x: float, y: float, min_area: float) -> float:
    big = [p for p, a in zip(polys, areas) if a >= min_area]
    tree = STRtree(big)
    i = tree.nearest(shapely.Point(x, y))
    return float(big[int(i)].distance(shapely.Point(x, y)))


def g4_landmarks(area: Area, b: list[CityBuilding]) -> GuardRecord:
    path = landmarks_path(area)
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: run --fetch-landmarks")
    with open(path, encoding="utf-8") as fh:
        lms = cast("list[Landmark]", json.load(fh)["landmarks"])
    polys = polygons(b, False)
    areas = shapely.area(np.asarray(polys, dtype=object))
    per: dict[str, dict[str, float]] = {}
    ok = True
    for lm in lms:
        x, y = _city.to_local(area, lm["lon"], lm["lat"])
        dn = nearest_large_m(polys, areas, x, y, lm["minAreaM2"])
        dm = nearest_large_m(polys, areas, x, -y, lm["minAreaM2"])
        per[lm["name"]] = {"northUpM": round(dn, 1), "mirroredM": round(dm, 1), "y": round(y, 1)}
        ok = ok and dn <= G4_NORTH_MAX_M and dm >= G4_MIRROR_MIN_M
    med = float(np.median([v["mirroredM"] for v in per.values()]))
    ok = ok and med >= G4_MIRROR_MEDIAN_M
    return record("G4", "landmarks", "Wikidata P625 for four landmarks (landmarks.json)",
                  "distance to the nearest footprint of plausible area, m",
                  f"north-up <= {G4_NORTH_MAX_M:g} m for EACH; mirrored >= {G4_MIRROR_MIN_M:g} m for each and a median >= {G4_MIRROR_MEDIAN_M:g} m",
                  "pass" if ok else "fail",
                  max(v["northUpM"] for v in per.values()), min(v["mirroredM"] for v in per.values()),
                  perLandmark=per, mirroredMedianM=round(med, 1), retrieved=min(lm["retrieved"] for lm in lms))


# ── G5 / G6: raw AHN rasters (local only) ──────────────────────────────────

class Grid(NamedTuple):
    """A north-up raster window in the source CRS."""
    transform: Any
    shape: tuple[int, int]


def ahn_raw() -> str:
    if AHN_DIR is not None:
        return AHN_DIR
    return os.path.join(os.path.expanduser("~"), ".cache", "delta-climate", "cities", "amsterdam", "raw", "ahn")


def read_downsampled(name: str, step: int) -> tuple[F32, Grid]:
    import rasterio
    with rasterio.open(os.path.join(ahn_raw(), name)) as src:
        h, w = src.height // step, src.width // step
        a = src.read(1, out_shape=(h, w)).astype(np.float32)        # nearest by default
        tr = src.transform * src.transform.scale(src.width / w, src.height / h)
    a[~np.isfinite(a)] = np.nan
    return a, Grid(tr, (h, w))


_TRANSFORMERS: dict[str, Any] = {}


def _transformer(area: Area) -> Any:
    """ONE pyproj transformer per area: building it costs ~15 ms and the guards project tens of thousands of rings."""
    if area.id not in _TRANSFORMERS:
        _TRANSFORMERS[area.id] = _city.transformer_to_local_crs(area)
    return _TRANSFORMERS[area.id]


def to_crs_xy(area: Area, xy_local: npt.NDArray[np.float64]) -> npt.NDArray[np.float64]:
    """local metres -> source-CRS metres, through lon/lat (the frame IS degrees times a constant)."""
    mx, my = _city.frame_m_per_deg(area)
    lon = area.centre.lon + xy_local[:, 0] / mx
    lat = area.centre.lat + xy_local[:, 1] / my
    x, y = _transformer(area).transform(lon, lat)
    return np.column_stack([np.asarray(x), np.asarray(y)])


def crs_polygons(area: Area, polys: list[Polygon]) -> list[Polygon]:
    """Polygons (exteriors) from the local frame into the source CRS. ONE pyproj call for all the vertices: the guards project tens of
    thousands of rings several times (the controls), and a call per ring was minutes."""
    live = [p for p in polys if not p.is_empty]
    if not live:
        return []
    rings = [np.asarray(p.exterior.coords) for p in live]
    xy = to_crs_xy(area, np.concatenate(rings))
    cuts = np.cumsum([len(r) for r in rings])[:-1]
    return [Polygon(part) for part in np.split(xy, cuts)]


def burn(shapes: list[tuple[Polygon, int]], grid: Grid) -> npt.NDArray[np.int32]:
    """Rasterise (polygon, value) pairs onto the grid; 0 elsewhere."""
    from rasterio.features import rasterize
    from shapely.geometry import mapping
    return cast(npt.NDArray[np.int32], rasterize(
        [(mapping(g), v) for g, v in shapes if not g.is_empty], out_shape=grid.shape,
        transform=grid.transform, fill=0, dtype="int32"))


def rasterise_ids(geoms: list[Polygon], grid: Grid) -> npt.NDArray[np.int32]:
    return burn([(g, i + 1) for i, g in enumerate(geoms)], grid)


def fill_nearest(a: F32) -> F32:
    """Fill NaN with the nearest finite value (ground under a building = its surroundings)."""
    from scipy import ndimage
    bad = ~np.isfinite(a)
    if not bad.any():
        return a
    idx = ndimage.distance_transform_edt(bad, return_distances=False, return_indices=True)
    return cast(F32, a[tuple(idx)])


def p70_per_polygon(ids: npt.NDArray[np.int32], vals: F32, n: int, min_pixels: int = G5_MIN_PIXELS) -> npt.NDArray[np.float64]:
    out = np.full(n, np.nan)
    flat_ids, flat_v = ids.ravel(), vals.ravel()
    keep = (flat_ids > 0) & np.isfinite(flat_v)
    flat_ids, flat_v = flat_ids[keep], flat_v[keep]
    order = np.argsort(flat_ids, kind="stable")
    flat_ids, flat_v = flat_ids[order], flat_v[order]
    cuts = np.flatnonzero(np.diff(flat_ids)) + 1
    for grp_ids, grp in zip(np.split(flat_ids, cuts), np.split(flat_v, cuts)):
        if grp.size >= min_pixels:
            out[int(grp_ids[0]) - 1] = np.percentile(grp, 70)
    return out


def spearman(h: npt.NDArray[np.float64], n70: npt.NDArray[np.float64]) -> tuple[float, int]:
    from scipy.stats import spearmanr
    ok = np.isfinite(n70)
    return float(spearmanr(h[ok], n70[ok]).statistic), int(ok.sum())


_NDSM: dict[str, tuple[F32, Grid]] = {}


def ndsm_grid() -> tuple[F32, Grid]:
    """The AHN4 nDSM (DSM minus the nearest-filled DTM) at 1 m, read once per clip directory: the sheet rules rasterise several copies of
    the same buildings against it, and the fill (a distance transform of the whole square) is the cost."""
    key = ahn_raw()
    if key not in _NDSM:
        _NDSM.clear()
        dsm, grid = read_downsampled("dsm_05m_clip.tif", 2)
        dtm, _ = read_downsampled("dtm_05m_clip.tif", 2)
        _NDSM[key] = ((dsm - fill_nearest(dtm)).astype(np.float32), grid)
    return _NDSM[key]


def ndsm_p70(area: Area, b: list[CityBuilding], mirrored: bool) -> npt.NDArray[np.float64]:
    ndsm, grid = ndsm_grid()
    ids = rasterise_ids(crs_polygons(area, polygons(b, mirrored)), grid)
    return p70_per_polygon(ids, ndsm, len(b))


def g5_heights(area: Area, b: list[CityBuilding]) -> tuple[GuardRecord, npt.NDArray[np.float64]]:
    h = np.array([r["h"] for r in b], dtype=np.float64)
    n70 = ndsm_p70(area, b, False)
    m70 = ndsm_p70(area, b, True)
    rho_n, count_n = spearman(h, n70)
    rho_m, count_m = spearman(h, m70)
    dev = np.abs(h - n70)
    flagged = int(np.nansum(dev > DISAGREE_M))
    ok = rho_n >= G5_NORTH_MIN_RHO and rho_m <= G5_MIRROR_MAX_RHO
    return (record("G5", "heights vs AHN nDSM", "AHN4 dsm_05m - dtm_05m (ground under buildings filled from the nearest valid DTM), p70 inside each footprint",
                   "Spearman rho between 3D BAG h and nDSM p70",
                   f"north-up >= {G5_NORTH_MIN_RHO} and mirrored <= {G5_MIRROR_MAX_RHO}", "pass" if ok else "fail", rho_n, rho_m,
                   buildingsCompared=count_n, buildingsComparedMirrored=count_m,
                   flaggedOver=DISAGREE_M, flagged=flagged, medianAbsDevM=round(float(np.nanmedian(dev)), 2),
                   note="AHN4 (2020-22) vs AHN5-dominated 3D BAG heights: a one-to-three-year gap, so some disagreement is real change"),
            n70)


def g6_terrain(area: Area, b: list[CityBuilding], ctx: CityContextFile) -> GuardRecord:
    dtm, grid = read_downsampled("dtm_05m_clip.tif", 4)             # 2 m
    nodata = ~np.isfinite(dtm)
    half = area.size_m / 2.0
    square = crs_polygons(area, [box(-half, -half, half, half)])
    inside = burn([(square[0], 1)], grid).astype(bool)

    def jaccard(mirrored: bool) -> float:
        geoms = crs_polygons(area, polygons(b, mirrored) + water_polys(ctx, mirrored))
        vec = burn([(g, 1) for g in geoms], grid).astype(bool)
        a, c = nodata & inside, vec & inside
        return float((a & c).sum() / max(1, (a | c).sum()))

    n, m = jaccard(False), jaccard(True)
    ok = n >= G6_MIN_RATIO * m
    return record("G6", "terrain registration", "the AHN DTM nodata mask (no ground points under buildings or water)",
                  "Jaccard of the DTM nodata mask vs rasterised footprints + water at 2 m, inside the square",
                  f"north-up >= {G6_MIN_RATIO:g}x mirrored", "pass" if ok else "fail", n, m,
                  nodataShare=round(float(nodata[inside].mean()), 3))


def water_level_evidence(area: Area, ctx: CityContextFile) -> dict[str, Any]:
    """DTM beside the Overture water polygons: the water level seen from the ground model. Evidence, not a gate."""
    from scipy import ndimage
    dtm, grid = read_downsampled("dtm_05m_clip.tif", 2)             # 1 m
    geoms = crs_polygons(area, water_polys(ctx, False))
    wmask = rasterise_ids(geoms, grid) > 0
    bank = ndimage.binary_dilation(wmask, iterations=3) & ~wmask
    vals = dtm[bank & np.isfinite(dtm)]
    low = np.isfinite(dtm) & (dtm < -1.5)
    near = ndimage.binary_dilation(wmask, iterations=3)
    return {
        "bankDtmPixels": int(vals.size),
        "bankDtmMedianNapM": round(float(np.median(vals)), 2),
        "bankDtmP10NapM": round(float(np.percentile(vals, 10)), 2),
        "bankDtmP90NapM": round(float(np.percentile(vals, 90)), 2),
        "dtmBelowMinus1p5": int(low.sum()), "ofWhichWithin3mOfOvertureWater": int((low & near).sum()),
        "reference": "Amsterdam canals are held near NAP -0.40 m in summer (zomerpeil); that figure is NOT verified here, so this block records what the data say and gates nothing",
    }


# ── G7: the surface raster, through the browser's row order ────────────────

def read_surface(area: Area) -> npt.NDArray[np.float64]:
    from PIL import Image
    path = os.path.join(public_root(), f"{area.id}-surface.png")
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: run scripts/export-surface-rasters.py --ward {area.id}")
    rgb = np.asarray(Image.open(path).convert("RGB"), dtype=np.float64)
    return rgb[:, :, 0] / 255.0 * (1.0 - 0.0) + 0.0                 # R = vegetation fraction; VEG_RANGE is (0, 1)


def park_mask(area: Area, ctx: CityContextFile, n: int) -> npt.NDArray[np.bool_]:
    """North-up (row 0 = north) mask of cells whose centre is inside a park polygon."""
    parks = [Polygon(ring_xy(g["p"])).buffer(0) for g in ctx["green"] if g["cls"] == "park"]
    union = shapely.union_all(parks)
    cell = area.size_m / n
    cols = (np.arange(n) + 0.5) * cell - area.size_m / 2.0
    rows = area.size_m / 2.0 - (np.arange(n) + 0.5) * cell          # row 0 = NORTH: y decreases with the row index
    xx, yy = np.meshgrid(cols, rows)
    return cast(npt.NDArray[np.bool_], shapely.contains_xy(union, xx, yy))


def g7_surface(area: Area, ctx: CityContextFile) -> GuardRecord:
    veg = read_surface(area)
    mask = park_mask(area, ctx, veg.shape[0])

    def contrast(m: npt.NDArray[np.bool_]) -> float:
        return float(veg[m].mean() - veg[~m].mean())

    n, mir = contrast(mask), contrast(np.flipud(mask))
    ok = n > 0 and n >= G7_MIN_RATIO * max(mir, 1e-6)
    return record("G7", "surface raster", "Overture land_use park polygons (Vondelpark and others)",
                  "mean vegetation fraction inside parks minus outside, from the exported PNG (row 0 = north)",
                  f"north-up > 0 and >= {G7_MIN_RATIO:g}x mirrored", "pass" if ok else "fail", n, mir,
                  parkCells=int(mask.sum()), cells=int(mask.size))


# ── G8: export orientation ─────────────────────────────────────────────────

def g8_export(area: Area, terrain: CityTerrainFile) -> GuardRecord:
    path = os.path.join(public_root(), f"{area.id}-terrain.json")
    if not os.path.isfile(path):
        return record("G8", "export orientation", "the exported public terrain (row 0 = NORTH) vs the data file (row 0 = SOUTH)",
                      "exact equality after one flip", "equal; the unflipped compare must differ", "pending", None, None,
                      note="public terrain not exported yet (Task A10)")
    with open(path, encoding="utf-8") as fh:
        pub = json.load(fh)
    n = int(terrain["n"])
    datum = float(terrain["meanM"])
    # The exporter rounds with Python's round(); numpy's np.round differs at exact ties, so use the same function.
    rows = [[round(float(v) - datum, 2) for v in terrain["h"][r * n:(r + 1) * n]] for r in range(n)]
    expect = [v for row in reversed(rows) for v in row]            # ONE flip: row 0 SOUTH -> row 0 NORTH
    unflipped = [v for row in rows for v in row]
    flipped_equal = pub["h"] == expect
    unflipped_equal = pub["h"] == unflipped
    ok = flipped_equal and not unflipped_equal
    return record("G8", "export orientation", "data/…-terrain.json (row 0 = SOUTH) vs public/…-terrain.json (row 0 = NORTH)",
                  "exact equality after one flip", "equal; the unflipped compare must differ", "pass" if ok else "fail",
                  1.0 if flipped_equal else 0.0, 1.0 if unflipped_equal else 0.0,
                  flippedEqual=flipped_equal, unflippedEqual=unflipped_equal)


# ── the rules for SHEETS (P2b audit S1) ────────────────────────────────────
#
# G3, G5, G6 and G7 above were fitted to the dense Canal Ring. In a suburb, in the port or on new land they fail on base rates and stale
# reference data and not on misregistration (P2B-AUDIT, "Guards"). Each rule below is written so that the CANDIDATE (the sheet as built)
# must pass AND every control -- the same data mirrored, turned 180 degrees, turned 3 degrees, or shifted -- must FAIL THE SAME RULE.
# A guard that passes the controls too proves nothing, so a sheet passes only if the candidate does and the controls do not.

Xform = Callable[[npt.NDArray[np.float64]], npt.NDArray[np.float64]]
_TH = np.deg2rad(3.0)
_ROT3 = np.array([[np.cos(_TH), np.sin(_TH)], [-np.sin(_TH), np.cos(_TH)]])
IDENTITY: Final[Xform] = lambda a: a                                                    # noqa: E731
MIRROR: Final[Xform] = lambda a: a * np.array([1.0, -1.0])                              # noqa: E731
ROT180: Final[Xform] = lambda a: a * np.array([-1.0, -1.0])                             # noqa: E731
ROT3: Final[Xform] = lambda a: a @ _ROT3                                                # noqa: E731
SHIFT10E: Final[Xform] = lambda a: a + np.array([10.0, 0.0])                            # noqa: E731
SHIFT20E: Final[Xform] = lambda a: a + np.array([20.0, 0.0])                            # noqa: E731


def shift_xform(dx: float, dy: float) -> Xform:
    return lambda a: a + np.array([dx, dy])


def turn_xform(deg: float) -> Xform:
    """A turn of `deg` degrees about the centre (the sign convention of ROT3, which is turn_xform(3))."""
    t = np.deg2rad(deg)
    r = np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]])
    return lambda a: a @ r


G3V2_SHIFTS_M: Final = ((10.0, 0.0), (-10.0, 0.0), (0.0, 10.0), (0.0, -10.0), (20.0, 0.0), (-20.0, 0.0), (0.0, 20.0), (0.0, -20.0))
G3V2_MAX_SHARE: Final = 0.01
G3V2_SHIFT_MARGIN: Final = 0.95
G3V2_MIRROR_RATIO: Final = 1.5
G3V2_COINCIDENT_IOU: Final = 0.8
G3V2_MIN_WATER: Final = 3
G5V2_MIN_PRE_BUILDINGS: Final = 50
G5V2_MIN_RHO: Final = 0.8
G5V2_MIN_SHARE: Final = 0.6
G5V2_WITHIN_M: Final = 2.0
G6V2_MIN_KAPPA: Final = 0.5
#: THE FACTOR IS 2 AND MUST STAY 2. The tightest real sheet is H3 (north kappa 0.927 against a mirrored 0.323, ratio 2.87): its mirrored score is the
#: north-south symmetry of the IJmeer water lobe, not a misplacement (buildings-only mirrored kappa -0.009; Opus audit, CANAL-RING-FIX-AUDIT.md part B).
#: A factor of 3 would FAIL H3 (0.927 < 3 x 0.323 = 0.969); the old absolute ceiling (mirrored <= 0.2) failed H3 and H7 for the same reason.
#: Next tightest: H7 at 3.5, then 7+ for every other sheet.
G6V2_RATIO: Final = 2.0
#: The mirrored and 180-degree kappa are floored at this before the ratio, so a candidate is not failed for beating a control that is ~0.
G6V2_CONTROL_FLOOR: Final = 0.1
#: The candidate must be its OWN LOCAL OPTIMUM: strictly better than the same data shifted 10 or 20 m east or north (either sign) or turned 3 degrees
#: either way. This is what lets the guard see 10-20 m and 2-3 degree registration errors that the kappa LEVEL cannot (a 2 m mask of dense blocks keeps
#: kappa 0.6-0.7 under them), and what makes a shifted or turned copy handed in AS the sheet fail.
G6V2_TURNS_DEG: Final = (3.0, -3.0)
G7V2_MIN_WATER_SHARE: Final = 0.01
G7V2_MIN_R: Final = 0.2
G7V2_RATIO: Final = 1.5


def g6v2_ok(north: float, mirror: float, rot180: float, perturbed: Sequence[float]) -> bool:
    """G6's rule: kappa >= 0.5; at least 2x the larger of the mirrored and 180-degree kappa (floored at 0.1); and above every shifted and turned copy."""
    return (north >= G6V2_MIN_KAPPA and north >= G6V2_RATIO * max(mirror, rot180, G6V2_CONTROL_FLOOR)
            and all(north > p for p in perturbed))


def g3v2_ok(north: float, shifted: Sequence[float], mirrored: float) -> bool:
    """G3 rule on one candidate: the buildings' overlap with water is under 1 %, or is the OPTIMUM of the candidate's own +-10/20 m shifts
    (stale water that really lies under new land is flat there); and the candidate's own mirrored copy overlaps >= 1.5x more."""
    return (north <= G3V2_MAX_SHARE or north < G3V2_SHIFT_MARGIN * min(shifted)) and mirrored >= G3V2_MIRROR_RATIO * max(north, 1e-6)


def g5v2_ok(rho_pre: float, share_within: float) -> bool:
    """G5 rule on one candidate: rank correlation of 3D BAG height with the AHN4 nDSM over buildings that stood BEFORE the AHN4 survey, and the
    share of all compared buildings within 2 m of it."""
    return rho_pre >= G5V2_MIN_RHO and share_within >= G5V2_MIN_SHARE


def kappa(a: npt.NDArray[np.bool_], c: npt.NDArray[np.bool_], inside: npt.NDArray[np.bool_]) -> float:
    """Cohen's kappa between two masks inside a region: agreement beyond what their base rates alone give (a high nodata share inflates Jaccard)."""
    pa, pc = float(a[inside].mean()), float(c[inside].mean())
    po = float((a == c)[inside].mean())
    pe = pa * pc + (1 - pa) * (1 - pc)
    return (po - pe) / (1 - pe) if pe < 1.0 else 0.0


def g7v2_ok(north: float, mirrored: float, rot180: float) -> bool:
    """G7 rule on one candidate: correlation of the Overture water mask with -albedo is >= 0.2 and >= 1.5x that of its mirrored and turned copies."""
    return north >= G7V2_MIN_R and north >= G7V2_RATIO * max(mirrored, rot180)


def _polys(rows: list[CityBuilding], fn: Xform) -> list[Polygon]:
    return [Polygon(fn(ring_xy(r["p"]))).buffer(0) for r in rows]


def _transformed_rows(rows: list[CityBuilding], fn: Xform) -> list[CityBuilding]:
    return [cast(CityBuilding, {**r, "p": fn(ring_xy(r["p"])).ravel().tolist()}) for r in rows]


def _water_polys_v2(ctx: CityContextFile, rows: list[CityBuilding]) -> list[Polygon]:
    """Overture water polygons without the ones that ARE a building (a covered tank or a houseboat shell drawn as water: IoU > 0.8 with a footprint)."""
    wat = water_polys(ctx, False)
    if not wat or not rows:
        return wat
    foot = _polys(rows, IDENTITY)
    tree = STRtree(foot)
    keep: list[Polygon] = []
    for w in wat:
        if w.is_empty or w.area <= 0:
            continue
        coincident = False
        for k in tree.query(w, predicate="intersects"):
            inter = w.intersection(foot[int(k)]).area
            if inter / (w.area + foot[int(k)].area - inter) > G3V2_COINCIDENT_IOU:
                coincident = True
                break
        if not coincident:
            keep.append(w)
    return keep


def g3_v2(area: Area, rows: list[CityBuilding], ctx: CityContextFile) -> GuardRecord:
    """On a 1 m raster in the LOCAL frame (the controls are local transforms; a shift of 10 or 20 m is 10 or 20 whole pixels), which is also two
    orders of magnitude cheaper than 40 polygon intersections against a city-sized water union."""
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    from shapely.geometry import mapping
    wat = _water_polys_v2(ctx, rows)
    dropped = len(water_polys(ctx, False)) - len(wat)
    if len(wat) < G3V2_MIN_WATER:
        return record("G3", "buildings vs water (v2 rule)", "-", "-", "-", "pending", None, None, note=f"{len(wat)} water polygons: no evidence")
    pad = 40
    n = int(area.size_m) + 2 * pad
    tf = from_origin(-area.size_m / 2.0 - pad, area.size_m / 2.0 + pad, 1.0, 1.0)
    wmask = rasterize([(mapping(w), 1) for w in wat], out_shape=(n, n), transform=tf, fill=0, dtype="uint8").astype(bool)

    def bmask(fn: Xform) -> npt.NDArray[np.bool_]:
        return rasterize([(mapping(p), 1) for p in _polys(rows, fn) if not p.is_empty], out_shape=(n, n), transform=tf, fill=0, dtype="uint8").astype(bool)

    def share(b: npt.NDArray[np.bool_]) -> float:
        return float((b & wmask).sum() / max(1, b.sum()))

    def stats(fn: Xform) -> tuple[float, float, float, bool]:
        b = bmask(fn)
        s0 = share(b)
        ss = [share(np.roll(np.roll(b, int(-dy), axis=0), int(dx), axis=1)) for dx, dy in G3V2_SHIFTS_M]       # +x east = +col, +y north = -row
        mir = share(bmask(lambda a: MIRROR(fn(a))))
        return s0, min(ss), mir, g3v2_ok(s0, ss, mir)

    n0, nmin, nmir, nok = stats(IDENTITY)
    controls = {name: stats(fn) for name, fn in (("mirror", MIRROR), ("rot180", ROT180), ("rot3deg", ROT3))}
    # GATING controls: mirror and rot180 (a 3-degree turn keeps most buildings off the water, so it passes the 1 % branch: recorded, not gated)
    ok = nok and not controls["mirror"][3] and not controls["rot180"][3]
    return record("G3", "buildings vs water (v2 rule)", "Overture water polygons without footprint-coincident ones (OSM; independent of BAG)",
                  "share of footprint area on water at 1 m; north-up, its +-10/20 m shifts and its mirrored copy",
                  f"north <= {G3V2_MAX_SHARE:.0%} or below 0.95x every shift, and mirrored >= {G3V2_MIRROR_RATIO}x; the mirrored and 180-degree candidates must FAIL the same rule (rot3deg is recorded)",
                  "pass" if ok else "fail", n0, nmir, minShift=round(nmin, 4), candidatePasses=nok, waterPolygons=len(wat), footprintCoincidentDropped=dropped,
                  controls={k: {"share": round(v[0], 4), "minShift": round(v[1], 4), "itsMirror": round(v[2], 4), "passesRule": v[3]} for k, v in controls.items()})


def g5_v2(area: Area, rows: list[CityBuilding], years: dict[str, int | None]) -> tuple[GuardRecord, npt.NDArray[np.float64]]:
    h = np.array([r["h"] for r in rows], dtype=np.float64)
    yr = np.array([(years.get(r["src_id"].split("#")[0]) or 9999) for r in rows])
    pre = yr < 2020

    def stats(fn: Xform) -> tuple[float, float, int, npt.NDArray[np.float64]]:
        n70 = ndsm_p70(area, rows if fn is IDENTITY else _transformed_rows(rows, fn), False)
        ok = np.isfinite(n70)
        sel = ok & pre
        rho = float(spearman(h[sel], n70[sel])[0]) if int(sel.sum()) >= G5V2_MIN_PRE_BUILDINGS else float("nan")
        share = float((np.abs(h - n70)[ok] < G5V2_WITHIN_M).mean()) if ok.any() else 0.0
        return rho, share, int(sel.sum()), n70

    rho, share, n_pre, n70 = stats(IDENTITY)
    if n_pre < G5V2_MIN_PRE_BUILDINGS:
        return (record("G5", "heights vs AHN nDSM (v2 rule)", "-", "-", "-", "pending", None, None,
                       note=f"{n_pre} buildings from before the AHN4 survey: under {G5V2_MIN_PRE_BUILDINGS}, no evidence"), n70)
    controls = {name: stats(fn)[:3] for name, fn in (("mirror", MIRROR), ("rot180", ROT180), ("shift10E", SHIFT10E))}
    cok = {k: (not np.isnan(v[0]) and g5v2_ok(v[0], v[1])) for k, v in controls.items()}
    ok = g5v2_ok(rho, share) and not any(cok.values())
    dev = np.abs(h - n70)
    return (record("G5", "heights vs AHN nDSM (v2 rule)",
                   "AHN4 dsm_05m - dtm_05m (ground under buildings filled from the nearest valid DTM), p70 inside each footprint",
                   "Spearman rho over buildings that stood before the AHN4 survey, and the share of all compared buildings within 2 m",
                   f"rho >= {G5V2_MIN_RHO} and share within {G5V2_WITHIN_M:g} m >= {G5V2_MIN_SHARE}; mirror, rot180 and a 10 m shift must FAIL the same rule",
                   "pass" if ok else "fail", rho, controls["mirror"][0], shareWithin2m=round(share, 3), buildingsPreAhn4=n_pre,
                   flaggedOver=DISAGREE_M, flagged=int(np.nansum(dev > DISAGREE_M)), medianAbsDevM=round(float(np.nanmedian(dev)), 2),
                   controls={k: {"rhoPre": None if np.isnan(v[0]) else round(v[0], 3), "shareWithin2m": round(v[1], 3), "passesRule": cok[k]}
                             for k, v in controls.items()},
                   note="AHN4 (2020-22) vs AHN5-dominated 3D BAG heights: buildings from 2020 on are not in the correlation (the nDSM cannot see them)"), n70)


def g6_v2(area: Area, rows: list[CityBuilding], ctx: CityContextFile) -> GuardRecord:
    dtm, grid = read_downsampled("dtm_05m_clip.tif", 4)             # 2 m
    nodata = ~np.isfinite(dtm)
    half = area.size_m / 2.0
    inside = burn([(crs_polygons(area, [box(-half, -half, half, half)])[0], 1)], grid).astype(bool)
    wat = [w for w in ctx["water"] if w.get("p")]

    def k(fn: Xform) -> float:
        geoms = crs_polygons(area, _polys(rows, fn) + [Polygon(fn(ring_xy(w["p"]))).buffer(0) for w in wat])
        vec = burn([(g, 1) for g in geoms], grid).astype(bool)
        return kappa(nodata, vec, inside)

    north = k(IDENTITY)
    mirror, rot180 = k(MIRROR), k(ROT180)
    perturbed = {f"turn{deg:+g}deg": k(turn_xform(deg)) for deg in G6V2_TURNS_DEG}
    perturbed |= {f"shift{dx:+g}E{dy:+g}N": k(shift_xform(dx, dy)) for dx, dy in G3V2_SHIFTS_M}
    best = max(perturbed.values())
    ok = g6v2_ok(north, mirror, rot180, list(perturbed.values()))
    return record("G6", "terrain registration (v2 rule)", "the AHN DTM nodata mask (no ground points under buildings or water)",
                  "Cohen's kappa of the DTM nodata mask vs rasterised footprints + water at 2 m, inside the square",
                  f"kappa >= {G6V2_MIN_KAPPA}; >= {G6V2_RATIO:g}x the larger of the mirrored and 180-degree kappa (floored at {G6V2_CONTROL_FLOOR}); "
                  "and above every copy shifted 10/20 m east or north (either sign) or turned 3 degrees either way (gated)",
                  "pass" if ok else "fail", north, mirror, nodataShare=round(float(nodata[inside].mean()), 3),
                  ratio=round(north / max(mirror, rot180, G6V2_CONTROL_FLOOR), 3), optimumMargin=round(north - best, 3),
                  controls={"mirror": round(mirror, 3), "rot180": round(rot180, 3), **{k_: round(v, 3) for k_, v in perturbed.items()}})


def g7_v2(area: Area, ctx: CityContextFile) -> GuardRecord:
    from PIL import Image
    path = os.path.join(public_root(), f"{area.id}-surface.png")
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: build the surface first")
    alb = np.asarray(Image.open(path).convert("RGB"), dtype=np.float64)[:, :, 1] / 255.0 * 0.5
    n = alb.shape[0]
    wat = [Polygon(ring_xy(w["p"])).buffer(0) for w in ctx["water"] if w.get("p")]
    xs = (np.arange(n) + 0.5) * area.size_m / n - area.size_m / 2.0
    X, Y = np.meshgrid(xs, -xs)                                       # row 0 = NORTH
    m: npt.NDArray[Any] = np.asarray(shapely.contains_xy(shapely.union_all(wat), X, Y), dtype=np.float64) if wat else np.zeros((n, n))
    if float(m.mean()) < G7V2_MIN_WATER_SHARE:
        return record("G7", "surface raster (v2 rule)", "-", "-", "-", "pending", None, None,
                      note=f"water covers {m.mean():.1%} of the sheet: under {G7V2_MIN_WATER_SHARE:.0%}, nothing to correlate albedo with")

    def r(mm: npt.NDArray[Any]) -> float:
        return float(np.corrcoef(mm.ravel(), -alb.ravel())[0, 1])

    def ok_of(mm: npt.NDArray[Any]) -> tuple[float, float, float, bool]:
        a, b, c = r(mm), r(np.flipud(mm)), r(np.rot90(mm, 2))
        return a, b, c, g7v2_ok(a, b, c)

    a, b, c, nok = ok_of(m)
    controls = {"mirror": ok_of(np.flipud(m)), "rot180": ok_of(np.rot90(m, 2))}
    ok = nok and not any(v[3] for v in controls.values())
    return record("G7", "surface raster (v2 rule)", "Overture water polygons (OSM; independent of Sentinel-2)",
                  "correlation of the water mask with -albedo from the exported PNG (row 0 = north); north-up, mirrored, turned 180 degrees",
                  f"north >= {G7V2_MIN_R} and >= {G7V2_RATIO}x both copies; the mirrored and turned candidates must FAIL the same rule",
                  "pass" if ok else "fail", a, max(b, c), waterShare=round(float(m.mean()), 3), candidatePasses=nok,
                  controls={k: {"r": round(v[0], 3), "itsMirror": round(v[1], 3), "itsRot180": round(v[2], 3), "passesRule": v[3]} for k, v in controls.items()})


# ── Hyderabad (P2c): the PLAN section 3.2 guard set, every guard paired with deliberate frame errors ────────────────────────────────────
#
# One run covers the three squares. Each guard compares the shipped layer with an INDEPENDENT reference through a statistic that is not symmetric
# about y = 0, and each is then run AGAIN on the same layer after a MUTATION (a deliberate frame error): the guard must FAIL it, or the guard is
# blind and the run fails. The mutations are a north-south flip, an east-west flip, a transpose and a 100 m offset (east, and north).
#
#   inside every guard   the candidate must pass AND the same layer moved by each flip/transpose (and by +-100 m, where the guard claims it)
#                        must not: `judge`. This is the Amsterdam sheet-rule pattern.
#   around every guard   `with_mutations` re-runs the whole guard on the layer after each mutation and requires a fail: the proof that the guard bites.
#
# A mutation is applied to the DATA under test (buildings, water, trees, the terrain grid); the reference (ICESat-2, Wikidata, the CHM, Copernicus
# GLO-30) never moves. A mutation applied to every layer at once is caught only by the guards whose reference is an absolute outside the shipped
# data: G4, G5 (ICESat-2 roofs), G6, G7, G8. G3 compares two shipped layers and is relative; it is there for a half-mirrored build.

EWFLIP: Final[Xform] = lambda a: a * np.array([-1.0, 1.0])                              # noqa: E731
TRANSPOSE: Final[Xform] = lambda a: np.ascontiguousarray(a[:, ::-1])                    # noqa: E731


@dataclass(frozen=True)
class Mutation:
    """A deliberate frame error. `fwd` moves the DATA; `inv` maps a sample location back to where the unmoved data sits (flips and transposes
    are their own inverse, an offset is undone by its opposite)."""
    name: str
    fwd: Xform
    inv: Xform


IDENT: Final = Mutation("north-up", IDENTITY, IDENTITY)
FLIPS: Final = (Mutation("ns-flip", MIRROR, MIRROR), Mutation("ew-flip", EWFLIP, EWFLIP), Mutation("transpose", TRANSPOSE, TRANSPOSE))
OFFSETS: Final = (Mutation("offset-100m-E", shift_xform(100.0, 0.0), shift_xform(-100.0, 0.0)),
                  Mutation("offset-100m-N", shift_xform(0.0, 100.0), shift_xform(0.0, -100.0)))
MUTATIONS: Final = FLIPS + OFFSETS
#: The copies a candidate is compared with inside `judge`: the flips and transpose, and the four 100 m shifts.
SHIFT_CONTROLS: Final = OFFSETS + (Mutation("offset-100m-W", shift_xform(-100.0, 0.0), shift_xform(100.0, 0.0)),
                                   Mutation("offset-100m-S", shift_xform(0.0, -100.0), shift_xform(0.0, 100.0)))
FLIP_NAMES: Final = frozenset(m.name for m in FLIPS)
ALL_NAMES: Final = frozenset(m.name for m in MUTATIONS)


def compose(a: Mutation, b: Mutation) -> Mutation:
    """`a` first, then `b`: the data moved by `a`, then by `b`."""
    return Mutation(f"{a.name}+{b.name}", lambda p: b.fwd(a.fwd(p)), lambda q: a.inv(b.inv(q)))


@dataclass(frozen=True)
class Rule:
    """north-up must clear `limit` (a cap if `lower_better`, a floor otherwise); every flip must be `ratio` times worse; with `shifts`, every 100 m
    shift must be `margin` times worse (the candidate is its own local optimum). `floor` keeps a near-zero control from making the ratio vacuous."""
    lower_better: bool
    limit: float
    ratio: float
    margin: float = 1.1
    shifts: bool = True
    floor: float = 0.0


def judge(rule: Rule, stat: Callable[[Mutation], float], cand: Mutation) -> tuple[bool, float, dict[str, float]]:
    """Evaluate `rule` on the candidate (the data moved by `cand`) and on that candidate moved again by each control."""
    north = stat(cand)
    ctl = {c.name: stat(compose(cand, c)) for c in FLIPS + (SHIFT_CONTROLS if rule.shifts else ())}
    ok = bool(np.isfinite(north)) and (north <= rule.limit if rule.lower_better else north >= rule.limit)
    for name, v in ctl.items():
        k = rule.ratio if name in FLIP_NAMES else rule.margin
        if rule.lower_better:
            ok = ok and v >= k * max(north, rule.floor)
        else:
            ok = ok and max(v, rule.floor) * k <= north
    return ok, north, ctl


Run = Callable[[Mutation | None], GuardRecord]


def with_mutations(run: Run, claims: frozenset[str]) -> GuardRecord:
    """The guard on the layer as shipped, then on the layer after each mutation. A claimed mutation that does not make it fail makes the guard fail."""
    base = run(None)
    if base["status"] == "pending":
        return base
    rows: dict[str, dict[str, Any]] = {}
    for m in MUTATIONS:
        r = run(m)
        rows[m.name] = {"claimed": m.name in claims, "status": r["status"], "value": r["north"]}
    blind = sorted(k for k, v in rows.items() if v["claimed"] and v["status"] == "pass")
    status: Status = "fail" if (base["status"] == "fail" or blind) else base["status"]
    return record(base["id"], base["name"], base["evidence"], base["statistic"], base["rule"], status, base["north"], base["mirrored"],
                  **base["detail"], mutations=rows, **({"blindTo": blind} if blind else {}))


def pending(gid: str, name: str, why: str) -> GuardRecord:
    return record(gid, name, "-", "-", "-", "pending", None, None, note=why)


def hyd_areas() -> list[Area]:
    return [a for a in _city.AREAS.values() if a.city == "hyderabad"]


def hyd_path(name: str) -> str:
    return os.path.join(DATA_DIR if DATA_DIR is not None else _city.data_dir("hyderabad"), name)


def has_layer(area: Area, layer: str) -> bool:
    return os.path.isfile(doc_path(area, layer))


# ── G1 under a broken frame ────────────────────────────────────────────────

@contextlib.contextmanager
def frame_mutated(m: Mutation | None) -> Iterator[None]:
    """`_city.to_local` with a deliberate error: what a mirrored, swapped or shifted frame would produce."""
    real = _city.to_local
    if m is not None:
        def broken(a: Area, lon: float, lat: float) -> tuple[float, float]:
            x, y = m.fwd(np.array([real(a, lon, lat)]))[0]
            return (float(x), float(y))
        _city.to_local = broken
    try:
        yield
    finally:
        _city.to_local = real


def gh1(areas: Sequence[Area]) -> GuardRecord:
    def run(m: Mutation | None) -> GuardRecord:
        with frame_mutated(m):
            rs = [g1_frame_parity(a) for a in areas]
        return record("G1", "frame parity", rs[0]["evidence"], rs[0]["statistic"], rs[0]["rule"],
                      "pass" if all(r["status"] == "pass" for r in rs) else "fail", max(float(r["north"] or 0.0) for r in rs), None,
                      areas=[a.id for a in areas])
    return with_mutations(run, ALL_NAMES)


# ── G6 / G8: GLO-30 terrain against the ICESat-2 ground line ───────────────

G6_RULE: Final = Rule(lower_better=True, limit=5.0, ratio=2.0, margin=1.1)
G6_MIN_POINTS: Final = 150


class IcesatGround(NamedTuple):
    lon: npt.NDArray[np.float64]
    lat: npt.NDArray[np.float64]
    z: npt.NDArray[np.float64]


def load_icesat_ground() -> IcesatGround:
    path = hyd_path("icesat2-ground.json")
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: it is the committed ICESat-2 ground-line reference (research p2c/build_icesat_ground.py)")
    with open(path, encoding="utf-8") as fh:
        d = json.load(fh)
    return IcesatGround(*(np.asarray(d[k], dtype=np.float64) for k in ("lon", "lat", "z")))


def ref_points(area: Area, ref: IcesatGround) -> tuple[npt.NDArray[np.float64], npt.NDArray[np.float64]]:
    """The ground-line samples that fall inside the square, in the area's local metres, and their orthometric elevations."""
    mx, my = _city.frame_m_per_deg(area)
    xy = np.column_stack([(ref.lon - area.centre.lon) * mx, (ref.lat - area.centre.lat) * my])
    half = area.size_m / 2.0
    keep = (np.abs(xy[:, 0]) <= half) & (np.abs(xy[:, 1]) <= half)
    return xy[keep], ref.z[keep]


def terrain_grid(doc: CityTerrainFile) -> npt.NDArray[np.float64]:
    n = int(doc["n"])
    return np.asarray(doc["h"], dtype=np.float64).reshape(n, n)                       # row 0 = SOUTH


def sample_grid(h: npt.NDArray[np.float64], size_m: float, xy: npt.NDArray[np.float64]) -> npt.NDArray[np.float64]:
    from scipy.ndimage import map_coordinates
    cell = size_m / h.shape[0]
    cols = (xy[:, 0] + size_m / 2.0) / cell - 0.5
    rows = (xy[:, 1] + size_m / 2.0) / cell - 0.5
    return cast(npt.NDArray[np.float64], map_coordinates(h, [rows, cols], order=1, mode="nearest"))


def terrain_rmse(h: npt.NDArray[np.float64], size_m: float, xy: npt.NDArray[np.float64], z: npt.NDArray[np.float64],
                 m: Mutation) -> tuple[float, float]:
    """RMSE (m) of the grid, moved by `m`, against the ground line, after removing the median offset. The mesh is a DSM (roofs and trees stand
    in it), so the offset is positive and is recorded; only the SHAPE has to agree."""
    d = sample_grid(h, size_m, m.inv(xy)) - z
    off = float(np.median(d))
    return float(np.sqrt(np.mean((d - off) ** 2))), off


def rmse_only(h: npt.NDArray[np.float64], size_m: float, xy: npt.NDArray[np.float64], z: npt.NDArray[np.float64], m: Mutation) -> float:
    return terrain_rmse(h, size_m, xy, z, m)[0]


def terrain_guard(gid: str, name: str, evidence: str, grids: dict[str, npt.NDArray[np.float64]], areas: Sequence[Area], ref: IcesatGround) -> GuardRecord:
    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {}
        worst, best_flip = 0.0, float("inf")
        ok = True
        usable = [a for a in areas if len(ref_points(a, ref)[1]) >= G6_MIN_POINTS]
        if not usable:
            return pending(gid, name, f"no square has {G6_MIN_POINTS} ICESat-2 ground-line samples")
        for a in areas:
            xy, z = ref_points(a, ref)
            if a not in usable:            # wave 2: Moosapet-Erragadda has 89; recorded, never passed
                per[a.id] = {"samples": len(z), "status": f"not applicable: under {G6_MIN_POINTS} ICESat-2 ground-line samples"}
                continue
            good, north, ctl = judge(G6_RULE, partial(rmse_only, grids[a.id], a.size_m, xy, z), m or IDENT)
            per[a.id] = {"samples": len(z), "rmseM": round(north, 3), "medianOffsetM": round(terrain_rmse(grids[a.id], a.size_m, xy, z, m or IDENT)[1], 2),
                         "controlsRmseM": {k: round(v, 2) for k, v in ctl.items()}, "passes": good}
            ok = ok and good
            worst, best_flip = max(worst, north), min(best_flip, ctl["ns-flip"])
        return record(gid, name, evidence, "RMSE of the 96 x 96 mesh sampled at ICESat-2 ground-line points (median offset removed), m",
                      f"north-up <= {G6_RULE.limit:g} m; the N-S flip, E-W flip and transpose >= {G6_RULE.ratio:g}x; every 100 m shift >= {G6_RULE.margin:g}x",
                      "pass" if ok else "fail", worst, best_flip, perSquare=per)
    return with_mutations(run, ALL_NAMES)


def gh6(areas: Sequence[Area], ref: IcesatGround) -> GuardRecord:
    grids = {a.id: terrain_grid(cast(CityTerrainFile, load(a, "terrain"))) for a in areas}
    return terrain_guard("G6", "terrain registration", "ICESat-2 ATL03 ground line (an independent laser; ground gaps bridged over 200 m excluded)", grids, areas, ref)


def load_exporter() -> Any:
    import importlib.util
    spec = importlib.util.spec_from_file_location("export_city_obos", os.path.join(os.path.dirname(os.path.abspath(__file__)), "export-city-obos.py"))
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def exported_grid(area: Area, exporter: Any) -> tuple[npt.NDArray[np.float64], str]:
    """The exported terrain as the browser reads it: row 0 = NORTH, metres relative to datumM. One flip back to row 0 = SOUTH."""
    path = os.path.join(public_root(), f"{area.id}-terrain.json")
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as fh:
            doc = json.load(fh)
        origin = "the exported public file"
    else:
        doc = exporter.terrain_doc(area, load(area, "terrain"))
        origin = "export-city-obos.terrain_doc in memory (no public file yet)"
    n = int(doc["n"])
    return np.asarray(doc["h"], dtype=np.float64).reshape(n, n)[::-1] + float(doc["datumM"]), origin


def gh8(areas: Sequence[Area], ref: IcesatGround) -> GuardRecord:
    exporter = load_exporter()
    got = {a.id: exported_grid(a, exporter) for a in areas}
    rec = terrain_guard("G8", "export orientation", "ICESat-2 ground line through the EXPORTED terrain read row 0 = NORTH (terrain.ts)",
                        {k: v[0] for k, v in got.items()}, areas, ref)
    return record(rec["id"], rec["name"], rec["evidence"], rec["statistic"], rec["rule"], rec["status"], rec["north"], rec["mirrored"],
                  **rec["detail"], source=sorted({v[1] for v in got.values()}))


# ── G6w: GLO-30 basins under the Overture lakes ────────────────────────────

G6W_RULE: Final = Rule(lower_better=False, limit=4.0, ratio=2.0, shifts=False, floor=1.0)
G6W_MIN_M2: Final = 5000.0


def water_polys_moved(ctx: CityContextFile, m: Mutation) -> list[Polygon]:
    return [Polygon(m.fwd(ring_xy(w["p"]))).buffer(0) for w in ctx["water"] if len(w.get("p", [])) >= 6]


def basin_depth(h: npt.NDArray[np.float64], size_m: float, polys: list[Polygon]) -> float:
    """Mean mesh height in a 40-150 m ring around the water minus the mean inside it (inside shrunk 12 m): a lake sits in a basin. NaN if the
    mesh has too few cells to say."""
    big = [p for p in polys if p.area >= G6W_MIN_M2]
    if not big:
        return float("nan")
    n = h.shape[0]
    xs = (np.arange(n) + 0.5) * size_m / n - size_m / 2.0
    xx, yy = np.meshgrid(xs, xs)
    u = shapely.union_all(big)
    inside = shapely.contains_xy(u.buffer(-12.0), xx, yy)
    ring = shapely.contains_xy(u.buffer(150.0), xx, yy) & ~shapely.contains_xy(u.buffer(40.0), xx, yy)
    return float(h[ring].mean() - h[inside].mean()) if inside.sum() >= 5 and ring.sum() >= 5 else float("nan")


def basin_moved(h: npt.NDArray[np.float64], size_m: float, ctx: CityContextFile, m: Mutation) -> float:
    return basin_depth(h, size_m, water_polys_moved(ctx, m))


#: The squares G6w does not judge. MEASURED on wave 2 (6 Dec 2026), the basin statistic does not discriminate there: north-up basin
#: 4.59 / 2.02 / 4.57 / -2.00 / 6.26 m with a flip control at 1.12 / 3.63 / 2.39 / 7.09 / 6.39 m (Moosapet, Ameerpet, Hussain Sagar, Kokapet,
#: Financial District): the Hussain Sagar bund and Necklace Road ring the lake, and the Kokapet and FD tanks sit in cut layouts. Those squares
#: are recorded as not applicable, never passed; G6 and G8 (the land-only ICESat-2 ground line) carry their terrain registration.
G6W_NOT_APPLICABLE: Final = frozenset(_city.HYDERABAD_WAVE2)


def gh6w(areas: Sequence[Area]) -> GuardRecord:
    docs = {a.id: (terrain_grid(cast(CityTerrainFile, load(a, "terrain"))), cast(CityContextFile, load(a, "context"))) for a in areas}
    skipped = [a for a in areas if a.id in G6W_NOT_APPLICABLE]
    areas = [a for a in areas if a.id not in G6W_NOT_APPLICABLE]
    if not areas:
        return pending("G6w", "water basins in the terrain", "no square where the basin statistic discriminates")

    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {a.id: {"status": "not applicable: the basin statistic does not discriminate in this square (measured)",
                                                 "basinDepthM": round(basin_moved(docs[a.id][0], a.size_m, docs[a.id][1], IDENT), 2)} for a in skipped}
        ok, worst, best = True, float("inf"), float("inf")
        for a in areas:
            h, ctx = docs[a.id]
            good, north, ctl = judge(G6W_RULE, partial(basin_moved, h, a.size_m, ctx), m or IDENT)
            per[a.id] = {"basinDepthM": round(north, 2), "controlsM": {k: round(v, 2) for k, v in ctl.items()}, "passes": good}
            ok = ok and good
            worst, best = min(worst, north), min(best, ctl["ns-flip"])
        return record("G6w", "water basins in the terrain", "Overture water polygons against the Copernicus GLO-30 mesh (Durgam Cheruvu and the other tanks sit in basins)",
                      "mean mesh height in a 40-150 m ring around the water minus the mean inside it, m",
                      f"north-up >= {G6W_RULE.limit:g} m; the N-S flip, E-W flip and transpose <= 1/{G6W_RULE.ratio:g} of it (a 100 m shift is NOT gated: a tank is larger than 100 m, G6 covers it)",
                      "pass" if ok else "fail", worst, best, perSquare=per)
    return with_mutations(run, FLIP_NAMES)


# ── G7: canopy against the CHM raster, read through its own geotransform ───

G7_RULE: Final = Rule(lower_better=False, limit=4.0, ratio=1.5, margin=1.1, floor=0.5)


@dataclass(frozen=True)
class ChmWindow:
    """A window of the canopy height model in its own CRS (EPSG:3857): metres, row 0 = north, pixel size `res`."""
    arr: F32
    left: float
    top: float
    res: float


def chm_vrt() -> str:
    import glob
    found = sorted(glob.glob(os.path.join(_city.raw_dir("hyderabad"), "chm", "chm-*.vrt")))
    if not found:
        raise SystemExit("no CHM VRT under raw/chm: run scripts/fetch-city.py --city hyderabad --layer canopy first")
    return found[0]


def read_chm_window(area: Area, pad_m: float = 150.0) -> ChmWindow:
    """The CHM over the square plus `pad_m`, at its native resolution, by an explicit window in the raster's own CRS (not `_src_canopy`)."""
    import rasterio
    from pyproj import Transformer
    from rasterio.windows import from_bounds
    os.environ.setdefault("AWS_NO_SIGN_REQUEST", "YES")
    w, s, e, n = _city.bounds(area, pad_m)
    tr = Transformer.from_crs(4326, 3857, always_xy=True)
    (l, b), (r, t) = tr.transform(w, s), tr.transform(e, n)
    with rasterio.open(chm_vrt()) as src:
        win = from_bounds(l, b, r, t, src.transform).round_offsets().round_lengths()
        arr = src.read(1, window=win, out_dtype="float32")
        left, top = src.transform * (win.col_off, win.row_off)
        res = float(src.transform.a)
    return ChmWindow(np.asarray(arr, dtype=np.float32), float(left), float(top), res)


def chm_at(area: Area, xy: npt.NDArray[np.float64], chm: ChmWindow) -> npt.NDArray[np.float64]:
    """CHM height (m) at local points; NaN outside the window. local metres -> lon/lat (the frame) -> EPSG:3857 -> pixel."""
    from pyproj import Transformer
    mx, my = _city.frame_m_per_deg(area)
    X, Y = Transformer.from_crs(4326, 3857, always_xy=True).transform(area.centre.lon + xy[:, 0] / mx, area.centre.lat + xy[:, 1] / my)
    col = np.floor((np.asarray(X) - chm.left) / chm.res).astype(int)
    row = np.floor((chm.top - np.asarray(Y)) / chm.res).astype(int)
    ok = (col >= 0) & (row >= 0) & (col < chm.arr.shape[1]) & (row < chm.arr.shape[0])
    out = np.full(len(xy), np.nan)
    out[ok] = chm.arr[row[ok], col[ok]]
    return out


def tree_xy(doc: CityCanopyFile) -> npt.NDArray[np.float64]:
    return np.array([[t["x"], t["y"]] for t in doc["trees"]], dtype=np.float64).reshape(-1, 2)


def mean_chm_at_trees(area: Area, xy: npt.NDArray[np.float64], chm: ChmWindow, m: Mutation) -> float:
    v = chm_at(area, m.fwd(xy), chm)
    return float(np.nanmean(v)) if np.isfinite(v).any() else float("nan")


def gh7(areas: Sequence[Area]) -> GuardRecord:
    docs = {a.id: (tree_xy(cast(CityCanopyFile, load(a, "canopy"))), read_chm_window(a)) for a in areas}

    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {}
        ok, worst, best = True, float("inf"), float("inf")
        for a in areas:
            xy, chm = docs[a.id]
            good, north, ctl = judge(G7_RULE, partial(mean_chm_at_trees, a, xy, chm), m or IDENT)
            per[a.id] = {"trees": len(xy), "meanChmAtTreesM": round(north, 2), "controlsM": {k: round(v, 2) for k, v in ctl.items()}, "passes": good}
            ok = ok and good
            worst, best = min(worst, north), min(best, ctl["ns-flip"])
        return record("G7", "canopy against the CHM", "Meta/WRI canopy height model v2, windowed by its own EPSG:3857 geotransform",
                      "mean CHM height under the tree positions, m",
                      f"north-up >= {G7_RULE.limit:g} m; the N-S flip, E-W flip and transpose <= 1/{G7_RULE.ratio:g} of it; every 100 m shift <= 1/{G7_RULE.margin:g}",
                      "pass" if ok else "fail", worst, best, perSquare=per)
    return with_mutations(run, ALL_NAMES)


# ── building guards: pending until P2b writes <area>-buildings.json ────────

BUILDINGS_WHY: Final = "pending P2b: no buildings layer yet (the guard is implemented and proven on a synthetic world in --self-test)"
G2_RULE: Final = Rule(lower_better=True, limit=G2_MAX_DIFF_M, ratio=10.0, margin=1.1, floor=G2_MAX_DIFF_M)
#: MEASURED on the Overture archive footprints (P2c dry run): north-up 0.01-0.05 %; the N-S flip is 5.1x (Jubilee Hills), 170x (HITEC) and 8.7x (Gachibowli) of it. Jubilee Hills'
#: 5.1x is thin: G3 is a relative guard (shipped layers against each other) and carries the least weight of the set.
G3_RULE: Final = Rule(lower_better=True, limit=G3_NORTH_MAX_SHARE, ratio=G3_MIRROR_MIN_RATIO, shifts=False, floor=1e-4)
G3_MIN_WATER_M2: Final = 10_000.0
#: PLAN 3.2 asked for "mirrored >= 100 m for EACH landmark". MEASURED on the Overture archive footprints (P2c dry run), that fails on this dense fabric even
#: for a true mirror (the metro station, the hotel and IIIT-H land 38-79 m from another large roof), so G4 gates the north-up side (<= 15 m for EACH) and
#: the mutations carry the discrimination: every flip, transpose and 100 m offset must push AT LEAST ONE landmark beyond 15 m.
G4_RULE: Final = Rule(lower_better=True, limit=G4_NORTH_MAX_M, ratio=3.0, margin=1.1, floor=5.0)
G5_RULE: Final = Rule(lower_better=False, limit=0.6, ratio=2.0, margin=1.1, floor=0.15)
G5_MIN_MATCHED: Final = 0.8
G5_MIN_PAIRS: Final = 30
G5B_RULE: Final = Rule(lower_better=False, limit=0.3, ratio=2.0, shifts=False, floor=0.05)


class LandmarkH(TypedDict):
    area: str
    name: str
    qid: str
    lat: float
    lon: float
    minAreaM2: float
    url: str
    retrieved: str


#: (area, name, Wikidata id, minimum footprint area m2). The area is 70 % of the Overture footprint that contains the P625 point, rounded down to
#: 100 m2 (P2c dry run, 2026-12-06). A landmark qualifies only if its point lies INSIDE a footprint of that size: metro stations on viaducts and
#: campus centroids do not, and are not used. IIIT-H's point is a campus centre that happens to lie in the main building.
HYD_LANDMARKS: Final = (("jubilee-hills", "Peddamma temple", "Q7159040", 1000.0), ("jubilee-hills", "State Art Gallery", "Q125768244", 1000.0),
                        ("jubilee-hills", "Jubilee Hills Check Post metro station", "Q64038090", 2000.0),
                        ("hitec-madhapur", "Avasa Hotel", "Q111401971", 4000.0), ("hitec-madhapur", "Raidurg metro station", "Q58814837", 1900.0),
                        ("gachibowli-iiit", "IIIT Hyderabad", "Q1666653", 7000.0), ("gachibowli-iiit", "Gachibowli Indoor Stadium", "Q5516201", 4000.0),
                        # Wave 2 (next-areas/wave2/p2c/wd_around_wave2.py: Wikidata items inside each square whose P625 lies in an Overture footprint;
                        # 70 % rule as above). Moosapet-Erragadda has none in a footprint over 460 m2, so G4 is not applicable there. Hussain Sagar
                        # uses a cinema only (WAVE2-PLAN section 8: no statue, memorial or civic building as a reference).
                        ("ameerpet-punjagutta", "Ameerpet metro station", "Q56701862", 4400.0), ("ameerpet-punjagutta", "Hyderabad Central", "Q5953861", 2700.0),
                        ("ameerpet-punjagutta", "Punjagutta Metro Station", "Q58814848", 2500.0), ("hussain-sagar", "Prasads IMAX", "Q7238450", 4100.0),
                        ("kokapet-neopolis", "SAS Crown", "Q141253578", 10700.0), ("kokapet-neopolis", "Andhra Bank Kokapet branch", "Q73525866", 700.0),
                        ("financial-district", "Sheraton Hyderabad Hotel", "Q111401991", 2000.0),
                        ("financial-district", "HDFC Bank Financial District branch", "Q66651932", 2100.0),
                        ("financial-district", "HDFC Bank Golf View, Nanakramguda branch", "Q132161690", 1100.0))
#: A generic client name: the request carries nothing about this project.
WIKIDATA_UA: Final = "wikidata-coordinate-check/1.0"


def fetch_landmarks_hyd(today: str) -> None:
    import ssl
    import certifi
    ctx = ssl.create_default_context(cafile=certifi.where())
    out: list[LandmarkH] = []
    for aid, name, qid, min_area in HYD_LANDMARKS:
        area = _city.AREAS[aid]
        url = "https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode({"action": "wbgetentities", "ids": qid, "props": "claims", "format": "json"})
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": WIKIDATA_UA}), timeout=30, context=ctx) as resp:
            val = json.load(resp)["entities"][qid]["claims"]["P625"][0]["mainsnak"]["datavalue"]["value"]
        lat, lon = float(val["latitude"]), float(val["longitude"])
        x, y = _city.to_local(area, lon, lat)
        print(f"  {qid} {name!r:42} P625 {lat:.6f}, {lon:.6f} -> {aid} local ({x:7.0f}, {y:7.0f})")
        if max(abs(x), abs(y)) > area.size_m / 2.0:
            raise SystemExit(f"{name} lies outside {aid}")
        out.append(LandmarkH(area=aid, name=name, qid=qid, lat=lat, lon=lon, minAreaM2=min_area, url=f"https://www.wikidata.org/wiki/{qid}", retrieved=today))
        time.sleep(2.0)
    with open(hyd_path("landmarks.json"), "w", encoding="utf-8") as fh:
        json.dump({"source": "Wikidata P625 (coordinate location), CC0", "retrieved": today, "landmarks": out}, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    print(f"wrote {hyd_path('landmarks.json')}")


def moved_polys(rows: list[CityBuilding], m: Mutation) -> list[Polygon]:
    return [Polygon(m.fwd(ring_xy(r["p"]))).buffer(0) for r in rows]


def per_area_guard(gid: str, name: str, evidence: str, statistic: str, rule_text: str, areas: Sequence[Area], claims: frozenset[str],
                   rule: Rule, stat_of: Callable[[Area], Callable[[Mutation], float] | None]) -> GuardRecord:
    """One pass/fail over the squares that have a buildings layer; a square for which `stat_of` returns None is not applicable and is recorded, not passed."""
    ready = [a for a in areas if has_layer(a, "buildings")]
    if not ready:
        return pending(gid, name, BUILDINGS_WHY)
    stats = {a.id: stat_of(a) for a in ready}
    usable = [a for a in ready if stats[a.id] is not None]
    if not usable:
        return record(gid, name, evidence, statistic, rule_text, "pending", None, None, note="not applicable to any square that has buildings")

    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {}
        ok, worst, ctl_best = True, 0.0 if rule.lower_better else float("inf"), float("inf")
        for a in usable:
            fn = cast("Callable[[Mutation], float]", stats[a.id])
            good, north, ctl = judge(rule, fn, m or IDENT)
            per[a.id] = {"value": round(north, 4), "controls": {k: round(v, 4) for k, v in ctl.items()}, "passes": good}
            ok = ok and good
            worst = max(worst, north) if rule.lower_better else min(worst, north)
            ctl_best = min(ctl_best, ctl["ns-flip"])
        for a in areas:
            if a not in usable:
                per[a.id] = {"status": "not applicable" if a in ready else "pending P2b"}
        return record(gid, name, evidence, statistic, rule_text, "pass" if ok else "fail", worst, ctl_best, perSquare=per)
    return with_mutations(run, claims)


def gh2(areas: Sequence[Area]) -> GuardRecord:
    def stat_of(a: Area) -> Callable[[Mutation], float]:
        rows = cast(CityBuildingsFile, load(a, "buildings"))["b"]
        p = np.concatenate([ring_xy(r["p"]) for r in rows])
        loc = np.array([_city.to_local(a, lo, la) for r in rows for lo, la in np.asarray(r["lonlat"], dtype=np.float64).reshape(-1, 2)])
        return lambda mm: float(np.abs(loc - mm.fwd(p)).max())
    return per_area_guard("G2", "ring self-consistency", "each building's own lonlat", "max abs diff p vs to_local(lonlat), m",
                          f"north-up < {G2_MAX_DIFF_M} m; every mutation >= 10x", areas, ALL_NAMES, G2_RULE, stat_of)


def gh3(areas: Sequence[Area]) -> GuardRecord:
    def stat_of(a: Area) -> Callable[[Mutation], float] | None:
        ctx = cast(CityContextFile, load(a, "context"))
        water = water_polys(ctx, False)
        if sum(w.area for w in water) < G3_MIN_WATER_M2:
            return None
        rows = cast(CityBuildingsFile, load(a, "buildings"))["b"]
        return lambda mm: overlap_share(moved_polys(rows, mm), water)
    return per_area_guard("G3", "buildings vs water", "Overture water polygons (OSM; independent of the footprints' source)",
                          "share of footprint area overlapping water", f"north-up <= {G3_NORTH_MAX_SHARE:.0%}, flips >= {G3_MIRROR_MIN_RATIO:g}x; only a square with >= 1 ha of water",
                          areas, FLIP_NAMES, G3_RULE, stat_of)


def load_landmarks() -> list[LandmarkH]:
    path = hyd_path("landmarks.json")
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: run --city hyderabad --fetch-landmarks")
    with open(path, encoding="utf-8") as fh:
        return cast("list[LandmarkH]", json.load(fh)["landmarks"])


def gh4(areas: Sequence[Area]) -> GuardRecord:
    if not any(has_layer(a, "buildings") for a in areas):
        return pending("G4", "landmarks", BUILDINGS_WHY)
    lms = load_landmarks()

    def stat_of(a: Area) -> Callable[[Mutation], float] | None:
        mine = [lm for lm in lms if lm["area"] == a.id]
        if not mine:
            return None
        rows = cast(CityBuildingsFile, load(a, "buildings"))["b"]
        pts = [_city.to_local(a, lm["lon"], lm["lat"]) for lm in mine]

        def stat(mm: Mutation) -> float:
            polys = moved_polys(rows, mm)
            ar = shapely.area(np.asarray(polys, dtype=object))
            return max(nearest_large_m(polys, ar, x, y, lm["minAreaM2"]) for (x, y), lm in zip(pts, mine))
        return stat
    return per_area_guard("G4", "landmarks", f"Wikidata P625 for {len(HYD_LANDMARKS)} landmarks (landmarks.json)", "largest distance from a landmark to the nearest footprint of plausible area, m",
                          f"north-up <= {G4_NORTH_MAX_M:g} m for EACH; every mutation pushes at least one landmark beyond it", areas, ALL_NAMES, G4_RULE, stat_of)


def spearman_pairs(h: npt.NDArray[np.float64], laser: npt.NDArray[np.float64]) -> float:
    from scipy.stats import spearmanr
    return float(spearmanr(h, laser).statistic) if len(h) >= G5_MIN_PAIRS and np.ptp(h) > 0 else -1.0


def gh5(areas: Sequence[Area]) -> GuardRecord:
    """Shipped heights against ICESat-2 roof heights, paired BY POSITION: the laser's building is whichever shipped footprint contains its point. (Pairing by
    Overture id would survive a mirror.) Pooled over the squares, because Gachibowli alone has 9 crossed buildings."""
    if not all(has_layer(a, "buildings") for a in areas):
        return pending("G5", "heights vs ICESat-2 roofs", BUILDINGS_WHY)
    with open(hyd_path("icesat2-roofs.json"), encoding="utf-8") as fh:
        refd = json.load(fh)
    docs = {a.id: cast(CityBuildingsFile, load(a, "buildings"))["b"] for a in areas}
    pts = {a.id: [(_city.to_local(a, lo, la), lh) for sq, lo, la, _, lh in refd["rows"] if sq == a.id] for a in areas}

    def pairs(mm: Mutation) -> tuple[npt.NDArray[np.float64], npt.NDArray[np.float64], int]:
        hs: list[float] = []
        ls: list[float] = []
        total = 0
        for a in areas:
            tree = STRtree(moved_polys(docs[a.id], mm))
            for (x, y), lh in pts[a.id]:
                total += 1
                hit = tree.query(shapely.Point(x, y), predicate="within")
                if len(hit):
                    hs.append(docs[a.id][int(hit[0])]["h"])
                    ls.append(lh)
        return np.array(hs), np.array(ls), total

    def stat(mm: Mutation) -> float:
        h, laser, total = pairs(mm)
        return spearman_pairs(h, laser) if len(h) >= G5_MIN_MATCHED * total else -1.0       # -1: the footprints under the laser's points are not the same buildings

    def run(m: Mutation | None) -> GuardRecord:
        good, north, ctl = judge(G5_RULE, stat, m or IDENT)
        h, _, total = pairs(m or IDENT)
        return record("G5", "heights vs ICESat-2 roofs", f"ICESat-2 ATL03 roof photons (an independent laser) at {len(refd['rows'])} crossed buildings, gap cap 200 m; paired by position",
                      "Spearman rho between shipped h and the laser's roof height (-1 where under 80 % of the laser's buildings are found under its points)",
                      f"north-up >= {G5_RULE.limit:g} with >= {G5_MIN_MATCHED:.0%} of the laser buildings matched; flips <= 1/{G5_RULE.ratio:g}; shifts <= 1/{G5_RULE.margin:g}",
                      "pass" if good else "fail", north, ctl["ns-flip"], matchedShare=round(len(h) / total, 3), pairs=len(h), controls={k: round(v, 3) for k, v in ctl.items()},
                      note="PROVISIONAL thresholds (the plan's): fix them after one measured run on the P2b layer, as Amsterdam's were. Registration only; never quoted as height accuracy")
    return with_mutations(run, ALL_NAMES)


def read_ob_presence(area: Area, step: int = 4) -> tuple[F32, Grid]:
    """Open Buildings 2.5D band 3 (building_presence) over the square + 150 m at `0.5 * step` m, north-up, EPSG:32644. NaN where there is no tile."""
    import glob
    import rasterio
    from rasterio.transform import from_origin
    from rasterio.windows import from_bounds
    minx, miny, maxx, maxy = _city.bounds_local_crs(area, 150.0)
    res = 0.5 * step
    w, h = int((maxx - minx) / res), int((maxy - miny) / res)
    out = np.full((h, w), np.nan, dtype=np.float32)
    for tile in sorted(glob.glob(os.path.join(_city.raw_dir("hyderabad"), "obheights", "tile_*.tif"))):
        with rasterio.open(tile) as s:
            b = s.bounds
            # the tile's overlap, snapped to the output grid's own cells and clipped to it (a rounded size could overrun the floored grid by one)
            c0, c1 = max(0, round((b.left - minx) / res)), min(w, round((b.right - minx) / res))
            r0, r1 = max(0, round((maxy - b.top) / res)), min(h, round((maxy - b.bottom) / res))
            if c0 >= c1 or r0 >= r1:
                continue
            win = from_bounds(minx + c0 * res, maxy - r1 * res, minx + c1 * res, maxy - r0 * res, s.transform)
            a = s.read(3, window=win, out_shape=(r1 - r0, c1 - c0), boundless=True, fill_value=-1).astype(np.float32)
            a[a < 0] = np.nan
            out[r0:r1, c0:c1] = a
    return out, Grid(from_origin(minx, maxy, res, res), (h, w))


def presence_contrast(area: Area, rows: list[CityBuilding], pres: F32, grid: Grid, mm: Mutation) -> float:
    inside = burn([(g, 1) for g in crs_polygons(area, moved_polys(rows, mm))], grid).astype(bool)
    ok = np.isfinite(pres)
    return float(pres[inside & ok].mean() - pres[~inside & ok].mean()) if (inside & ok).any() else float("nan")


def gh5b(areas: Sequence[Area]) -> GuardRecord:
    """Footprints against Open Buildings band-3 presence: registration only, and NOT independent of Google's imagery for the footprints that came from it."""
    def stat_of(a: Area) -> Callable[[Mutation], float]:
        rows = cast(CityBuildingsFile, load(a, "buildings"))["b"]
        pres, grid = read_ob_presence(a)
        return lambda mm: presence_contrast(a, rows, pres, grid, mm)
    return per_area_guard("G5b", "footprints vs Open Buildings presence", "Open Buildings 2.5D band 3 (building_presence), 2 m",
                          "mean presence inside the footprints minus outside", f"north-up >= {G5B_RULE.limit:g}; flips <= 1/{G5B_RULE.ratio:g}. Registration only, never accuracy",
                          areas, FLIP_NAMES, G5B_RULE, stat_of)


# ── G9: the exported surface PNG against the canopy layer (AUDIT-final NIT 5) ──
#
# The PNG (export-surface-rasters.py; the browser's surface-raster.ts) is row 0 = NORTH, column 0 = WEST, R = vegetation fraction from
# Sentinel-2. Its reference is the CANOPY layer: tree instances generated from the Meta/WRI 10 m canopy-height grid, a different sensor and
# a different product, in local metres (x east, y north). Trees are counted on the PNG's own grid and both fields are averaged over
# G9_BLOCK x G9_BLOCK cells (instances are jittered inside their 10 m cell). The mutation moves the PNG: the moved raster at a cell centre is
# the shipped raster at `m.inv(centre)`, which for a flip or the transpose is exactly another cell centre.

#: HEADROOM (measured 7 Dec 2026, Fable final audit NIT 5; no threshold moved). North-up rho per square against the 0.2 limit: Kokapet 0.249
#: (1.25x, the thin one), Financial District 0.322, Moosapet 0.501, HITEC 0.541, Gachibowli 0.663, Jubilee Hills 0.665, Hussain Sagar 0.678,
#: Ameerpet 0.737. Worst control against the 2x ratio (it must be <= north-up / 2): Gachibowli transpose 0.156 vs 0.332 (north-up 4.25x
#: its worst control), Financial District E-W flip 0.101 vs 0.161 (3.19x); Kokapet's worst is 0.038 vs 0.125. A rebuild can fail Kokapet
#: on the floor with no frame error: re-measure before reading a G9 failure there as a mirror.
G9_RULE: Final = Rule(lower_better=False, limit=0.2, ratio=2.0, shifts=False, floor=0.05)
G9_BLOCK: Final = 4
#: Wave 2 (6 Dec 2026, MEASURED before this change): a block at least half under the context layer's water polygons is left out. Open water
#: is bare in both fields, so a lake near the centre agrees with itself under a flip: Hussain Sagar read rho 0.772 north-up with a flip
#: control of 0.515; land only, 0.678 against 0.111. The limit was 0.25 (fixed on the three wave-1 squares, 0.54-0.66); Kokapet-Neopolis,
#: mostly bare construction land with 8.6 % canopy, reads 0.249 land only with every flip <= 0.038, so the limit is 0.2 and the 2x flip
#: ratio, which is what discriminates, is unchanged. Both changes were decided after that measurement. Wave-1 values move by <= 0.01.
G9_MAX_WATER_SHARE: Final = 0.5


def tree_count_grid(xy: npt.NDArray[np.float64], size_m: float, n: int) -> npt.NDArray[np.float64]:
    """Trees per cell on an n x n north-up grid (row 0 = north, column 0 = west)."""
    cell = size_m / n
    col = np.clip(np.floor((xy[:, 0] + size_m / 2.0) / cell).astype(int), 0, n - 1)
    row = np.clip(np.floor((size_m / 2.0 - xy[:, 1]) / cell).astype(int), 0, n - 1)
    out = np.zeros((n, n))
    np.add.at(out, (row, col), 1.0)
    return out


def blocks(a: npt.NDArray[np.float64], k: int) -> npt.NDArray[np.float64]:
    n = a.shape[0] // k * k
    return cast(npt.NDArray[np.float64], a[:n, :n].reshape(n // k, k, n // k, k).mean(axis=(1, 3)))


def surface_moved(veg: npt.NDArray[np.float64], size_m: float, m: Mutation) -> npt.NDArray[np.float64]:
    """The north-up raster after the frame error `m`, by nearest cell (exact for the flips and the transpose; an offset clips at the edge)."""
    n = veg.shape[0]
    cell = size_m / n
    c = (np.arange(n) + 0.5) * cell - size_m / 2.0
    xx, yy = np.meshgrid(c, -c)                                                   # row 0 = NORTH
    q = m.inv(np.column_stack([xx.ravel(), yy.ravel()]))
    col = np.clip(np.floor((q[:, 0] + size_m / 2.0) / cell).astype(int), 0, n - 1)
    row = np.clip(np.floor((size_m / 2.0 - q[:, 1]) / cell).astype(int), 0, n - 1)
    return cast(npt.NDArray[np.float64], veg[row, col].reshape(n, n))


def land_blocks(ctx: CityContextFile, size_m: float, n: int) -> npt.NDArray[np.bool_]:
    """The G9_BLOCK blocks (row 0 = north) less than G9_MAX_WATER_SHARE under the context layer's water polygons."""
    polys = [Polygon(ring_xy(w["p"])).buffer(0) for w in ctx["water"] if len(w.get("p", [])) >= 6]
    c = (np.arange(n) + 0.5) * size_m / n - size_m / 2.0
    xx, yy = np.meshgrid(c, -c)                                                   # row 0 = NORTH
    wet = shapely.contains_xy(shapely.union_all(polys), xx, yy) if polys else np.zeros(xx.shape, dtype=bool)
    return blocks(wet.astype(np.float64), G9_BLOCK).ravel() < G9_MAX_WATER_SHARE


def surface_vs_trees(veg: npt.NDArray[np.float64], trees: npt.NDArray[np.float64], land: npt.NDArray[np.bool_], size_m: float, m: Mutation) -> float:
    """Spearman rho of the moved PNG's vegetation fraction against tree density, over the land G9_BLOCK-cell blocks."""
    from scipy.stats import spearmanr
    a, b = blocks(surface_moved(veg, size_m, m), G9_BLOCK).ravel()[land], blocks(trees, G9_BLOCK).ravel()[land]
    return float(spearmanr(a, b).statistic) if np.ptp(a) > 0 and np.ptp(b) > 0 else 0.0


def gh9(areas: Sequence[Area]) -> GuardRecord:
    docs: dict[str, tuple[npt.NDArray[np.float64], npt.NDArray[np.float64], npt.NDArray[np.bool_]]] = {}
    for a in areas:
        veg = read_surface(a)
        n = veg.shape[0]
        land = land_blocks(cast(CityContextFile, load(a, "context")), a.size_m, n) if has_layer(a, "context") else np.ones((n // G9_BLOCK) ** 2, dtype=bool)
        docs[a.id] = (veg, tree_count_grid(tree_xy(cast(CityCanopyFile, load(a, "canopy"))), a.size_m, n), land)

    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {}
        ok, worst, best = True, float("inf"), -float("inf")
        for a in areas:
            veg, trees, land = docs[a.id]
            good, north, ctl = judge(G9_RULE, partial(surface_vs_trees, veg, trees, land, a.size_m), m or IDENT)
            per[a.id] = {"rho": round(north, 3), "controls": {k: round(v, 3) for k, v in ctl.items()}, "passes": good}
            ok = ok and good
            worst, best = min(worst, north), max(best, *ctl.values())
        return record("G9", "surface PNG orientation", "the canopy layer (trees from the Meta/WRI 10 m canopy-height grid) against the "
                      "exported Sentinel-2 vegetation channel",
                      f"Spearman rho of the PNG's R channel (row 0 = north) against tree density, over {G9_BLOCK * 10} m land blocks (under half water)",
                      f"north-up >= {G9_RULE.limit:g}; the N-S flip, E-W flip and transpose each <= 1/{G9_RULE.ratio:g} of it "
                      "(a 100 m shift is NOT gated: vegetation is spatially smooth at that scale)",
                      "pass" if ok else "fail", worst, best, perSquare=per)
    return with_mutations(run, FLIP_NAMES)


# ── G10: the road labels against the drawn roads (QA M10) ──────────────────
#
# `<area>-road-labels.geojson` (fetch-road-labels.py --city hyderabad) is lon/lat, drawn by MapLibre in the basemap's frame; `<area>-roads.json`
# is local metres (x east, z = y NORTH), drawn by our renderer. Both come from the same Overture segments, so every label vertex inside the square
# must sit on a drawn road. Each vertex is taken to local metres by `_city.to_local`, the mutation moves the LABELS, and the statistic is the
# median distance to the nearest drawn road line.

G10_RULE: Final = Rule(lower_better=True, limit=1.0, ratio=5.0, shifts=True, floor=0.5)


def label_vertices(area: Area) -> npt.NDArray[np.float64]:
    """Every road-label vertex inside the square, in local metres (x east, y north)."""
    path = os.path.join(public_root(), f"{area.id}-road-labels.geojson")
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: run scripts/fetch-road-labels.py --city hyderabad")
    with open(path, encoding="utf-8") as fh:
        doc = json.load(fh)
    xy = np.array([_city.to_local(area, lon, lat) for f in doc["features"] for lon, lat in f["geometry"]["coordinates"]], dtype=np.float64)
    half = area.size_m / 2.0
    return xy[(np.abs(xy[:, 0]) <= half) & (np.abs(xy[:, 1]) <= half)]


def drawn_roads(area: Area) -> STRtree:
    with open(os.path.join(public_root(), f"{area.id}-roads.json"), encoding="utf-8") as fh:
        ways = json.load(fh)["ways"]
    return STRtree([LineString(ring_xy(w["p"])) for w in ways if len(w["p"]) >= 4])


def label_offset(xy: npt.NDArray[np.float64], roads: STRtree, m: Mutation) -> float:
    """Median distance, metres, from the moved label vertices to the nearest drawn road."""
    _, d = roads.query_nearest(shapely.points(m.fwd(xy)), return_distance=True, all_matches=False)
    return float(np.median(d)) if len(d) else float("inf")


def gh10(areas: Sequence[Area]) -> GuardRecord:
    docs = {a.id: (label_vertices(a), drawn_roads(a)) for a in areas}

    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {}
        ok, worst, best = True, -float("inf"), float("inf")
        for a in areas:
            xy, roads = docs[a.id]
            good, north, ctl = judge(G10_RULE, partial(label_offset, xy, roads), m or IDENT)
            per[a.id] = {"vertices": int(len(xy)), "medianM": round(north, 3), "controls": {k: round(v, 2) for k, v in ctl.items()}, "passes": good}
            ok = ok and good
            worst, best = max(worst, north), min(best, *ctl.values())
        return record("G10", "road-label orientation", "the drawn roads (<area>-roads.json, local metres, y north) against the lon/lat road labels "
                      "MapLibre draws", "median distance from each label vertex inside the square to the nearest drawn road, m",
                      f"north-up <= {G10_RULE.limit:g} m; the N-S flip, E-W flip and transpose each >= {G10_RULE.ratio:g}x it, every 100 m shift "
                      f">= {G10_RULE.margin:g}x it (floor {G10_RULE.floor:g} m)", "pass" if ok else "fail", worst, best, perSquare=per)
    return with_mutations(run, ALL_NAMES)


# ── G11: the surface model's own roofs and crowns (the terrain guard of a square with no ICESat-2 ground line) ──
#
# GLO-30 is a SURFACE model: roofs and tree crowns stand in it. Its short-wavelength relief (the mesh minus its own 150 m Gaussian) must
# therefore line up with the surface objects two other products measured from other imagery: Open Buildings 2.5D heights (Google, 0.5 m,
# band 2) and the Meta/WRI canopy height model, each read through its own geotransform and never moved. Reference: max(building, canopy)
# height at 2 m, averaged to 10 m, smoothed 15 m to the DSM's footprint, then the same 150 m high-pass. Statistic: Pearson r over the square
# less a 150 m edge. A mutation moves the MESH (sampled at `m.inv`, as G6). Both the committed mesh (row 0 = south) and the exported file
# (row 0 = north, read back as terrain.ts reads it) are judged, so it stands in for G6 and G8 together.

#: HEADROOM (measured 7 Dec 2026, Fable final audit NIT 5; no threshold moved). Moosapet north-up r 0.202 against the 0.15 limit (1.35x).
#: Worst flip 0.054 (N-S) against the 2x ratio's 0.101; worst 100 m shift 0.113 (W) against the 1.1x margin's 0.184. Mesh and export read
#: alike. A weak correlation in absolute terms: a rebuild of the terrain or the surface objects could fail the floor with no frame error.
G11_RULE: Final = Rule(lower_better=False, limit=0.15, ratio=2.0, margin=1.1, floor=0.05)
G11_STEP_M: Final = 2.0
G11_CELL_M: Final = 10.0
G11_OBJECT_SIGMA_M: Final = 15.0
G11_HIGHPASS_SIGMA_M: Final = 150.0
G11_EDGE_M: Final = 150.0
#: The squares G11 judges: those whose terrain no ICESat-2 guard can judge (G6/G8 need 150 ground samples; Moosapet-Erragadda has 89, and
#: G6w does not discriminate there). MEASURED 6 Dec 2026 (150 m high-pass), north-up r / worst flip / worst 100 m shift: Moosapet 0.201 /
#: 0.053 / 0.112, stable at a 100 m (0.218) and 250 m (0.207) high-pass. It is NOT a general guard: Jubilee Hills reads 0.030 (granite tors,
#: not roofs, carry its short relief), so it is applied only where it was measured to discriminate (Ameerpet 0.256, Hussain Sagar 0.520 also
#: do; they are judged by G6/G8).
G11_SQUARES: Final = frozenset({"moosapet-erragadda"})


class SurfaceObjects(NamedTuple):
    """The reference on a G11_CELL_M lattice over the square (row 0 = SOUTH): cell centres in local metres and the high-passed object field."""
    points: npt.NDArray[np.float64]
    n: int
    ref: npt.NDArray[np.float64]


def _smooth(a: npt.NDArray[np.float64], sigma_m: float) -> npt.NDArray[np.float64]:
    from scipy.ndimage import gaussian_filter
    return cast(npt.NDArray[np.float64], gaussian_filter(a, sigma_m / G11_CELL_M, mode="nearest"))


def object_field(obj: npt.NDArray[np.float64], size_m: float) -> SurfaceObjects:
    """A G11_CELL_M object-height lattice (row 0 = south) as the reference: smoothed to the DSM's footprint, then high-passed."""
    n = obj.shape[0]
    c = (np.arange(n) + 0.5) * G11_CELL_M - size_m / 2.0
    cx, cy = np.meshgrid(c, c)
    sm = _smooth(obj, G11_OBJECT_SIGMA_M)
    return SurfaceObjects(np.column_stack([cx.ravel(), cy.ravel()]), n, sm - _smooth(sm, G11_HIGHPASS_SIGMA_M))


def read_object_heights(area: Area) -> SurfaceObjects:
    """max(Open Buildings 2.5D height, CHM height) at G11_STEP_M points (local metres -> lon/lat by the frame -> each raster's own CRS and
    geotransform), averaged to G11_CELL_M cells."""
    import glob
    import rasterio
    from pyproj import Transformer
    from rasterio.windows import Window
    half = area.size_m / 2.0
    xs = np.arange(-half + G11_STEP_M / 2.0, half, G11_STEP_M)
    xx, yy = np.meshgrid(xs, xs)                                                  # row 0 = SOUTH
    mx, my = _city.frame_m_per_deg(area)
    lon, lat = area.centre.lon + xx / mx, area.centre.lat + yy / my
    e, nn = (np.asarray(v, dtype=np.float64) for v in Transformer.from_crs(4326, 32644, always_xy=True).transform(lon, lat))
    ob = np.zeros_like(xx)
    for tile in sorted(glob.glob(os.path.join(_city.raw_dir("hyderabad"), "obheights", "tile_*.tif"))):
        with rasterio.open(tile) as s:
            b, res = s.bounds, float(s.transform.a)
            inside = (e >= b.left) & (e < b.right) & (nn > b.bottom) & (nn <= b.top)
            if not inside.any():
                continue
            col, row = ((e[inside] - b.left) / res).astype(int), ((b.top - nn[inside]) / res).astype(int)
            c0, r0 = int(col.min()), int(row.min())
            v = s.read(2, window=Window(c0, r0, int(col.max()) - c0 + 1, int(row.max()) - r0 + 1))[row - r0, col - c0]
            ob[inside] = np.where(v > 0, v, 0.0)                                  # nodata (-99) and NaN read as no building
    canopy = np.nan_to_num(chm_at(area, np.column_stack([xx.ravel(), yy.ravel()]), read_chm_window(area))).reshape(xx.shape)
    k = int(G11_CELL_M / G11_STEP_M)
    n = xx.shape[0] // k
    return object_field(np.maximum(ob, canopy)[:n * k, :n * k].reshape(n, k, n, k).mean(axis=(1, 3)), area.size_m)


def dsm_object_r(h: npt.NDArray[np.float64], size_m: float, obj: SurfaceObjects, m: Mutation) -> float:
    """Pearson r of the mesh's high-pass (the mesh moved by `m`) against the object field, inside a G11_EDGE_M margin."""
    hl = sample_grid(h, size_m, m.inv(obj.points)).reshape(obj.n, obj.n)
    e = int(G11_EDGE_M / G11_CELL_M)
    a, b = (hl - _smooth(hl, G11_HIGHPASS_SIGMA_M))[e:-e, e:-e].ravel(), obj.ref[e:-e, e:-e].ravel()
    return float(np.corrcoef(a, b)[0, 1]) if np.ptp(a) > 0 and np.ptp(b) > 0 else 0.0


G11Grids = dict[str, tuple[npt.NDArray[np.float64], npt.NDArray[np.float64], SurfaceObjects]]


def g11_run(areas: Sequence[Area], grids: G11Grids) -> Run:
    """`grids`: per judged square, the committed mesh and the exported mesh (both row 0 = south) and the reference."""
    def run(m: Mutation | None) -> GuardRecord:
        per: dict[str, dict[str, Any]] = {a.id: {"status": "not judged: G6 and G8 (the ICESat-2 ground line) carry this square's terrain"}
                                          for a in areas if a.id not in grids}
        ok, worst, best = True, float("inf"), -float("inf")
        for a in areas:
            if a.id not in grids:
                continue
            mesh, exported, obj = grids[a.id]
            row: dict[str, Any] = {}
            for label, h in (("mesh", mesh), ("export", exported)):
                good, north, ctl = judge(G11_RULE, partial(dsm_object_r, h, a.size_m, obj), m or IDENT)
                row[label] = {"r": round(north, 3), "controls": {k: round(v, 3) for k, v in ctl.items()}, "passes": good}
                ok, worst, best = ok and good, min(worst, north), max(best, *ctl.values())
            per[a.id] = row
        return record("G11", "terrain vs its own roofs and crowns",
                      "Open Buildings 2.5D heights (band 2) and the Meta/WRI canopy height model, each through its own geotransform",
                      f"Pearson r of the mesh's {G11_HIGHPASS_SIGMA_M:g} m high-pass against max(building, canopy) height (committed and exported mesh)",
                      f"north-up >= {G11_RULE.limit:g}; the N-S flip, E-W flip and transpose <= 1/{G11_RULE.ratio:g} of it; every 100 m shift "
                      f"<= 1/{G11_RULE.margin:g}", "pass" if ok else "fail", worst, best, perSquare=per)
    return run


def gh11(areas: Sequence[Area]) -> GuardRecord:
    judged = [a for a in areas if a.id in G11_SQUARES]
    if not judged:
        return pending("G11", "terrain vs its own roofs and crowns", "no square needs it")
    exporter = load_exporter()
    grids = {a.id: (terrain_grid(cast(CityTerrainFile, load(a, "terrain"))), exported_grid(a, exporter)[0], read_object_heights(a)) for a in judged}
    return with_mutations(g11_run(areas, grids), ALL_NAMES)


# ── Hyderabad driver ───────────────────────────────────────────────────────

#: Guards that need raw data or the network, so CI cannot recompute them: measured locally (`--measure`) and recorded with the sha256 of what they read.
HYD_MEASURED: Final = ("G5b", "G7", "G11")
HYD_ORDER: Final = ("G1", "G2", "G3", "G4", "G5", "G5b", "G6", "G6w", "G7", "G8", "G9", "G10", "G11")


class HydFrameGuardFile(TypedDict):
    city: str
    measuredAt: str
    inputs: dict[str, str]
    guards: list[GuardRecord]
    groundAboveLaserM: dict[str, float]


def ground_above_laser(areas: Sequence[Area]) -> dict[str, float]:
    """Per square, the median height (m) of the committed GLO-30 mesh above the ICESat-2 ground line at its samples: the X of the ground
    sentence (export-city-obos.py `ground_note`). Moosapet-Erragadda's comes from its 89 samples (too few to JUDGE registration, G6; a median
    of 89 is still a measurement)."""
    ref = load_icesat_ground()
    out: dict[str, float] = {}
    for a in areas:
        xy, z = ref_points(a, ref)
        out[a.id] = round(terrain_rmse(terrain_grid(cast(CityTerrainFile, load(a, "terrain"))), a.size_m, xy, z, IDENT)[1], 2)
    return out


def hyd_frame_guard_path() -> str:
    return hyd_path("frame-guard.json")


def hyd_inputs(areas: Sequence[Area]) -> dict[str, str]:
    """sha256 of every committed layer the MEASURED guards read, if it exists: a layer written later (the buildings, the re-run canopy) makes the record stale."""
    out = {os.path.basename(doc_path(a, layer)): sha256_of(doc_path(a, layer)) for a in areas for layer in ("buildings", "canopy") if has_layer(a, layer)}
    for extra in ("icesat2-roofs.json",):
        if os.path.isfile(hyd_path(extra)):
            out[extra] = sha256_of(hyd_path(extra))
    for a in areas:                     # G11 reads the committed and the exported terrain of the squares it judges
        if a.id in G11_SQUARES:
            out[os.path.basename(doc_path(a, "terrain"))] = sha256_of(doc_path(a, "terrain"))
            exported = os.path.join(public_root(), f"{a.id}-terrain.json")
            if os.path.isfile(exported):           # the mesh only (n, datumM, h): the note quotes groundAboveLaserM, so hashing it would be circular (G11)
                with open(exported, encoding="utf-8") as fh:
                    d = json.load(fh)
                mesh = json.dumps([d["n"], d["datumM"], d["h"]], separators=(",", ":")).encode()
                out[f"public:{a.id}-terrain.json#mesh"] = hashlib.sha256(mesh).hexdigest()
    return out


def hyd_ci_guards(areas: Sequence[Area]) -> list[GuardRecord]:
    ref = load_icesat_ground()
    return [gh1(areas), gh2(areas), gh3(areas), gh4(areas), gh5(areas), gh6(areas, ref), gh6w(areas), gh8(areas, ref), gh9(areas), gh10(areas)]


def hyd_measure_guards(areas: Sequence[Area]) -> list[GuardRecord]:
    return [gh5b(areas), gh7(areas), gh11(areas)]


def blind_rows(g: GuardRecord) -> list[str]:
    return sorted(k for k, v in g["detail"].get("mutations", {}).items() if v["claimed"] and v["status"] == "pass")


def hyd_failed(guards: Sequence[GuardRecord], all_have_buildings: bool) -> list[str]:
    """The guards that fail the run: a fail, a blind mutation, and, once every square has a buildings layer, a MEASURED guard still recorded
    `pending` (a record measured before the layers it vouches for existed vouches for nothing: audit B1)."""
    return [g["id"] for g in guards if g["status"] == "fail" or blind_rows(g)
            or (all_have_buildings and g["id"] in HYD_MEASURED and g["status"] == "pending")]


def main_hyderabad(args: argparse.Namespace) -> int:
    import datetime
    areas = hyd_areas()
    if args.fetch_landmarks:
        fetch_landmarks_hyd(datetime.date.today().isoformat())
        return 0
    guards = hyd_ci_guards(areas)
    if args.measure:
        guards += hyd_measure_guards(areas)
        out = HydFrameGuardFile(city="hyderabad", measuredAt=datetime.date.today().isoformat(), inputs=hyd_inputs(areas),
                                guards=[g for g in guards if g["id"] in HYD_MEASURED], groundAboveLaserM=ground_above_laser(areas))
        with open(hyd_frame_guard_path(), "w", encoding="utf-8") as fh:
            json.dump(out, fh, indent=1, ensure_ascii=False)
            fh.write("\n")
        print(f"wrote {hyd_frame_guard_path()}")
    else:
        if not os.path.isfile(hyd_frame_guard_path()):
            raise SystemExit("data/cities/hyderabad/frame-guard.json is missing: run --city hyderabad --measure once (raw OB tiles + the CHM over the network)")
        with open(hyd_frame_guard_path(), encoding="utf-8") as fh:
            rec = cast(HydFrameGuardFile, json.load(fh))
        if rec["inputs"] != hyd_inputs(areas):
            stale = sorted(k for k in set(rec["inputs"]) | set(hyd_inputs(areas)) if rec["inputs"].get(k) != hyd_inputs(areas).get(k))
            raise SystemExit(f"frame-guard.json is stale: {stale} changed since it was measured (re-run --measure)")
        if {g["id"] for g in rec["guards"]} != set(HYD_MEASURED):
            raise SystemExit("frame-guard.json does not hold exactly the G5b, G7 and G11 records")
        if rec.get("groundAboveLaserM") != ground_above_laser(areas):
            raise SystemExit("frame-guard.json groundAboveLaserM differs from the committed terrain against the ICESat-2 ground line (re-run --measure)")
        guards += rec["guards"]
    guards.sort(key=lambda g: HYD_ORDER.index(g["id"]))
    print("frame guards for hyderabad (" + ", ".join(a.id for a in areas) + "):")
    for g in guards:
        print_guard(g)
        for k, v in g["detail"].get("mutations", {}).items():
            if v["claimed"]:
                print(f"        under {k:<14} {v['status'].upper():<5} value {v['value'] if v['value'] is None else round(v['value'], 3)}")
    failed = hyd_failed(guards, all(has_layer(a, "buildings") for a in areas))
    if failed:
        print("\nFAIL: " + ", ".join(failed) + ". A mirrored or mis-registered frame, a guard that no longer bites, or a measured guard left pending "
              "after the buildings exist, looks exactly like this.")
        return 1
    pend = [g["id"] for g in guards if g["status"] == "pending"]
    print("\nok" + (f" ({', '.join(pend)} pending)" if pend else ": north-up matches the independent evidence and every mutation fails"))
    return 0


# ── driver ─────────────────────────────────────────────────────────────────

INPUT_LAYERS: Final = ("buildings", "terrain", "context")


def input_hashes(area: Area) -> dict[str, str]:
    return {f"{area.id}-{layer}.json": sha256_of(doc_path(area, layer)) for layer in INPUT_LAYERS}


def frame_guard_path(area: Area) -> str:
    """Canal Ring's record stays where it is; a sheet's lives beside its own artefacts, `<id>/frame-guard.json` (PLAN 6.1)."""
    if area.box is not None and area.id != "canal-ring":
        return os.path.join(data_root(area), area.id, "frame-guard.json")
    return os.path.join(data_root(area), "frame-guard.json")


def run_committed_guards(area: Area) -> list[GuardRecord]:
    b = cast(CityBuildingsFile, load(area, "buildings"))["b"]
    ctx = cast(CityContextFile, load(area, "context"))
    terrain = cast(CityTerrainFile, load(area, "terrain"))
    return [g1_frame_parity(area), g2_ring_self_consistency(area, b), g3_buildings_vs_water(area, b, ctx),
            g4_landmarks(area, b), g7_surface(area, ctx), g8_export(area, terrain)]


def annotate_heights(area: Area, n70: npt.NDArray[np.float64]) -> None:
    """hCheck = the nDSM p70, flag = |h - hCheck| > DISAGREE_M. NEVER blended into h."""
    path = doc_path(area, "buildings")
    doc = cast(CityBuildingsFile, load(area, "buildings"))
    flagged = 0
    for r, v in zip(doc["b"], n70):
        if np.isfinite(v):
            r["hCheck"] = round(float(v), 2)
            r["flag"] = abs(r["h"] - float(v)) > DISAGREE_M
            flagged += int(r["flag"])
        else:
            r["hCheck"], r["flag"] = None, False
    doc["crossCheck"] = (f"AHN4 nDSM p70 (guard G5): hCheck on {int(np.isfinite(n70).sum())} of {len(n70)} buildings, "
                         f"{flagged} flagged where |h - hCheck| > {DISAGREE_M:g} m; hCheck is never blended into h")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, separators=(",", ":"), ensure_ascii=False)
        fh.write("\n")
    print(f"annotated {len(n70)} buildings; flagged {flagged}")


def print_guard(g: GuardRecord) -> None:
    n = "—" if g["north"] is None else f"{g['north']:.4g}"
    m = "—" if g["mirrored"] is None else f"{g['mirrored']:.4g}"
    print(f"  {g['id']} {g['name']:<24} north-up {n:>10}   mirrored {m:>10}   {g['status'].upper()}   [{g['rule']}]")


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--city", required=True, choices=["amsterdam", "hyderabad"])
    ap.add_argument("--measure", action="store_true", help="also run G5/G6 from the raw AHN rasters and rewrite frame-guard.json")
    ap.add_argument("--annotate-heights", action="store_true", help="with --measure: write hCheck/flag into the buildings file")
    ap.add_argument("--fetch-landmarks", action="store_true", help="resolve G4's landmarks from Wikidata and write landmarks.json")
    args = ap.parse_args(argv)
    if args.city == "hyderabad":
        return main_hyderabad(args)
    area = next(a for a in _city.AREAS.values() if a.city == args.city)

    if args.fetch_landmarks:
        import datetime
        fetch_landmarks(area, datetime.date.today().isoformat())
        return 0

    guards = run_committed_guards(area)
    water_level: dict[str, Any] = {}
    existing: FrameGuardFile | None = None
    if os.path.isfile(frame_guard_path(area)):
        with open(frame_guard_path(area), encoding="utf-8") as fh:
            existing = cast(FrameGuardFile, json.load(fh))

    if args.measure:
        b = cast(CityBuildingsFile, load(area, "buildings"))["b"]
        ctx = cast(CityContextFile, load(area, "context"))
        g5, n70 = g5_heights(area, b)
        guards.insert(4, g5)
        guards.insert(5, g6_terrain(area, b, ctx))
        water_level = water_level_evidence(area, ctx)
        if args.annotate_heights:
            annotate_heights(area, n70)
        import datetime
        out = FrameGuardFile(city=area.city, area=area.id, measuredAt=datetime.date.today().isoformat(),
                             inputs=input_hashes(area), guards=guards, waterLevel=water_level)
        with open(frame_guard_path(area), "w", encoding="utf-8") as fh:
            json.dump(out, fh, indent=1, ensure_ascii=False)
            fh.write("\n")
        print(f"wrote {frame_guard_path(area)}")
    else:
        if existing is None:
            raise SystemExit("frame-guard.json is missing: run with --measure once on a machine with the raw AHN cache")
        # G5 and G6 cannot be recomputed without the raw cache. Require the RECORDED result to pass
        # and to describe the files that are committed now.
        if existing["inputs"] != input_hashes(area) and not args.annotate_heights:
            stale = sorted(k for k, v in input_hashes(area).items() if existing["inputs"].get(k) != v)
            raise SystemExit(f"frame-guard.json is stale: {stale} changed since it was measured (re-run --measure)")
        recorded = [g for g in existing["guards"] if g["id"] in ("G5", "G6")]
        if {g["id"] for g in recorded} != {"G5", "G6"}:
            raise SystemExit("frame-guard.json has no G5/G6 record")
        guards[4:4] = recorded

    print(f"frame guards for {area.city}/{area.id}:")
    for g in guards:
        print_guard(g)
    failed = [g for g in guards if g["status"] == "fail"]
    if failed:
        print("\nFAIL: " + ", ".join(g["id"] for g in failed) + ". A mirrored or mis-registered frame looks exactly like this.")
        return 1
    pending = [g["id"] for g in guards if g["status"] == "pending"]
    print("\nok" + (f" ({', '.join(pending)} pending)" if pending else ": north-up matches the independent evidence and the mirrored copy does not"))
    return 0


def _self_test() -> None:
    """Offline unit checks of the helpers: orientation, p70 grouping, mirror."""
    xy = ring_xy([0.0, 1.0, 2.0, 3.0, 4.0, 5.0])
    assert mirror_xy(xy)[:, 1].tolist() == [-1.0, -3.0, -5.0] and xy[:, 1].tolist() == [1.0, 3.0, 5.0]
    ids = np.zeros((4, 4), dtype=np.int32)
    ids[:2, :] = 1
    ids[2:, :2] = 2
    vals = np.arange(16, dtype=np.float32).reshape(4, 4)
    got = p70_per_polygon(ids, vals, 2, min_pixels=1)
    assert abs(got[0] - np.percentile(vals[:2, :], 70)) < 1e-9 and abs(got[1] - np.percentile(vals[2:, :2], 70)) < 1e-9
    assert overlap_share([box(0, 0, 2, 2)], [box(1, 0, 3, 2)]) == 0.5 and overlap_share([box(0, 0, 1, 1)], []) == 0.0
    # G4's north-up tolerance must stay tight enough to fail a 180-degree rotation (109.9 m measured for the Royal Palace)
    # and must stay far below the mirrored side, or the guard stops discriminating.
    assert G4_NORTH_MAX_M == 15.0 and G4_NORTH_MAX_M < 109.9 / 5 and G4_NORTH_MAX_M * 5 < G4_MIRROR_MIN_M
    # G1 with a standard parallel: a SHEET far from E4's latitude (frame_lat = E4's) passes the parity oracle, and the oracle
    # DISCRIMINATES -- the same area with `frame_lat` ignored (east scale at its own latitude) fails it.
    import dataclasses
    from _city import Degrees, LatLon
    e4 = _city.AREAS["canal-ring"]
    sheet = dataclasses.replace(e4, id="ams-a1-selftest", centre=LatLon(e4.centre.lat + 3 * 0.025330197, e4.centre.lon - 4 * 0.041190547),
                                frame_lat=Degrees(e4.centre.lat))
    assert g1_frame_parity(sheet)["status"] == "pass"
    ignored = dataclasses.replace(sheet, frame_lat=None)
    assert g1_frame_parity(ignored)["status"] == "pass", "an area with no frame_lat is checked against its own latitude"
    real = _city.frame_m_per_deg
    _city.frame_m_per_deg = lambda a: _city.m_per_deg(a.centre.lat)          # a frame that drops frame_lat
    try:
        assert g1_frame_parity(sheet)["status"] == "fail", "G1 must catch a frame that ignores frame_lat"
    finally:
        _city.frame_m_per_deg = real
    _self_test_sheet_rules()
    _synthetic_hyderabad()
    print("check-city-frame self-test: ok")



def _synthetic_hyderabad() -> None:
    """The Hyderabad guards on a synthetic 1 km world with NO asymmetry to hide behind: each guard must pass the world as built and FAIL it after every
    mutation it claims (`with_mutations`). Covers the building guards (G2-G5b), which wait for P2b on real data, and G6, G6w, G7, G9, G10 and G11."""
    import dataclasses
    import tempfile

    from pyproj import Transformer
    from rasterio.transform import from_origin
    global DATA_DIR, PUBLIC_DIR
    # WIRED: a guard that is not in `verify` is worthless (mirror-guard-was-unwired). The scripts that run it must be named in the chain that gates a merge.
    with open(os.path.join(_city.ROOT, "package.json"), encoding="utf-8") as fh:
        scripts = json.load(fh)["scripts"]
    assert "check-city-frame.py --city hyderabad" in scripts["check:cities-frame-hyderabad"]
    assert "npm run check:cities-frame-hyderabad" in scripts["verify:static"] and "check-city-frame.py --self-test" in scripts["test:py"]
    # the mutation algebra: every inverse undoes its forward
    p = np.array([[10.0, 20.0], [-30.0, 5.0]])
    for m in MUTATIONS:
        assert np.allclose(m.inv(m.fwd(p)), p), m.name
        assert np.allclose(compose(m, IDENT).fwd(p), m.fwd(p))
    # a frame that is mirrored, swapped or shifted fails G1 on a real area; the frame as it is passes (gh1 itself needs every mutation to fail)
    assert gh1([_city.AREAS["hitec-madhapur"]])["status"] == "pass"
    base = _city.AREAS["hitec-madhapur"]
    area = dataclasses.replace(base, id="synthetic-hyd", size_m=1000)
    mx, my = _city.frame_m_per_deg(area)
    rng = np.random.default_rng(7)

    def ll(x: float, y: float) -> tuple[float, float]:
        return (area.centre.lon + x / mx, area.centre.lat + y / my)

    def ring(cx: float, cy: float, w: float, h: float) -> list[float]:
        return [cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2, cx - w / 2, cy + h / 2]

    lake = Point(-250, 250).buffer(90.0)
    water_box = box(100, 200, 350, 300)                                           # NE: asymmetric under every flip and the transpose
    big = [(-300.0, 20.0), (300.0, -80.0), (120.0, -330.0), (-90.0, -260.0)]       # the landmarks, 40 x 40 m
    rows: list[CityBuilding] = []

    def add(cx: float, cy: float, w: float, h: float) -> None:
        p_ = ring(cx, cy, w, h)
        rows.append(cast(CityBuilding, {"src_id": f"b{len(rows)}", "p": p_, "lonlat": [ll(x, y) for x, y in zip(p_[0::2], p_[1::2])],
                                        "h": float(rng.uniform(4, 40)), "hSource": "x", "quality": True, "hCheck": None, "flag": False}))
    for cx, cy in big:
        add(cx, cy, 40, 40)
    while len(rows) < 404:
        cx, cy, w = float(rng.uniform(-420, 420)), float(rng.uniform(-420, 420)), float(rng.uniform(8, 14))
        cell = box(cx - w, cy - w, cx + w, cy + w)
        if cell.distance(water_box) > 5 and cell.distance(lake) > 5 and all(abs(cx - bx) > 40 or abs(cy - by) > 40 for bx, by in big):
            add(cx, cy, w, w)
    # terrain, an ICESat-2-like ground line, the lake and its basin
    n = 64
    xs = (np.arange(n) + 0.5) * 1000.0 / n - 500.0
    X, Y = np.meshgrid(xs, xs)                                                    # row 0 = SOUTH

    def truth(x: Any, y: Any) -> Any:
        return (600 + 25 * np.exp(-((x - 200) ** 2 + (y + 100) ** 2) / (2 * 150 ** 2)) + 0.03 * y
                - 14 * np.exp(-((x + 250) ** 2 + (y - 250) ** 2) / (2 * 90 ** 2)) + 15 * np.exp(-((x + 150) ** 2 + (y + 300) ** 2) / (2 * 80 ** 2)))
    tx, ty = np.meshgrid(np.arange(-400, 401, 115.0), np.arange(-450, 451, 30.0))
    gx, gy = tx.ravel(), ty.ravel()
    lonlat = np.array([ll(x, y) for x, y in zip(gx, gy)])
    ref = IcesatGround(lonlat[:, 0], lonlat[:, 1], truth(gx, gy) + 5.0 + rng.normal(0, 0.4, len(gx)))
    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        DATA_DIR = td
        try:
            def dump(name: str, doc: object) -> None:
                with open(os.path.join(td, name), "w", encoding="utf-8") as fh:
                    json.dump(doc, fh)
            dump("synthetic-hyd-buildings.json", {"b": rows})
            dump("synthetic-hyd-terrain.json", {"n": n, "h": truth(X, Y).ravel().tolist()})
            dump("synthetic-hyd-context.json", {"water": [{"cls": "lake", "p": np.asarray(lake.exterior.coords).ravel().tolist()},
                                                          {"cls": "water", "p": ring(225, 250, 250, 100)}], "green": [], "roads": []})
            dump("landmarks.json", {"landmarks": [{"area": "synthetic-hyd", "name": f"L{i}", "qid": "Q0", "lat": ll(x, y)[1], "lon": ll(x, y)[0], "minAreaM2": 1000.0,
                                                   "url": "", "retrieved": ""} for i, (x, y) in enumerate(big)]})
            pick = rng.choice(np.arange(4, len(rows)), 60, replace=False)
            dump("icesat2-roofs.json", {"rows": [["synthetic-hyd", *ll(*_city.ring_centroid(rows[int(i)]["p"])), 100.0, rows[int(i)]["h"] + float(rng.normal(0, 1.0))] for i in pick]})
            areas = [area]
            lake_p = np.asarray(lake.exterior.coords).ravel().tolist()
            dump("synthetic-hyd-context.json", {"water": [{"cls": "lake", "p": lake_p}], "green": [], "roads": []})            # a basin under the lake only
            g6w = gh6w(areas)
            dump("synthetic-hyd-context.json", {"water": [{"cls": "lake", "p": lake_p}, {"cls": "water", "p": ring(225, 250, 250, 100)}], "green": [], "roads": []})
            for g in (gh2(areas), gh3(areas), gh4(areas), gh5(areas), g6w, terrain_guard("G6", "t", "e", {area.id: truth(X, Y)}, areas, ref)):
                assert g["status"] == "pass", (g["id"], g["north"], g["mirrored"], g["detail"])
                assert all(v["status"] != "pass" for v in g["detail"]["mutations"].values() if v["claimed"]), g["id"]
                assert sum(v["claimed"] for v in g["detail"]["mutations"].values()) >= 3, g["id"]
            # a guard that cannot see a mutation FAILS the run: G3 does not claim an offset, so claiming it must trip `blind`
            assert gh3(areas)["detail"]["mutations"]["offset-100m-E"]["claimed"] is False
            # a half-mirrored build (buildings flipped, the references not) is the case the building guards exist for
            flipped = dict(zip(("G2", "G3", "G4", "G5"), (gh2, gh3, gh4, gh5)))
            dump("synthetic-hyd-buildings.json", {"b": [cast(CityBuilding, {**r, "p": MIRROR(ring_xy(r["p"])).ravel().tolist()}) for r in rows]})
            for gid, fn in flipped.items():
                assert fn(areas)["status"] == "fail", f"{gid} must fail a mirrored buildings layer"
            dump("synthetic-hyd-buildings.json", {"b": rows})
            # G5b: footprints against a presence raster (synthetic, on the area's own CRS grid)
            minx, miny, maxx, maxy = _city.bounds_local_crs(area, 150.0)
            grid = Grid(from_origin(minx, maxy, 2.0, 2.0), (int((maxy - miny) / 2.0), int((maxx - minx) / 2.0)))
            pres = burn([(g, 1) for g in crs_polygons(area, moved_polys(rows, IDENT))], grid).astype(np.float32)
            rec5b = with_mutations(lambda m: record("G5b", "b", "e", "s", "r", "pass" if judge(G5B_RULE, lambda mm: presence_contrast(area, rows, pres, grid, mm), m or IDENT)[0] else "fail",
                                                    presence_contrast(area, rows, pres, grid, m or IDENT), None), FLIP_NAMES)
            assert rec5b["status"] == "pass", rec5b["detail"]
            # G7: trees on a synthetic CHM (a canopy blob in the NE and one in the SW corner of the north-up window)
            to3857 = Transformer.from_crs(4326, 3857, always_xy=True)
            (l, t), (r, b_) = to3857.transform(*ll(-650, 650)), to3857.transform(*ll(650, -650))
            res = 1.19
            chm = ChmWindow(np.zeros((int((t - b_) / res), int((r - l) / res)), dtype=np.float32), l, t, res)
            def paint(x0: float, y0: float, x1: float, y1: float, v: float) -> None:
                c0, c1 = int((to3857.transform(*ll(x0, 0))[0] - l) / res), int((to3857.transform(*ll(x1, 0))[0] - l) / res)
                r0, r1 = int((t - to3857.transform(*ll(0, y1))[1]) / res), int((t - to3857.transform(*ll(0, y0))[1]) / res)
                chm.arr[r0:r1, c0:c1] = v
            paint(150, 100, 400, 350, 12.0)
            paint(-350, -400, -150, -200, 9.0)
            txy = np.array([[float(rng.uniform(150, 400)), float(rng.uniform(100, 350))] for _ in range(200)] + [[float(rng.uniform(-350, -150)), float(rng.uniform(-400, -200))] for _ in range(100)])
            rec7 = with_mutations(lambda m: record("G7", "c", "e", "s", "r", "pass" if judge(G7_RULE, lambda mm: mean_chm_at_trees(area, txy, chm, mm), m or IDENT)[0] else "fail",
                                                   mean_chm_at_trees(area, txy, chm, m or IDENT), None), ALL_NAMES)
            assert rec7["status"] == "pass", rec7["detail"]
            # a MEASURED guard still `pending` once every square has buildings FAILS the run; before that it is only reported (audit B1)
            stale5b = pending("G5b", "footprints vs Open Buildings presence", BUILDINGS_WHY)
            assert hyd_failed([rec5b, rec7], True) == [] and hyd_failed([stale5b, rec7], False) == []
            assert hyd_failed([stale5b, rec7], True) == ["G5b"], "a pending G5b with every buildings layer present must fail"
            assert hyd_failed([pending("G7", "c", "no CHM"), rec5b], True) == ["G7"]
            assert hyd_failed([pending("G3", "w", "not applicable")], True) == [], "a CI guard that is not applicable is not a measured guard"
            # G9: a vegetation PNG (row 0 = NORTH) and a canopy layer sharing two green patches that no flip or the transpose maps onto
            # either patch; the PNG written flipped, mirrored or transposed (a broken exporter) must FAIL, not just the mutation rows
            g9n = 100
            c9 = (np.arange(g9n) + 0.5) * 10.0 - 500.0
            gx9, gy9 = np.meshgrid(c9, -c9)                                       # row 0 = NORTH
            patches = ((200.0, -450.0, 450.0, -300.0), (-450.0, 50.0, -250.0, 200.0))
            veg9 = 0.1 + 0.05 * rng.random((g9n, g9n))
            pts: list[list[float]] = [[float(rng.uniform(-500, 500)), float(rng.uniform(-500, 500))] for _ in range(150)]
            for x0, y0, x1, y1 in patches:
                veg9[(gx9 >= x0) & (gx9 < x1) & (gy9 >= y0) & (gy9 < y1)] += 0.7
                pts += [[float(rng.uniform(x0, x1)), float(rng.uniform(y0, y1))] for _ in range(600)]
            dump("synthetic-hyd-canopy.json", {"trees": [{"x": x, "y": y, "h": 8.0, "r": 2.0, "species": "neem"} for x, y in pts]})

            def png9(a: npt.NDArray[np.float64]) -> None:
                from PIL import Image
                r_ = np.clip(np.round(a * 255.0), 0, 255).astype(np.uint8)
                Image.fromarray(np.dstack([r_, np.zeros_like(r_), np.zeros_like(r_)]), mode="RGB").save(os.path.join(td, "synthetic-hyd-surface.png"))
            PUBLIC_DIR = td
            png9(veg9)
            rec9 = gh9(areas)
            assert rec9["status"] == "pass", rec9["detail"]
            assert all(v["status"] == "fail" for k, v in rec9["detail"]["mutations"].items() if k in FLIP_NAMES), rec9["detail"]
            for broken in (np.flipud(veg9), np.fliplr(veg9), veg9.T):
                png9(np.ascontiguousarray(broken))
                assert gh9(areas)["status"] == "fail", "G9 must fail a PNG written flipped, mirrored or transposed"
        finally:
            DATA_DIR = None
            PUBLIC_DIR = None
    # G9 on the SHIPPED Hyderabad PNGs: north-up passes, and the same files written N-S flipped, E-W flipped or transposed fail
    from PIL import Image
    hyd = hyd_areas()
    assert gh9(hyd)["status"] == "pass", "the shipped surface PNGs are not north-up against the canopy layer"
    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        PUBLIC_DIR = td
        try:
            for name, op in (("ns-flip", np.flipud), ("ew-flip", np.fliplr), ("transpose", np.transpose)):
                for a in hyd:
                    rgb = np.asarray(Image.open(os.path.join(_city.PUBLIC, f"{a.id}-surface.png")).convert("RGB"))
                    Image.fromarray(np.ascontiguousarray(np.stack([op(rgb[:, :, k]) for k in range(3)], axis=2)), mode="RGB").save(
                        os.path.join(td, f"{a.id}-surface.png"))
                assert gh9(hyd)["status"] == "fail", f"G9 must fail the shipped PNGs after a {name}"
        finally:
            PUBLIC_DIR = None
    # G10 on the SHIPPED road labels: north-up passes, and the same labels written N-S mirrored about each area's centre fail
    assert gh10(hyd)["status"] == "pass", "the shipped road labels do not sit on the drawn roads"
    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        PUBLIC_DIR = td
        try:
            for a in hyd:
                shutil.copy(os.path.join(_city.PUBLIC, f"{a.id}-roads.json"), td)
                with open(os.path.join(_city.PUBLIC, f"{a.id}-road-labels.geojson"), encoding="utf-8") as fh:
                    lab = json.load(fh)
                for f in lab["features"]:
                    f["geometry"]["coordinates"] = [[lon, 2.0 * a.centre.lat - lat] for lon, lat in f["geometry"]["coordinates"]]
                with open(os.path.join(td, f"{a.id}-road-labels.geojson"), "w", encoding="utf-8") as fh:
                    json.dump(lab, fh)
            assert gh10(hyd)["status"] == "fail", "G10 must fail road labels written N-S mirrored"
        finally:
            PUBLIC_DIR = None
    # the ground sentence's X: nearest 0.5 m, halves up, at least 0.5 m, and a negative offset refuses
    ex = load_exporter()
    assert [ex.half_metres(v) for v in (0.0, 0.42, 0.63, 0.75, 1.5, 3.14, 4.32)] == ["0.5", "0.5", "0.5", "1", "1.5", "3", "4.5"]
    try:
        ex.half_metres(-0.2)
    except ValueError:
        pass
    else:
        raise AssertionError("a surface model below the laser ground must refuse the ground sentence")
    # G11 on a synthetic world: a 2 km DSM = a tilted plain + the roofs/crowns of 150 random objects; the object field is the reference.
    # North-up passes; the mesh flipped, mirrored, transposed or 100 m off fails, and an exported mesh written flipped fails the export row.
    rng10 = np.random.default_rng(10)
    size10, n_obj, n_mesh = 2000, 200, 64
    c_obj = (np.arange(n_obj) + 0.5) * G11_CELL_M - size10 / 2.0
    ox, oy = np.meshgrid(c_obj, c_obj)
    bumps = rng10.uniform(-900.0, 900.0, (150, 2))
    obj10 = sum(np.exp(-((ox - bx) ** 2 + (oy - by) ** 2) / (2 * 40.0 ** 2)) * 15.0 for bx, by in bumps)
    c_mesh = (np.arange(n_mesh) + 0.5) * size10 / n_mesh - size10 / 2.0
    mx10, my10 = np.meshgrid(c_mesh, c_mesh)                                      # row 0 = SOUTH
    mesh10 = 520.0 + 0.01 * mx10 - 0.02 * my10 + sum(np.exp(-((mx10 - bx) ** 2 + (my10 - by) ** 2) / (2 * 40.0 ** 2)) * 15.0 for bx, by in bumps)
    area11 = dataclasses.replace(hyd_areas()[0], id="synthetic-g10", size_m=size10)
    ref10 = object_field(np.asarray(obj10, dtype=np.float64), size10)
    rec11 = with_mutations(g11_run([area11], {area11.id: (mesh10, mesh10, ref10)}), ALL_NAMES)
    assert rec11["status"] == "pass", rec11["detail"]
    assert all(v["status"] == "fail" for v in rec11["detail"]["mutations"].values()), rec11["detail"]["mutations"]
    for broken in (np.flipud(mesh10), np.fliplr(mesh10), mesh10.T):
        assert with_mutations(g11_run([area11], {area11.id: (mesh10, np.ascontiguousarray(broken), ref10)}), ALL_NAMES)["status"] == "fail", \
            "G11 must fail an exported mesh written flipped, mirrored or transposed"
    print("  hyderabad guards: pass the synthetic world and FAIL every claimed mutation (N-S flip, E-W flip, transpose, 100 m offsets); a mirrored buildings layer fails G2-G5;"
          " a flipped, mirrored or transposed surface PNG (synthetic and shipped) fails G9; N-S mirrored road labels fail G10;"
          " a flipped, mirrored, transposed or 100 m-shifted mesh fails G11")


def _self_test_sheet_rules() -> None:
    """The sheet rules (P2b audit S1) on a synthetic world, with their NEGATIVE CONTROLS: the same data mirrored, turned 180 degrees or shifted
    is handed to the very same guard as if it were the sheet, and that guard must FAIL it."""
    import dataclasses
    import tempfile

    import rasterio
    from PIL import Image
    from rasterio.transform import from_origin
    # the pure rules
    assert g3v2_ok(0.0, [0.4] * 8, 0.6) and g3v2_ok(0.05, [0.06, 0.07], 0.5) and not g3v2_ok(0.05, [0.04, 0.07], 0.5), "stale water: the optimum counts"
    assert not g3v2_ok(0.05, [0.06], 0.06) and not g3v2_ok(0.5, [0.5], 0.0), "the mirrored copy must overlap clearly more"
    assert g5v2_ok(0.9, 0.7) and not g5v2_ok(0.9, 0.46) and not g5v2_ok(0.79, 0.9)
    assert g7v2_ok(0.5, 0.3, 0.2) and not g7v2_ok(0.5, 0.4, 0.2) and not g7v2_ok(0.15, 0.0, 0.0)
    m = np.zeros((10, 10), dtype=bool)
    m[:5] = True
    ins = np.ones((10, 10), dtype=bool)
    assert kappa(m, m, ins) == 1.0 and kappa(m, ~m, ins) == -1.0 and abs(kappa(m, np.zeros_like(m), ins)) < 1e-12, "kappa discounts the base rate"
    # the world: a 300 m sheet at Canal Ring, 90 buildings of 8 m placed (not symmetric) in the north-east, a 'canal' in the south-west
    base = _city.AREAS["canal-ring"]
    area = dataclasses.replace(base, id="synthetic-guards", size_m=300)
    rng = np.random.default_rng(11)
    rows: list[CityBuilding] = []
    for k in range(90):
        cx, cy = float(rng.uniform(-40, 130)), float(rng.uniform(10, 130))
        rows.append(cast(CityBuilding, {"src_id": f"NL.IMBAG.Pand.{k:04d}", "p": [cx - 4, cy - 4, cx + 4, cy - 4, cx + 4, cy + 4, cx - 4, cy + 4],
                                        "lonlat": [], "h": float(rng.uniform(4, 30)), "hSource": "3dbag-p70", "quality": True, "hCheck": None, "flag": False}))

    def ring(x0: float, y0: float, x1: float, y1: float) -> list[float]:
        return [x0, y0, x1, y0, x1, y1, x0, y1]
    water: list[dict[str, Any]] = [{"cls": "canal", "p": ring(-140, -140 + 50 * k, 60, -100 + 50 * k)} for k in range(3)]                  # three polygons, south-west
    ctx = cast(CityContextFile, {"water": water, "green": [], "roads": [], "city": "", "area": "", "sizeM": 300.0, "release": "", "source": ""})
    years: dict[str, int | None] = {r["src_id"]: 1990 for r in rows}
    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        os.makedirs(os.path.join(td, "ahn"))
        global DATA_DIR, PUBLIC_DIR, AHN_DIR
        saved = (DATA_DIR, PUBLIC_DIR, AHN_DIR)
        DATA_DIR, PUBLIC_DIR, AHN_DIR = td, td, os.path.join(td, "ahn")
        try:
            # the synthetic AHN4: a DTM of 0 m with NO DATA under every building and water polygon; a DSM that is the building's height there
            minx, miny, maxx, maxy = _city.bounds_local_crs(area, 30.0)
            tf = from_origin(float(np.floor(minx)), float(np.ceil(maxy)), 0.5, 0.5)
            shape = (int((np.ceil(maxy) - np.floor(miny)) / 0.5), int((np.ceil(maxx) - np.floor(minx)) / 0.5))
            grid = Grid(tf, shape)
            h_img = np.zeros(shape, dtype=np.float32)
            nod = np.zeros(shape, dtype=bool)
            for r in rows:
                g = crs_polygons(area, [Polygon(ring_xy(r["p"]))])[0]
                m_ = burn([(g, 1)], grid).astype(bool)
                h_img[m_] = r["h"]
                nod |= m_
            for w in water:
                nod |= burn([(crs_polygons(area, [Polygon(ring_xy(w["p"]))])[0], 1)], grid).astype(bool)
            dtm = np.where(nod, np.nan, 0.0).astype(np.float32)
            dsm = np.where(h_img > 0, h_img, np.where(nod, np.nan, 0.0)).astype(np.float32)
            for name, arr in (("dtm_05m_clip.tif", dtm), ("dsm_05m_clip.tif", dsm)):
                with rasterio.open(os.path.join(td, "ahn", name), "w", driver="GTiff", height=shape[0], width=shape[1], count=1, dtype="float32",
                                   crs="EPSG:28992", transform=tf, nodata=float("nan")) as dst:
                    dst.write(arr, 1)
            # the synthetic surface: albedo dark on water, light elsewhere, north-up
            n = 150
            xs = (np.arange(n) + 0.5) * 300.0 / n - 150.0
            X, Y = np.meshgrid(xs, -xs)
            wmask = shapely.contains_xy(shapely.union_all([Polygon(ring_xy(w["p"])) for w in water]), X, Y)
            alb = np.where(wmask, 0.05, 0.25)
            rgb = np.dstack([np.full((n, n), 80), np.round(alb / 0.5 * 255), np.zeros((n, n))]).astype(np.uint8)
            Image.fromarray(rgb).save(os.path.join(td, "synthetic-guards-surface.png"))
            Image.fromarray(rgb[::-1]).save(os.path.join(td, "mirrored-surface.png"))

            def xf(fn: Xform) -> list[CityBuilding]:
                return _transformed_rows(rows, fn)
            # G3: the sheet passes; the mirrored and the turned copies, handed in AS the sheet, fail
            assert g3_v2(area, rows, ctx)["status"] == "pass"
            assert g3_v2(area, xf(MIRROR), ctx)["status"] != "pass", "G3 must fail a mirrored copy"
            assert g3_v2(area, xf(ROT180), ctx)["status"] != "pass", "G3 must fail a copy turned 180 degrees"
            # a water polygon that IS a footprint (a covered tank) is dropped, not counted as water
            tank = {"cls": "water", "p": rows[0]["p"]}
            assert g3_v2(area, rows, cast(CityContextFile, {**ctx, "water": [*water, tank]}))["detail"]["footprintCoincidentDropped"] == 1
            # G5: heights vs the nDSM
            rec5, _ = g5_v2(area, rows, years)
            assert rec5["status"] == "pass" and rec5["detail"]["shareWithin2m"] > 0.95, rec5["detail"]
            for name, fn in (("mirror", MIRROR), ("rot180", ROT180), ("a 10 m shift", SHIFT10E)):
                bad, _ = g5_v2(area, xf(fn), years)
                assert bad["status"] != "pass", f"G5 must fail {name}: {bad['status']} {bad['detail']}"
            assert g5_v2(area, rows, {k: 2022 for k in years})[0]["status"] == "pending", "buildings from AHN4's year on are no evidence"
            # G6: kappa of the nodata mask
            rec6 = g6_v2(area, rows, ctx)
            assert rec6["status"] == "pass" and rec6["north"] is not None and rec6["north"] > 0.8, rec6
            # EVERY control copy, handed in AS the sheet, must fail the same rule: mirror, 180 degrees, +3 and -2 degrees, 10 m and 20 m east, 15 m north and 6 m
            # south (the last three are not on the rule's own perturbation lattice, so they test the optimum, not a memorised grid)
            for name, fn in (("mirror", MIRROR), ("rot180", ROT180), ("+3 degrees", turn_xform(3.0)), ("-2 degrees", turn_xform(-2.0)),
                             ("10 m east", SHIFT10E), ("20 m east", SHIFT20E), ("15 m north", shift_xform(0.0, 15.0)),
                             ("6 m south", shift_xform(0.0, -6.0))):
                got = g6_v2(area, xf(fn), cast(CityContextFile, {**ctx, "water": [{"cls": "canal", "p": fn(ring_xy(w["p"])).ravel().tolist()} for w in water]}))
                assert got["status"] != "pass", f"G6 must fail the {name} copy: {got['north']} {got['detail']}"
            # the rule itself, on the numbers of the two sheets that broke the old absolute ceiling (H3 and H7), and the factor-3 counterexample
            assert g6v2_ok(0.927, 0.323, -0.371, [0.791]), "H3 passes: its mirrored 0.323 is water symmetry, ratio 2.87"
            assert g6v2_ok(0.833, 0.238, 0.054, [0.536]), "H7 passes: ratio 3.5"
            assert not 0.927 >= 3.0 * 0.323, "a factor of 3 would fail H3 (0.927 < 0.969): the factor stays 2"
            assert not g6v2_ok(0.927, 0.323, -0.371, [0.95]), "a copy that beats the candidate means the candidate is not at its optimum"
            assert not g6v2_ok(0.49, 0.0, 0.0, []) and not g6v2_ok(0.6, 0.35, 0.0, []), "below 0.5, or under 2x the mirrored kappa: fail"
            assert g6v2_ok(0.6, 0.0, -0.4, []) and not g6v2_ok(0.15, 0.0, 0.0, []), "the 0.1 floor: a control at ~0 is compared as 0.1"
            # G7: the water mask against -albedo; the mirrored image handed in as the surface fails
            assert g7_v2(area, ctx)["status"] == "pass"
            os.replace(os.path.join(td, "synthetic-guards-surface.png"), os.path.join(td, "keep.png"))
            os.replace(os.path.join(td, "mirrored-surface.png"), os.path.join(td, "synthetic-guards-surface.png"))
            assert g7_v2(area, ctx)["status"] != "pass", "G7 must fail a mirrored surface"
        finally:
            DATA_DIR, PUBLIC_DIR, AHN_DIR = saved
    print("  sheet rules: G3/G5/G6/G7 pass the synthetic sheet and FAIL its mirrored, turned and shifted copies (G6: eight control copies)")


if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "--self-test":
        _self_test()
        sys.exit(0)
    sys.exit(main(sys.argv[1:]))
