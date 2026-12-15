"""Canopy trees from the Meta/WRI CHM v2 for a city after Bengaluru (Task A8).

Kolkata's placement rule, VERBATIM. The constants and the hash are not retyped here: they
are loaded from `fetch-canopy.py` (the hyphen forces importlib, as `fetch-bangalore.py`
does), so two cities placed by one rule stay comparable and a retune can only happen in one
file. `place_trees` is the same arithmetic as that file's `_generate` (and as Bengaluru's
`place_canopy`); the self-test requires it to reproduce `_generate` on a synthetic 140 x 140
grid, tree for tree.

SOURCE. CHM v2 (`dinov3_global_chm_v2_ml3`, CC BY 4.0), a COG in EPSG:3857 on a public
bucket, read anonymously with a WINDOWED read: the 100 MB tile is never downloaded.
`chm_path` refuses an area whose box touches a second zoom-10 tile (it would need a
mosaic); the Amsterdam square sits wholly inside tile 1202021101 (all four corners checked).
An area that DOES straddle two tiles opts in with `Area.chm_mosaic` (Hyderabad's jubilee-hills: 1233013312 | 1233013313)
and `chm_mosaic_vrt` writes a VRT over exactly those two /vsis3/ COGs: still windowed, still nothing downloaded.

AMSTERDAM IS NOT A GRID-ALIGNED PROBLEM. The CHM is ~1.19 m native; the 10 m placement
grid is a block mean of a 1 m resample, exactly as Bengaluru does it.

Municipal tree inventory: NOT used at geometry tier (its pass-on clause, founder Q9).
"""
from __future__ import annotations

import importlib.util
import os
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Final, cast

import numpy as np
import numpy.typing as npt

import _city
import _src_overture as ovt
import _vrt
from _city import Area, CityBuildingsFile, CityCanopyFile, CityContextFile, CityTree

F32 = npt.NDArray[np.float32]

#: The spec's cover threshold, measured at ~1 m on the native raster, never on the 10 m
#: averages. Bengaluru's value (verified equal in the self-test).
COVER_H: Final = 3.0
CELL_M: Final = 10


@dataclass(frozen=True, slots=True)
class KolkataRule:
    """Kolkata's placement rule, read out of fetch-canopy.py."""
    hash01: Callable[[int, int, int, int], float]
    quadkey: Callable[[float, float, int], str]
    species: tuple[str, ...]
    min_tree_h: float
    density_max: int
    density_ref_h: float
    jitter: float
    bucket: str
    prefix: str
    zoom: int


def kolkata_rule() -> KolkataRule:
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fetch-canopy.py")
    spec = importlib.util.spec_from_file_location("fetch_canopy", path)
    assert spec is not None and spec.loader is not None
    mod: Any = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return KolkataRule(
        hash01=cast(Callable[[int, int, int, int], float], mod._hash01),
        quadkey=cast(Callable[[float, float, int], str], mod._quadkey),
        species=cast("tuple[str, ...]", mod.SPECIES),
        min_tree_h=float(mod.MIN_TREE_H), density_max=int(mod.DENSITY_MAX),
        density_ref_h=float(mod.DENSITY_REF_H), jitter=float(mod.JITTER),
        bucket=str(mod.CHM_BUCKET), prefix=str(mod.CHM_PREFIX), zoom=int(mod.CHM_ZOOM))


def chm_tile_keys(area: Area, rule: KolkataRule) -> list[str]:
    """The zoom-10 QuadKeys of the box's four corners, sorted and distinct."""
    w, s, e, n = _city.bounds(area)
    return sorted({rule.quadkey(la, lo, rule.zoom) for la in (s, n) for lo in (w, e)})


def _vsis3(rule: KolkataRule, key: str) -> str:
    return f"/vsis3/{rule.bucket}/{rule.prefix}/chm/{key}.tif"


