#!/usr/bin/env python3
"""Rooftop-PV shading with TREES -- raster shadow-casting on a 1 m surface model.

PRE-REGISTERED: docs/superpowers/specs/2026-09-05-pv-tree-shading-design.md (+ Amendment A1),
committed before this script produced a number. Read it before changing any constant here;
every one of them is locked there and other values appear only in the sensitivity table.

WHAT IT DECIDES. measure-pv-shading.py casts shadows from BUILDINGS only. This pass adds the
measured Meta/WRI 1 m canopy (v2) as a caster, on the same sun samples with the same GHI
weights, and publishes per building: total loss, building-only, tree-only. The building-only
figure is cross-checked against the registered polygon run BEFORE a single tree is counted;
if they disagree by more than 1 pp of mean loss the run refuses to write.

THE MARCH (Ratti & Richens 2004; Lindberg & Grimmond 2011 -- the published algorithm, written
from the description; no GPL code). A pixel x at roof height h_i is shaded when, for some
k >= 1,
    DSM(x + k*s*step) - k*step*tan(alt) > h_i + EPS_M
with s the unit vector TOWARD the sun. Implemented as K vectorised shift-and-max passes.

WHY THE TREES FILE IS NOT USED. <ward>-trees.json is a render derivative: positions jittered
inside 10 m cells by a hash, radii from a formula. The measured object is the raster.

Run:
    AWS_NO_SIGN_REQUEST=YES python3 scripts/measure-pv-tree-shading.py --ward ballygunge
    AWS_NO_SIGN_REQUEST=YES python3 scripts/measure-pv-tree-shading.py --ward gachibowli-iiit   # Hyderabad
    python3 scripts/measure-pv-tree-shading.py --self-check      # synthetic scene, offline

HYDERABAD (spec 2026-12-15-hyderabad-solar-prereg.md): every constant here is unchanged. Three things differ and
nothing else. The canopy is read through EVERY CHM tile the padded box touches (a missing tile refuses the run); the
heights note and prereg are the city's; and a flat-ground sensitivity (ground from the area's GLO-30 mesh, smoothed)
is run AFTER the headline has passed its gates and written beside it as its own block. The headline stays on flat
ground, exactly as for Kolkata.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import math
import os
import sys
import time
from typing import Any, Iterable, cast

import numpy as np
import numpy.typing as npt
from rasterio import features
from rasterio.transform import from_origin
from scipy import ndimage
from shapely.geometry import Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
sys.path.insert(0, HERE)
import _types  # noqa: E402
from _pvcity import KOLKATA, PvSite, resolve  # noqa: E402

F32 = npt.NDArray[np.float32]
F64 = npt.NDArray[np.float64]
I32 = npt.NDArray[np.int32]
BoolA = npt.NDArray[np.bool_]


def _load(name: str, fname: str) -> Any:
    """Load a sibling script by path -- the pattern build-pv-yield.py already uses."""
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, fname))
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


#: LOCKED BY THE PRE-REGISTRATION (spec section 3 and Amendment A1).
GRID_M = 0.5            # A4: 1.0 m refused Baruipur's share gate (3.60 pp of 3.0) by pixelisation on the
                        # smallest roofs; 0.5 m for all wards, every other constant untouched
PAD_M = 200.0           # canopy read beyond the ward box: a 34 m crown at 10 deg throws 193 m
TAU = 0.30              # beam transmittance through an in-leaf crown, central
TAU_BAND = (0.20, 0.50)  # Wu, Lu & Lin 2025; Konarska et al. 2014
CHM_MAE_M = 3.0         # Brandt et al. v2 -- the "minus MAE" height scenario
CANOPY_MIN_M = 2.0      # what counts as a tree for the connectedness rule
EPS_M = 0.05            # strictly ABOVE the roof: equal heights do not shade
RAISE_M = 2.0           # elevated mounting structure scenario (A1)
CROSS_CHECK_MEAN_PP = 1.0    # raster buildings-only vs registered polygon: mean loss
CROSS_CHECK_SHARE_PP = 3.0   # ...and the share losing >= 5 %
PREREG = "docs/superpowers/specs/2026-09-05-pv-tree-shading-design.md"


#: FLAT-GROUND SENSITIVITY (spec "Flat ground"): the terrain mesh is smoothed with a Gaussian of this sigma, in metres.
GROUND_SIGMA_M = 100.0
#: Areas where the smoothed GLO-30 surface still partly contains the buildings (audit): slope of smoothed ground against mean building height.
GLO30_HAS_BUILDINGS: dict[str, float] = {"moosapet-erragadda": 1.15, "hussain-sagar": 1.29}
#: ...and the area's absolute change in mean total loss above which its figure is stated on screen (never replaces the headline).
GROUND_NOTE_PP = 1.0


def out_path(ward: str) -> str:
    return os.path.join(ROOT, "data", "calibration", f"pv-shading-trees-{ward}.json")


def polygon_path(ward: str) -> str:
    """The REGISTERED building-only artefact. Read for the cross-check; never written."""
    return os.path.join(ROOT, "data", "calibration", f"pv-shading-{ward}.json")


def shadow_height(dsm: F32, alt_deg: float, az_deg: float, step_m: float) -> F32:
    """For every pixel, the tallest sightline any obstacle TOWARD the sun projects onto it.
    A receiver at height h is shaded iff shadow_height > h + EPS_M. -inf where nothing does.

    K shift-and-max passes: pass k reads the surface k pixels toward the sun and lowers it by
    k*step*tan(alt), the height a sightline at that slope has dropped by the time it arrives.
    Sub-pixel direction is handled by rounding k*s to integer offsets, as the papers do."""
    t = math.tan(math.radians(alt_deg))
    if t <= 0.0:
        # Unreachable through sun_positions (MIN_ALT_DEG filters), and "nothing shaded" would be
        # the anti-conservative answer for a sun on the horizon, so this fails loudly instead.
        raise ValueError(f"sun at or below the horizon: altitude {alt_deg} deg")
    # Unit vector TOWARD the sun in (east, north): azimuth is clockwise from north.
    sx, sy = math.sin(math.radians(az_deg)), math.cos(math.radians(az_deg))
    n = dsm.shape[0]
    # Square by construction (rasterise and read_chm_grid both produce n x n). A rectangle would
    # not raise: the column slices would stop at n and the right of the grid would silently
    # never shade (measured). So it is refused here rather than half-processed.
    if dsm.shape[0] != dsm.shape[1]:
        raise ValueError(f"square grid required, got {dsm.shape}")
    # The surface floor is 0 by construction (ground pixels are 0, canopy is clipped >= 0), so
    # max() alone bounds the reach. If terrain ever enters, this becomes max() - min().
    k_max = int(math.ceil(float(dsm.max()) / (step_m * t)))
    sh = np.full(dsm.shape, -np.inf, dtype=np.float32)
    for k in range(1, k_max + 1):
        dc = int(round(k * sx))            # east is +column
        dr = -int(round(k * sy))           # north is -row (row 0 = north)
        if abs(dc) >= n or abs(dr) >= n:
            break
        drop = np.float32(k * step_m * t)
        # value at (r, c) reads dsm[r + dr, c + dc]: the two slices below are that, clipped
        src = dsm[max(0, dr):n + min(0, dr), max(0, dc):n + min(0, dc)] - drop
        dst = sh[max(0, -dr):n + min(0, -dr), max(0, -dc):n + min(0, -dc)]
        np.maximum(dst, src, out=dst)
    return sh


#: Tile and block edges, in pixels, of the pruned march below. BLOCK divides TILE.
TILE_PX = 256
BLOCK_PX = 32


def block_max(dsm: F32) -> F32:
    """Maximum of every BLOCK_PX x BLOCK_PX block of a square surface (the last blocks padded with -inf)."""
    n = dsm.shape[0]
    g = -(-n // BLOCK_PX)
    if g * BLOCK_PX != n:
        padded = np.full((g * BLOCK_PX, g * BLOCK_PX), -np.inf, dtype=np.float32)
        padded[:n, :n] = dsm
        dsm = padded
    return np.asarray(dsm.reshape(g, BLOCK_PX, g, BLOCK_PX).max(axis=(1, 3)), dtype=np.float32)


def tile_floors(n: int, roof_idx: npt.NDArray[np.intp], roof_h: F32) -> F32:
    """Per TILE_PX tile (row-major, flattened), the lowest receiver height in it; +inf where the tile holds no roof pixel."""
    g = -(-n // TILE_PX)
    out = np.full(g * g, np.inf, dtype=np.float32)
    r, c = np.divmod(roof_idx, n)
    np.minimum.at(out, (r // TILE_PX) * g + (c // TILE_PX), roof_h)
    return out


def shadow_height_above(dsm: F32, alt_deg: float, az_deg: float, step_m: float, floor_m: float,
                        bmax: F32 | None = None, floors: F32 | None = None) -> F32:
    """`shadow_height`, answering only what a receiver at or above `floor_m` can ask. EXACT for that question, and
    faster because most of the work in `shadow_height` cannot matter.

    Contract: for every threshold T >= floor_m and every pixel, (result > T) == (shadow_height(...) > T), and result ==
    shadow_height wherever that exceeds floor_m. Below floor_m the value is a lower bound and is not to be read. A roof is
    shaded when the value exceeds roof_h + EPS_M, and roof_h >= floor_m (the caller passes the lowest roof), so the answer
    is identical.

    Why it is exact. A pass contributes dsm - drop; the maximum over a window of dsm, minus the same float32 drop, bounds every
    value that pass could write there (rounding is monotone). If that bound is <= floor_m the pass writes nothing that any
    comparison against T >= floor_m could see, so it is skipped. The window is the pass's source window for one tile, read from
    the block maxima, which only ever OVER-estimates it. The arithmetic of a pass that does run is `shadow_height`'s, element for
    element (float32 subtract, then max), only done tile by tile so the working set stays in cache.

    The passes needed stop at k_max = ceil((max - floor) / (step tan alt)): beyond it every value is below the floor.

    `floors` (from `tile_floors`) narrows the question to the receivers that exist: a tile with no roof pixel is not marched at all,
    and in any other tile the floor is that tile's lowest roof. The contract then holds AT RECEIVER PIXELS only (the caller reads
    the result at roof pixels and nowhere else); elsewhere it is unspecified. `floor_m` must be <= every entry of `floors`."""
    t = math.tan(math.radians(alt_deg))
    if t <= 0.0:
        raise ValueError(f"sun at or below the horizon: altitude {alt_deg} deg")
    sx, sy = math.sin(math.radians(az_deg)), math.cos(math.radians(az_deg))
    n = dsm.shape[0]
    if dsm.shape[0] != dsm.shape[1]:
        raise ValueError(f"square grid required, got {dsm.shape}")
    bm = block_max(dsm) if bmax is None else bmax
    floor32 = np.float32(floor_m)
    if floors is not None and not bool((floors[np.isfinite(floors)] >= floor_m).all()):
        raise ValueError("floor_m is above a tile floor")
    k_max = int(math.ceil((float(dsm.max()) - floor_m) / (step_m * t)))
    passes: list[tuple[int, int, np.float32]] = []
    for k in range(1, k_max + 1):
        dc = int(round(k * sx))
        dr = -int(round(k * sy))
        if abs(dc) >= n or abs(dr) >= n:
            break
        passes.append((dc, dr, np.float32(k * step_m * t)))
    sh = np.full(dsm.shape, -np.inf, dtype=np.float32)
    buf = np.empty((TILE_PX, TILE_PX), dtype=np.float32)
    gt = -(-n // TILE_PX)
    for r0 in range(0, n, TILE_PX):
        r1 = min(r0 + TILE_PX, n)
        for c0 in range(0, n, TILE_PX):
            c1 = min(c0 + TILE_PX, n)
            tile_fl = floor32
            if floors is not None:
                tile_fl = floors[(r0 // TILE_PX) * gt + c0 // TILE_PX]
                if not bool(np.isfinite(tile_fl)):
                    continue                              # no roof in this tile: nobody to ask
            for dc, dr, drop in passes:
                a0, a1 = max(r0, -dr), min(r1, n - dr)
                b0, b1 = max(c0, -dc), min(c1, n - dc)
                if a0 >= a1 or b0 >= b1:
                    continue
                window = bm[(a0 + dr) // BLOCK_PX:(a1 + dr - 1) // BLOCK_PX + 1, (b0 + dc) // BLOCK_PX:(b1 + dc - 1) // BLOCK_PX + 1]
                if window.max() - drop <= tile_fl:
                    continue
                v = buf[:a1 - a0, :b1 - b0]
                np.subtract(dsm[a0 + dr:a1 + dr, b0 + dc:b1 + dc], drop, out=v)
                dst = sh[a0:a1, b0:b1]
                np.maximum(dst, v, out=dst)
    return sh


def mask_canopy(chm: F32, foot: BoolA) -> tuple[F32, float, float, int]:
    """Amendment A1 connectedness rule. Returns (masked canopy, share of on-roof canopy kept
    as overhang, share dropped as enclosed).

    Label the connected components of canopy > CANOPY_MIN_M. A component with ANY pixel
    outside every footprint (dilated by one pixel) is a tree rooted outside: kept whole,
    overhang included. A component enclosed entirely within footprints has no tree to belong
    to: a building the model misread as canopy, zeroed. Canopy at or below a roof's own height
    is harmless either way (DSM = max(building, canopy)), so the rule only bites where canopy
    over a roof stands above that roof.

    Also returns the count of canopy pixels on footprints, so "no canopy on roofs" and "0 of
    many kept" are distinguishable in the artefact (A2)."""
    tree = chm > CANOPY_MIN_M
    # 8-connected, matching the labelling below (spec Amendment A2). The 4-connected default
    # left 29,885 px of Ballygunge footprint ring "outside", each able to flip a whole canopy
    # component to rooted -- a choice that leaned toward the prediction, so it is declared.
    foot_d = ndimage.binary_dilation(foot, structure=np.ones((3, 3), dtype=bool), iterations=1)
    lab, nlab = ndimage.label(tree, structure=np.ones((3, 3), dtype=bool))
    rooted = np.zeros(int(nlab) + 1, dtype=bool)
    rooted[np.unique(lab[tree & ~foot_d])] = True
    rooted[0] = False
    enclosed = tree & ~rooted[lab]
    on_roof = tree & foot
    out = chm.copy()
    out[enclosed] = 0.0
    on_roof_px = int(on_roof.sum())
    denom = max(1, on_roof_px)
    kept = float((on_roof & rooted[lab]).sum()) / denom
    dropped = float((on_roof & enclosed).sum()) / denom
    return out, kept, dropped, on_roof_px


