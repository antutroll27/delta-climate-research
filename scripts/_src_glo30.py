"""Copernicus GLO-30 terrain adapter (Hyderabad, P2a): the staged 1-degree tile, area-mean resampled to the solver mesh.

THE OUTPUT CONTRACT IS `_src_dem`'s: `build_terrain(area, raw, retrieved) -> (CityTerrainFile, report lines)`, an `n x n` mesh
(`_city.TERRAIN_N`) over `_city.bounds(area)`, area-average resampled, row-major, **row 0 = SOUTH** like the frame, the browser exporter flips it.

GLO-30 IS A SURFACE MODEL (DSM), NOT BARE EARTH. Rooftops, tree canopy and other surface objects are in the heights, so a built-up
square reads higher than the ground it stands on. Nothing here removes them: the mesh is the surface as GLO-30 publishes it, labelled
as such in `source`, `resampleNote` and the credit, and it is "indicative", not a survey.

SOURCE. `Copernicus_DSM_COG_10_N17_00_E078_00_DEM.tif` (COP-DEM GLO-30, AWS Open Data `copernicus-dem-30m`, anonymous), EPSG:4326,
3600 x 3600 px (1 arc-second, ~30 m), float32, no nodata tag, heights in metres above the EGM2008 geoid. One tile holds all three
Hyderabad squares. It is staged in `<raw_dir>/glo30/` by the P1 data-staging run and pinned here by sha256 (`GLO30_SHA256`): a tile
that does not match is refused, and the digest is written into the terrain file's provenance.

LICENCE. Free, with attribution. The squares are RESAMPLED, which is a modification, so the modified-data notice is the one carried in
`attribution` (Copernicus Data Space Ecosystem COP-DEM page, read 2026-12-06). The ESA licence PDF itself was not read in P1; P4 audits
the credit text before it ships. DOI 10.5270/ESA-c5d3d65.

ORIENTATION. The tile is north-up WGS 84, so there is no grid convergence to undo (unlike AHN in RD New); the mesh is a plain
`rasterio.warp.reproject` (average) onto a regular EPSG:4326 grid over the frame's box, which is uniform in the local frame by
construction. Reproject gives row 0 = NORTH; the stored mesh is flipped once, here.
"""
from __future__ import annotations

import hashlib
import math
import os
from typing import Final

import numpy as np
import numpy.typing as npt
import rasterio
from rasterio.enums import Resampling
from rasterio.transform import Affine, from_bounds, from_origin
from rasterio.warp import reproject
from rasterio.windows import Window

import _city
from _city import Area, CityTerrainFile

F32 = npt.NDArray[np.float32]

SOURCE: Final = ("Copernicus DEM GLO-30 (COP-DEM_GLO-30), 1 arc-second (~30 m), a digital SURFACE model: "
                 "buildings and tree canopy are in the heights; not bare earth")
DATUM: Final = "EGM2008 geoid (orthometric metres)"
ATTRIBUTION: Final = ("produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 "
                      "provided under COPERNICUS by the European Union and ESA; all rights reserved")
#: The tile P1 fetched (2026-12-06), by file name. Verified before every read.
GLO30_SHA256: Final[dict[str, str]] = {
    "Copernicus_DSM_COG_10_N17_00_E078_00_DEM.tif": "8828d5074e5f76527e2cd4d20a00bbd121e4b5376821ec2e7ee2a5e782c1dee7"}
#: Source pixels read beyond the box on every side, so the edge cells average over whole pixels.
PAD_PX: Final = 2


def tile_name(area: Area) -> str:
    """The 1-degree GLO-30 tile that holds the area's whole box, named as the bucket names it. Refuses a box that crosses a tile edge."""
    w, s, e, n = _city.bounds(area, PAD_PX * 31.0)
    corners = {(math.floor(la), math.floor(lo)) for la in (s, n) for lo in (w, e)}
    if len(corners) != 1:
        raise SystemExit(f"{area.id}: the box touches GLO-30 tiles {sorted(corners)}; this adapter reads one tile")
    lat, lon = corners.pop()
    return (f"Copernicus_DSM_COG_10_{'N' if lat >= 0 else 'S'}{abs(lat):02d}_00_"
            f"{'E' if lon >= 0 else 'W'}{abs(lon):03d}_00_DEM.tif")


