"""Shared vocabulary for the cities AFTER Bengaluru (Amsterdam, then Tokyo).

WHY A NEW MODULE AND NOT A THIRD `_bangalore.py`. `_types.WARDS` is referenced by
41 Kolkata scripts and `_bangalore.py` owns the Bengaluru pipeline, whose Overture
release is gone from the bucket, so it can no longer be re-run to prove a refactor
harmless. Both stay FROZEN (see `check-existing-cities-unchanged.py`). What every
later city shares is the frame, the file contracts, the data directories and the
Overture context scan; what differs is only the height source and the DEM, which
live in small adapters (`_src_3dbag.py`, `_src_dem.py`, ...).

THE FRAME IS NOT REINVENTED. `m_per_deg`, `bounds`, `to_local`, `ring_area` and
`ring_centroid` are the same arithmetic as `_bangalore.py`, and the self-test
(`python3 scripts/_city.py`) is a PARITY ORACLE: it imports `_bangalore` and requires
the two modules to agree to 1e-9 m at every Bengaluru centre and on 25 further
points. A mirror renders perfectly and shows in no symmetric statistic, which is why
`to_local` exists once, written down, rather than once per script.

THE FRAME. Site-local metres, x east / y NORTH / z up. `p` in a building row is a
FLAT ring [x0, y0, x1, y1, ...]. Terrain is stored row 0 = SOUTH (so it reads the
way the frame does) and the browser exporter flips it, because `terrain.ts` reads
row 0 = NORTH.

THE LOCAL CRS IS THE SOURCE'S, NOT THE FRAME'S. `Area.local_crs` is the metric CRS
the open data are published in (EPSG:28992 RD New for the Netherlands). pyproj is
called with `always_xy=True` everywhere: EPSG:4326 is lat/lon by authority and
pyproj silently follows that unless told otherwise, which swaps every coordinate.

    python3 scripts/_city.py        # self-test
"""
from __future__ import annotations

import math
import os
import sys
from dataclasses import dataclass
from typing import Final, Literal, NamedTuple, NewType, NotRequired, TypedDict

from pyproj import CRS, Transformer

if os.path.dirname(os.path.abspath(__file__)) not in sys.path:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from _trees import Species  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))

CityId = Literal["amsterdam", "tokyo", "hyderabad"]
#: A length in metres. A NewType, not an alias: `float` metres and `float` degrees
#: otherwise pass each other's type checks.
Metres = NewType("Metres", float)

#: The Overture Maps release every city after Bengaluru is built on. MEASURED present in the
#: bucket on 2026-11-06 (the bucket lists only 2026-09-23.0, 2026-09-23.1 and 2026-10-21.0).
#: Releases leave the bucket within about three months, so `_src_overture` caches the clipped
#: parquet the moment it is scanned. Bengaluru's own pin stays in `_bangalore.py`.
OVERTURE_RELEASE: Final = "2026-10-21.0"
#: Hyderabad's release. It is read from a sha-verified LOCAL ARCHIVE (`_src_overture.clip_archive`), never re-scanned from S3:
#: this release leaves the bucket around mid-January 2027.
OVERTURE_RELEASE_HYDERABAD: Final = "2026-11-18.0"

#: The fill convention shared with Kolkata and Bengaluru (Google reports no
#: confident pixel -> 2.5 m, carried openly with `hSource: "fill"`).
FILL_HEIGHT_M = Metres(2.5)
#: Below this a ring is a sliver, not a building.
MIN_RING_M2 = 4.0
#: Vertex tolerance in the LOCAL frame -- metres, not degrees.
SIMPLIFY_M = Metres(0.5)
#: Above this the height cross-check flags a building. NEVER blended into `h`.
DISAGREE_M = Metres(5.0)

#: The solver's terrain mesh edge (Bengaluru's).
TERRAIN_N = 96


#: An angle in degrees (a sun elevation above the horizon). A NewType, like `Metres`.
Degrees = NewType("Degrees", float)