def chm_path(area: Area, rule: KolkataRule) -> str:
    """/vsis3/ path of the one tile that holds the whole square; refuses a straddle."""
    keys = chm_tile_keys(area, rule)
    if len(keys) != 1:
        raise SystemExit(f"{area.id}: the box touches CHM tiles {keys}; this adapter reads one tile, mosaic it first")
    return _vsis3(rule, keys[0])


def chm_mosaic_vrt(area: Area, rule: KolkataRule, vrt_dir: str) -> tuple[str, list[str]]:
    """(path of a VRT over the area's two CHM tiles, their keys). Only for an area that set `chm_mosaic`, and only when its box
    really touches exactly two tiles: an area that opted in and does not straddle (or straddles four) is a mistake, not a mosaic.
    The VRT is rewritten each call (a header read per tile); `_vrt` refuses tiles that are not on one pixel lattice."""
    if not area.chm_mosaic:
        raise SystemExit(f"{area.id}: has not opted in to a two-tile CHM mosaic (Area.chm_mosaic)")
    keys = chm_tile_keys(area, rule)
    if len(keys) != 2:
        raise SystemExit(f"{area.id}: chm_mosaic is set but the box touches {len(keys)} CHM tile(s) {keys}, not two")
    os.environ.setdefault("AWS_NO_SIGN_REQUEST", "YES")
    vrt = os.path.join(vrt_dir, f"chm-{'-'.join(keys)}.vrt")
    _vrt.write_mosaic_vrt(vrt, [_vsis3(rule, k) for k in keys])
    return vrt, keys


def chm_tile_keys_padded(area: Area, rule: KolkataRule, pad_m: float) -> list[str]:
    """The zoom-10 QuadKeys of every tile the box GROWN by `pad_m` touches, sorted and distinct.

    Four corners are enough only while the box is smaller than a tile in both directions (a tile that the box
    touches then holds at least one corner of it); that is asserted, not assumed. A zoom-10 tile is 0.3516 deg
    of longitude (38 km at the equator); the PV chain's padded box is 3.2 km."""
    w, s, e, n = _city.bounds(area, pad_m)
    tile_deg = 360.0 / 2 ** rule.zoom
    assert e - w < tile_deg and n - s < tile_deg, "the box is not smaller than a tile: corners no longer find every tile"
    return sorted({rule.quadkey(la, lo, rule.zoom) for la in (s, n) for lo in (w, e)})


def read_chm_grid_tiles(area: Area, rule: KolkataRule, pad_m: float, n: int, vrt_dir: str,
                        tile_path: Callable[[str], str] | None = None) -> tuple[F32, list[str]]:
    """The area's square grown by `pad_m` on every side, regridded to n x n by area averaging, metres, north-up
    (row 0 = north), plus the tile keys read. For the rooftop-PV canopy pass (Hyderabad).

    Reads EVERY tile the padded box touches, through one VRT when there are several, and REFUSES (SystemExit) when a tile cannot
    be opened or the window leaves the raster. Never `boundless`: a boundless read fills what lies outside the raster, and a
    missing tile would then read as bare ground, which for shading is the optimistic answer. Bare ground reads 0 here, not
    the 1.0 floor `fetch-canopy.read_chm_grid` produces through its boundless warp (see `read_chm_metre`); nothing below
    the 2 m canopy minimum enters the PV chain's mask or march, so the floor does not move a shadow.

    `tile_path` maps a tile key to its raster path (default: the /vsis3/ COG); the self-test passes local files."""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.errors import RasterioIOError
    from rasterio.warp import transform_bounds
    from rasterio.windows import from_bounds

    os.environ.setdefault("AWS_NO_SIGN_REQUEST", "YES")
    keys = chm_tile_keys_padded(area, rule, pad_m)
    paths = [tile_path(k) if tile_path is not None else _vsis3(rule, k) for k in keys]
    try:
        if len(paths) == 1:
            path = paths[0]
        else:
            path = os.path.join(vrt_dir, f"chm-{'-'.join(keys)}.vrt")
            _vrt.write_mosaic_vrt(path, paths)
        west, south, east, north = _city.bounds(area, pad_m)
        with rasterio.open(path) as src:
            l, b, r, t = transform_bounds("EPSG:4326", src.crs, west, south, east, north)
            win = from_bounds(l, b, r, t, src.transform)
            tol = 1e-6
            if (win.col_off < -tol or win.row_off < -tol or win.col_off + win.width > src.width + tol
                    or win.row_off + win.height > src.height + tol):
                raise SystemExit(f"{area.id}: the padded window {win} leaves the CHM raster ({src.width} x {src.height}); "
                                 f"tiles read: {keys}. Refusing: a fill would turn the missing ground into bare ground.")
            arr = src.read(1, window=win, out_dtype="float32", out_shape=(n, n), boundless=False, resampling=Resampling.average)
    except (RasterioIOError, ValueError) as err:
        raise SystemExit(f"{area.id}: a CHM tile of {keys} could not be read ({err}); refusing to treat it as bare ground "
                         f"(is AWS_NO_SIGN_REQUEST=YES set and the network up?)") from err
    out = np.asarray(arr, dtype=np.float32)
    out[~np.isfinite(out)] = 0.0
    np.clip(out, 0.0, None, out=out)
    return out, keys