def _sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for block in iter(lambda: fh.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def _read_box(area: Area, path: str) -> tuple[F32, Affine]:
    """The box plus `PAD_PX` source pixels each side, north-up float32, with its affine transform."""
    w, s, e, n = _city.bounds(area)
    with rasterio.open(path) as src:
        if src.crs.to_epsg() != 4326:
            raise SystemExit(f"{path}: expected EPSG:4326, got {src.crs}")
        inv = ~src.transform
        c0, r1 = inv * (w, s)
        c1, r0 = inv * (e, n)
        col0, row0 = max(0, math.floor(c0) - PAD_PX), max(0, math.floor(r0) - PAD_PX)
        col1, row1 = min(src.width, math.ceil(c1) + PAD_PX), min(src.height, math.ceil(r1) + PAD_PX)
        win = Window(col0, row0, col1 - col0, row1 - row0)
        a = src.read(1, window=win, out_dtype="float32").astype(np.float32)
        tf = src.window_transform(win)
    return a, tf


def terrain_doc(area: Area, path: str, retrieved: str, sha256: str) -> tuple[CityTerrainFile, list[str]]:
    """The terrain file for one area from a GLO-30 tile at `path` (any EPSG:4326 north-up float raster, for the self-test)."""
    n = _city.TERRAIN_N
    a, tf = _read_box(area, path)
    if not np.isfinite(a).all():
        raise SystemExit(f"{path}: non-finite height inside the box")
    w, s, e, nn = _city.bounds(area)
    mesh_north = np.full((n, n), np.nan, dtype=np.float32)
    reproject(source=a, destination=mesh_north, src_transform=tf, src_crs="EPSG:4326",
              dst_transform=from_bounds(w, s, e, nn, n, n), dst_crs="EPSG:4326", resampling=Resampling.average)
    if not np.isfinite(mesh_north).all():
        raise SystemExit(f"{area.id}: the mesh has a cell with no source pixel")
    mesh_south = np.flipud(mesh_north)                                    # row 0 = SOUTH, once, here

    # Native relief: the source pixels whose centres lie inside the box (before the area-average to n x n).
    cols = (np.arange(a.shape[1]) + 0.5) * tf.a + tf.c
    rows = (np.arange(a.shape[0]) + 0.5) * tf.e + tf.f
    inside = a[np.ix_((rows >= s) & (rows <= nn), (cols >= w) & (cols <= e))]
    relief_native = float(inside.max() - inside.min())

    vals = mesh_south.reshape(-1)
    doc = CityTerrainFile(
        city=area.city, area=area.id, sizeM=float(area.size_m), n=n, source=SOURCE, datum=DATUM,
        minM=round(float(vals.min()), 3), maxM=round(float(vals.max()), 3), meanM=round(float(vals.mean()), 3),
        reliefNativeM=round(relief_native, 3),
        resampleNote=(f"Mesh is {n}x{n} over {area.size_m} m: area-average of the 1 arc-second (~30 m) GLO-30 pixels per cell "
                      f"(rasterio.warp.reproject, Resampling.average, onto a regular EPSG:4326 grid over the frame's box). "
                      f"GLO-30 is a digital SURFACE model: rooftops, tree canopy and other surface objects are in these heights, "
                      f"so built-up and wooded ground reads higher than the bare earth beneath it. Nothing was removed or "
                      f"corrected. Indicative, not a survey. Heights are metres above the EGM2008 geoid. "
                      f"Row 0 is the SOUTH edge."),
        h=[round(float(v), 3) for v in vals],
        attribution=ATTRIBUTION, sourceFile=os.path.basename(path), sourceSha256=sha256, retrieved=retrieved)
    report = [
        f"GLO-30 window {a.shape[1]}x{a.shape[0]} px (box + {PAD_PX} px); {inside.size} native pixels inside the box",
        f"native (DSM m): min {inside.min():.2f}  median {float(np.median(inside)):.2f}  max {inside.max():.2f}  mean {float(inside.mean()):.2f}",
        f"mesh {n}x{n}: min {doc['minM']}  max {doc['maxM']}  mean {doc['meanM']}  relief(native) {doc['reliefNativeM']}",
        f"tile {doc['sourceFile']} sha256 {sha256}",
    ]
    return doc, report


def build_terrain(area: Area, raw: str, retrieved: str) -> tuple[CityTerrainFile, list[str]]:
    """`raw` is the directory holding the staged tile (`<raw_dir>/glo30`). The tile's sha256 must equal the pinned one."""
    name = tile_name(area)
    path = os.path.join(raw, name)
    if not os.path.isfile(path):
        raise SystemExit(f"{path} is missing: stage the GLO-30 tile first (P1-STAGING)")
    want = GLO30_SHA256.get(name)
    got = _sha256(path)
    if want is None or got != want:
        raise SystemExit(f"{path}: sha256 {got} does not match the pinned {want}")
    return terrain_doc(area, path, retrieved, got)


def validate_terrain_file(area: Area, doc: CityTerrainFile) -> list[str]:
    bad: list[str] = []
    n = doc["n"]
    if n != _city.TERRAIN_N or len(doc["h"]) != n * n:
        bad.append(f"n={n}, len(h)={len(doc['h'])}")
    if doc["datum"] != DATUM or doc["sizeM"] != area.size_m:
        bad.append("datum or sizeM")
    if not all(math.isfinite(v) for v in doc["h"]):
        bad.append("non-finite height")
    if doc["h"] and (abs(min(doc["h"]) - doc["minM"]) > 1e-6 or abs(max(doc["h"]) - doc["maxM"]) > 1e-6):
        bad.append("min/max disagree with h")
    if doc.get("sourceSha256") not in GLO30_SHA256.values():
        bad.append("sourceSha256 is not the pinned tile")
    if "SURFACE" not in doc["source"] or doc.get("attribution") != ATTRIBUTION:
        bad.append("surface-model label or attribution missing")
    return bad


def self_test() -> None:
    """Offline: tile naming, the SOUTH-first row contract on synthetic tiles, the area mean, the labels."""
    import tempfile

    hyd = [a for a in _city.AREAS.values() if a.city == "hyderabad"]
    assert {tile_name(a) for a in hyd} == set(GLO30_SHA256) == {"Copernicus_DSM_COG_10_N17_00_E078_00_DEM.tif"}
    assert tile_name(_city.AREAS["canal-ring"]).endswith("N52_00_E004_00_DEM.tif")

    area = hyd[0]
    w, s, e, n = _city.bounds(area)
    px = 1.0 / 3600.0
    # A synthetic tile on GLO-30's own lattice (1 arc-second, north-up, 0.5 px offset as published) over the box + a margin.
    x0, y1 = math.floor(w * 3600.0) / 3600.0 - 5 * px, math.ceil(n * 3600.0) / 3600.0 + 5 * px
    cols, rows = round((e - x0) / px) + 10, round((y1 - s) / px) + 10
    lon = x0 + (np.arange(cols) + 0.5) * px
    lat = y1 - (np.arange(rows) + 0.5) * px

    def write(path: str, z: F32) -> None:
        with rasterio.open(path, "w", driver="GTiff", height=rows, width=cols, count=1, dtype="float32", crs="EPSG:4326",
                           transform=from_origin(x0, y1, px, px)) as dst:
            dst.write(z, 1)

    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        ramp = os.path.join(td, "ramp.tif")
        # height = 100 m per degree of latitude + 50 m per degree of longitude: rises NORTH and EAST.
        write(ramp, (100.0 * (lat[:, None] - s) + 50.0 * (lon[None, :] - w)).astype(np.float32))
        doc, _ = terrain_doc(area, ramp, "test", "0" * 64)
        mesh = np.asarray(doc["h"], dtype=np.float64).reshape(doc["n"], doc["n"])
        assert np.all(np.diff(mesh, axis=0) > 0), "heights rising NORTHWARD must rise with the row index: row 0 is the SOUTH edge"
        assert np.all(np.diff(mesh, axis=1) > 0), "heights rising EASTWARD must rise with the column index"
        # The cell value is the plane at the cell centre (area-mean of a plane = its centre value): south-west and north-east cells.
        dn = (n - s) / doc["n"]
        de = (e - w) / doc["n"]
        for r, c in ((0, 0), (0, doc["n"] - 1), (doc["n"] - 1, 0), (doc["n"] - 1, doc["n"] - 1), (48, 31)):
            want = 100.0 * ((r + 0.5) * dn) + 50.0 * ((c + 0.5) * de)
            assert abs(mesh[r, c] - want) < 0.05, (r, c, mesh[r, c], want)

        peak = os.path.join(td, "peak.tif")
        z = np.zeros((rows, cols), dtype=np.float32)
        z[np.ix_((lat > n - 0.0010) & (lat < n), (lon > e - 0.0010) & (lon < e))] = 90.0          # a hill in the NORTH-EAST corner
        write(peak, z)
        pdoc, _ = terrain_doc(area, peak, "test", "0" * 64)
        pm = np.asarray(pdoc["h"], dtype=np.float64).reshape(pdoc["n"], pdoc["n"])
        r_hi, c_hi = np.unravel_index(int(np.argmax(pm)), pm.shape)
        assert r_hi >= pdoc["n"] - 3 and c_hi >= pdoc["n"] - 3, ("a north-east hill must sit at the LAST row and LAST column", r_hi, c_hi)
        assert pm[:pdoc["n"] // 2].max() == 0.0 and pm[:, : pdoc["n"] // 2].max() == 0.0

        assert doc["source"] == SOURCE and "SURFACE" in doc["source"] and "not bare earth" in doc["source"]
        assert "SURFACE model" in doc["resampleNote"] and doc["attribution"] == ATTRIBUTION
        assert ATTRIBUTION.startswith("produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space")
        assert "slopes" not in (doc["resampleNote"] + doc["source"]).lower() and "ground line" not in doc["resampleNote"]
        assert not validate_terrain_file(area, {**doc, "sourceSha256": next(iter(GLO30_SHA256.values()))})
        assert validate_terrain_file(area, doc), "an unpinned digest must be reported"
        assert doc["reliefNativeM"] > 0.0 and doc["n"] == _city.TERRAIN_N

        try:
            build_terrain(area, td, "test")
        except SystemExit:
            pass
        else:
            raise AssertionError("a missing staged tile must stop the run")
        os.makedirs(os.path.join(td, "bad"))
        write(os.path.join(td, "bad", tile_name(area)), z)
        try:
            build_terrain(area, os.path.join(td, "bad"), "test")
        except SystemExit as err:
            assert "sha256" in str(err)
        else:
            raise AssertionError("a tile that is not the pinned one must be refused")

    # The real tile, when it is staged: the mesh against a DIRECT sample of the source raster at every cell centre. A mirror shows in
    # no symmetric statistic but it does in this correlation: the flipped mesh must agree markedly worse.
    real = os.path.join(_city.raw_dir("hyderabad"), "glo30", tile_name(area))
    note = "no staged tile on this machine"
    if os.path.isfile(real):
        real_doc, _ = terrain_doc(area, real, "self-test", GLO30_SHA256[tile_name(area)])
        m = np.asarray(real_doc["h"], dtype=np.float64).reshape(real_doc["n"], real_doc["n"])
        k = real_doc["n"]
        cell_lon = w + (np.arange(k) + 0.5) * (e - w) / k
        cell_lat = s + (np.arange(k) + 0.5) * (n - s) / k                           # south first, like the stored mesh
        with rasterio.open(real) as src:
            direct = np.array([v[0] for v in src.sample([(x, y) for y in cell_lat for x in cell_lon])], dtype=np.float64).reshape(k, k)
        good = float(np.corrcoef(m.ravel(), direct.ravel())[0, 1])
        mirrored = float(np.corrcoef(np.flipud(m).ravel(), direct.ravel())[0, 1])
        assert good > 0.97 and good > mirrored + 0.2, ("row 0 is not SOUTH, or the mesh is displaced", good, mirrored)
        note = f"real tile: mesh vs direct samples r={good:.3f} (flipped {mirrored:.3f})"
    print(f"_src_glo30 self-test: ok (one tile for 3 areas, row 0 = SOUTH, rising-north/east ramps, NE hill, plane mean to 0.05 m, labels; {note})")


if __name__ == "__main__":
    self_test()
