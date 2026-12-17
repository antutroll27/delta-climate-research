#!/usr/bin/env python3
"""Share of a year's Hyderabad PV generation that falls in each month -> data/cities/hyderabad/payback-month-share.json

    python3 scripts/hyderabad-month-share.py            # write
    python3 scripts/hyderabad-month-share.py --check    # recompute and compare with the file, no write

WHY: the payback sheet settles net metering month by month (Telangana: units beyond a month's use
are paid Rs 2.57), so it needs to know how a roof's yearly kWh is spread over the months.

SAME CHAIN AS THE YIELD, NOT A COPY: the hourly NASA POWER series (2020-2024), the Erbs +
Hay-Davies plane-of-array step, the NOCT temperature derate and the 12.9 % system loss are
build-pv-yield.py's own `step_dc`, `SYSTEM_LOSS`, `specific_yield`; the solar position is
measure-shadow-signtest.py's. Only the accumulation here is new, and it is by calendar month
instead of by year. Shading is left out, and that is an ASSUMPTION, not a measurement: it takes
shading to scale every month alike. Shade is not seasonal-neutral (the low winter sun is blocked
more than the high summer sun), so a shaded roof's real monthly shape differs from this one; the
effect on the payback is not measured. The yearly total this reproduces must equal `specific_yield()` for the
same point (the check below) and sit within 0.5 % of the 1,477-1,478 the shipped areas carry.
"""
from __future__ import annotations

import argparse
import datetime as dt
import importlib.util
import json
import os
import sys
from dataclasses import dataclass
from types import ModuleType
from typing import Any, Final, NewType

import numpy as np

HERE: Final = os.path.dirname(os.path.abspath(__file__))
ROOT: Final = os.path.join(HERE, "..")
sys.path.insert(0, HERE)
from _pvcity import HYDERABAD  # noqa: E402

OUT: Final = os.path.join(ROOT, "data", "cities", "hyderabad", "payback-month-share.json")
KwhPerKwp = NewType("KwhPerKwp", float)
#: The shipped areas carry 1477.2-1477.8; the reproduced total must be within this share of 1477.5.
SHIPPED_YIELD: Final = 1477.5
TOLERANCE: Final = 0.005


def _load(name: str, file: str) -> ModuleType:
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


@dataclass(frozen=True, slots=True)
class MonthlyYield:
    #: kWh/kWp for each calendar month (index 0 = January), averaged over the years.
    mean: tuple[KwhPerKwp, ...]
    #: the same, per year: {year: 12 values}
    by_year: dict[int, tuple[KwhPerKwp, ...]]


def monthly_yield() -> MonthlyYield:
    """The chain's hourly loop (build-pv-yield.py specific_yield), summed by month."""
    byp = _load("_byp", "build-pv-yield.py")
    city = HYDERABAD
    with open(city.solar_cache) as fh:
        cache: dict[str, Any] = json.load(fh)
    with open(city.met_cache) as fh:
        met: dict[str, float] = json.load(fh)["properties"]["parameter"]["T2M"]
    by_year: dict[int, tuple[KwhPerKwp, ...]] = {}
    for year, params in sorted(cache.items()):
        dc = [0.0] * 12
        for stamp, val in params["ALLSKY_SFC_SW_DWN"].items():
            ghi = float(val)
            if ghi <= 0:  # night, or POWER's -999 fill
                continue
            month, day, hour = int(stamp[4:6]), int(stamp[6:8]), int(stamp[8:10])
            doy = (dt.date(int(year), month, day) - dt.date(int(year) - 1, 12, 31)).days
            alt, az = byp.solar_altaz(hour + 0.5, doy, city.power_lat)
            if alt <= 0:
                continue
            t_air = float(met.get(stamp, byp.T_AIR_FALLBACK_C))
            if t_air < byp.POWER_FILL_BELOW:
                t_air = byp.T_AIR_FALLBACK_C
            dc[month - 1] += byp.step_dc(ghi, 90.0 - alt, az, t_air, doy, city.tilt_deg, city.azimuth_deg)
        by_year[int(year)] = tuple(KwhPerKwp(v / 1000.0 * (1.0 - byp.SYSTEM_LOSS)) for v in dc)
    mean = tuple(KwhPerKwp(float(np.mean([by_year[y][m] for y in by_year]))) for m in range(12))
    return MonthlyYield(mean, by_year)