#: Kolkata's species draw, VERBATIM (`fetch-canopy.py` SPECIES: a weighted tuple, neem twice).
#: `_src_canopy`'s self-test requires it to equal the tuple read out of that file. The tropical
#: (Köppen A) draw: neem, gulmohar and palm are what the tuple means in Kolkata and Bengaluru.
TROPICAL_SPECIES_DRAW: Final[tuple[Species, ...]] = ("neem", "neem", "gulmohar", "palm")
#: Temperate and cold climates (Köppen C and D): ONE generic broadleaf. Founder decision
#: 2026-11-06: no palms outside the tropics, and no invented species mix either. The 10 m
#: placement knows a canopy HEIGHT, not a species; "broadleaf" claims nothing it cannot support.
TEMPERATE_SPECIES_DRAW: Final[tuple[Species, ...]] = ("broadleaf",)


def species_draw_for_koppen(koppen: str) -> tuple[Species, ...]:
    """The species draw a Köppen-Geiger class implies, by its first letter (the climate GROUP).

    Raises for a group nobody has decided (B arid, E polar): a city there must set its draw
    explicitly on its `Area` rather than inherit a palm or a broadleaf by default.
    """
    group = koppen[:1]
    if group == "A":
        return TROPICAL_SPECIES_DRAW
    if group in ("C", "D"):
        return TEMPERATE_SPECIES_DRAW
    raise ValueError(f"no species draw is decided for Koppen {koppen!r}: set Area.tree_species explicitly")


class LatLon(NamedTuple):
    lat: float
    lon: float


@dataclass(frozen=True, slots=True)
class Area:
    id: str
    city: CityId
    name: str
    centre: LatLon
    size_m: int
    #: EPSG code of the metric CRS the city's open data are published in.
    local_crs: int
    #: Beck et al. (2023) Koppen-Geiger class at the centre. Drives the species draw below.
    koppen: str
    #: Scene selection for the Sentinel-2 surface composite: keep only scenes whose sun is at least
    #: this high above the horizon (STAC `view:sun_elevation`). None = no filter, which is
    #: Kolkata's and Bengaluru's selection exactly. At 52 N a winter scene is shadow-dominated and L2A
    #: reflectance has no shadow correction, so the per-cell median is pulled down (Amsterdam audit F5).
    min_sun_elevation_deg: Degrees | None = None
    #: Set only to override the Koppen-derived draw (needed for Koppen B and E).
    tree_species: tuple[Species, ...] | None = None
    #: The frame's STANDARD PARALLEL: the latitude whose cosine scales the east axis (111_320 cos(frame_lat) m/deg).
    #: None = the area's own latitude, which is every area before whole-city streaming: Canal Ring, Kolkata and
    #: Bengaluru keep their frames to the last bit (`check-frame-lat.py` pins it against a golden written before this
    #: field existed). The sheets of a tiled city all set it to the anchor sheet's latitude, so two sheets' frames
    #: differ by an exact translation and a shared seam is one meridian. NORTH is not affected: 110_540 m/deg is
    #: latitude-independent here. See scripts/_sheets.py.
    frame_lat: Degrees | None = None
    #: The area's EXACT lon/lat box (west, south, east, north), when it is not "centre +- half a size". A SHEET of a tiled
    #: city sets it to its lattice cell (`_sheets.geo_bounds`), so every ingest that asks `bounds(area)` -- 3D BAG clip,
    #: AHN mesh, CHM window, Overture scan, the surface reader -- gets the very floats the lattice table holds, and a
    #: shared seam is bit-equal in what ingest USES, not only in the table. None = derive it from the centre as always.
    box: tuple[float, float, float, float] | None = None
    #: The Overture release this area's context is built from. None = the module constant `OVERTURE_RELEASE`, which is
    #: what Amsterdam has always read, so its cache paths and bytes do not move.
    overture_release: str | None = None
    #: True for an area whose box straddles TWO CHM zoom-10 tiles: `_src_canopy` then reads a VRT mosaic of exactly those two. Opt-in, because
    #: the single-tile read refuses a straddle on purpose (a box that touches a second tile by accident should stop the run).
    chm_mosaic: bool = False

    def release(self) -> str:
        """The Overture release this area reads: its own if set, else `OVERTURE_RELEASE`."""
        return OVERTURE_RELEASE if self.overture_release is None else self.overture_release

    def frame_parallel(self) -> float:
        """The latitude the east scale is taken at: `frame_lat` if set, else the area's own centre latitude."""
        return self.centre.lat if self.frame_lat is None else float(self.frame_lat)

    def species_draw(self) -> tuple[Species, ...]:
        """The weighted tuple `place_trees` indexes with its hash: explicit if set, else from `koppen`."""
        return self.tree_species if self.tree_species is not None else species_draw_for_koppen(self.koppen)