def classify(sh_b: F32, sh_t: F32, roof_h: F32, raise_m: float) -> tuple[BoolA, BoolA]:
    """(shaded by a building, shaded by canopy only) for receivers at roof_h + raise_m."""
    b = sh_b > roof_h + raise_m + EPS_M
    t = (sh_t > roof_h + raise_m + EPS_M) & ~b
    return b, t


def total(loss_b: F64, loss_t: F64, tau: float) -> F64:
    """Total loss from its two parts: building shade blocks everything, canopy blocks 1 - tau."""
    return np.asarray(loss_b + (1.0 - tau) * loss_t, dtype=np.float64)


def day_groups(suns: list[tuple[float, float, float]]) -> list[list[int]]:
    """Indices grouped per sample day. sun_positions emits month by month, hour by hour, so a
    day ends when the azimuth swings back to morning (drops by more than 90 deg). Kolkata's
    summer sun passes north of zenith and its azimuth wraps UPWARD through 360 at noon, which
    this rule does not mistake for a new day."""
    groups: list[list[int]] = [[]]
    for i, (_alt, az, _w) in enumerate(suns):
        if groups[-1] and az < suns[groups[-1][-1]][1] - 90.0:
            groups.append([])
        groups[-1].append(i)
    return groups


def rasterise(polys: list[Polygon], heights: F64, n: int, frame_m: float,
              step_m: float) -> tuple[I32, F32]:
    """Pixel ownership (1-based building id, 0 = ground) and the building surface.

    Drawn ASCENDING by height so the tallest record owns a shared pixel: the raster form of
    the polygon pass's duplicate-footprint guard. A shorter twin under a full duplicate keeps no
    pixels and is reported by count; a partial overlap (an annexe) keeps its uncovered part."""
    tr = from_origin(-frame_m / 2.0, frame_m / 2.0, step_m, step_m)
    order = np.argsort(heights, kind="stable")
    shapes = ((polys[int(i)], int(i) + 1) for i in order)
    # The cast widens ONLY the geometry type: the rasterio stub asks for a Mapping, but rasterize
    # does `geom = getattr(geom, '__geo_interface__', None) or geom` (features.py:339, rasterio
    # 1.5.0), so a shapely Polygon is the documented input. Casting the argument rather than
    # converting the geometries keeps the runtime call exactly as measured. skip_invalid=False
    # because the default silently DROPS an invalid footprint into the pixel-less set.
    raw = features.rasterize(cast(Iterable[tuple[Any, float]], shapes), out_shape=(n, n),
                             transform=tr, fill=0, dtype="int32", skip_invalid=False)
    ids: I32 = np.asarray(raw, dtype=np.int32)
    dsm = np.zeros((n, n), dtype=np.float32)
    own = ids > 0
    dsm[own] = heights[ids[own] - 1].astype(np.float32)
    return ids, dsm