def read_chm_metre(area: Area, path: str, boundless: bool = False) -> F32:
    """The square at 1 m (size x size), north-up, metres. One windowed read of the COG.

    NEVER `boundless=True` WITH A FILL OF 0 on this raster. The CHM is uint8 metres with 0 = bare ground and no nodata tag. rasterio's boundless
    path wraps the dataset in a VRT whose nodata is the fill value, 0, and GDAL's warper then treats every bare pixel as nodata and
    nudges its value off it: every 0 comes out as exactly 1.0 (measured on Canal Ring's window: 62 % of pixels are 0 and 5.8 % are 1 at
    native resolution; the boundless read has 0 % zeros and 68 % ones). The mean height reads 3.28 m against a native 2.66 m (+23 %), cover >= 3 m
    is untouched (0.2786 against 0.2780), 10 m cells >= 2 m grow 31,234 against 27,710 and the tree count 3.7 %. The window always lies inside
    the mosaic, so there is nothing to fill: `boundless=False` reads 2.657 m, and the VRT read of a sheet agrees to 0.1 %.
    `boundless=True` is kept only to reproduce Canal Ring's pre-fix file (`build-city-sheets.py --e4-identity`)."""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.warp import transform_bounds
    from rasterio.windows import from_bounds

    os.environ.setdefault("AWS_NO_SIGN_REQUEST", "YES")
    west, south, east, north = _city.bounds(area)
    n = int(area.size_m)
    with rasterio.open(path) as src:
        l, b, r, t = transform_bounds("EPSG:4326", src.crs, west, south, east, north)
        win = from_bounds(l, b, r, t, src.transform)
        arr = src.read(1, window=win, out_dtype="float32", out_shape=(n, n),
                       boundless=boundless, fill_value=0.0 if boundless else None, resampling=Resampling.average)
    out = np.asarray(arr, dtype=np.float32)
    out[~np.isfinite(out)] = 0.0
    np.clip(out, 0.0, None, out=out)
    return out


def block_mean(a: F32, cell: int) -> F32:
    n = a.shape[0]
    assert n % cell == 0 and a.shape == (n, n), "the square must be a whole number of 10 m cells"
    g = n // cell
    return cast(F32, a.reshape(g, cell, g, cell).mean(axis=(1, 3)).astype(np.float32))


