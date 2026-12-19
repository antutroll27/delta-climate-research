"""Download quality-filtered GEDI L2A shots around the priority areas. Research cache only: nothing it fetches is committed, because new use of laser readings is blocked pending legal review."""

from __future__ import annotations

import csv
import json
import runpy
import sys
from pathlib import Path
from typing import Any, Final, NewType

import ee

Metres = NewType("Metres", float)

PRIORITY: Final = Path("data/research/india-height-review/priority.csv")
CITIES: Final = ("kolkata", "hyderabad")
TABLES_PER_REQUEST: Final = 12
SHOT_FIELDS: Final = [
    "shot_number",
    "delta_time",
    "rh98",
    "elev_highestreturn",
    "elev_lowestmode",
    "sensitivity",
]


def search_area(rows: list[dict[str, str]], city: str) -> Any:
    """Union of a buffered circle around each priority area of one city."""
    frames = []
    for area in sorted({r["area"] for r in rows if r["city"] == city}):
        with Path(f"public/heat-map/data/{area}.json").open() as fh:
            d = json.load(fh)
        y, x = d["center"]
        size_m: Metres = d["sizeM"]
        frames.append(ee.Geometry.Point(x, y).buffer(size_m * 0.73 + 50, 5))
    return ee.FeatureCollection([ee.Feature(g) for g in frames]).geometry(5)


def main(folder: Path) -> None:
    api = runpy.run_path("scripts/compute-heights.py")
    api["init_ee"]()
    folder.mkdir(exist_ok=True)
    with PRIORITY.open() as fh:
        rows = list(csv.DictReader(fh))
    for city in CITIES:
        pts = search_area(rows, city)
        idx = ee.FeatureCollection("LARSE/GEDI/GEDI02_A_002_INDEX").filterBounds(pts)
        ids = idx.aggregate_array("table_id").distinct().getInfo()
        print(city, len(ids), ids[:1])
        (folder / (city + ".json")).write_text(json.dumps(ids))
        for i in range(0, len(ids), TABLES_PER_REQUEST):
            out = folder / f"{city}-{i}.json"
            fc = ee.FeatureCollection(
                [
                    ee.FeatureCollection(k)
                    .filterBounds(pts)
                    .filter(ee.Filter.eq("quality_flag", 1))
                    .filter(ee.Filter.eq("degrade_flag", 0))
                    .select(SHOT_FIELDS)
                    for k in ids[i : i + TABLES_PER_REQUEST]
                ]
            ).flatten()
            data = fc.getInfo()["features"]
            print(i, len(data))
            out.write_text(json.dumps(data))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
