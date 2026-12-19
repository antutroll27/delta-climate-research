"""Join independent laser evidence and route each priority footprint. Never author heights.

The per-shot GEDI table (`gedi-overlaps.csv`: shot id, position, elevations, RH98) is NOT committed: new use of laser readings is blocked pending legal
review. Pass `--held-out DIR` to write it outside the repository; without it the table is not written and only `investigations.csv` (counts and
overlap fractions, no laser value) is.
"""

from __future__ import annotations

import argparse
import csv
import json
from collections import Counter
from collections.abc import Callable
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Literal, NewType

from pyproj import Transformer
from shapely import STRtree
from shapely.geometry import Point, Polygon
from shapely.ops import transform

Metres = NewType("Metres", float)
NextCheck = Literal[
    "check structure and roof onsite",
    "check sensor ceiling",
    "check imagery dates and occupancy",
    "check construction timeline",
    "resolve model disagreement",
    "obtain as-built roof record",
]
Project = Callable[[float, float], tuple[float, float]]
Row = dict[str, str]

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data/research/india-height-review"


def load_json(p: Path) -> Any:
    with p.open() as fh:
        return json.load(fh)


def observations(
    folder: Path, city: str, project: Project
) -> list[tuple[Point, dict[str, Any], float, float]]:
    by_id: dict[int, tuple[Point, dict[str, Any], float, float]] = {}
    tables = load_json(folder / f"{city}.json")
    for i in range(0, len(tables), 12):
        for shot in load_json(folder / f"{city}-{i}.json"):
            p = shot["properties"]
            if not 0 <= p["sensitivity"] <= 1:
                continue
            oid = p["shot_number"]
            if oid in by_id:
                raise ValueError(f"Duplicate GEDI shot {oid}")
            lon, lat = shot["geometry"]["coordinates"]
            by_id[oid] = (Point(*project(lon, lat)), p, lon, lat)
    return list(by_id.values())


def screen(row: Row) -> NextCheck:
    if row["source"] == "fill":
        return "check structure and roof onsite"
    if float(row["height_m"]) >= 95:
        return "check sensor ceiling"
    if any(float(row[f"coverage{y}_mean"] or 0) < 0.5 for y in range(2021, 2024)):
        return "check imagery dates and occupancy"
    heights = [float(row[f"z{y}_median"]) for y in range(2021, 2024)]
    if max(heights) - min(heights) > 10:
        return "check construction timeline"
    if (
        row["cross_check_m"]
        and abs(float(row["cross_check_m"]) - float(row["height_m"])) > 5
    ):
        return "resolve model disagreement"
    return "obtain as-built roof record"