def place_trees(grid: F32, size_m: float, rule: KolkataRule,
                species: tuple[str, ...]) -> list[CityTree]:
    """Kolkata's `_generate` over a (g x g) height grid, north-up, drawing from `species`.

    `species` is the CITY's draw (`_city.Area.species_draw()`), not `rule.species`: that is Kolkata's
    tuple (neem, neem, gulmohar, palm) and put palms on Amsterdam's canals. Everything else is the
    rule verbatim; the self-test requires that, given Kolkata's own tuple, this reproduces
    `fetch-canopy.py _generate` tree for tree. The species index is the same hash draw, so a
    one-name draw changes only the label, never a position, height or count.
    """
    assert species, "a species draw cannot be empty"
    g = grid.shape[0]
    cell_m = size_m / g
    half = size_m / 2.0
    out: list[CityTree] = []
    for row in range(g):
        for col in range(g):
            h = float(grid[row, col])
            if h < rule.min_tree_h:
                continue
            count = min(rule.density_max, int(rule.density_max * h / rule.density_ref_h + 0.5))
            for k in range(count):
                jx = (rule.hash01(col, row, k, 0) - 0.5) * rule.jitter * cell_m
                jy = (rule.hash01(col, row, k, 1) - 0.5) * rule.jitter * cell_m
                out.append(CityTree(
                    x=round((col + 0.5) * cell_m - half + jx, 2),
                    y=round(half - (row + 0.5) * cell_m + jy, 2),
                    h=round(h, 1),
                    r=round(h * 0.35 * (0.9 + 0.2 * rule.hash01(col, row, k, 2)), 2),
                    species=species[int(rule.hash01(col, row, k, 3) * len(species))]))
    return out


def _inside_any(trees: list[CityTree], geoms: list[Any]) -> set[int]:
    from shapely.geometry import Point
    from shapely.strtree import STRtree
    if not geoms or not trees:
        return set()
    hit = STRtree(geoms).query([Point(t["x"], t["y"]) for t in trees], predicate="within")
    return {int(i) for i in np.asarray(hit)[0]} if len(hit) else set()


def drop_in_roads(trees: list[CityTree], ctx: CityContextFile) -> tuple[list[CityTree], int]:
    from shapely.geometry import LineString
    ribbons: list[Any] = []
    for r in ctx["roads"]:
        ln = r["line"]
        pts = [(ln[i], ln[i + 1]) for i in range(0, len(ln) - 1, 2)]
        if len(pts) >= 2:
            ribbons.append(LineString(pts).buffer(ovt.ROAD_WIDTH_M.get(r["cls"], 5.0) / 2.0, cap_style="flat"))
    gone = _inside_any(trees, ribbons)
    return [t for i, t in enumerate(trees) if i not in gone], len(gone)


def drop_in_buildings(trees: list[CityTree], bdoc: CityBuildingsFile) -> tuple[list[CityTree], int]:
    from shapely.geometry import Polygon
    polys: list[Any] = []
    for b in bdoc["b"]:
        p = b["p"]
        pts = [(p[i], p[i + 1]) for i in range(0, len(p) - 1, 2)]
        if len(pts) >= 3:
            polys.append(Polygon(pts))
    gone = _inside_any(trees, polys)
    return [t for i, t in enumerate(trees) if i not in gone], len(gone)


