"""Audit OBOS India roofs. Writes research outputs only. See docs/india-height-review.md."""

from __future__ import annotations

import argparse
import csv
import json
import sqlite3
from collections import Counter
from collections.abc import Callable, Sequence
from contextlib import ExitStack, closing
from dataclasses import dataclass
from pathlib import Path
from typing import Any, NewType

import _src_obheights as heights
import numpy as np
import numpy.typing as npt
import rasterio
import shapely
from pyproj import Transformer
from rasterio.crs import CRS
from rasterio.features import shapes
from rasterio.merge import merge
from rasterio.transform import Affine
from scipy import ndimage
from shapely import contains_xy
from shapely.geometry import Polygon, mapping, shape
from shapely.ops import transform

Metres = NewType("Metres", float)
Grid = npt.NDArray[np.float32]
ToGrid = Callable[..., tuple[Any, Any]]

ROOT = Path(__file__).resolve().parents[1]
HYD = ROOT / "data/cities/hyderabad"
KOL = ROOT / "data/geometry"
PUBLIC = ROOT / "public/heat-map/data"


@dataclass(frozen=True)
class RoofPart:
    """One upper terrace, in grid metres, with its median roof height."""

    footprint: Polygon
    height: Metres


@dataclass(frozen=True)
class RoofSplit:
    """A lower roof height and the upper terraces standing on it."""

    base: Metres
    parts: tuple[RoofPart, ...]


def read(path: Path) -> Any:
    with path.open() as fh:
        return json.load(fh)


def area_grid(
    name: str,
    centre: tuple[float, float],
    size: float,
    tiles: Sequence[Path],
    city: str,
) -> tuple[Grid, Affine, CRS]:
    """One metre samples, not one metre accuracy. Keep the two Hyderabad tiles at a seam together."""
    with ExitStack() as stack:
        sources = [stack.enter_context(rasterio.open(path)) for path in tiles]
        crs = sources[0].crs
        if any(s.crs != crs for s in sources):
            raise ValueError(f"{name}: mixed projections")
        x, y = Transformer.from_crs(4326, crs, always_xy=True).transform(*centre[::-1])
        pad = size / 2 + 150
        bounds = (x - pad, y - pad, x + pad, y + pad)
        indexes = [2, 3] if city == "hyderabad" else [1, 2]
        data, affine = merge(
            sources,
            bounds=bounds,
            res=1,
            indexes=indexes,
            nodata=-99,
            dtype="float32",
            resampling=rasterio.enums.Resampling.nearest,
        )
        if not (data[0] > 0).any():
            raise ValueError(f"{name}: empty raster")
        return data, affine, crs


def roof_parts(poly: Polygon, grid: Grid, affine: Affine) -> RoofSplit | None:
    """Find contiguous upper terraces inside an eroded footprint. Reject slopes and edge spikes."""
    left, bottom, right, top = poly.bounds
    c, r = (~affine) * (left, top)
    x, y = max(0, int(c) - 1), max(0, int(r) - 1)
    w, h = int(right - left) + 4, int(top - bottom) + 4
    z, presence = grid[:, y : y + h, x : x + w]
    if not z.size:
        return None
    local = affine * affine.translation(x, y)
    cols = local.c + np.arange(z.shape[1]) + 0.5
    rows = local.f - np.arange(z.shape[0]) - 0.5
    core = contains_xy(poly.buffer(-3), cols, rows[:, None])
    valid = core & (presence >= 0.5) & np.isfinite(z) & (z > 2.5) & (z < 97)
    if valid.sum() < max(240, 0.65 * core.sum()):
        return None
    values = z[valid]
    lo, hi = np.percentile(values, [20, 80])
    if hi - lo < 10:
        return None
    mid = (lo + hi) / 2
    low = values[values < mid]
    high = values[values >= mid]
    # Support two plateaus, not a ramp or a handful of isolated roof pixels.
    if np.percentile(high, 15) - np.percentile(low, 85) < 6:
        return None
    base = float(np.median(low))
    upper = ndimage.binary_opening(valid & (z >= mid), iterations=3)
    parts: list[RoofPart] = []
    for geo, _ in shapes(upper.astype("uint8"), mask=upper, transform=local):
        part = shape(geo)
        if part.area < 120 or part.buffer(-4).is_empty:
            continue
        mask = contains_xy(part, cols, rows[:, None]) & valid
        height = float(np.median(z[mask]))
        if (
            height - base < 10
            or np.percentile(z[mask], 90) - np.percentile(z[mask], 10) > 10
        ):
            continue
        part = part.simplify(1.5).intersection(poly)
        if isinstance(part, Polygon) and part.is_valid and part.area >= 100:
            parts.append(RoofPart(part, Metres(round(height, 1))))
    if not parts or sum(p.footprint.area for p in parts) < 0.65 * len(high):
        return None
    return RoofSplit(Metres(round(base, 1)), tuple(parts))