def load_terrain(area_id: str, size_m: float) -> F64:
    """The area's GLO-30 mesh, metres relative to its datum, rows NORTH-first (row 0 = north, as the pixel grid is).
    public/heat-map/data/<area>-terrain.json; data/cities/hyderabad/<area>-terrain.json holds the same numbers south-first
    and absolute (checked equal after the flip), which is the orientation a mirror bug would hide in."""
    with open(os.path.join(ROOT, "public", "heat-map", "data", f"{area_id}-terrain.json")) as fh:
        doc = json.load(fh)
    m = int(doc["n"])
    if doc["ward"] != area_id or float(doc["sizeM"]) != size_m or len(doc["h"]) != m * m:
        raise SystemExit(f"{area_id}: terrain file is for {doc['ward']} at {doc['sizeM']} m with {len(doc['h'])} cells")
    mesh: F64 = np.asarray(doc["h"], dtype=np.float64).reshape(m, m)
    if not bool(np.isfinite(mesh).all()):
        raise SystemExit(f"{area_id}: terrain mesh has non-finite cells")
    return mesh


def _lerp_axis(coord: F64, m: int) -> tuple[npt.NDArray[np.intp], F64]:
    """Lower index and weight for linear interpolation at `coord` (mesh-cell-centre units), coordinates clipped to the
    mesh: beyond the outermost cell centre the edge value is HELD, which is how the 200 m pad is filled."""
    c = np.clip(coord, 0.0, float(m - 1))
    i0 = np.minimum(np.floor(c).astype(np.intp), m - 2)
    return i0, np.asarray(c - i0, dtype=np.float64)


def ground_grid(mesh: F64, size_m: float, frame_m: float, n: int, step_m: float,
                sigma_m: float = GROUND_SIGMA_M) -> F32:
    """Ground elevation on the n x n pixel grid, metres above the lowest ground in the frame (so >= 0, with the minimum at 0).

    The mesh is Gaussian-smoothed at `sigma_m` (edge cells held), then bilinearly interpolated to each pixel centre, edge values
    held beyond the mesh. Bilinear is separable, so it is two 1-D interpolations. The lerp is written a + (b - a) * w, which
    returns a EXACTLY when a == b: a level mesh gives a constant grid, and after subtracting the minimum, exactly zero."""
    m = mesh.shape[0]
    cell = size_m / m
    smooth = ndimage.gaussian_filter(mesh, sigma=sigma_m / cell, mode="nearest")
    px = (np.arange(n, dtype=np.float64) + 0.5) * step_m                 # metres from the frame's west / north edge
    u = ((px - frame_m / 2.0) + size_m / 2.0) / cell - 0.5               # columns: east
    v = (size_m / 2.0 - (frame_m / 2.0 - px)) / cell - 0.5               # rows: north-first
    c0, wc = _lerp_axis(u, m)
    r0, wr = _lerp_axis(v, m)
    cols = smooth[:, c0] + (smooth[:, c0 + 1] - smooth[:, c0]) * wc      # (m, n)
    rows = cols[r0, :] + (cols[r0 + 1, :] - cols[r0, :]) * wr[:, None]   # (n, n)
    g = np.asarray(rows, dtype=np.float32)
    g -= g.min()
    return g


def terrain_surfaces(ids: I32, heights: F64, chm_a1: F32, ground: F32) -> tuple[F32, F32, F64]:
    """(buildings-only surface, buildings + canopy surface, per-building ground), all above the frame's lowest ground.

    EACH BUILDING STANDS ON THE MEAN GROUND UNDER ITS FOOTPRINT: every pixel of building i has top gb[i] + h_i, so a roof stays flat and
    the building's shape is unchanged. CANOPY STANDS ON LOCAL GROUND: pixel top = ground + chm. Elsewhere the surface is the ground itself
    (a hill can shade, which is part of what is being measured). Level ground is 0, and the two surfaces are then max(buildings, 0) and
    max(buildings, canopy): the flat-ground surfaces, bit for bit."""
    own = ids > 0
    bid = ids[own] - 1
    nb = len(heights)
    npix = np.bincount(bid, minlength=nb).astype(np.float64)
    gb: F64 = np.asarray(np.bincount(bid, weights=ground[own].astype(np.float64), minlength=nb) / np.where(npix > 0, npix, 1.0),
                         dtype=np.float64)
    dsm_b = ground.copy()
    dsm_b[own] = (gb[bid] + heights[bid]).astype(np.float32)
    dsm_t = np.maximum(dsm_b, ground + chm_a1)
    return dsm_b, dsm_t, gb


def ground_sensitivity(site: PvSite, ids: I32, heights: F64, chm_a1: F32, suns: list[tuple[float, float, float]],
                       roof_idx: npt.NDArray[np.intp], roof_bid: I32, npix: F64, poly_loss: F64,
                       central: F64, big: BoolA, l_b: F64, n: int, frame_m: float) -> dict[str, Any]:
    """Re-run the central cell (A1 mask, tau 0.30, roof receivers) with the area's terrain under the buildings and the
    canopy, and report how far mean total loss and the >= 3 kWp mean move from the flat-ground headline.

    Same suns, same weights, same marcher and classifier as the headline; buildings without pixels take the same
    polygon backfill. Nothing here feeds the headline."""
    t0 = time.time()
    size_m = float(site.footprint_m)
    mesh = load_terrain(site.id, size_m)
    ground = ground_grid(mesh, size_m, frame_m, n, GRID_M)
    dsm_b, dsm_t, gb = terrain_surfaces(ids, heights, chm_a1, ground)
    nb = len(heights)
    roof_top: F32 = (gb[roof_bid] + heights[roof_bid]).astype(np.float32)
    acc_b: F64 = np.zeros(nb, dtype=np.float64)
    acc_t: F64 = np.zeros(nb, dtype=np.float64)
    floor_m = float(roof_top.min())
    bm_b, bm_t = block_max(dsm_b), block_max(dsm_t)
    fl = tile_floors(n, roof_idx, roof_top)
    for si, (alt, az, ghi) in enumerate(suns, 1):
        sh_b = shadow_height_above(dsm_b, alt, az, GRID_M, floor_m, bm_b, fl).ravel()[roof_idx]
        sh_t = shadow_height_above(dsm_t, alt, az, GRID_M, floor_m, bm_t, fl).ravel()[roof_idx]
        b, t = classify(sh_b, sh_t, roof_top, 0.0)
        acc_b += ghi * np.bincount(roof_bid[b], minlength=nb)
        acc_t += ghi * np.bincount(roof_bid[t], minlength=nb)
        if si % 20 == 0:
            print(f"    ground [{si}/{len(suns)}]", flush=True)
    total_w = float(sum(s[2] for s in suns))
    denom = np.where(npix > 0, npix * total_w, 1.0)
    g_b = np.asarray(acc_b / denom, dtype=np.float64)
    g_t = np.asarray(acc_t / denom, dtype=np.float64)
    no_pixels = npix == 0
    g_b[no_pixels] = poly_loss[no_pixels]
    g_total = total(g_b, g_t, TAU)
    d_all = (float(g_total.mean()) - float(central.mean())) * 100.0
    d_big = (float(g_total[big].mean()) - float(central[big].mean())) * 100.0
    ground_on_grid = ground[ids > 0]
    print(f"  FLAT-GROUND SENSITIVITY: mean total {central.mean()*100:.2f}% -> {g_total.mean()*100:.2f}% ({d_all:+.2f} pp); "
          f">=3 kWp {central[big].mean()*100:.2f}% -> {g_total[big].mean()*100:.2f}% ({d_big:+.2f} pp)  ({time.time() - t0:.0f} s)", flush=True)
    return {
        "role": "sensitivity only: the headline is flat ground; this block never replaces it",
        "buildings_pct_note": "terrain.mean_buildings_pct is shading by anything other than canopy, and so includes shading by the ground itself "
                              "(a rise toward the sun), not by buildings alone",
        "ground": {"source": f"public/heat-map/data/{site.id}-terrain.json (Copernicus GLO-30 surface model, area-averaged mesh)",
                   "mesh": int(mesh.shape[0]), "gaussian_sigma_m": GROUND_SIGMA_M,
                   "interpolation": "bilinear to the 0.5 m grid; edge values held across the pad",
                   "buildings": "each stands on the mean ground under its footprint",
                   "canopy": "stands on local ground",
                   "relief_in_frame_m": round(float(ground.max()), 1),
                   "relief_under_footprints_m": round(float(ground_on_grid.max() - ground_on_grid.min()), 1)},
        "flat": {"mean_total_pct": round(float(central.mean()) * 100, 3), "mean_total_ge_3kwp_pct": round(float(central[big].mean()) * 100, 3),
                 "share_5pct": round(float((central >= 0.05).mean()), 4)},
        "terrain": {"mean_total_pct": round(float(g_total.mean()) * 100, 3), "mean_total_ge_3kwp_pct": round(float(g_total[big].mean()) * 100, 3),
                    "share_5pct": round(float((g_total >= 0.05).mean()), 4),
                    "mean_buildings_pct": round(float(g_b.mean()) * 100, 3), "mean_trees_pct": round(float((g_total - g_b).mean()) * 100, 3),
                    "flat_mean_buildings_pct": round(float(l_b.mean()) * 100, 3), "flat_mean_trees_pct": round(float((central - l_b).mean()) * 100, 3)},
        "delta_mean_total_pp": round(d_all, 3), "delta_ge_3kwp_pp": round(d_big, 3),
        # Unrounded, because the on-screen note is decided on this value (build-pv-yield.flat_ground_note_pp), not on the rounded one.
        "delta_mean_total_pp_unrounded": d_all, "delta_ge_3kwp_pp_unrounded": d_big,
        "note_threshold_pp": GROUND_NOTE_PP, "exceeds_note_threshold": abs(d_all) > GROUND_NOTE_PP,
        "n_ge_3kwp": int(big.sum()),
    }


