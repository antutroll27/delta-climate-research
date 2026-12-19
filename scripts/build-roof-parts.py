"""Compile vetted or review-only roof profiles in ward metres. No solver row changes."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Final, NewType

import numpy as np
from shapely.geometry import Polygon, shape
from shapely.ops import transform

Metres = NewType("Metres", float)
SquareMetres = NewType("SquareMetres", float)

#: A hole smaller than this is raster noise at the 1 m source grid, not a courtyard or a lightwell. Dropped, so the roof is not
#: drawn with a pinhole. Financial District row 3110 carried a 0.5 m2 one; no other core has any hole.
MIN_HOLE_M2: Final = SquareMetres(2.0)
Scene = dict[str, tuple[int, dict[str, Any], list[float]]]

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data/research/india-height-review"


@lru_cache
def scene(area: str) -> Scene:
    path = ROOT / "data/geometry" / f"{area}-footprints.json"
    if not path.is_file():
        path = ROOT / "data/cities/hyderabad" / f"{area}-buildings.json"
    src = json.loads(path.read_text())["b"]
    pub = json.loads((ROOT / "public/heat-map/data" / f"{area}.json").read_text())["b"]
    return {
        b.get("gers") or b.get("src_id"): (i, b, p)
        for i, (b, p) in enumerate(zip(src, pub, strict=True))
    }


def compile_parts() -> dict[str, dict[int, dict[str, Any]]]:
    out: dict[str, dict[int, dict[str, Any]]] = {}
    for f in json.loads((DATA / "parts.geojson").read_text())["features"]:
        r = f["properties"]
        area, oid = r["area"], r["id"]
        idx, b, pub = scene(area)[oid]
        if (
            r["status"] != "review only"
            or r["current"] != pub[0]
            or not np.allclose(b["p"], pub[1:], atol=0.051, rtol=0)
        ):
            raise ValueError(f"Stale review {oid}")
        # Derive the local frame from the source's matching vertices, including
        # the older Kolkata projection. Discard the repeated closing point.
        local = np.array(b["p"]).reshape(-1, 2)
        lonlat = np.array(b["lonlat"][: len(local)])
        origin = lonlat.mean(axis=0)
        xy = np.column_stack((lonlat - origin, np.ones(len(local))))
        mat, _, rank, _ = np.linalg.lstsq(xy, local, rcond=None)
        if rank != 3 or np.max(abs(xy @ mat - local)) > 0.2:
            raise ValueError(f"Bad local transform {oid}")

        def project(x: Any, y: Any, z: Any = None) -> Any:
            xy = np.column_stack((x, y)) - origin
            return np.round(xy @ mat[:2] + mat[2], 2).T

        poly = transform(project, shape(f["geometry"]))
        if not isinstance(poly, Polygon):
            raise ValueError(f"Upper core {oid} is not a single polygon")
        parent = Polygon(np.array(pub[1:]).reshape(-1, 2))
        if not (
            poly.is_valid and parent.contains(poly) and 0 < r["lower"] < r["upper"] < 98
        ):
            raise ValueError(f"Invalid upper core {oid}")
        item = out.setdefault(area, {}).setdefault(
            idx, dict(id=oid, row=pub, lower=r["lower"], cores=[])
        )
        if item["lower"] != r["lower"] or any(
            poly.intersects(Polygon(core["rings"][0], holes=core["rings"][1:]))
            for core in item["cores"]
        ):
            raise ValueError(f"Conflicting profiles {oid}")
        item["cores"].append(
            dict(
                upper=r["upper"],
                rings=[
                    list(ring.coords)[:-1]
                    for ring in [
                        poly.exterior,
                        *(r for r in poly.interiors if Polygon(r).area >= MIN_HOLE_M2),
                    ]
                ],
            )
        )
    return out


if __name__ == "__main__":
    target = ROOT / "src/scripts/climate-engine/explore/roof-parts.json"
    target.write_text(
        json.dumps(compile_parts(), separators=(",", ":"), allow_nan=False) + "\n"
    )
