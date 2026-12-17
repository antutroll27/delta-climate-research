#!/usr/bin/env python3
"""Independent second opinion on the Hyderabad rooftop payback -> compared with the engine's computeRoi.

    python3 scripts/check-payback-oracle.py --self-check        # hand-computed cases, no Node
    python3 scripts/check-payback-oracle.py --cases 5000        # random + edge cases through node --import tsx

WRITTEN FROM THE CONTRACT (docs/superpowers/specs/2026-12-17-hyderabad-payback-v2.md) AND THE OFFICIAL TEXTS ONLY
(TGERC Retail Supply Tariff Order FY 2026-27 Table 3-52/3-53 and cl. 3.30.4; TGERC Regulation 1 of 2025 cl. 4.2, 4.4,
8.1.3, 8.3.3; Proceeding 22/2025 for Rs 2.57; MNRE PM Surya Ghar CFA table). The engine's source was not read: a
disagreement is a finding, and the clause that settles it is quoted in the report.

Arithmetic, constant rupees, 25 years: output in year t is kWh x (1 - 3 %) x (1 - 0.5 %)^(t-1); upkeep 1 % of the GROSS
cost every year; the inverter, Rs 8,000 per kW, is paid in year 10; payback is the first year from which the running total
stays at or above zero. The Node runner is scripts/payback-oracle-runner.mts; the cases and results go through a temporary directory.
"Slow" = low yield with the high cost; "fast" = high yield with the low cost.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import random
import subprocess
import sys
import tempfile
from dataclasses import asdict, dataclass
from typing import Final, Literal, NewType

ROOT: Final = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
RUNNER: Final = os.path.join(ROOT, "scripts", "payback-oracle-runner.mts")
SHARE_FILE: Final = os.path.join(ROOT, "data", "cities", "hyderabad", "payback-month-share.json")

Rupees = NewType("Rupees", float)
Kw = NewType("Kw", float)
Kwh = NewType("Kwh", float)
RsPerKwh = NewType("RsPerKwh", float)

Owner = Literal["home", "society", "government", "business"]
ConnId = Literal["home", "lt-office", "lt-school", "ht-office", "ht-industry"]
End = Literal["low", "high"]

CREDIT: Final = RsPerKwh(2.57)          # cl. 8.1.3(a) and 8.3.3; Proceeding TGERC/Secy/22/2025
NET_MAX: Final = Kw(500.0)               # cl. 4.2
GROSS_MAX: Final = Kw(1000.0)            # cl. 4.4
YEARS: Final = 25
FIRST_YEAR_LOSS: Final = 0.03
LATER_LOSS: Final = 0.005
UPKEEP: Final = 0.01
INVERTER_PER_KW: Final = Rupees(8000.0)
INVERTER_YEAR: Final = 10

#: (up to kW, low, high): the contract's fact 1; the last band has no upper limit.
BANDS: Final[tuple[tuple[float, float, float], ...]] = (
    (10.0, 55000.0, 70000.0), (100.0, 39507.0, 63700.0), (500.0, 37271.0, 63700.0), (math.inf, 36185.0, 63700.0))

#: Slab sets (up to units, rate); a set is chosen by the month's NET units, then billed slab by slab (Table 3-52).
HOME_SETS: Final = (
    (100.0, ((50.0, 1.95), (100.0, 3.10))),
    (200.0, ((100.0, 3.40), (200.0, 4.80))),
    (None, ((200.0, 5.10), (300.0, 7.70), (400.0, 9.00), (800.0, 9.50), (None, 10.00))))
LT2_SETS: Final = (
    (50.0, ((50.0, 7.00),)),                                   # LT-II(A)
    (None, ((100.0, 8.50), (300.0, 9.90), (500.0, 10.40), (None, 11.00))))  # LT-II(B)
SlabSets = tuple[tuple[float | None, tuple[tuple[float | None, float], ...]], ...]


@dataclass(frozen=True, slots=True)
class Conn:
    rate: float                 # value of a unit when use is far above generation
    sets: SlabSets | None = None


#: Rates: home top slab 10.00; LT-II(B) top slab 11.00; LT-VII(A) 8.30; HT-II(A) 11 kV 8.80 - 0.50; HT-I(A) 11 kV 7.65 - 0.50.
CONNECTIONS: Final[dict[ConnId, Conn]] = {
    "home": Conn(10.00, HOME_SETS), "lt-office": Conn(11.00, LT2_SETS), "lt-school": Conn(8.30),
    "ht-office": Conn(8.30), "ht-industry": Conn(7.15)}


def charge(units: float, sets: SlabSets) -> float:
    """Energy charge for one month on `units` (net): the set whose ceiling is the first at or above units, slab by slab."""
    if units <= 0.0:
        return 0.0
    slabs = next(slabs for ceiling, slabs in sets if ceiling is None or units <= ceiling)
    total = floor = 0.0
    for top, rate in slabs:
        upper = units if top is None else min(units, top)
        if upper <= floor:
            break
        total += (upper - floor) * rate
        floor = upper
    return total


def band_index(size: float) -> int:
    return next(i for i, (top, _, _) in enumerate(BANDS) if size <= top)


def gross_cost(size: float, end: End) -> float:
    """total(size) = max(size x band rate, every smaller band's top x its rate): the total never falls as the system grows."""
    col = 1 if end == "low" else 2
    i = band_index(size)
    smaller = [BANDS[j][0] * BANDS[j][col] for j in range(i)]
    return max([size * BANDS[i][col], *smaller])


def subsidy(owner: Owner, size: float, gross: float) -> float:
    """PM Surya Ghar CFA: home 30,000/kWp for the first 2, 18,000 for the third, none above 3; society 18,000/kWp up to 500;
    government and business none. Never more than the gross cost."""
    if owner == "home":
        s = 30000.0 * min(size, 2.0) + 18000.0 * max(0.0, min(size - 2.0, 1.0))
    elif owner == "society":
        s = 18000.0 * min(size, 500.0)
    else:
        s = 0.0
    return min(s, gross)


@dataclass(frozen=True, slots=True)
class Case:
    owner: Owner
    size: float
    connection: ConnId | None       # None = my own rate
    tariff: float                   # used only when connection is None
    units: float | None
    yield_lo: float
    yield_hi: float


@dataclass(frozen=True, slots=True)
class Scenario:
    upfront: float
    subsidy: float
    net: float
    payback: int | None
    year1_value: float
    cumulative: tuple[float, ...]


def year_value(case: Case, kwh: float, shares: tuple[float, ...]) -> float:
    """What a year's generation is worth: gross above 500 kW; else one rate, or month by month against the bill."""
    conn = CONNECTIONS[case.connection] if case.connection else None
    rate = conn.rate if conn else case.tariff
    if case.size > NET_MAX:
        return kwh * CREDIT
    if case.units is None:
        return kwh * rate
    total = 0.0
    for sh in shares:
        made = kwh * sh
        used = min(made, case.units)
        total += (made - used) * CREDIT
        if conn is not None and conn.sets is not None:
            total += charge(case.units, conn.sets) - charge(case.units - used, conn.sets)
        else:
            total += used * rate
    return total


def run(case: Case, kwh_per_kw: float, end: End, shares: tuple[float, ...]) -> Scenario:
    gross = gross_cost(case.size, end)
    sub = subsidy(case.owner, case.size, gross)
    upfront = gross - sub
    running, payback, y1, path = -upfront, None, 0.0, []
    for t in range(1, YEARS + 1):
        kwh = case.size * kwh_per_kw * (1.0 - FIRST_YEAR_LOSS) * (1.0 - LATER_LOSS) ** (t - 1)
        value = year_value(case, kwh, shares)
        y1 = value if t == 1 else y1
        running += value - UPKEEP * gross - (case.size * INVERTER_PER_KW if t == INVERTER_YEAR else 0.0)
        if running < 0.0:
            payback = None
        elif payback is None:
            payback = t
        path.append(running)
    return Scenario(upfront, sub, running, payback, y1, tuple(path))


def slow_fast(case: Case, shares: tuple[float, ...]) -> tuple[Scenario, Scenario]:
    return run(case, case.yield_lo, "high", shares), run(case, case.yield_hi, "low", shares)


def load_shares() -> tuple[float, ...]:
    with open(SHARE_FILE) as fh:
        s: list[float] = json.load(fh)["share"]
    assert len(s) == 12 and abs(sum(s) - 1.0) < 1e-9
    return tuple(s)


def make_cases(n: int, seed: int) -> list[Case]:
    rng = random.Random(seed)
    sizes = [1, 2, 2.5, 3, 5, 9.5, 10, 10.5, 56, 57, 99.5, 100, 100.5, 101, 250, 499.5, 500, 500.5, 501, 800, 999.5, 1000]
    units_edge = [50, 51, 100, 101, 200, 201, 300, 500, 501, 800, 801, 1000]
    out: list[Case] = []
    conns: list[ConnId | None] = ["home", "lt-office", "lt-school", "ht-office", "ht-industry", None]
    for i in range(n):
        size = float(rng.choice(sizes)) if i % 2 == 0 else round(rng.uniform(1, 1000) * 2) / 2
        if rng.random() < 0.3:
            size = float(round(rng.uniform(1, 12) * 2) / 2)
        units: float | None = None
        if rng.random() < 0.75:
            units = float(rng.choice(units_edge)) if rng.random() < 0.5 else float(rng.randint(1, 3000 if size > 20 else 1200))
        shade = rng.choice([0.0, 0.0, 0.03, 0.05, 0.1, 0.25, 0.5, 0.7])
        out.append(Case(rng.choice(("home", "society", "government", "business")), size, rng.choice(conns),
                        round(rng.uniform(3.0, 12.0), 2), units, round(1355.0 * (1 - shade), 2), round(1640.0 * (1 - shade * 0.6), 2)))
    return out


def node_run(cases: list[Case]) -> list[dict[str, object]]:
    with tempfile.TemporaryDirectory(prefix="payback-oracle-") as tmp:
        cin, cout = os.path.join(tmp, "cases.json"), os.path.join(tmp, "results.json")
        with open(cin, "w") as fh:
            json.dump([asdict(c) for c in cases], fh)
        proc = subprocess.run(["node", "--import", "tsx", RUNNER, cin, cout], cwd=ROOT, capture_output=True, text=True, timeout=900)
        if proc.returncode != 0:
            sys.exit(f"  runner failed:\n{proc.stderr[-2000:]}")
        with open(cout) as fh:
            res: list[dict[str, object]] = json.load(fh)
    return res


def close(a: float, b: float) -> bool:
    return abs(a - b) <= 1.0 or abs(a - b) <= 1e-6 * max(abs(a), abs(b))


def compare(n: int, seed: int) -> int:
    shares = load_shares()
    cases = make_cases(n, seed)
    res = node_run(cases)
    bad = 0
    counts = {"cases": 0, "payback": 0, "upfront": 0, "net": 0, "subsidy": 0, "year1": 0, "cumulative": 0, "status": 0}
    for c, r in zip(cases, res):
        counts["cases"] += 1
        eng_cost = r.get("cost")
        slow, fast = slow_fast(c, shares)
        # "no_payback" is the engine's status when neither scenario ever pays back; both still carry their figures.
        want = "no_payback" if slow.payback is None and fast.payback is None else "ok"
        if r.get("status") != want:
            counts["status"] += 1
            print("STATUS", c, "engine:", r.get("status"), "oracle:", want)
            bad += 1
            continue
        row_bad = False
        for name, ours, key in (("slow", slow, "slow"), ("fast", fast, "fast")):
            theirs = r[key]
            assert isinstance(theirs, dict)
            if theirs["paybackYear"] != ours.payback:
                counts["payback"] += 1; row_bad = True
            if not close(float(theirs["upfront"]), ours.upfront):
                counts["upfront"] += 1; row_bad = True
            if not close(float(theirs["net"]), ours.net):
                counts["net"] += 1; row_bad = True
            if not close(float(theirs["subsidy"]), ours.subsidy):
                counts["subsidy"] += 1; row_bad = True
            if not close(float(theirs["years"][0]["value"]), ours.year1_value):
                counts["year1"] += 1; row_bad = True
            if any(not close(float(y["cumulative"]), v) for y, v in zip(theirs["years"], ours.cumulative)):
                counts["cumulative"] += 1; row_bad = True
            if row_bad:
                print("MISMATCH", name, c, "engine:", {k: theirs[k] for k in ("paybackYear", "upfront", "net", "subsidy")} | {"year1": theirs["years"][0]["value"]}, "oracle:", ours, "cost", eng_cost)
                break
        bad += int(row_bad)
    print(f"  {counts['cases']} cases, {bad} with a mismatch (payback {counts['payback']}, upfront {counts['upfront']}, "
          f"net {counts['net']}, subsidy {counts['subsidy']}, year-1 value {counts['year1']}, any year's running total {counts['cumulative']}, non-ok status {counts['status']})")
    return bad


def self_check() -> None:
    """Hand-computed cases; every expected value is worked out in the comment beside it."""
    # cost: never falls. 10 kW at 55,000 = 550,000, so 10.5 kW low is still 550,000 (10.5 x 39,507 = 414,824 is less)
    assert gross_cost(10.0, "low") == 550000.0 and gross_cost(10.5, "low") == 550000.0
    assert gross_cost(10.5, "high") == 700000.0                       # 10 x 70,000 beats 10.5 x 63,700 = 668,850
    assert gross_cost(100.0, "low") == 3950700.0 and gross_cost(101.0, "low") == 3950700.0   # 101 x 37,271 = 3,764,371
    assert gross_cost(500.0, "low") == 18635500.0 and gross_cost(501.0, "low") == 18635500.0  # 501 x 36,185 = 18,128,685
    assert gross_cost(600.0, "low") == 600 * 36185.0 and gross_cost(600.0, "high") == 600 * 63700.0
    # slabs: 100 units = 50 x 1.95 + 50 x 3.10; 101 -> the 101-200 set (100 x 3.40 + 1 x 4.80); 201 -> 200 x 5.10 + 7.70
    assert abs(charge(100, HOME_SETS) - 252.5) < 1e-9 and abs(charge(101, HOME_SETS) - 344.8) < 1e-9
    assert abs(charge(200, HOME_SETS) - 820.0) < 1e-9 and abs(charge(201, HOME_SETS) - 1027.7) < 1e-9
    assert abs(charge(500, HOME_SETS) - 3640.0) < 1e-9               # 1020 + 770 + 900 + 950
    assert abs(charge(50, LT2_SETS) - 350.0) < 1e-9 and abs(charge(51, LT2_SETS) - 433.5) < 1e-9   # LT-II(A) 7.00; LT-II(B) 8.50
    assert abs(charge(600, LT2_SETS) - 6010.0) < 1e-9                # 850 + 1980 + 2080 + 1100
    # subsidy: 2 kW 60,000; 2.5 kW 60,000 + 9,000; 5 kW 78,000; society 600 kW capped at 500 kW x 18,000
    assert subsidy("home", 2, 1e9) == 60000.0 and subsidy("home", 2.5, 1e9) == 69000.0 and subsidy("home", 5, 1e9) == 78000.0
    assert subsidy("society", 600, 1e12) == 9000000.0 and subsidy("government", 50, 1e9) == subsidy("business", 50, 1e9) == 0.0
    shares = load_shares()
    # gross metering: 600 kW, 1,000 kWh/kW, year 1 = 600 x 1,000 x 0.97 x 2.57
    g = Case("business", 600.0, "ht-office", 0.0, None, 1000.0, 1000.0)
    assert abs(year_value(g, 600 * 1000 * 0.97, shares) - 600 * 1000 * 0.97 * 2.57) < 1e-6
    # 100 kW government, ht-office 8.30, no units, fast: cost 3,950,700; year 1 = 100 x 1591 x 0.97 x 8.30 = 1,280,914.1;
    # upkeep 39,507. Running total after 3 years about -0.25 million (still negative), after 4 positive: payback 4.
    p = Case("government", 100.0, "ht-office", 0.0, None, 1287.0, 1591.0)
    slow, fast = slow_fast(p, shares)
    assert fast.payback == 4 and abs(fast.year1_value - 1280914.1) < 1.0 and fast.subsidy == 0.0 and fast.upfront == 3950700.0
    assert slow.payback is not None and slow.payback > fast.payback
    # monthly settlement: 5 kW on 1 unit a month makes more than 1 kWh in every month, so each month uses 1 unit
    # (charge(1) = 1.95) and sells the rest at 2.57: (4,850 - 12) x 2.57 + 12 x 1.95 = 12,457.06
    h = Case("home", 5.0, "home", 0.0, 1.0, 1287.0, 1591.0)
    assert abs(year_value(h, 5 * 1000 * 0.97, shares) - 12457.06) < 0.01
    print("  oracle self-check: ok")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--self-check", action="store_true")
    ap.add_argument("--cases", type=int, default=5000)
    ap.add_argument("--seed", type=int, default=20261217)
    args = ap.parse_args()
    if args.self_check:
        self_check()
        return
    sys.exit(1 if compare(args.cases, args.seed) else 0)


if __name__ == "__main__":
    main()