def kolkata_checks(
    folder: Path, rows: Sequence[dict[str, Any]], to_grid: ToGrid
) -> list[float | None]:
    """Same footprint coverage rule as Hyderabad. Never overwrite the height."""
    feet = [transform(to_grid, Polygon(row["lonlat"])) for row in rows]
    feet = [g if g.is_valid else g.buffer(0) for g in feet]
    left, bottom, right, top = shapely.total_bounds(feet)
    polys, values = [], []
    for path in sorted(folder.glob("Kolkata_*.gpkg")):
        with closing(
            sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True)
        ) as db:
            if db.execute(
                "SELECT srs_id FROM gpkg_contents WHERE table_name='GLOBUS'"
            ).fetchone() != (32645,):
                raise ValueError(f"{path}: unexpected CRS")
            query = """SELECT g.geom, g.height FROM rtree_GLOBUS_geom r JOIN GLOBUS g ON g.fid=r.id
                       WHERE r.minx<=? AND r.maxx>=? AND r.miny<=? AND r.maxy>=? ORDER BY g.fid"""
            for blob, z in db.execute(query, (right, left, top, bottom)):
                if z is None or not np.isfinite(z) or z <= 0:
                    continue
                g = heights._gpkg_geom(blob)
                polys.append(g if g.is_valid else shapely.make_valid(g))
                values.append(z)
    if not polys:
        raise ValueError("No Kolkata cross-check data for area")
    return heights.match_utglobus(feet, heights.UtGlobus(polys, values))


def audit(args: argparse.Namespace) -> None:
    kol = read(KOL / "heights-overture.json")["wards"]
    counts: dict[str, dict[str, int]] = {}
    features: list[dict[str, Any]] = []
    with (args.out / "inventory.csv").open("w", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(
            "city area id lon lat area_m2 height_m source cross_check_m review".split()
        )
        for name in sorted(
            list(kol) + [p.name[:-15] for p in HYD.glob("*-buildings.json")]
        ):
            city = "kolkata" if name in kol else "hyderabad"
            hyd = city == "hyderabad"
            d = read(PUBLIC / f"{name}.json")
            src = read(
                HYD / f"{name}-buildings.json"
                if hyd
                else KOL / f"{name}-footprints.json"
            )
            data, affine, crs = area_grid(
                name,
                d["center"],
                d["sizeM"],
                (
                    sorted(args.hyd.glob("tile_*.tif"))
                    if hyd
                    else [args.kol / f"{name}.tif"]
                ),
                city,
            )
            to_grid = Transformer.from_crs(4326, crs, always_xy=True).transform
            back = Transformer.from_crs(crs, 4326, always_xy=True).transform
            checks = (
                [row.get("hCheck") for row in src["b"]]
                if hyd
                else kolkata_checks(args.ut, src["b"], to_grid)
            )
            stats: Counter[str] = Counter()
            ids = set()
            for i, (row, pub) in enumerate(zip(src["b"], d["b"], strict=True)):
                oid = row["src_id" if hyd else "gers"]
                if oid in ids:
                    raise ValueError(f"{name}: duplicate {oid}")
                ids.add(oid)
                if hyd:
                    source = row["hSource"]
                    expected = row["h"]
                    if source != d["heightTiers"][d["hs"][i]]:
                        raise ValueError(f"{oid}: source mismatch")
                else:
                    raw = kol[name][i]
                    if raw["id"] != oid:
                        raise ValueError(f"{oid}: wrong footprint")
                    fill = raw["fill"] or raw["p65"] < 2.5
                    expected = 2.5 if fill else raw["p65"]
                    source = "fill" if fill else "p65"
                if not np.allclose(pub[1:], row["p"], atol=0.051, rtol=0):
                    raise ValueError(f"{name}/{oid}: geometry mismatch")
                if abs(expected - pub[0]) > 0.0051:
                    raise ValueError(f"{name}/{oid}: height mismatch")
                poly = Polygon(row["lonlat"])
                origin = poly.representative_point()
                p = row["p"]
                area = Polygon(list(zip(p[::2], p[1::2]))).area
                flags = []
                stats["buildings"] += 1
                stats[source] += 1
                if source == "fill" and area >= 500:
                    flags.append("large_fill")
                if source in ("p65", "ob25d-unverified") and pub[0] > 40:
                    flags.append("tall")
                if checks[i] is not None:
                    stats["cross_checked"] += 1
                if checks[i] is not None and abs(checks[i] - pub[0]) > 5:
                    flags.append("disagreement")
                if not poly.is_valid:
                    flags.append("geometry")
                elif area >= 500:
                    result = roof_parts(transform(to_grid, poly), data, affine)
                    if result:
                        flags.append("stepped")
                        for part in result.parts:
                            props = dict(
                                area=name,
                                id=oid,
                                current=pub[0],
                                lower=result.base,
                                upper=part.height,
                                epoch=2023,
                                status="review only",
                            )
                            features.append(
                                dict(
                                    type="Feature",
                                    properties=props,
                                    geometry=mapping(transform(back, part.footprint)),
                                )
                            )
                stats.update(flags)
                writer.writerow(
                    [
                        city,
                        name,
                        oid,
                        round(origin.x, 7),
                        round(origin.y, 7),
                        round(area, 2),
                        pub[0],
                        source,
                        checks[i],
                        "|".join(flags),
                    ]
                )
            counts[name] = dict(stats)
            print(name, counts[name], flush=True)
    (args.out / "parts.geojson").write_text(
        json.dumps(dict(type="FeatureCollection", features=features), allow_nan=False)
    )
    (args.out / "counts.json").write_text(json.dumps(counts, indent=2) + "\n")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    for key in ("hyd", "kol", "ut", "out"):
        ap.add_argument("--" + key, required=True, type=Path)
    opts = ap.parse_args()
    opts.out.mkdir(exist_ok=True, parents=True)
    audit(opts)