#: Tokyo's area is added by Phase B (Task B2). One area per entry, ids globally unique.
AREAS: dict[str, Area] = {
    "canal-ring": Area("canal-ring", "amsterdam", "Canal Ring", LatLon(52.3640, 4.8850), 2800, 28992, "Cfb",
                       # MEASURED 2026-11-06 over 2021-25: 30 candidate scenes, 10 with the sun below 25 deg (Jan, Feb, Nov, down to 14.5).
                       # A 40 deg floor keeps 28 of 30 (every year 4-6, April to September); 35 deg would keep 29 and admit March at
                       # 35-37 deg. 40 is the stricter floor that still leaves a full composite.
                       min_sun_elevation_deg=Degrees(40.0)),
    # Hyderabad: three 2.8 km squares that do not overlap (3.5 and 3.7 km apart). EPSG:32644 is the CRS of the Open Buildings tiles.
    # Koppen MEASURED (Beck et al. 2023, 1 km, 1991-2020; P0-AUDIT d): Aw at all 15 points of the three squares, so the tropical draw
    # applies and no `tree_species` is set. Hyderabad sits on an Aw/BSh edge: measure a new area, never copy.
    "jubilee-hills": Area("jubilee-hills", "hyderabad", "Jubilee Hills", LatLon(17.4300, 78.4100), 2800, 32644, "Aw",
                            overture_release=OVERTURE_RELEASE_HYDERABAD,
                            # Straddles CHM v2 zoom-10 tiles 1233013312 and 1233013313 (seam at lon 78.39844; P1 measured).
                            chm_mosaic=True),
    "hitec-madhapur": Area("hitec-madhapur", "hyderabad", "HITEC-Madhapur", LatLon(17.4435, 78.3772), 2800, 32644, "Aw",
                           overture_release=OVERTURE_RELEASE_HYDERABAD),
    "gachibowli-iiit": Area("gachibowli-iiit", "hyderabad", "Gachibowli-IIIT", LatLon(17.4480, 78.3420), 2800, 32644, "Aw",
                            overture_release=OVERTURE_RELEASE_HYDERABAD),
    # Hyderabad wave 2 (A + B, founder-approved 6 Dec 2026; next-areas/wave2/WAVE2-PLAN.md). Koppen MEASURED Aw at all 25 points, CHM one
    # zoom-10 tile each (no mosaic), no overlap with any square (closest gaps 67-185 m, all 28 pairs in the plan). Names are the plan's
    # recommended values; founder naming is pending.
    "moosapet-erragadda": Area("moosapet-erragadda", "hyderabad", "Moosapet–Erragadda", LatLon(17.4570, 78.4205), 2800, 32644, "Aw",
                               overture_release=OVERTURE_RELEASE_HYDERABAD),
    "ameerpet-punjagutta": Area("ameerpet-punjagutta", "hyderabad", "Ameerpet–Punjagutta", LatLon(17.4360, 78.4475), 2800, 32644, "Aw",
                                overture_release=OVERTURE_RELEASE_HYDERABAD),
    "hussain-sagar": Area("hussain-sagar", "hyderabad", "Hussain Sagar–Necklace Road", LatLon(17.4250, 78.4745), 2800, 32644, "Aw",
                          overture_release=OVERTURE_RELEASE_HYDERABAD),
    "kokapet-neopolis": Area("kokapet-neopolis", "hyderabad", "Kokapet–Neopolis", LatLon(17.3920, 78.3380), 2800, 32644, "Aw",
                             overture_release=OVERTURE_RELEASE_HYDERABAD),
    "financial-district": Area("financial-district", "hyderabad", "Financial District–Nanakramguda", LatLon(17.4220, 78.3440), 2800, 32644,
                               "Aw", overture_release=OVERTURE_RELEASE_HYDERABAD),
}

#: The wave-2 areas: they read the wave-2 landmark rows and, where their box needs it, a third Open Buildings tile (`_src_obheights`).
HYDERABAD_WAVE2: Final = ("moosapet-erragadda", "ameerpet-punjagutta", "hussain-sagar", "kokapet-neopolis", "financial-district")


# ── locations ──────────────────────────────────────────────────────────────

#: Committed, processed artefacts (small JSON). Raw downloads NEVER go here.
def data_dir(city: CityId) -> str:
    return os.path.join(ROOT, "data", "cities", city)


