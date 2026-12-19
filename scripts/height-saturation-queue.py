"""Review queue of suspected satellite saturation (Hyderabad, OB 2.5D Temporal 2023). Research artefact: not read by the site.

Reads a committed raster extract (`raster-tail.csv`), the ledger (`investigations.csv`), the twelve reviewed seeds (`seeds.json`) and the baseline
`*-buildings.json` files, and writes `queue.json`. It REPORTS and never rewrites a height. A row is `supported` only when a seed carries an
observation that passes the compliance gate and exceeds the footprint's p98; no seed does today, because the 2019 laser readings over the twelve
towers are a new mixed-axis use that is still under legal review. See data/research/height-review/README.md.

    python3 scripts/height-saturation-queue.py --extract <fp_stats.csv>   # research machine only: rewrites raster-tail.csv
    python3 scripts/height-saturation-queue.py --write                    # rewrites queue.json
    python3 scripts/height-saturation-queue.py --check                    # self-test, then recompute and byte-compare queue.json
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import sys
from collections import Counter
from dataclasses import dataclass, replace
from datetime import date
from pathlib import Path
from typing import Any, Final, Literal, NewType, cast

import _heights_evidence as ev
from _city import AREAS, Metres

ROOT: Final = Path(__file__).resolve().parents[1]
REL: Final = "data/research/height-review/saturation"
OUT_ROOT: Final = ROOT / REL
SEEDS_REL: Final = f"{REL}/seeds.json"
TAIL_REL: Final = f"{REL}/raster-tail.csv"
QUEUE_REL: Final = f"{REL}/queue.json"
TERMS_REL: Final = "data/cities/hyderabad/heights/source-terms.json"
LEDGER_REL: Final = "data/research/india-height-review/investigations.csv"
EVIDENCE_DOC: Final = "docs/research/2026-12-19-twelve-towers-evidence.md"
RASTER_NOTE: Final = "OB 2.5D Temporal 2023-06-30, CC BY 4.0"

# ── screen and signal thresholds (ceiling.json: global max 99.0 m; the soft plateau starts at 94 m) ──
MEDIAN_HIGH_M: Final = 90.0
AT_CEILING_M: Final = ev.CEILING_M - 2.0
RISE_M: Final = 10.0
BUILT_FRAC: Final = 0.10
COVERAGE_MIN: Final = 0.5
MODELLED_RUNGS: Final = frozenset({"ob25d", "ob25d-unverified"})
HYDERABAD_AREAS: Final = tuple(sorted(a for a, v in AREAS.items() if v.city == "hyderabad"))
# What the plan expects of the shipped data; `--check` fails when the queue drifts from it.
EXPECT_ROWS: Final = 55
EXPECT_COUNTS: Final = {"supported": 0, "suspected": 53, "dismissed": 2}

Signal = Literal["at-ceiling", "in-plateau", "median-high", "built-before-epoch", "rising-2021-2023"]
QueueStatus = Literal["suspected", "supported", "dismissed"]
Cause = Literal["model-saturation", "construction-date-mismatch", "footprint-aggregation", "undetermined"]
SecondCause = Literal["model-saturation", "construction-date-mismatch", "footprint-aggregation", "tag-doubtful"]
Confidence = Literal["low", "medium"]
OvertureId = NewType("OvertureId", str)
SIGNAL_WORDS: Final[dict[Signal, str]] = {
    "at-ceiling": "footprint max within 2 m of the 99.0 m ceiling", "in-plateau": "footprint p98 in the 94 m plateau",
    "median-high": "footprint median at or above 90 m", "built-before-epoch": "ledger shows it built before the 2023 epoch",
    "rising-2021-2023": "ledger shows it still rising into 2023"}
STATUS_ORDER: Final[dict[QueueStatus, int]] = {"supported": 0, "suspected": 1, "dismissed": 2}
SEED_KEYS: Final = frozenset({"overtureId", "area", "status", "primaryCause", "secondaryCause", "confidence", "basis", "observation"})


@dataclass(frozen=True, slots=True)
class TailRow:
    area: str
    id: OvertureId
    area_m2: float
    h: Metres
    h_source: str
    med: Metres
    p98: Metres
    max: Metres


@dataclass(frozen=True, slots=True)
class Ledger:
    z2021: float | None
    cov2021: float | None
    z2022: float | None
    z2023: float | None


@dataclass(frozen=True, slots=True)
class Seed:
    id: OvertureId
    area: str
    status: QueueStatus
    primary: Cause
    secondary: SecondCause | None
    confidence: Confidence
    basis: str
    observation: ev.Observation | None


@dataclass(frozen=True, slots=True)
class QueueRow:
    overture_id: OvertureId
    area: str
    footprint_m2: float
    shown_h: Metres
    median: Metres
    p98: Metres
    max: Metres
    signals: tuple[Signal, ...]
    status: QueueStatus
    primary_cause: Cause | None          # seeds only; None = not reviewed yet
    confidence: Confidence | None
    basis: str
    evidence: str                         # the evidence document for seeds, "" otherwise


# ── file access: every write goes through `_write`, which refuses any path outside this script's folder ──
def _write(rel: str, text: str) -> None:
    target = (ROOT / rel).resolve()
    if not target.is_relative_to(OUT_ROOT.resolve()):
        raise ValueError(f"refusing to write outside {REL}/: {rel}")
    target.write_text(text, encoding="utf-8")


def sha256_of(rel: str) -> str:
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()


def num(v: str) -> float | None:
    return float(v) if v.strip() else None


def load_tail(rel: str = TAIL_REL) -> list[TailRow]:
    with (ROOT / rel).open(encoding="utf-8", newline="") as fh:
        lines = [ln for ln in fh if not ln.startswith("#")]
    return [TailRow(r["area"], OvertureId(r["id"]), float(r["area_m2"]), Metres(float(r["h"])), r["hSource"], Metres(float(r["med"])),
                    Metres(float(r["p98"])), Metres(float(r["max"]))) for r in csv.DictReader(lines)]


def load_ledger() -> dict[OvertureId, Ledger]:
    with (ROOT / LEDGER_REL).open(encoding="utf-8", newline="") as fh:
        return {OvertureId(r["id"]): Ledger(num(r["z2021_median"]), num(r["coverage2021_mean"]), num(r["z2022_median"]), num(r["z2023_median"]))
                for r in csv.DictReader(fh)}


def load_baseline() -> dict[OvertureId, tuple[Metres, str]]:
    """(h, rung) of every shipped Hyderabad footprint, by Overture id."""
    out: dict[OvertureId, tuple[Metres, str]] = {}
    for area in HYDERABAD_AREAS:
        doc = json.loads((ROOT / f"data/cities/hyderabad/{area}-buildings.json").read_text(encoding="utf-8"))
        out.update({OvertureId(b["src_id"]): (Metres(float(b["h"])), str(b["hSource"])) for b in doc["b"]})
    return out


def parse_seed(raw: dict[str, Any], terms: dict[ev.SourceId, ev.SourceTerms]) -> Seed:
    if set(raw) - SEED_KEYS or {"overtureId", "area", "status", "primaryCause", "confidence", "basis"} - set(raw):
        raise ValueError(f"seed keys: {sorted(raw)}")
    # the evidence module's own loader: one parser for observations
    obs = ev._observation(raw["observation"], f"seed {raw['overtureId']}.observation") if raw.get("observation") else None
    return Seed(OvertureId(raw["overtureId"]), raw["area"], raw["status"], raw["primaryCause"], raw.get("secondaryCause"), raw["confidence"], raw["basis"], obs)


def load_seeds(terms: dict[ev.SourceId, ev.SourceTerms]) -> list[Seed]:
    doc = json.loads((ROOT / SEEDS_REL).read_text(encoding="utf-8"))
    return [parse_seed(s, terms) for s in doc["seeds"]]


# ── the rules ──
def screened(r: TailRow) -> bool:
    return r.h_source in MODELLED_RUNGS and (r.p98 >= ev.PLATEAU_M or r.max >= ev.PLATEAU_M or r.med >= MEDIAN_HIGH_M)


def signals_of(r: TailRow, led: Ledger | None) -> tuple[Signal, ...]:
    out: list[Signal] = []
    if r.max >= AT_CEILING_M:
        out.append("at-ceiling")
    if r.p98 >= ev.PLATEAU_M:
        out.append("in-plateau")
    if r.med >= MEDIAN_HIGH_M:
        out.append("median-high")
    if led is not None:
        if led.cov2021 is not None and led.z2021 is not None and led.z2023 is not None and led.cov2021 >= COVERAGE_MIN \
                and abs(led.z2021 - led.z2023) <= BUILT_FRAC * led.z2023:
            out.append("built-before-epoch")
        rising = led.z2021 is not None and led.z2023 is not None and led.z2023 - led.z2021 >= RISE_M
        rising_late = led.cov2021 is not None and led.cov2021 < COVERAGE_MIN and led.z2022 is not None and led.z2023 is not None \
            and led.z2023 - led.z2022 >= RISE_M
        if rising or rising_late:
            out.append("rising-2021-2023")
    return tuple(out)


def seed_status(primary: Cause, secondary: SecondCause | None) -> QueueStatus:
    """The three-line rule of the plan, section 3.5. `supported` is never produced here: it needs an observation (`resolve_status`)."""
    if primary in ("model-saturation", "undetermined"):
        return "suspected"
    if primary == "construction-date-mismatch" and secondary == "model-saturation":
        return "suspected"
    return "dismissed"


def resolve_status(seed: Seed, p98: Metres, terms: dict[ev.SourceId, ev.SourceTerms]) -> QueueStatus:
    """The seed's own status, checked. `supported` needs an observation that passes the gate and exceeds p98 by more than `agree_m`."""
    if seed.status == "supported":
        if seed.observation is None:
            raise ValueError(f"{seed.id}: status supported needs an observation")
        refusal = ev.gate(seed.observation, terms)
        if refusal is not None:
            raise ValueError(f"{seed.id}: observation refused by the compliance gate: {refusal}")
        if seed.observation.value - p98 <= ev.agree_m(p98, Metres(seed.observation.value)):
            raise ValueError(f"{seed.id}: observation does not exceed p98 by more than the agreement band")
        return "supported"
    if seed.observation is not None:
        refusal = ev.gate(seed.observation, terms)
        if refusal is not None:
            raise ValueError(f"{seed.id}: observation refused by the compliance gate: {refusal}")
    expected = seed_status(seed.primary, seed.secondary)
    if seed.status != expected:
        raise ValueError(f"{seed.id}: status {seed.status!r} contradicts the rule ({seed.primary}, {seed.secondary}) -> {expected!r}")
    return seed.status