def shares_4dp(values: tuple[KwhPerKwp, ...]) -> list[float]:
    """Shares rounded to 4 decimals that sum to exactly 1: the largest-remainder method on
    integer ten-thousandths, so no month is nudged by more than 0.0001."""
    total = sum(values)
    raw = [v / total * 10000.0 for v in values]
    units = [int(r) for r in raw]
    for i in sorted(range(12), key=lambda k: raw[k] - units[k], reverse=True)[: 10000 - sum(units)]:
        units[i] += 1
    assert sum(units) == 10000
    return [u / 10000.0 for u in units]


def build() -> dict[str, Any]:
    my = monthly_yield()
    year_totals = {y: float(sum(v)) for y, v in my.by_year.items()}
    total = float(sum(my.mean))
    byp = _load("_byp2", "build-pv-yield.py")
    chain_total, _ = byp.specific_yield(HYDERABAD.power_lat, HYDERABAD)
    if abs(total - chain_total) > 0.05:
        sys.exit(f"  monthly total {total:.2f} differs from the chain's specific_yield {chain_total:.2f}")
    if abs(total / SHIPPED_YIELD - 1.0) > TOLERANCE:
        sys.exit(f"  monthly total {total:.1f} is not within 0.5 % of the shipped {SHIPPED_YIELD}")
    shares = shares_4dp(my.mean)
    per_year = {y: [v / year_totals[y] for v in my.by_year[y]] for y in my.by_year}
    spread = [{"min": round(min(per_year[y][m] for y in per_year), 4),
               "max": round(max(per_year[y][m] for y in per_year), 4)} for m in range(12)]
    return {
        "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        "share": shares,
        "yearly_kwh_per_kwp": round(total, 1),
        "monthly_kwh_per_kwp": [round(v, 1) for v in my.mean],
        "years": sorted(my.by_year),
        "spread_by_month_across_years": spread,
        "source": "NASA POWER hourly GHI and 2 m air temperature, 2020-2024, at 17.43 N 78.41 E (local solar time); "
                  "Erbs decomposition, Hay-Davies transposition onto 21 deg facing south, NOCT cell temperature, "
                  "12.9 % system loss: the same chain as the area yields (scripts/build-pv-yield.py). "
                  "Unshaded: shading scales the year, not the shape.",
        "date": dt.date.today().isoformat(),
        "script": "scripts/hyderabad-month-share.py",
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--check", action="store_true", help="recompute and compare with the file; write nothing")
    args = ap.parse_args()
    doc = build()
    if args.check:
        with open(OUT) as fh:
            on_disk: dict[str, Any] = json.load(fh)
        keys = ("share", "yearly_kwh_per_kwp", "monthly_kwh_per_kwp", "years", "spread_by_month_across_years")
        bad = [k for k in keys if on_disk.get(k) != doc[k]]
        if bad or abs(sum(on_disk["share"]) - 1.0) > 1e-12:
            sys.exit(f"  {OUT} is stale or inconsistent in: {bad or 'share sum'}")
        print(f"  month-share check: ok (year {doc['yearly_kwh_per_kwp']} kWh/kWp, shares sum to 1)")
        return
    with open(OUT, "w") as fh:
        json.dump(doc, fh, indent=2)
        fh.write("\n")
    print(f"  wrote {os.path.relpath(OUT, ROOT)}: year {doc['yearly_kwh_per_kwp']} kWh/kWp")
    print("  shares:", doc["share"])


if __name__ == "__main__":
    main()