def run_ward(ward_id: str, out_override: str | None = None) -> None:
    t0 = time.time()
    site: PvSite = resolve(ward_id)
    # Loaded here, not at import: the self-check must stay independent of the sibling scripts,
    # or an unrelated break in one of them fails test:py with a confusing error.
    shading = _load("_pvshading", "measure-pv-shading.py")
    canopy_mod = _load("_fetchcanopy", "fetch-canopy.py")
    pv_yield = _load("_pvyield", "build-pv-yield.py")
    polys, heights_raw = shading.load_ward(ward_id)
    heights: F64 = np.asarray(heights_raw, dtype=np.float64)
    nb = len(polys)
    areas: F64 = np.asarray([p.area for p in polys], dtype=np.float64)
    with open(polygon_path(ward_id)) as fh:
        poly_art = json.load(fh)
    poly_loss: F64 = np.asarray(poly_art["per_building_loss"], dtype=np.float64)
    if len(poly_loss) != nb:
        raise SystemExit(f"{ward_id}: registered artefact has {len(poly_loss)} buildings, ward file {nb}")

    frame_m = float(site.footprint_m) + 2.0 * PAD_M
    if not frame_m.is_integer():
        raise ValueError(f"frame must be a whole number of metres, got {frame_m}")
    n = int(round(frame_m / GRID_M))
    chm_hrefs: list[str]
    if site.city.chm_all_tiles:
        # Every tile the padded box touches, or the run stops: see _src_canopy.read_chm_grid_tiles.
        import _city
        import _src_canopy
        area = _city.AREAS[ward_id]
        rule = _src_canopy.kolkata_rule()
        chm_read, tile_keys = _src_canopy.read_chm_grid_tiles(
            area, rule, PAD_M, n, os.path.join(_city.raw_dir(area.city), "chm"))
        chm_hrefs = [f"/vsis3/{rule.bucket}/{rule.prefix}/chm/{k}.tif" for k in tile_keys]
    else:
        # Kolkata's read, exactly as it was: one tile chosen from the centre.
        ward = _types.WARDS[ward_id]
        chm_read = canopy_mod.read_chm_grid(ward._replace(footprint_m=int(frame_m)), n)
        if chm_read is None:
            raise SystemExit(f"{ward_id}: CHM read failed (is AWS_NO_SIGN_REQUEST=YES set?)")
        chm_hrefs = [canopy_mod.chm_href(ward)]
    chm: F32 = np.asarray(chm_read, dtype=np.float32)
    ids, dsm_b = rasterise(polys, heights, n, frame_m, GRID_M)
    foot = ids > 0
    chm_a1, kept_frac, dropped_frac, on_roof_px = mask_canopy(chm, foot)
    chm_strict = chm.copy()
    chm_strict[ndimage.binary_dilation(foot, structure=np.ones((3, 3), dtype=bool), iterations=1)] = 0.0
    dsm_t = np.maximum(dsm_b, chm_a1)                                     # central
    dsm_m = np.maximum(dsm_b, np.clip(chm_a1 - CHM_MAE_M, 0.0, None))     # canopy minus MAE
    dsm_s = np.maximum(dsm_b, chm_strict)                                 # strict mask

    roof_idx = np.flatnonzero(ids)
    roof_bid = ids.ravel()[roof_idx] - 1
    roof_h: F32 = heights[roof_bid].astype(np.float32)
    npix: F64 = np.bincount(roof_bid, minlength=nb).astype(np.float64)
    no_pixels = np.flatnonzero(npix == 0)
    print(f"  {ward_id}: {nb} buildings · grid {n}x{n} at {GRID_M} m (pad {PAD_M:.0f} m) "
          f"· {len(roof_idx):,} roof pixels · {len(no_pixels)} buildings without pixels", flush=True)
    print(f"  canopy on roofs: {on_roof_px:,} px · {kept_frac*100:.1f}% kept as overhang, "
          f"{dropped_frac*100:.1f}% dropped as enclosed", flush=True)

    suns = shading.sun_positions(site.lat, site.city.solar_cache)
    total_w = float(sum(s[2] for s in suns))
    keys = ("b", "b_r", "t", "t_r", "m", "s")
    acc: dict[str, F64] = {k: np.zeros(nb, dtype=np.float64) for k in keys}
    frac_by_sun: list[float] = []          # shaded roof fraction, central surface, per sun
    # The lowest roof is the lowest receiver (the raised scenario only lifts it), so nothing below it can shade anything.
    floor_m = float(roof_h.min())
    bm_b, bm_t, bm_m, bm_s = block_max(dsm_b), block_max(dsm_t), block_max(dsm_m), block_max(dsm_s)
    fl = tile_floors(n, roof_idx, roof_h)
    for si, (alt, az, ghi) in enumerate(suns, 1):
        sh_b = shadow_height_above(dsm_b, alt, az, GRID_M, floor_m, bm_b, fl).ravel()[roof_idx]
        sh_t = shadow_height_above(dsm_t, alt, az, GRID_M, floor_m, bm_t, fl).ravel()[roof_idx]
        sh_m = shadow_height_above(dsm_m, alt, az, GRID_M, floor_m, bm_m, fl).ravel()[roof_idx]
        sh_s = shadow_height_above(dsm_s, alt, az, GRID_M, floor_m, bm_s, fl).ravel()[roof_idx]
        b, t = classify(sh_b, sh_t, roof_h, 0.0)
        b_r, t_r = classify(sh_b, sh_t, roof_h, RAISE_M)
        _, m = classify(sh_b, sh_m, roof_h, 0.0)
        _, s = classify(sh_b, sh_s, roof_h, 0.0)
        for key, mask in (("b", b), ("b_r", b_r), ("t", t), ("t_r", t_r), ("m", m), ("s", s)):
            acc[key] += ghi * np.bincount(roof_bid[mask], minlength=nb)
        frac_by_sun.append(float((b | t).mean()))
        print(f"    [{si}/{len(suns)}] alt {alt:4.1f} deg · shaded {frac_by_sun[-1]*100:5.1f}%", flush=True)

    denom = np.where(npix > 0, npix * total_w, 1.0)

    def loss(key: str) -> F64:
        return np.asarray(acc[key] / denom, dtype=np.float64)

    l_b, l_b_r = loss("b"), loss("b_r")
    l_t, l_t_r, l_m, l_s = loss("t"), loss("t_r"), loss("m"), loss("s")
    # Buildings without pixels: a footprint lying wholly inside a taller neighbour's (measured:
    # none are exact duplicates, none are sub-pixel; barrackpore has one such). They take the
    # registered building-only figure, no tree term, and are listed by index. Arrays stay full
    # length so the index join holds. The raised scenario gets the same backfill, or its array
    # would read 0 on exactly those indices while the total reads the polygon value.
    l_b[no_pixels] = poly_loss[no_pixels]
    l_b_r[no_pixels] = poly_loss[no_pixels]

    central = total(l_b, l_t, TAU)
    raised = total(l_b_r, l_t_r, TAU)
    trees = central - l_b

    # SANITY 1 -- cross-check the raster buildings-only run against the registered polygon run,
    # on the buildings that have pixels. Fails closed: nothing is written.
    has = npix > 0
    mean_r, mean_p = float(l_b[has].mean()), float(poly_loss[has].mean())
    share_r, share_p = float((l_b[has] >= 0.05).mean()), float((poly_loss[has] >= 0.05).mean())
    mean_p_reg = float(poly_art["mean_loss_pct"]) / 100.0
    share_p_reg = float(poly_art["frac_losing_5pct"])
    cross_ok = (abs(mean_r - mean_p) * 100 <= CROSS_CHECK_MEAN_PP
                and abs(share_r - share_p) * 100 <= CROSS_CHECK_SHARE_PP)
    print(f"\n  cross-check buildings-only: raster {mean_r*100:.2f}% vs polygon {mean_p*100:.2f}% mean; "
          f"share>=5% {share_r*100:.1f}% vs {share_p*100:.1f}% -> {'PASS' if cross_ok else 'FAIL'}")
    # SANITY 3 -- loss rises as the sun falls. The registered wording ("monotone in altitude
    # within each sample day") cannot be tested literally: each day's altitudes are an exact
    # palindrome about solar noon (day 1: 11.6, 23.4, 33.8, 42.1, 46.8, 46.8, 42.1, ...), so equal
    # altitudes differ only by azimuth and any asymmetry in the built form breaks strict
    # monotonicity on a correct run. What is tested per day, and published as such (A3): the
    # shaded fraction at the lowest-altitude sample exceeds that at the highest, and the
    # correlation between altitude and shaded fraction is negative. A weak check by design: it
    # verifies the drop is wired the right way up; the east-west convention is pinned by the
    # self-check, not by this.
    days = day_groups(suns)
    mono_ok = True
    days_tested = 0
    for grp in days:
        if len(grp) < 3:
            continue
        days_tested += 1
        alts = np.asarray([suns[i][0] for i in grp])
        fr = np.asarray([frac_by_sun[i] for i in grp])
        if not (fr[int(alts.argmin())] > fr[int(alts.argmax())] and float(np.corrcoef(alts, fr)[0, 1]) < 0.0):
            mono_ok = False
    print(f"  loss rises as the sun falls ({days_tested}/{len(days)} days tested): {'PASS' if mono_ok else 'FAIL'}")
    # SANITY 2 and 4 are guaranteed by construction and asserted on the synthetic scene
    # (--self-check): isolation, and nothing at or below the roof shades it.

    # PREDICTIONS, evaluated and written, never adjusted. Kolkata: the 2026-09-05 spec's. Hyderabad: the 2026-12-15 spec's, below.
    kwp = areas * float(pv_yield.PACKING_FACTOR) / float(pv_yield.M2_PER_KWP)
    big = kwp >= 3.0
    xc_big = {"polygon_mean_pct": round(float(poly_loss[big & has].mean()) * 100, 3),
              "raster_mean_pct": round(float(l_b[big & has].mean()) * 100, 3),
              "polygon_share_5pct": round(float((poly_loss[big & has] >= 0.05).mean()), 4),
              "raster_share_5pct": round(float((l_b[big & has] >= 0.05).mean()), 4),
              "note": "informational, not gated"}
    p1 = float(trees[big].mean()) > float(l_b[big].mean())
    # Exact, not approximate: central = l_b + 0.7 * l_t with l_t >= 0 (a bincount of a boolean
    # mask), and adding a non-negative is monotone in IEEE arithmetic.
    p2 = bool(np.all(central >= l_b)) and float(central.mean()) > float(l_b.mean())
    print(f"  P1 trees > buildings on >=3 kWp roofs: trees {trees[big].mean()*100:.2f}% vs "
          f"buildings {l_b[big].mean()*100:.2f}% -> {p1}")
    print(f"  P2 total never falls below buildings-only: {p2}")

    def stats(x: F64) -> dict[str, float]:
        return {"mean_pct": round(float(x.mean()) * 100, 3),
                "share_5pct": round(float((x >= 0.05).mean()), 4)}

    sens: list[dict[str, Any]] = []
    for tau in (TAU_BAND[0], TAU, TAU_BAND[1]):
        for name, lt in (("stated", l_t), ("minus_mae", l_m)):
            tot = total(l_b, lt, tau)
            sens.append({"tau": tau, "canopy_height": name, "mask": "a1",
                         "receiver": "roof", "mean_total_pct": stats(tot)["mean_pct"],
                         "share_5pct_total": stats(tot)["share_5pct"],
                         "mean_trees_pct": round(float((tot - l_b).mean()) * 100, 3)})
    tot = total(l_b, l_s, TAU)
    sens.append({"tau": TAU, "canopy_height": "stated", "mask": "strict", "receiver": "roof",
                 "mean_total_pct": stats(tot)["mean_pct"], "share_5pct_total": stats(tot)["share_5pct"],
                 "mean_trees_pct": round(float((tot - l_b).mean()) * 100, 3)})
    sens.append({"tau": TAU, "canopy_height": "stated", "mask": "a1", "receiver": "raised_2m",
                 "mean_total_pct": stats(raised)["mean_pct"], "share_5pct_total": stats(raised)["share_5pct"],
                 "mean_trees_pct": round(float((raised - l_b_r).mean()) * 100, 3)})

    # THE LEVERS, per ward, so the dominant uncertainty is a number and not a footnote (A3).
    strict_total = total(l_b, l_s, TAU)
    levers: dict[str, Any] = {
        "mask_a1_vs_strict_pp": round(float(central.mean() - strict_total.mean()) * 100, 3),
        "tau_band_pp": round(float(total(l_b, l_t, TAU_BAND[0]).mean() - total(l_b, l_t, TAU_BAND[1]).mean()) * 100, 3),
        "canopy_minus_mae_pp": round(float(central.mean() - total(l_b, l_m, TAU).mean()) * 100, 3),
        "raised_2m_pp": round(float(central.mean() - raised.mean()) * 100, 3),
        "overhang_share_of_tree_term": round(1.0 - float((strict_total - l_b).mean()) / max(1e-12, float(trees.mean())), 4),
    }
    levers["largest"] = max((k for k in levers if k.endswith("_pp")), key=lambda k: float(levers[k]))
    print(f"  levers (pp of mean total): {levers}")

    print(f"\n  CENTRAL: total {central.mean()*100:.2f}% (buildings {l_b.mean()*100:.2f}%, trees "
          f"{trees.mean()*100:.2f}%) · share>=5% {(central>=0.05).mean()*100:.1f}%")
    print(f"  >=3 kWp: total {central[big].mean()*100:.2f}% · share>=5% {(central[big]>=0.05).mean()*100:.1f}%")
    print(f"  raised 2 m: total {raised.mean()*100:.2f}%")
    if not (cross_ok and mono_ok):
        raise SystemExit("  a sanity check FAILED -- the result is void by pre-registration; nothing written")

    # FLAT-GROUND SENSITIVITY, only after the headline has passed its gates, and only a reported block: nothing above is touched.
    ground_block: dict[str, Any] | None = None
    if site.city.ground_sensitivity:
        del dsm_b, dsm_t, dsm_m, dsm_s, chm_strict          # the headline surfaces are done with; the terrain pass needs the memory
        ground_block = ground_sensitivity(
            site, ids, heights, chm_a1, suns, roof_idx, roof_bid, npix, poly_loss, central, big, l_b, n, frame_m)

    out = out_override or out_path(ward_id)
    with open(out, "w") as fh:
        json.dump({
            "prereg": PREREG if site.city is KOLKATA else site.city.prereg,
            "ward": ward_id, "buildings": nb, "grid_m": GRID_M, "pad_m": PAD_M, "frame_px": n,
            "sun_hours_sampled": len(suns), "runtime_s": round(time.time() - t0, 1),
            "canopy": {"source": canopy_mod.CHM_PREFIX, "version": "v2", "mae_m": CHM_MAE_M,
                       "canopy_min_m": CANOPY_MIN_M, "connectivity": "8-connected (A2)",
                       "on_roof_px": on_roof_px,
                       "overhang_kept_frac": round(kept_frac, 4),
                       "enclosed_dropped_frac": round(dropped_frac, 4),
                       "transmittance": TAU, "transmittance_band": list(TAU_BAND),
                       "href": chm_hrefs[0] if site.city is KOLKATA else chm_hrefs,
                       "max_m": round(float(chm.max()), 2),
                       "px_over_min_m": int((chm > CANOPY_MIN_M).sum()),
                       "reader_floor_note": (
                           "read_chm_grid returns a 1 m floor over the whole box (the tile's zeros sit under its mask band); native tile 47.9% zeros in Ballygunge. Nothing below CANOPY_MIN_M enters the mask or the march, so only the count above it is a fingerprint."
                           if site.city is KOLKATA else
                           f"Read through every CHM tile the padded box touches ({len(chm_hrefs)}), never boundless: bare ground reads 0, "
                           "not the 1 m floor of the single-tile reader, and a missing tile refuses the run instead of reading as ground. "
                           "Nothing below CANOPY_MIN_M enters the mask or the march either way."),
                       },
            "buildings_without_pixels": int(len(no_pixels)),
            "buildings_without_pixels_idx": [int(i) for i in no_pixels],
            "per_building_loss_total": [round(float(v), 4) for v in central],
            "per_building_loss_buildings": [round(float(v), 4) for v in l_b],
            "per_building_loss_trees": [round(float(v), 4) for v in trees],
            "per_building_loss_total_raised": [round(float(v), 4) for v in raised],
            # A5: the strict-mask cell per building, so the card can print the floor beside the
            # headline. Same tau, same heights, canopy zeroed over every footprint (dilated one
            # pixel, 8-connected). Computed in every run; published from this one.
            "per_building_loss_total_strict": [round(float(v), 4) for v in strict_total],
            "per_building_area_m2": [round(float(a), 1) for a in areas],
            "per_building_height_m": [round(float(h), 1) for h in heights],
            "cross_check": {"polygon_mean_pct": round(mean_p * 100, 3), "raster_mean_pct": round(mean_r * 100, 3),
                            "abs_diff_pp": round(abs(mean_r - mean_p) * 100, 3),
                            "polygon_share_5pct": round(share_p, 4), "raster_share_5pct": round(share_r, 4),
                            "abs_diff_share_pp": round(abs(share_r - share_p) * 100, 3), "pass": cross_ok,
                            "polygon_mean_pct_registered": round(mean_p_reg * 100, 3),
                            "polygon_share_5pct_registered": round(share_p_reg, 4),
                            "population": "buildings with raster pixels; registered figures are over all buildings"},
            "sanity": {"cross_check": cross_ok,
                       "loss_rises_as_sun_falls": {
                           "test": "per sample day: shaded fraction at the lowest-altitude sample > at the "
                                   "highest, and r(altitude, shaded fraction) < 0",
                           "days": len(days), "days_tested": days_tested, "pass": mono_ok},
                       "isolation_and_below_roof": "asserted on the synthetic scene (--self-check)"},
            "shaded_frac_by_sun": [round(f, 5) for f in frac_by_sun],
            "sun_samples": [[round(a, 2), round(z, 2), round(g, 1)] for a, z, g in suns],
            "sensitivity": sens,
            "levers": levers,
            "stratum": {"packing_factor": float(pv_yield.PACKING_FACTOR), "m2_per_kwp": float(pv_yield.M2_PER_KWP),
                        "threshold_kwp": 3.0, "n": int(big.sum())},
            "cross_check_ge_3kwp": xc_big,
            "predictions": (
                {"P1_trees_exceed_buildings_ge_3kwp": {"trees_mean_pct": round(float(trees[big].mean()) * 100, 3),
                                                       "buildings_mean_pct": round(float(l_b[big].mean()) * 100, 3),
                                                       "holds": p1},
                 "P2_total_never_falls": {"holds": p2}}
                if site.city is KOLKATA else
                # The 2026-12-15 spec's own predictions. P1 (specific yield 1400-1520) is the yield artefact's. P2 is Jubilee Hills only.
                {"spec": site.city.prereg,
                 "P1_specific_yield_1400_1520": {"evaluated_in": f"data/calibration/pv-yield-{ward_id}.json"},
                 "P2_trees_exceed_buildings_ge_3kwp": {
                     "applies": ward_id == "jubilee-hills",
                     "scope": "Jubilee Hills only; no prediction elsewhere (the figures are information there)",
                     "trees_mean_pct": round(float(trees[big].mean()) * 100, 3),
                     "buildings_mean_pct": round(float(l_b[big].mean()) * 100, 3),
                     "trees_exceed_buildings": p1,
                     "holds": p1 if ward_id == "jubilee-hills" else None},
                 "P3_flat_ground_within_1pp": {
                     "delta_mean_total_pp": ground_block["delta_mean_total_pp"] if ground_block is not None else None,
                     "holds": (abs(float(ground_block["delta_mean_total_pp_unrounded"])) <= GROUND_NOTE_PP) if ground_block is not None else None},
                 "information": {"total_never_falls_below_buildings_only": p2}}),
            "gate_restated": {"all_roofs": stats(central), "ge_3kwp": stats(central[big]),
                              **({"registered_verdict_2026_08_21": poly_art["verdict"],
                                  "note": "reported ALONGSIDE the registered building-only verdict, never as a re-registration"}
                                 if site.city is KOLKATA else
                                 {"building_only_sign_test": poly_art["verdict"],
                                  "note": "the earlier building-only sign test, computed for reference; it is not a gate for this area"})},
            "notes": {
                "height_bias": poly_art["height_bias_note"],
                "rounding": "per_building_loss_total, _buildings and _trees are rounded independently to 4 dp, "
                            "so total may differ from buildings + trees by 1e-4; read all three, never derive "
                            "one from the other two",
                "canopy": "A1 connectedness rule, 8-connected as declared in A2: rooted crowns kept whole, "
                          "enclosed misreads dropped; a misread touching a real crown survives, so the "
                          "strict-mask sensitivity row bounds it. Canopy heights carry the model's 3.0 m "
                          "MAE; only the minus-MAE scenario is run, so the shipped figure is not the upper bound."
                          " The mask rule is the dominant lever in continuous canopy -- see "
                          "levers.mask_a1_vs_strict_pp and levers.overhang_share_of_tree_term.",
                "raster_bias": "The raster reads LOW against the polygon sweep (thin shadow slivers lost to "
                               "pixelisation, roofs quantised to whole pixels) -- see cross_check; the share "
                               "gate is the tight one (A2).",
                "grid": ("0.5 m per Amendment A4. At 1 m Baruipur failed the share gate: buildings-only "
                         "raster 8.0% vs polygon 11.6% (3.60 pp of 3.0) while the mean passed (0.47 pp); "
                         "Ballygunge and Barrackpore passed at 1 m (2.41 / 1.79 pp). A disclosed "
                         "buildings-only diagnostic at 0.5 m for Baruipur gave mean 0.32 pp, share 2.23 pp, "
                         "r 0.9759 before this run. Tolerances and predictions unchanged."
                         if site.city is KOLKATA else
                         "0.5 m per Amendment A4, carried unchanged; tolerances and predictions unchanged."),
                "edge": ("buildings have no pad (no geometry outside the ward), canopy has 200 m; "
                         "shading is understated at the ward edge."
                         if site.city is KOLKATA else
                         "buildings have no pad (no geometry outside the area), canopy has 200 m; "
                         "shading is understated at the area edge."),
                **({"known_limitations": [
                    "POWER's hour label is UTC plus a whole number of hours, about 14 minutes from true solar time at this longitude; the chain "
                    "reads it as solar time. Measured effect: specific yield about 0.1 %; mean shading -0.11 pp on one 600 m HITEC crop. "
                    "The method is unchanged.",
                    *([f"The smoothed GLO-30 surface partly contains the buildings here (slope {GLO30_HAS_BUILDINGS[ward_id]:.2f} against mean "
                       "building height), so the flat-ground sensitivity is not pure relief."] if ward_id in GLO30_HAS_BUILDINGS else [])]}
                   if site.city is not KOLKATA else {}),
            },
            # Hyderabad only (the Kolkata artefacts are byte-pinned). A reported block: the headline above is flat ground.
            **({"city": site.city.id, "flat_ground_sensitivity": ground_block} if ground_block is not None else {}),
        }, fh, indent=2)
    print(f"\n  written to {out if out_override else os.path.relpath(out, ROOT)}  ({time.time() - t0:.0f} s)")