def build_queue(tail: list[TailRow], ledger: dict[OvertureId, Ledger], baseline: dict[OvertureId, tuple[Metres, str]], seeds: list[Seed],
                terms: dict[ev.SourceId, ev.SourceTerms]) -> list[QueueRow]:
    by_seed = {s.id: s for s in seeds}
    if len(by_seed) != len(seeds):
        raise ValueError("duplicate seed id")
    if missing := sorted(set(by_seed) - {r.id for r in tail}):
        raise ValueError(f"seeds missing from raster-tail.csv: {missing}")
    rows: list[QueueRow] = []
    for r in tail:
        if r.area not in HYDERABAD_AREAS:
            raise ValueError(f"{r.id}: unknown area {r.area}")
        if r.id not in baseline:
            raise ValueError(f"{r.id}: not in the baseline")
        h, rung = baseline[r.id]
        if h != r.h or rung != r.h_source:
            raise ValueError(f"{r.id}: baseline shows {h} m ({rung}) but the extract has {r.h} m ({r.h_source}); the extract predates a baseline change")
        if r.id not in ledger:
            raise ValueError(f"{r.id}: not in {LEDGER_REL}")
        seed = by_seed.get(r.id)
        sig = signals_of(r, ledger[r.id])
        if seed is None:
            if not screened(r):
                raise ValueError(f"{r.id}: in the extract but neither screened nor a seed")
            basis = "; ".join(SIGNAL_WORDS[s] for s in sig) or "screened on p98, max or median"
            rows.append(QueueRow(r.id, r.area, r.area_m2, h, r.med, r.p98, r.max, sig, "suspected", None, None, basis, ""))
        else:
            if seed.area != r.area:
                raise ValueError(f"{r.id}: seed area {seed.area} != {r.area}")
            rows.append(QueueRow(r.id, r.area, r.area_m2, h, r.med, r.p98, r.max, sig, resolve_status(seed, r.p98, terms), seed.primary,
                                 seed.confidence, seed.basis, EVIDENCE_DOC))
    rows.sort(key=lambda q: (STATUS_ORDER[q.status], -q.max, q.overture_id))
    return rows