def build_canopy(area: Area, ctx: CityContextFile, bdoc: CityBuildingsFile, chm_override: str | None = None,
                 boundless: bool = False, vrt_dir: str | None = None) -> tuple[CityCanopyFile, str]:
    """`chm_override` is a raster path that already holds the whole box (a VRT over both cached CHM COGs, audit S3); without
    it the one tile that holds the square is read over /vsis3, and a box that straddles two tiles is refused, unless the area set
    `chm_mosaic`: then a VRT over its two tiles is written into `vrt_dir` and read. `boundless` is the legacy, biased read
    (see `read_chm_metre`)."""
    rule = kolkata_rule()
    tiles: str | None = None
    if chm_override is not None:
        path = chm_override
    elif area.chm_mosaic:
        if vrt_dir is None:
            raise SystemExit(f"{area.id}: a two-tile CHM mosaic needs a directory for its VRT")
        path, keys = chm_mosaic_vrt(area, rule, vrt_dir)
        tiles = "+".join(keys)
    else:
        path = chm_path(area, rule)
    chm = read_chm_metre(area, path, bool(boundless))
    cover = float((chm >= COVER_H).mean())
    grid = block_mean(chm, CELL_M)
    draw = area.species_draw()
    cands = place_trees(grid, float(area.size_m), rule, draw)
    after_roads, in_roads = drop_in_roads(cands, ctx)
    kept, in_buildings = drop_in_buildings(after_roads, bdoc)
    doc = CityCanopyFile(
        city=area.city, area=area.id, sizeM=float(area.size_m), grid=int(grid.shape[0]),
        source=f"Meta/WRI global canopy height model v2 ({rule.prefix}), CC BY 4.0, "
               f"tile {tiles or path.rsplit('/', 1)[1].removesuffix('.tif')}",
        method="Kolkata fetch-canopy.py _generate: 10 m cells, 0..4 instances per cell scaling with "
               "height against a fixed 30 m reference, deterministic jitter. Tree COUNT is a display "
               "scaling, not a measurement; canopy HEIGHT is measured. Species is a display label, not a "
               f"measurement: drawn by hash01(col, row, kk, 3) over {list(draw)} (the city's draw, chosen by "
               f"Koppen class {area.koppen}; Kolkata's tuple has palms, a temperate city's does not). Trees "
               "inside a drawn carriageway or a building footprint are dropped.",
        densityRefM=rule.density_ref_h, minTreeH=rule.min_tree_h,
        coverFrac=round(cover, 4), coverThresholdM=COVER_H,
        candidates=len(cands), droppedInBuildings=in_buildings, droppedInRoads=in_roads,
        count=len(kept), trees=kept)
    return doc, path


