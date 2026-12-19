"""Strict current-geometry ICESat-2 overlap audit. No substitutions for individual heights."""

from __future__ import annotations

import argparse
import csv
import json
import runpy
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, NewType

import numpy as np

Metres = NewType("Metres", float)

ROOT = Path(__file__).resolve().parents[1]


def kolkata(fresh: Path | None = None) -> dict[str, dict[str, Any]]:
    api = runpy.run_path(str(ROOT / "scripts/measure-height-accuracy.py"))
    ice = api["_icesat2"]
    report: dict[str, dict[str, Any]] = {}
    for ward in api["WARDS"]:
        rings, _ = api["load_ward"](ward)
        passes: list[tuple[Any, Any]] = []
        failed: dict[str, str] = {}
        for path in sorted(Path(api["SUB_DIR"]).glob(ward + "-*.json")):
            if fresh and ward == "ballygunge":
                path = fresh / path.name
                if not path.exists():
                    failed[path.name] = "missing or rejected on re-extraction"
                    continue
            sub = json.loads(path.read_text())
            if sub["ward"] != ward or path.stem != f"{ward}-{sub['date']}-{sub['rgt']}":
                raise ValueError(f"subset mismatch {path}")
            try:
                frame = api["footprint_frame"](sub, rings)
                idx, hag, _, _ = api["transect"](sub, frame)
            except api["GroundLineDrift"]:
                failed[path.name] = "ground drift"
                continue
            except ice.RingError:
                raise
            except ValueError as exc:
                failed[path.name] = str(exc)
                continue
            passes.append((idx, hag))
        est = (
            ice.building_heights(*(np.concatenate(axis) for axis in zip(*passes)))
            if passes
            else {}
        )
        report[ward] = dict(
            usable_passes=len(passes),
            excluded=failed,
            eligible_roofs=len(est),
            status="coverage check only",
        )
    return report


def hyderabad(research: Path) -> dict[str, dict[str, Any]]:
    # Join by stable ID, never by array index or nearest building. Only within-area aggregates leave the lab.
    data: dict[str, dict[str, Any]] = {}
    for path in sorted((ROOT / "data/cities/hyderabad").glob("*-buildings.json")):
        d = json.loads(path.read_text())
        data[d["area"]] = {b["src_id"]: b for b in d["b"]}
    tables = [research / "icesat2/gapcap", research / "next-areas/wave2/icesat2"]
    aliases = {
        "banjara-jubilee": "jubilee-hills",
        "sanathnagar-moosapet": "moosapet-erragadda",
        "hussain-sagar-necklace": "hussain-sagar",
    }
    matches: defaultdict[str, dict[str, Metres]] = defaultdict(dict)
    unmatched: Counter[str] = Counter()
    for folder in tables:
        with (folder / "per_building_gapcap_200m.csv").open() as fh:
            for r in csv.DictReader(fh):
                area = aliases.get(r["square"], r["square"])
                oid = r["overture_id"]
                if oid not in data[area]:
                    unmatched[area] += 1
                    continue
                if oid in matches[area]:
                    raise ValueError(f"duplicate {area}/{oid}")
                matches[area][oid] = Metres(float(r["laser_height_m"]))
    result: dict[str, dict[str, Any]] = {}
    for area, buildings in data.items():
        refs = matches[area]
        errors = [buildings[k]["h"] - v for k, v in refs.items() if 0 < v <= 40]
        row = dict(
            matched=len(refs),
            unmatched=unmatched[area],
            below_or_at_40=len(errors),
            above_40=sum(v > 40 for v in refs.values()),
            fallback=sum(buildings[k]["hSource"] == "fill" for k in refs),
        )
        if len(errors) >= 30:
            row["median_absolute_difference_m"] = round(
                float(np.median(np.abs(errors))), 2
            )
            row["within_5m_pct"] = round(float(np.mean(np.abs(errors) <= 5) * 100), 1)
        result[area] = row
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("research", type=Path)
    parser.add_argument("--fresh-ballygunge", type=Path)
    args = parser.parse_args()
    print(
        json.dumps(
            dict(
                hyderabad=hyderabad(args.research),
                kolkata=kolkata(args.fresh_ballygunge),
            ),
            indent=2,
        )
    )