def row_json(q: QueueRow) -> dict[str, Any]:
    return {"overtureId": q.overture_id, "area": q.area, "footprintM2": round(q.footprint_m2, 1), "shownH": q.shown_h, "median": q.median, "p98": q.p98,
            "max": q.max, "signals": list(q.signals), "status": q.status, "primaryCause": q.primary_cause, "confidence": q.confidence,
            "basis": q.basis, "evidence": q.evidence}


def render(rows: list[QueueRow]) -> str:
    counts = Counter(q.status for q in rows)
    by_status: dict[str, int] = {s: counts.get(s, 0) for s in STATUS_ORDER}
    by_status["rows"] = len(rows)
    by_area: dict[str, dict[str, int]] = {}
    for q in rows:
        by_area.setdefault(q.area, {s: 0 for s in STATUS_ORDER})[q.status] += 1
    doc = {"schema": 1, "baseline": ev.BASELINE_ID, "raster": RASTER_NOTE,
           "thresholds": {"plateauM": ev.PLATEAU_M, "atCeilingM": AT_CEILING_M, "ceilingM": ev.CEILING_M, "medianHighM": MEDIAN_HIGH_M},
           "inputs": {p: sha256_of(p) for p in (TAIL_REL, SEEDS_REL, LEDGER_REL)},
           "counts": by_status, "byArea": by_area,
           "note": "A suspected row is a review lead, not a finding. No height in this file is applied to any shipped building.",
           "rows": [row_json(q) for q in rows]}
    return json.dumps(doc, indent=1, sort_keys=True, ensure_ascii=False) + "\n"