def self_test() -> None:
    rule = kolkata_rule()
    assert (rule.min_tree_h, rule.density_max, rule.density_ref_h, rule.jitter) == (2.0, 4, 30.0, 0.80)
    assert rule.zoom == 10 and "dinov3_global_chm_v2" in rule.prefix
    assert ovt._bangalore_constant("COVER_H") == COVER_H, "cover threshold drifted from Bengaluru's"
    assert rule.species == _city.TROPICAL_SPECIES_DRAW, "_city's tropical draw drifted from fetch-canopy.py SPECIES"

    # place_trees == Kolkata's own _generate, tree for tree, on a synthetic 140 x 140 grid.
    spec = importlib.util.spec_from_file_location("fc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fetch-canopy.py"))
    assert spec is not None and spec.loader is not None
    fc: Any = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fc)
    rng = np.random.default_rng(7)
    grid = (rng.random((140, 140)) * 38.0).astype(np.float32)        # includes cells above the 30 m reference
    mine = place_trees(grid, 1400.0, rule, rule.species)
    theirs = fc._generate(fc.TEST_WARD, grid)
    assert len(mine) == len(theirs) > 1000, (len(mine), len(theirs))
    assert [dict(t) for t in mine] == theirs, "place_trees drifted from Kolkata's _generate"

    # block_mean: an exact 10 x 10 mean, north-up preserved.
    a = np.zeros((20, 20), dtype=np.float32)
    a[:10, 10:] = 8.0                                                # NE quadrant
    g = block_mean(a, 10)
    assert g.shape == (2, 2) and g[0, 1] == 8.0 and g[1, 0] == 0.0, g
    # NORTH CHECK: a tall cell in the NORTHERN row of the grid yields trees with y > 0.
    tall = np.zeros((4, 4), dtype=np.float32)
    tall[0, 2] = 20.0
    ts = place_trees(tall, 40.0, rule, rule.species)
    assert ts and all(t["y"] > 0 and t["x"] > 0 for t in ts), ts
    # THE TEMPERATE DRAW: same positions, heights and counts as Kolkata's draw on the same grid; only the label differs, and no palm.
    tropical = place_trees(grid, 1400.0, rule, _city.TROPICAL_SPECIES_DRAW)
    temperate = place_trees(grid, 1400.0, rule, _city.TEMPERATE_SPECIES_DRAW)
    assert len(temperate) == len(tropical) and all(
        (a["x"], a["y"], a["h"], a["r"]) == (b["x"], b["y"], b["h"], b["r"]) for a, b in zip(tropical, temperate, strict=True))
    assert {t["species"] for t in temperate} == {"broadleaf"} and {"palm", "neem", "gulmohar"} <= {t["species"] for t in tropical}
    assert all("palm" not in a.species_draw() for a in _city.AREAS.values() if a.koppen[:1] in ("C", "D"))
    # S3: BARE GROUND STAYS BARE. A uint8 CHM with 0 = bare and no nodata tag, read for Canal Ring's own box: the default read must keep the bare
    # pixels at 0 (not nudge them to 1.0) and the window mean must equal the native-resolution mean (a +23 % bias was found in the boundless read).
    import tempfile
    import rasterio
    from rasterio.transform import from_origin
    from rasterio.warp import transform_bounds
    from rasterio.windows import from_bounds
    area = _city.AREAS["canal-ring"]
    w, s, e, n = _city.bounds(area)
    x0, y0, x1, y1 = transform_bounds("EPSG:4326", "EPSG:3857", w - 0.01, s - 0.01, e + 0.01, n + 0.01)
    res = 1.1943
    cols, rows = int((x1 - x0) / res) + 1, int((y1 - y0) / res) + 1
    rng = np.random.default_rng(3)
    chm = np.zeros((rows, cols), dtype=np.uint8)
    for _ in range(300):
        r0, c0 = int(rng.integers(0, rows - 60)), int(rng.integers(0, cols - 60))
        chm[r0:r0 + int(rng.integers(5, 60)), c0:c0 + int(rng.integers(5, 60))] = int(rng.integers(3, 30))
    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        path = os.path.join(td, "chm.tif")
        with rasterio.open(path, "w", driver="GTiff", height=rows, width=cols, count=1, dtype="uint8", crs="EPSG:3857",
                           transform=from_origin(x0, y1, res, res), tiled=True, blockxsize=512, blockysize=512, compress="deflate") as dst:
            dst.write(chm, 1)
        got = read_chm_metre(area, path)
        with rasterio.open(path) as src:
            l, b, r, t = transform_bounds("EPSG:4326", src.crs, w, s, e, n)
            native = src.read(1, window=from_bounds(l, b, r, t, src.transform).round_offsets().round_lengths()).astype(np.float32)
        assert abs(float(got.mean()) - float(native.mean())) < 0.01 * float(native.mean()) + 0.02, (got.mean(), native.mean())
        assert abs(float((got == 0).mean()) - float((native == 0).mean())) < 0.03, "bare pixels must stay at 0"
        assert float((got == 1.0).mean()) < 0.02 + float((native == 1).mean()), "a bare pixel must not be nudged to 1.0"
    _mosaic_self_test(rule)
    print("_src_canopy self-test: ok (place_trees == fetch-canopy._generate on 19,600 cells; single-tile refusal kept; two-tile mosaic opt-in)")