def _self_check() -> None:
    """A synthetic scene the spec (section 7) fixes in advance. Offline; no loaders."""
    n = 120
    step = 1.0
    ids = np.zeros((n, n), dtype=np.int32)
    ids[50:70, 50:70] = 1                      # a 20 x 20 m roof at 5 m; row 0 = north
    roof = ids > 0
    dsm_b = np.where(roof, 5.0, 0.0).astype(np.float32)
    roof_h = np.full((n, n), 5.0, dtype=np.float32)

    def tree(h: float, rows: slice) -> F32:
        chm = np.zeros((n, n), dtype=np.float32)
        chm[rows, 59:62] = h                   # a 3 m wide tree, 3 rows deep
        return chm

    alt, az = 30.0, 180.0                      # sun due SOUTH: shadows run NORTH, toward row 0

    # 1. a 20 m tree 10 m SOUTH of the roof shades (20-5)/tan30 = 26 m of it: the roof begins
    #    10 m north of the tree, so ~15-16 rows x 3 columns of roof are shaded
    sh = shadow_height(np.maximum(dsm_b, tree(20.0, slice(80, 83))), alt, az, step)
    shaded = (sh > roof_h + EPS_M) & roof
    assert 39 <= int(shaded.sum()) <= 54, f"20 m tree south of roof: {int(shaded.sum())} px, expected ~45"
    assert int(shaded[:, 59:62].sum()) == int(shaded.sum()), "shadow left the tree's columns"
    # 2. the same tree NORTH of the roof throws its shadow AWAY from it: nothing
    sh = shadow_height(np.maximum(dsm_b, tree(20.0, slice(37, 40))), alt, az, step)
    assert int(((sh > roof_h + EPS_M) & roof).sum()) == 0, "shadow pointed toward the sun"
    # 3. a 4 m tree south of a 5 m roof shades nothing: nothing lower than the roof shades it
    sh = shadow_height(np.maximum(dsm_b, tree(4.0, slice(80, 83))), alt, az, step)
    assert int(((sh > roof_h + EPS_M) & roof).sum()) == 0, "a caster below the roof shaded it"
    # 4. the roof alone: exactly zero (isolation)
    sh = shadow_height(dsm_b, alt, az, step)
    assert int(((sh > roof_h + EPS_M) & roof).sum()) == 0, "an isolated roof shaded itself"
    # 5. loss rises as the sun falls: the same tree at 15 deg reaches further than at 30 deg
    lo = shadow_height(np.maximum(dsm_b, tree(20.0, slice(80, 83))), 15.0, az, step)
    assert int(((lo > roof_h + EPS_M) & roof).sum()) > int(shaded.sum()), "loss did not rise as the sun fell"
    # 6. attribution and the loss formula: a 12 m BUILDING block due south of the roof's west
    #    columns scores 1.0 on the pixels it shades ((12-5)/tan30 = 12 m -> 2 roof rows x 6
    #    columns = 12 px), the tree's pixels score 1 - TAU, a pixel under both is building-shaded
    dsm_b2 = dsm_b.copy()
    dsm_b2[80:86, 50:56] = 12.0
    sh_b = shadow_height(dsm_b2, alt, az, step)
    sh_t = shadow_height(np.maximum(dsm_b2, tree(20.0, slice(80, 83))), alt, az, step)
    b, t = classify(sh_b, sh_t, roof_h, 0.0)
    n_b, n_t = int((b & roof).sum()), int((t & roof).sum())
    assert 6 <= n_b <= 18, f"building block shaded {n_b} px, expected ~12"
    assert 39 <= n_t <= 54, f"tree-only shaded {n_t} px, expected ~45"
    assert not bool((b & t).any()), "a pixel was both building- and tree-shaded"
    npx = float(roof.sum())
    loss = float(total(np.asarray([n_b / npx]), np.asarray([n_t / npx]), TAU)[0])
    assert abs(loss - (12 + 0.7 * 45) / 400.0) < 0.02, f"composed loss {loss:.4f}"
    # 7. raising the array 2 m clears part of the building's shadow and none of the tree's reach
    b_r, t_r = classify(sh_b, sh_t, roof_h, RAISE_M)
    assert int((b_r & roof).sum()) < n_b, "raising the array did not reduce building shading"
    assert int((t_r & roof).sum()) <= n_t, "raising the array increased tree shading"

    # 8. the A1 connectedness rule: a blob enclosed in the footprint is dropped, a crown that
    #    straddles the edge is kept whole, and the two published fractions are exact
    chm = np.zeros((n, n), dtype=np.float32)
    chm[55:58, 55:58] = 9.0                    # 9 px, fully inside the roof: a misread building
    chm[66:74, 60:64] = 12.0                   # 8 x 4 = 32 px straddling the south edge: rows 66-69
    #                                            are on the roof (16 px), rows 70-73 are not
    masked, kept, dropped, on_roof_px = mask_canopy(chm, roof)
    assert float(masked[55:58, 55:58].max()) == 0.0, "enclosed blob survived"
    assert float(masked[66:74, 60:64].min()) == 12.0, "a rooted crown was cut"
    assert abs(kept - 16 / 25) < 1e-9 and abs(dropped - 9 / 25) < 1e-9, f"fractions {kept:.3f} {dropped:.3f}"
    assert on_roof_px == 25, f"on-roof canopy count {on_roof_px}"
    # 9. day grouping: two synthetic days, the second starting with a morning azimuth
    groups = day_groups([(20.0, 100.0, 1.0), (50.0, 170.0, 1.0), (20.0, 250.0, 1.0),
                         (25.0, 95.0, 1.0), (55.0, 180.0, 1.0)])
    assert groups == [[0, 1, 2], [3, 4]], f"day groups {groups}"
    # 10. east-west is a separate axis and every case above sits at az 180, where the column
    #     offset is zero for every k. A mast under a sun due EAST must throw its shadow WEST,
    #     along its own row, and nowhere else. (A sign flip on the east term survived cases 1-9
    #     AND the ward cross-check gates, measured; this is the case that kills it.)
    mast = np.zeros((n, n), dtype=np.float32)
    mast[60, 60] = 20.0
    lit = np.argwhere(shadow_height(mast, 30.0, 90.0, step) > EPS_M)
    assert len(lit) > 0 and int(lit[:, 1].max()) < 60, "east sun did not shade westward"
    assert int(lit[:, 0].min()) == 60 and int(lit[:, 0].max()) == 60, "east-sun shadow left the mast's row"
    # 11. connectivity is declared (A2): dilation and labelling are BOTH 8-connected, so a blob
    #     whose only off-roof pixel touches the roof's corner diagonally is still enclosed.
    chm = np.zeros((n, n), dtype=np.float32)
    chm[49, 49] = 9.0                          # diagonal corner pixel, off the roof (rows/cols 50-69)
    chm[50:53, 50:53] = 9.0                    # the 9-px blob on the roof it connects to
    masked, kept, dropped, _ = mask_canopy(chm, roof)
    assert float(masked[50:53, 50:53].max()) == 0.0 and dropped == 1.0 and kept == 0.0, \
        f"diagonal corner counted as rooted: kept {kept} dropped {dropped}"
    #     ...and with one more pixel further out along the diagonal, the chain reaches OUTSIDE
    #     the dilated footprint, so the same blob is rooted and kept -- this pins the LABELLING's
    #     connectivity, which the first sub-case cannot (a 4-connected label would break the
    #     diagonal chain and drop it; measured to survive without this).
    chm[48, 48] = 9.0
    masked, kept, dropped, _ = mask_canopy(chm, roof)
    assert float(masked[50:53, 50:53].min()) == 9.0 and kept == 1.0 and dropped == 0.0, \
        f"diagonal chain not followed by the labelling: kept {kept} dropped {dropped}"
    _self_check_pruned()
    _self_check_terrain()
    print("  self-check: ok")