# ── --extract (research machine) ──
def extract(fp_stats: Path) -> None:
    seeds = {s["overtureId"] for s in json.loads((ROOT / SEEDS_REL).read_text(encoding="utf-8"))["seeds"]}
    digest = hashlib.sha256(fp_stats.read_bytes()).hexdigest()
    with fp_stats.open(encoding="utf-8", newline="") as fh:
        rows = [r for r in csv.DictReader(fh) if r["med"]]          # a footprint with no positive pixel has no statistics and is never screened
    keep = [r for r in rows if r["id"] in seeds or screened(TailRow(r["area"], OvertureId(r["id"]), 0.0, Metres(0.0), r["hSource"],
            Metres(float(r["med"])), Metres(float(r["p98"])), Metres(float(r["max"]))))]
    keep.sort(key=lambda r: (r["area"], r["id"]))
    cols = ["area", "id", "area_m2", "h", "hSource", "med", "p98", "max", "fr_ge96", "fr_ge97"]
    lines = [f"# source: fp_stats.csv sha256={digest}; raster: {RASTER_NOTE}", ",".join(cols)]
    lines += [",".join(r[c] for c in cols) for r in keep]
    _write(TAIL_REL, "\n".join(lines) + "\n")
    print(f"wrote {TAIL_REL}: {len(keep)} rows")


# ── self-test ──
def _fixture_seed(status: QueueStatus, obs: ev.Observation | None) -> Seed:
    return Seed(OvertureId("t-0001"), "kokapet-neopolis", status, "model-saturation", None, "low", "fixture", obs)