def _mosaic_self_test(rule: KolkataRule) -> None:
    """The single-tile refusal is unchanged; the two-tile mosaic is opt-in, exact at the seam, and refuses a misuse."""
    import dataclasses
    import tempfile
    import rasterio
    from rasterio.transform import from_origin
    from rasterio.warp import transform_bounds

    # Amsterdam: one tile, the very path it always read.
    ams = _city.AREAS["canal-ring"]
    assert not ams.chm_mosaic and chm_path(ams, rule) == f"/vsis3/{rule.bucket}/{rule.prefix}/chm/1202021101.tif"
    # Jubilee Hills straddles two tiles: refused without the opt-in, from both entry points.
    jubilee = _city.AREAS["jubilee-hills"]
    assert chm_tile_keys(jubilee, rule) == ["1233013312", "1233013313"]
    plain = dataclasses.replace(jubilee, chm_mosaic=False)
    for call in (lambda: chm_path(plain, rule), lambda: chm_path(jubilee, rule), lambda: chm_mosaic_vrt(plain, rule, "unused"),
                 lambda: build_canopy(plain, CityContextFile(city="hyderabad", area=plain.id, sizeM=2800.0, release="", source="", water=[], green=[], roads=[]),
                                      CityBuildingsFile(city="hyderabad", area=plain.id, name="", centre=[], sizeM=2800.0, release="", retrieved="", count=0,
                                                        source="", heightSource="", heightNote="", fillFraction=0.0, heightTiers={}, pointCloudMix={},
                                                        crossCheck="", b=[]))):
        try:
            call()
        except SystemExit as err:
            assert "mosaic" in str(err)
        else:
            raise AssertionError("a straddling area without the opt-in must be refused")
    # Opted in but not straddling, and opted in with no directory for the VRT: both are mistakes.
    hitec = dataclasses.replace(_city.AREAS["hitec-madhapur"], chm_mosaic=True)
    for call in (lambda: chm_mosaic_vrt(hitec, rule, "unused"), lambda: build_canopy(jubilee, cast(CityContextFile, {}), cast(CityBuildingsFile, {}))):
        try:
            call()
        except SystemExit:
            pass
        else:
            raise AssertionError("a mosaic opt-in that does not straddle two tiles must be refused")

    # The seam: a synthetic CHM split into two COGs on one lattice, read through a VRT, equals the same CHM read whole.
    w, s, e, n = _city.bounds(jubilee)
    l, b, r, t = transform_bounds("EPSG:4326", "EPSG:3857", w, s, e, n)
    res = 1.1943
    x0, y1 = l - 60.0, t + 60.0
    cols, rows = int((r - l + 120.0) / res) + 1, int((t - b + 120.0) / res) + 1
    rng = np.random.default_rng(11)
    chm = np.zeros((rows, cols), dtype=np.uint8)
    for _ in range(400):
        r0, c0 = int(rng.integers(0, rows - 60)), int(rng.integers(0, cols - 60))
        chm[r0:r0 + int(rng.integers(5, 60)), c0:c0 + int(rng.integers(5, 60))] = int(rng.integers(3, 30))
    cut = int(cols * 0.3)

    def write(path: str, a: npt.NDArray[np.uint8], left: float) -> None:
        with rasterio.open(path, "w", driver="GTiff", height=a.shape[0], width=a.shape[1], count=1, dtype="uint8", crs="EPSG:3857",
                           transform=from_origin(left, y1, res, res), tiled=True, blockxsize=512, blockysize=512, compress="deflate") as dst:
            dst.write(a, 1)

    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        west, east, whole, vrt = (os.path.join(td, f) for f in ("west.tif", "east.tif", "whole.tif", "m.vrt"))
        write(west, chm[:, :cut], x0)
        write(east, chm[:, cut:], x0 + cut * res)
        write(whole, chm, x0)
        _vrt.write_mosaic_vrt(vrt, [west, east])
        seam = read_chm_metre(jubilee, vrt)
        assert np.array_equal(seam, read_chm_metre(jubilee, whole)), "the VRT mosaic must read exactly what the whole raster reads"
        cut_col = (x0 + cut * res - l) / (r - l) * 2800.0
        assert 0 < cut_col < 2800 and seam[:, : int(cut_col) - 2].max() > 0 and seam[:, int(cut_col) + 2:].max() > 0, "the box must span the seam"
    print("  mosaic seam: VRT over two tiles == the whole raster, bit for bit")
    _padded_read_self_test(rule)


