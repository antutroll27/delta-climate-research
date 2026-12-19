"""Retrospective checks for tall and fallback footprints. No network writes."""

from __future__ import annotations

import csv
import json
import runpy
import sys
from pathlib import Path
from typing import Any, Final, NewType

import ee

Metres = NewType("Metres", float)

ROOT: Final = Path(__file__).resolve().parents[1]
YEARS: Final = range(2021, 2024)
BATCH: Final = 125
STAT_COLUMNS: Final = [
    f"{k}{year}_{stat}"
    for year in YEARS
    for k, stat in [("z", "median"), ("coverage", "mean")]
]


def load_rows(out: Path) -> list[dict[str, str]]:
    with (out / "inventory.csv").open() as fh:
        rows = [
            r
            for r in csv.DictReader(fh)
            if {"large_fill", "tall"} & set(r["review"].split("|"))
        ]
    if len({r["id"] for r in rows}) != len(rows):
        raise ValueError("Multiple buildings with one ID")
    return rows


def load_features(rows: list[dict[str, str]]) -> list[tuple[str, list[list[float]]]]:
    ids = {r["id"] for r in rows}
    features = []
    for name in sorted({r["area"] for r in rows}):
        fp = ROOT / f"data/geometry/{name}-footprints.json"
        source = fp if fp.exists() else ROOT / f"data/cities/hyderabad/{name}-buildings.json"
        with source.open() as fh:
            for b in json.load(fh)["b"]:
                oid = b.get("gers") or b.get("src_id")
                if oid in ids:
                    features.append((oid, b["lonlat"]))
    return features


def building_stack(collection: str) -> Any:
    """Per-year building height and presence bands, masked to confident roofs over 2.5 m."""
    images = []
    for year in YEARS:
        image = (
            ee.ImageCollection(collection)
            .filterDate(f"{year}-01-01", f"{year+1}-01-01")
            .mosaic()
        )
        z = image.select("building_height")
        mask = image.select("building_presence").gte(0.5).And(z.gt(2.5))
        images.extend(
            [z.updateMask(mask).rename(f"z{year}"), mask.float().rename(f"coverage{year}")]
        )
    return ee.Image.cat(images)


def sample(
    stack: Any, features: list[tuple[str, list[list[float]]]]
) -> dict[str, dict[str, float]]:
    seen: dict[str, dict[str, float]] = {}
    for start in range(0, len(features), BATCH):
        fc = ee.FeatureCollection(
            [
                ee.Feature(ee.Geometry.Polygon([ring]), {"oid": oid})
                for oid, ring in features[start : start + BATCH]
            ]
        )
        reducer = ee.Reducer.median().combine(ee.Reducer.mean(), sharedInputs=True)
        reduced = (
            stack.reduceRegions(fc, reducer, scale=4, tileScale=4)
            .select([".*"], None, False)
            .getInfo()
        )
        for item in reduced["features"]:
            props = item["properties"]
            seen[props["oid"]] = props
        print(len(seen), flush=True)
    return seen


def main(out: Path) -> None:
    rows = load_rows(out)
    features = load_features(rows)
    api = runpy.run_path(str(ROOT / "scripts/compute-heights.py"))
    api["init_ee"]()
    seen = sample(building_stack(api["COLLECTION"]), features)
    if set(seen) != {r["id"] for r in rows}:
        raise ValueError("incomplete sample")
    with (out / "priority.csv").open("w", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0]) + STAT_COLUMNS)
        writer.writeheader()
        for r in rows:
            props = seen[r["id"]]
            writer.writerow(
                r
                | {
                    k: round(props[k], 3)
                    for k in STAT_COLUMNS
                    if props.get(k) is not None
                }
            )


if __name__ == "__main__":
    main(Path(sys.argv[1]))