def _self_check_pruned() -> None:
    """The pruned, tiled march answers every comparison the reference march answers, and equals it wherever it exceeds the floor.
    Random city-like scenes with a few towers, grids that are not a multiple of the tile or block, all compass directions."""
    rng = np.random.default_rng(17)
    for n in (97, 300, 600):
        dsm = np.zeros((n, n), dtype=np.float32)
        for _ in range(n):
            r, c, h, w = int(rng.integers(0, n - 20)), int(rng.integers(0, n - 20)), float(rng.integers(3, 25)), int(rng.integers(2, 20))
            dsm[r:r + w, c:c + w] = np.maximum(dsm[r:r + w, c:c + w], h)
        for _ in range(4):
            r, c = int(rng.integers(0, n - 6)), int(rng.integers(0, n - 6))
            dsm[r:r + 5, c:c + 5] = float(rng.integers(40, 90))               # towers
        floor = 2.0
        for alt in (6.0, 14.0, 30.0, 60.0):
            for az in (0.0, 63.0, 90.0, 137.0, 180.0, 241.0, 270.0, 333.0):
                ref = shadow_height(dsm, alt, az, 0.5)
                got = shadow_height_above(dsm, alt, az, 0.5, floor)
                assert bool(np.array_equal(ref > floor, got > floor)) and bool(np.array_equal(ref[ref > floor], got[ref > floor])), (n, alt, az)
                for thr in (floor + EPS_M, 5.05, 10.05, 24.05):
                    assert bool(np.array_equal(ref > thr, got > thr)), (n, alt, az, thr)
        # with per-tile floors: exact at the receiver pixels (a sparse, uneven set of roofs), whatever the floors are
        roof_mask = (dsm > 0) & (rng.random((n, n)) < 0.5)
        ridx = np.flatnonzero(roof_mask)
        rh = dsm.ravel()[ridx]
        fl = tile_floors(n, ridx, rh)
        for alt, az in ((8.0, 200.0), (25.0, 80.0), (55.0, 310.0)):
            ref = shadow_height(dsm, alt, az, 0.5).ravel()[ridx]
            got = shadow_height_above(dsm, alt, az, 0.5, float(rh.min()), None, fl).ravel()[ridx]
            for off in (0.05, 0.05 + RAISE_M):
                assert bool(np.array_equal(ref > rh + off, got > rh + off)), (n, alt, az, off)
        # a surface whose tallest pixel is below the floor casts nothing
        assert not bool(np.isfinite(shadow_height_above(np.full((40, 40), 1.0, dtype=np.float32), 30.0, 100.0, 0.5, 2.0)).any())