#: Raw downloads. `~/.cache/delta-climate` is a symlink onto OBOSLab, so this is
#: not the internal disk; it is never committed.
def raw_dir(city: CityId) -> str:
    return os.path.join(os.path.expanduser("~"), ".cache", "delta-climate", "cities", city, "raw")


PUBLIC = os.path.join(ROOT, "public", "heat-map", "data")


# ── the frame (same maths as _bangalore.py; parity-tested) ─────────────────

def m_per_deg(lat: float) -> tuple[float, float]:
    """(east, north) metres per degree, spherical approximation. East first."""
    return (111_320.0 * math.cos(math.radians(lat)), 110_540.0)


def frame_m_per_deg(a: Area) -> tuple[float, float]:
    """(east, north) metres per degree OF THIS AREA'S FRAME: east at its standard parallel, north as always.

    For an area with no `frame_lat` this is exactly `m_per_deg(a.centre.lat)`, the same two floats."""
    return (m_per_deg(a.frame_parallel())[0], m_per_deg(a.centre.lat)[1])


def bounds(a: Area, pad_m: float = 0.0) -> tuple[float, float, float, float]:
    """(west, south, east, north) in EPSG:4326 -- rasterio's `from_bounds` order.

    An area with a `box` returns it unchanged at pad 0 (`w - 0.0 == w`), grown by `pad_m` in the frame's metres otherwise."""
    mx, my = frame_m_per_deg(a)
    if a.box is not None:
        w, s, e, n = a.box
        return (w - pad_m / mx, s - pad_m / my, e + pad_m / mx, n + pad_m / my)
    half = a.size_m / 2.0 + pad_m
    return (a.centre.lon - half / mx, a.centre.lat - half / my,
            a.centre.lon + half / mx, a.centre.lat + half / my)


def to_local(a: Area, lon: float, lat: float) -> tuple[float, float]:
    """Degrees -> area-local metres. +x east, +y NORTH."""
    mx, my = frame_m_per_deg(a)
    return ((lon - a.centre.lon) * mx, (lat - a.centre.lat) * my)


def ring_area(p: list[float]) -> float:
    """Absolute shoelace area of a flat ring, m2. For rejecting slivers, not orientation."""
    n = len(p) // 2
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        j = (i + 1) % n
        s += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]
    return abs(s) / 2.0


def ring_centroid(p: list[float]) -> tuple[float, float]:
    """Area centroid of a flat ring; vertex mean for a degenerate (zero-area) ring."""
    n = len(p) // 2
    if n < 3:
        return (sum(p[0::2]) / max(1, n), sum(p[1::2]) / max(1, n))
    a = cx = cy = 0.0
    for i in range(n):
        j = (i + 1) % n
        cross = p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]
        a += cross
        cx += (p[2 * i] + p[2 * j]) * cross
        cy += (p[2 * i + 1] + p[2 * j + 1]) * cross
    if abs(a) < 1e-9:
        return (sum(p[0::2]) / n, sum(p[1::2]) / n)
    return (cx / (3.0 * a), cy / (3.0 * a))


def transformer_to_local_crs(a: Area) -> Transformer:
    """EPSG:4326 (lon, lat) -> the area's metric CRS (x, y). `always_xy`: the axis-order trap."""
    return Transformer.from_crs(4326, a.local_crs, always_xy=True)


def transformer_from_local_crs(a: Area) -> Transformer:
    """The area's metric CRS (x, y) -> EPSG:4326 (lon, lat)."""
    return Transformer.from_crs(a.local_crs, 4326, always_xy=True)


def bounds_local_crs(a: Area, pad_m: float = 0.0) -> tuple[float, float, float, float]:
    """(minx, miny, maxx, maxy) in the source CRS covering the frame's box plus `pad_m`.

    The frame's box is a rectangle in degrees; in RD New it is a slightly rotated
    quadrilateral (grid convergence), so the CORNERS are projected and enveloped --
    never just the south-west and north-east pair.
    """
    w, s, e, n = bounds(a, pad_m)
    t = transformer_to_local_crs(a)
    pts = [t.transform(x, y) for x, y in ((w, s), (e, s), (w, n), (e, n))]
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


# ── file contracts (TypedDict at the JSON boundary ONLY) ───────────────────