def _padded_read_self_test(rule: KolkataRule) -> None:
    """`read_chm_grid_tiles`: every tile the PADDED box touches is read, a missing tile or a window off the raster refuses, and the
    mosaic read equals the whole raster's, bit for bit. Offline: tiles are local files."""
    import tempfile
    import rasterio
    from rasterio.transform import from_origin
    from rasterio.warp import transform_bounds
    from rasterio.windows import from_bounds
    from rasterio.enums import Resampling

    jubilee, gachi = _city.AREAS["jubilee-hills"], _city.AREAS["gachibowli-iiit"]
    assert chm_tile_keys_padded(jubilee, rule, 200.0) == ["1233013312", "1233013313"] and chm_tile_keys_padded(gachi, rule, 200.0) == ["1233013312"]
    w, s, e, n = _city.bounds(jubilee, 200.0)
    l, b, r, t = transform_bounds("EPSG:4326", "EPSG:3857", w, s, e, n)
    res = 1.1943
    x0, y1 = l - 40.0, t + 40.0
    cols, rows = int((r - l + 80.0) / res) + 1, int((t - b + 80.0) / res) + 1
    rng = np.random.default_rng(23)
    chm = np.zeros((rows, cols), dtype=np.uint8)
    for _ in range(300):
        r0, c0 = int(rng.integers(0, rows - 60)), int(rng.integers(0, cols - 60))
        chm[r0:r0 + int(rng.integers(5, 60)), c0:c0 + int(rng.integers(5, 60))] = int(rng.integers(3, 30))
    cut = int(cols * 0.4)

    def write(path: str, a: npt.NDArray[np.uint8], left: float) -> None:
        with rasterio.open(path, "w", driver="GTiff", height=a.shape[0], width=a.shape[1], count=1, dtype="uint8", crs="EPSG:3857",
                           transform=from_origin(left, y1, res, res), tiled=True, blockxsize=256, blockysize=256, compress="deflate") as dst:
            dst.write(a, 1)

    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        west_t, east_t, whole = (os.path.join(td, f) for f in ("west.tif", "east.tif", "whole.tif"))
        write(west_t, chm[:, :cut], x0)
        write(east_t, chm[:, cut:], x0 + cut * res)
        write(whole, chm, x0)
        local = {"1233013312": west_t, "1233013313": east_t}
        npx = 256
        got, keys = read_chm_grid_tiles(jubilee, rule, 200.0, npx, td, tile_path=lambda k: local[k])
        assert keys == ["1233013312", "1233013313"] and got.shape == (npx, npx) and float(got.max()) > 0.0
        with rasterio.open(whole) as src:
            want = src.read(1, window=from_bounds(l, b, r, t, src.transform), out_dtype="float32", out_shape=(npx, npx),
                            boundless=False, resampling=Resampling.average)
        assert np.array_equal(got, np.asarray(want, dtype=np.float32)), "the padded two-tile read must equal the whole raster's"
        # a MISSING tile refuses; it must never read as ground
        absent = {"1233013312": west_t, "1233013313": os.path.join(td, "absent.tif")}
        try:
            read_chm_grid_tiles(jubilee, rule, 200.0, npx, td, tile_path=lambda k: absent[k])
        except SystemExit as err:
            assert "could not be read" in str(err), err
        else:
            raise AssertionError("a missing CHM tile must refuse the run")
        # a window that leaves the raster refuses (here: one tile's raster stands in for both, so the east of the box is off it)
        try:
            read_chm_grid_tiles(jubilee, rule, 200.0, npx, td, tile_path=lambda k: west_t)
        except SystemExit as err:
            assert "leaves the CHM raster" in str(err), err
        else:
            raise AssertionError("a window off the raster must refuse the run")
    print("  padded read: every tile the padded box touches, bit-equal to the whole raster; a missing tile or an off-raster window refuses")