def self_test(rows: list[QueueRow], seeds: list[Seed], terms: dict[ev.SourceId, ev.SourceTerms]) -> None:
    counts = Counter(q.status for q in rows)
    assert len(rows) == EXPECT_ROWS and {s: counts.get(s, 0) for s in STATUS_ORDER} == EXPECT_COUNTS, (len(rows), dict(counts))
    assert {s.id for s in seeds} <= {q.overture_id for q in rows} and len(seeds) == 12
    assert all(q.area in HYDERABAD_AREAS for q in rows) and len(HYDERABAD_AREAS) == 8
    assert [(STATUS_ORDER[q.status], -q.max, q.overture_id) for q in rows] == sorted((STATUS_ORDER[q.status], -q.max, q.overture_id) for q in rows)
    for s in seeds:
        assert seed_status(s.primary, s.secondary) == s.status, s.id
    assert seed_status("construction-date-mismatch", None) == "dismissed" and seed_status("undetermined", "construction-date-mismatch") == "suspected"
    refused = False
    try:
        resolve_status(_fixture_seed("supported", None), Metres(93.0), terms)
    except ValueError:
        refused = True
    assert refused, "a supported seed without an observation must be refused"
    laser = ev.Observation(ev.SourceId("icesat2-atl03-v007"), "icesat2-atl03-roof", 105.0, "roof", ev.DateSpan(date(2019, 2, 9), date(2019, 2, 9), "day"),
                           ev.Uncertainty("none-stated", None, None, "synthetic"), "exact", None, "data/research/new-laser.json")
    assert ev.gate(laser, terms, artefact_sha="0" * 64) is not None, "a new laser file must fail the gate"
    refused = False
    try:
        resolve_status(_fixture_seed("supported", laser), Metres(93.0), terms)
    except ValueError as e:
        refused = "gate" in str(e)
    assert refused, "a supported seed with an ungrandfathered laser observation must be refused by the gate"
    r = TailRow("kokapet-neopolis", OvertureId("t"), 900.0, Metres(90.0), "ob25d", Metres(80.0), Metres(95.0), Metres(97.5))
    assert signals_of(r, None) == ("at-ceiling", "in-plateau") and signals_of(r, Ledger(94.0, 0.7, 90.0, 93.0)) == ("at-ceiling", "in-plateau", "built-before-epoch")
    # the plateau and median thresholds are inclusive: a footprint AT 94.0 m (p98 or max) or AT 90.0 m (median) is in; just under is out
    edge = TailRow("kokapet-neopolis", OvertureId("e"), 900.0, Metres(90.0), "ob25d", Metres(80.0), Metres(ev.PLATEAU_M), Metres(ev.PLATEAU_M))
    assert signals_of(edge, None) == ("in-plateau",) and screened(edge)
    below = TailRow("kokapet-neopolis", OvertureId("e"), 900.0, Metres(90.0), "ob25d", Metres(80.0), Metres(ev.PLATEAU_M - 0.5), Metres(ev.PLATEAU_M - 0.5))
    assert signals_of(below, None) == () and not screened(below)
    assert screened(replace(below, p98=Metres(80.0), max=Metres(ev.PLATEAU_M))) and screened(replace(below, med=Metres(MEDIAN_HIGH_M)))
    assert signals_of(replace(below, med=Metres(MEDIAN_HIGH_M)), None) == ("median-high",)
    assert "rising-2021-2023" not in signals_of(r, Ledger(None, None, 80.0, 93.0))      # unknown coverage gives no second-clause signal
    assert "rising-2021-2023" in signals_of(r, Ledger(40.0, 0.3, 70.0, 93.0))
    bad = False
    try:
        _write("data/research/height-review/calibration/x.json", "")
    except ValueError:
        bad = True
    assert bad, "_write must refuse a path outside saturation/"
    text = render(rows)
    flipped = bytes([text.encode()[0] ^ 1]) + text.encode()[1:]
    assert flipped != text.encode()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--extract", type=Path, metavar="FP_STATS_CSV")
    g.add_argument("--write", action="store_true")
    g.add_argument("--check", action="store_true")
    args = ap.parse_args()
    if args.extract is not None:
        extract(cast(Path, args.extract))
        return
    terms = ev.load_terms(str(ROOT / TERMS_REL))
    seeds = load_seeds(terms)
    rows = build_queue(load_tail(), load_ledger(), load_baseline(), seeds, terms)
    text = render(rows)
    if args.write:
        _write(QUEUE_REL, text)
        print(f"wrote {QUEUE_REL}: {len(rows)} rows")
        return
    self_test(rows, seeds, terms)
    on_disk = (ROOT / QUEUE_REL).read_bytes()
    if on_disk != text.encode("utf-8"):
        print(f"STALE: {QUEUE_REL} differs from a fresh run; rerun with --write", file=sys.stderr)
        raise SystemExit(1)
    counts = Counter(q.status for q in rows)
    print(f"ok: {len(rows)} rows, supported {counts.get('supported', 0)}, suspected {counts.get('suspected', 0)}, dismissed {counts.get('dismissed', 0)}; {QUEUE_REL} current")


if __name__ == "__main__":
    main()