#: "3dbag-p70-ahn4-ground": 3D BAG's roof, but the ground came from the AHN4 DTM ring outside the footprint, because 3D BAG's own
#: `b3_h_maaiveld` failed the plausibility rule (`_src_3dbag.ground_decision`).
#: Hyderabad's rungs (`_src_obheights`), in the order of its `heightTiers` keys: a published height, floors x a use-based storey height,
#: the raw Open Buildings 2.5D median (the fitted ratio is 1.0, so nothing is "corrected"), and the same median above 40 m (unverified;
#: the dataset is censored near 98 m). `fill` is shared with every city.
HSource = Literal["3dbag-p70", "3dbag-p70-ahn4-ground", "plateau-measured", "plateau-lod1", "fill",
                  "published", "floors", "ob25d", "ob25d-unverified"]


class HRef(TypedDict):
    """Where a `published` or `floors` height came from: the source row (`<table>:<overture id>`) and its citation URL."""
    id: str
    url: str


class CityBuilding(TypedDict):
    """One footprint in `data/cities/<city>/<area>-buildings.json`.

    `p` is a FLAT local-frame ring (reshape (-1, 2), never zip). `lonlat` is the
    same ring in [lon, lat]: two representations of one polygon, kept because the
    pair is what lets a mirror be settled by numbers (guard G2). `hCheck` is an
    independent height (AHN nDSM) where one exists; `flag` is set where it differs
    by more than DISAGREE_M. It is NEVER blended into `h`.
    """
    src_id: str
    p: list[float]
    lonlat: list[list[float]]
    h: float
    hSource: HSource
    quality: bool
    hCheck: float | None
    flag: bool
    #: Hyderabad only. 80 % band [low, high] in metres around `h`; set on the `ob25d` rung alone (valid for buildings up to 40 m).
    hb: NotRequired[list[float]]
    #: Hyderabad only. Set on the `published` and `floors` rungs.
    hRef: NotRequired[HRef]


class CityBuildingsFile(TypedDict):
    city: str
    area: str
    name: str
    centre: list[float]
    sizeM: float
    release: str
    retrieved: str
    count: int
    source: str
    heightSource: str
    heightNote: str
    fillFraction: float
    heightTiers: dict[str, int]
    #: Count of buildings by point-cloud source and acquisition year, e.g. {"ahn5-2023": 20000}.
    pointCloudMix: dict[str, int]
    crossCheck: str
    #: Hyderabad only: sha256 of every input read, by file name.
    sourceSha256: NotRequired[dict[str, str]]
    #: Hyderabad only. INTERNAL QA, never shown: counts for the Open Buildings max > 1.5 x median check.
    qa: NotRequired[dict[str, int]]
    b: list[CityBuilding]


class CityTerrainFile(TypedDict):
    city: str
    area: str
    sizeM: float
    n: int
    source: str
    datum: str
    minM: float
    maxM: float
    meanM: float
    #: Relief at the DEM's NATIVE posting, before the area-average resample to `n`.
    reliefNativeM: float
    resampleNote: str
    #: Set only where the DTM was patched under buildings put up after the AHN4 flight (`_src_dem.patch_post_ahn4`).
    postAhn4Patch: NotRequired[dict[str, object]]
    #: Set by `_src_glo30` (Hyderabad): the credit the licence requires, the staged tile and its sha256, and the fetch date.
    attribution: NotRequired[str]
    sourceFile: NotRequired[str]
    sourceSha256: NotRequired[str]
    retrieved: NotRequired[str]
    #: Row-major, n*n, metres. Row 0 is the SOUTH edge (see the module header).
    h: list[float]


class CityWater(TypedDict):
    """A water feature: a polygon (`p`) OR an open centreline (`line` + `covered`), as Bengaluru's context."""
    cls: str
    p: NotRequired[list[float]]
    line: NotRequired[list[float]]
    covered: NotRequired[bool]


class CityGreen(TypedDict):
    cls: str
    p: list[float]


class CityRoad(TypedDict):
    cls: str
    line: list[float]


class CityContextFile(TypedDict):
    city: str
    area: str
    sizeM: float
    release: str
    source: str
    water: list[CityWater]
    green: list[CityGreen]
    roads: list[CityRoad]
    #: Set when the features were clipped from a local archive (`_src_overture.clip_archive`): theme -> sha256 of the archive file read.
    archive: NotRequired[dict[str, str]]