def _self_check_terrain() -> None:
    """Flat-ground sensitivity (spec "Flat ground"). Level terrain must reproduce the flat march EXACTLY, a neighbour on higher
    ground must shade more (and on lower ground, less), and the mesh must be read the right way up: rows north-first, east to the right,
    edge values held across the pad."""
    n, step = 120, 1.0
    ids = np.zeros((n, n), dtype=np.int32)
    ids[50:70, 50:70] = 1                                  # the receiver: 20 x 20 m at 5 m
    ids[80:86, 50:56] = 2                                  # a 12 m neighbour due SOUTH of its west columns (row 0 = north)
    heights = np.asarray([5.0, 12.0], dtype=np.float64)
    roof = ids == 1
    dsm_flat = np.zeros((n, n), dtype=np.float32)
    dsm_flat[ids > 0] = heights[ids[ids > 0] - 1].astype(np.float32)
    chm = np.zeros((n, n), dtype=np.float32)
    chm[80:83, 59:62] = 20.0                               # and a 20 m tree south of the middle
    roof_flat = np.full((n, n), 5.0, dtype=np.float32)
    alt, az = 30.0, 180.0

    def shaded(dsm_b: F32, dsm_t: F32, roof_top: F32) -> tuple[int, int]:
        sh_b, sh_t = shadow_height(dsm_b, alt, az, step), shadow_height(dsm_t, alt, az, step)
        b, t = classify(sh_b.ravel(), sh_t.ravel(), roof_top.ravel(), 0.0)
        return int((b & roof.ravel()).sum()), int((t & roof.ravel()).sum())

    flat_b, flat_t = shaded(dsm_flat, np.maximum(dsm_flat, chm), roof_flat)
    assert flat_b > 0 and flat_t > 0, "the flat scene must have both building and tree shade to compare against"

    size_m, m = 120.0, 6                                   # a 6 x 6 mesh of 20 m cells over the 120 m frame
    def surfaces(mesh: F64, frame_m: float = 120.0, nn: int = n) -> tuple[F32, F32, F32, F64]:
        g = ground_grid(mesh, size_m, frame_m, nn, step, sigma_m=0.0)
        db, dt, gb = terrain_surfaces(ids, heights, chm, g)
        return db, dt, g, gb
    # 12a. LEVEL GROUND, at an elevation nothing about the flat run knows: the surfaces and the shadow heights are bit-identical.
    level = np.full((m, m), 593.098, dtype=np.float64)
    db, dt, g, gb = surfaces(level)
    assert float(g.max()) == 0.0 and bool(np.array_equal(db, dsm_flat)) and bool(np.array_equal(dt, np.maximum(dsm_flat, chm))), \
        "level terrain changed the surface"
    assert np.array_equal(shadow_height(db, alt, az, step), shadow_height(dsm_flat, alt, az, step)), "level terrain changed the march"
    roof_top = (gb[(ids[roof] - 1)] + heights[(ids[roof] - 1)]).astype(np.float32)
    assert float(roof_top.max()) == 5.0 and float(roof_top.min()) == 5.0
    assert shaded(db, dt, roof_flat) == (flat_b, flat_t), "level terrain must reproduce the flat shade counts exactly"
    # 12b. A NEIGHBOUR ON HIGHER GROUND shades more; on lower ground, less. The receiver sits on mesh rows 2-3 (ground 0); the
    #      neighbour on row 4, which is raised / lowered by 4 m (about 2.6 m after interpolation; levels are relative to the lowest ground).
    for sign, name in ((1.0, "higher"), (-1.0, "lower")):
        mesh = np.zeros((m, m), dtype=np.float64)
        mesh[4:, :] = 4.0 * sign                           # rows 4-5 are the SOUTH of the frame (north-first)
        db, dt, g, gb = surfaces(mesh)
        assert (float(gb[1]) - float(gb[0])) * sign > 1.0, f"neighbour not on {name} ground than the receiver: {gb}"
        rt = np.full((n, n), float(gb[0]) + 5.0, dtype=np.float32)
        tb, tt = shaded(db, dt, rt)
        if sign > 0:
            assert tb > flat_b, f"a neighbour on higher ground must shade more buildings-only: {tb} vs {flat_b}"
        else:
            assert tb < flat_b, f"a neighbour on lower ground must shade less: {tb} vs {flat_b}"
    # 12c. ORIENTATION. A mesh that rises to the SOUTH rises toward the high row numbers; one that rises EAST, toward the high columns.
    ramp = np.zeros((m, m), dtype=np.float64)
    ramp[3:, :] = 30.0
    g = ground_grid(ramp, size_m, 120.0, n, step, sigma_m=0.0)
    assert float(g[110, 60]) > float(g[10, 60]) + 20.0 and abs(float(g[10, 60]) - float(g[10, 10])) < 1e-4, "mesh read upside down"
    ramp = np.zeros((m, m), dtype=np.float64)
    ramp[:, 3:] = 30.0
    g = ground_grid(ramp, size_m, 120.0, n, step, sigma_m=0.0)
    assert float(g[60, 110]) > float(g[60, 10]) + 20.0 and abs(float(g[10, 10]) - float(g[110, 10])) < 1e-4, "mesh read mirrored east-west"
    # 12d. EDGE VALUES ARE HELD ACROSS THE PAD: a 160 m frame over the 120 m mesh is constant outside the first cell centres.
    rng = np.random.default_rng(5)
    mesh = rng.random((m, m)) * 10.0
    g = ground_grid(mesh, size_m, 160.0, 160, step, sigma_m=0.0)
    assert np.array_equal(g[0, 40:120], g[20, 40:120]) and np.array_equal(g[:, 0], g[:, 20]) and np.array_equal(g[-1, :], g[-21, :]), \
        "the pad is not the held edge value"
    # 12e. Smoothing is a real Gaussian at the stated sigma: a single hill of one cell is flattened and its volume kept.
    spike = np.zeros((41, 41), dtype=np.float64)
    spike[20, 20] = 1000.0
    sm = ndimage.gaussian_filter(spike, sigma=100.0 / 30.0, mode="nearest")
    assert abs(float(sm.sum()) - 1000.0) < 1e-6 and float(sm.max()) < 1000.0 * 0.03, "sigma is not applied in mesh cells"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--ward", default="ballygunge")
    ap.add_argument("--self-check", action="store_true")
    ap.add_argument("--out", default=None, help="write the artefact here instead of data/calibration/ (identity checks)")
    args = ap.parse_args()
    if args.self_check:
        _self_check()
        return
    run_ward(args.ward, args.out)


if __name__ == "__main__":
    main()