def investigate(folder: Path, research: Path, held_out: Path | None = None) -> None:
    lasers: set[str] = set()
    for path in (research / "icesat2/gapcap", research / "next-areas/wave2/icesat2"):
        with (path / "per_building_gapcap_200m.csv").open() as fh:
            lasers.update(r["overture_id"] for r in csv.DictReader(fh))
    refs: set[str] = set()
    for f in (research / "next-areas/wave2/heights").glob("*.csv"):
        with f.open() as fh:
            for r in csv.DictReader(fh):
                refs.update(v.strip() for v in r["overture_id"].split(";") if v.strip())
    with (
        research / "landmark-heights/landmark-heights-all-nocomment.csv"
    ).open() as fh:
        refs.update(r["overture_id"] for r in csv.DictReader(fh) if r["overture_id"])
    with (DATA / "priority.csv").open() as fh:
        rows = list(csv.DictReader(fh))
    review = {
        f["properties"]["id"]: f["properties"]["area"]
        for f in load_json(DATA / "parts.geojson")["features"]
    }
    result: list[dict[str, Any]] = []
    overlaps: list[dict[str, Any]] = []
    areas = load_json(DATA / "counts.json")
    for city, epsg in [("hyderabad", 32644), ("kolkata", 32645)]:
        project = Transformer.from_crs(4326, epsg, always_xy=True).transform
        shots = observations(folder, city, project)
        tree = STRtree([s[0] for s in shots])
        print(city, len(shots), "quality-filtered GEDI shots in search buffers")
        for area in sorted(areas):
            targets = {
                r["id"]: r for r in rows if r["area"] == area and r["city"] == city
            }
            if not targets:
                continue
            base = ROOT / "data/cities/hyderabad"
            source = (
                base / f"{area}-buildings.json"
                if city == "hyderabad"
                else ROOT / f"data/geometry/{area}-footprints.json"
            )
            names = (
                load_json(base / f"{area}-cards.json")["names"]
                if city == "hyderabad"
                else {}
            )
            buildings = {
                b.get("gers") or b.get("src_id"): b for b in load_json(source)["b"]
            }
            for oid in sorted(
                set(targets) | {k for k, v in review.items() if v == area}
            ):
                poly = transform(project, Polygon(buildings[oid]["lonlat"]))
                if not poly.is_valid:
                    raise ValueError(f"Invalid polygon {oid}")
                hits = []
                for j in sorted(tree.query(poly.buffer(12.5))):
                    point, shot, lon, lat = shots[j]
                    disk = point.buffer(12.5)
                    fraction = poly.intersection(disk).area / disk.area
                    if fraction <= 0:
                        continue
                    date = (
                        datetime(2018, 1, 1, tzinfo=timezone.utc)
                        + timedelta(seconds=shot["delta_time"])
                    ).date()
                    hits.append(fraction)
                    overlaps.append(
                        dict(
                            area=area,
                            id=oid,
                            shot_id=shot["shot_number"],
                            date=date,
                            longitude=lon,
                            latitude=lat,
                            elev_highestreturn_m=shot["elev_highestreturn"],
                            elev_lowestmode_m=shot["elev_lowestmode"],
                            overlap_fraction=round(fraction, 5),
                            center_inside=poly.covers(point),
                            rh98_m=shot["rh98"],
                            sensitivity=shot["sensitivity"],
                        )
                    )
                if oid not in targets:
                    continue
                row = targets[oid]
                if (
                    city == "hyderabad"
                    and float(row["height_m"]) != buildings[oid]["h"]
                ):
                    raise ValueError("Stale height")
                name = names.get(oid, "")
                if name.startswith(("=", "+", "-", "@")):
                    name = "'" + name
                result.append(
                    dict(
                        **row,
                        name=name,
                        prior_landmark_file=oid in refs,
                        hyd_atl03_match=oid in lasers if city == "hyderabad" else "",
                        gedi_intersections=len(hits),
                        max_gedi_overlap=round(max(hits), 5) if hits else "",
                        split_candidate=oid in review,
                        next_check=screen(row),
                    )
                )
    if len(result) != len(rows) or len(set(r["id"] for r in result)) != len(rows):
        raise ValueError("Missing targets")
    outputs: list[tuple[str, list[dict[str, Any]], Path]] = [("investigations", result, DATA)]
    if held_out is None:
        print("per-shot GEDI table not written: pass --held-out DIR (outside the repository; held pending legal review)")
    else:
        outputs.append(("gedi-overlaps", overlaps, held_out))
    for file, records, folder_out in outputs:
        folder_out.mkdir(parents=True, exist_ok=True)
        with (folder_out / (file + ".csv")).open("w", newline="") as fh:
            writer = csv.DictWriter(
                fh, fieldnames=list(records[0]), lineterminator="\n"
            )
            writer.writeheader()
            writer.writerows(records)
    print(Counter(r["next_check"] for r in result))
    print(
        "GEDI hits",
        len(overlaps),
        "unique shots",
        len(set(r["shot_id"] for r in overlaps)),
        "priority footprints",
        sum(bool(r["gedi_intersections"]) for r in result),
        "fully covered shots",
        sum(r["overlap_fraction"] == 1 for r in overlaps),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("research", type=Path)
    parser.add_argument("--held-out", type=Path, default=None, help="folder outside the repository for the per-shot GEDI table")
    args = parser.parse_args()
    investigate(args.folder, args.research, args.held_out)