class CityTree(TypedDict):
    x: float
    y: float
    h: float
    r: float
    species: str


class CityCanopyFile(TypedDict):
    city: str
    area: str
    sizeM: float
    grid: int
    source: str
    method: str
    densityRefM: float
    minTreeH: float
    #: share of 1 m CHM pixels at or above `coverThresholdM` over the whole square
    coverFrac: float
    coverThresholdM: float
    candidates: int
    droppedInBuildings: int
    droppedInRoads: int
    count: int
    trees: list[CityTree]


# ── self-test ──────────────────────────────────────────────────────────────

def _self_test() -> None:
    """(a) parity with _bangalore, (b) sign test, (c) CRS names, (d) round trips."""
    sys.path.insert(0, HERE)
    import _bangalore as blr                       # noqa: E402  (parity oracle only)

    # (a) PARITY ORACLE: every Bengaluru centre plus a 5 x 5 lattice of points.
    worst = 0.0
    checked = 0
    for bw in blr.WARDS.values():
        ca = Area(bw.id, "amsterdam", bw.name, LatLon(bw.centre.lat, bw.centre.lon), int(bw.size_m), 28992, "Aw")
        for pad in (0.0, 50.0):
            ours, theirs = bounds(ca, pad), blr.bounds(bw, pad)
            worst = max(worst, max(abs(o - t) for o, t in zip(ours, theirs, strict=True)))
        for i in range(5):
            for j in range(5):
                lon = bw.centre.lon + (i - 2) * 0.004
                lat = bw.centre.lat + (j - 2) * 0.004
                ox, oy = to_local(ca, lon, lat)
                bx, by = blr.to_local(bw, lon, lat)
                worst = max(worst, abs(ox - bx), abs(oy - by))
                checked += 1
        assert m_per_deg(bw.centre.lat) == blr.m_per_deg(bw.centre.lat)
    # the same oracle on the other helpers, with one fixed ring
    ring = [0.0, 0.0, 10.0, 0.0, 10.0, 6.0, 0.0, 6.0]
    assert ring_area(ring) == blr.ring_area(ring) == 60.0
    assert ring_centroid(ring) == blr.ring_centroid(ring) == (5.0, 3.0)
    sliver = [0.0, 0.0, 1.0, 0.0, 2.0, 0.0]
    assert ring_centroid(sliver) == blr.ring_centroid(sliver)
    # metres here are metres of frame: 1e-9 m is the contract, in degrees terms ~1e-14.
    assert worst < 1e-9, f"frame drifted from _bangalore by {worst} m"

    # (b) SIGN TEST: the north-east corner of the box is (+half, +half); south-west (-half, -half).
    for a in AREAS.values():
        w, s, e, n = bounds(a)
        half = a.size_m / 2.0
        ne = to_local(a, e, n)
        sw = to_local(a, w, s)
        assert abs(ne[0] - half) < 1e-6 and abs(ne[1] - half) < 1e-6, (a.id, ne)
        assert abs(sw[0] + half) < 1e-6 and abs(sw[1] + half) < 1e-6, (a.id, sw)
        assert abs(to_local(a, a.centre.lon, a.centre.lat)[0]) < 1e-12

        # (d) the source CRS round-trips and 'north' is still north in it
        fwd, inv = transformer_to_local_crs(a), transformer_from_local_crs(a)
        x, y = fwd.transform(a.centre.lon, a.centre.lat)
        lon2, lat2 = inv.transform(x, y)
        assert abs(lon2 - a.centre.lon) < 1e-8 and abs(lat2 - a.centre.lat) < 1e-8
        _, y_north = fwd.transform(a.centre.lon, a.centre.lat + 0.001)
        _, y_south = fwd.transform(a.centre.lon, a.centre.lat - 0.001)
        assert y_north > y > y_south, "northing must increase northward (always_xy / axis-order guard)"
        mnx, mny, mxx, mxy = bounds_local_crs(a)
        assert mnx < x < mxx and mny < y < mxy
        # the envelope of a 2.8 km box is wider than 2.8 km (rotated quadrilateral), but not by much
        assert a.size_m <= (mxx - mnx) < a.size_m * 1.02, (mxx - mnx)

    # (f) frame_lat: unset = the area's own latitude, to the bit; set = the east scale moves, the north scale and the origin do not.
    for a in AREAS.values():
        assert a.frame_lat is None and a.frame_parallel() == a.centre.lat
        assert frame_m_per_deg(a) == m_per_deg(a.centre.lat)
    base = AREAS["canal-ring"]
    off = Area("off", "amsterdam", "Off", LatLon(base.centre.lat + 0.05, base.centre.lon), 2800, 28992, "Cfb", frame_lat=Degrees(base.centre.lat))
    assert frame_m_per_deg(off) == (m_per_deg(base.centre.lat)[0], 110_540.0)
    assert to_local(off, off.centre.lon, off.centre.lat) == (0.0, 0.0)
    w_, s_, e_, n_ = bounds(off)
    assert abs((e_ - w_) * frame_m_per_deg(off)[0] - 2800) < 1e-6 and abs((n_ - s_) * 110_540.0 - 2800) < 1e-6

    # (c) CRS names resolve to what the plan says they are.
    assert CRS.from_epsg(28992).name == "Amersfoort / RD New"
    assert "Japan Plane Rectangular CS IX" in CRS.from_epsg(6677).name, CRS.from_epsg(6677).name
    assert CRS.from_epsg(6697).is_geographic
    assert CRS.from_epsg(32644).name == "WGS 84 / UTM zone 44N", CRS.from_epsg(32644).name
    assert all(a.local_crs in (28992, 6677, 32644) for a in AREAS.values())
    assert len({a.id for a in AREAS.values()}) == len(AREAS)

    # (e) the species draw: tropical keeps Kolkata's tuple, temperate is broadleaf-only, an undecided group refuses.
    assert species_draw_for_koppen("Aw") == TROPICAL_SPECIES_DRAW == ("neem", "neem", "gulmohar", "palm")
    assert species_draw_for_koppen("Cfb") == species_draw_for_koppen("Dfb") == ("broadleaf",)
    for undecided in ("BWh", "ET", ""):
        try:
            species_draw_for_koppen(undecided)
        except ValueError:
            pass
        else:
            raise AssertionError(f"Koppen {undecided!r} has no decided draw and must refuse")
    assert AREAS["canal-ring"].species_draw() == ("broadleaf",), "Amsterdam draws no palms"
    arid = Area("x", "amsterdam", "X", LatLon(0.0, 0.0), 100, 28992, "BWh", tree_species=("palm",))
    assert arid.species_draw() == ("palm",), "an explicit draw overrides the Koppen default"
    assert all("palm" not in a.species_draw() for a in AREAS.values() if a.koppen[:1] in ("C", "D"))

    # (g) Hyderabad: eight non-overlapping squares, measured Koppen Aw -> the tropical draw, no explicit species, its own Overture release.
    hyd = [a for a in AREAS.values() if a.city == "hyderabad"]
    assert [a.id for a in hyd] == ["jubilee-hills", "hitec-madhapur", "gachibowli-iiit", *HYDERABAD_WAVE2]
    assert all(not AREAS[i].chm_mosaic for i in HYDERABAD_WAVE2), "WAVE2-PLAN section 4: every wave-2 square sits in one CHM tile"
    assert all(a.koppen == "Aw" and a.tree_species is None and a.size_m == 2800 and a.local_crs == 32644 for a in hyd)
    assert all(a.species_draw() == TROPICAL_SPECIES_DRAW for a in hyd)
    assert all(a.release() == "2026-11-18.0" == OVERTURE_RELEASE_HYDERABAD for a in hyd)
    assert AREAS["canal-ring"].release() == "2026-10-21.0" == OVERTURE_RELEASE, "Amsterdam must keep reading its own release"
    for i, a in enumerate(hyd):
        for b in hyd[i + 1:]:
            wa, sa, ea, na = bounds(a)
            wb, sb, eb, nb = bounds(b)
            assert ea < wb or eb < wa or na < sb or nb < sa, f"{a.id} and {b.id} overlap"

    print(f"_city self-test: ok -- parity with _bangalore to {worst:.2e} m over {checked} lattice points + "
          f"{len(blr.WARDS)} centres x2 pads; sign test and CRS round trips pass for {len(AREAS)} area(s); "
          f"EPSG:28992 = {CRS.from_epsg(28992).name!r}, EPSG:6677 = {CRS.from_epsg(6677).name!r}")


if __name__ == "__main__":
    _self_test()
