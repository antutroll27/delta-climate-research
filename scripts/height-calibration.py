"""Comparison of the modelled 2023 heights against independent observations, per area and height band (Hyderabad). Research artefact: not read by the site.

It REPORTS and never rewrites a height: the only files it writes are `manifest.json` and `result.json` in data/research/height-review/calibration/.
Inputs are pinned by sha256 in `manifest.json`; a changed input is refused before anything is computed. A band holding fewer than `minN` pairs is
"not reported": its numbers are null and only its count `n` and the reason are published, never the paired values. Comparison, not accuracy: the
independent values are sampled tracks and documented records, see `limitations` in result.json and data/research/height-review/README.md.
New use of laser readings is blocked pending legal review (as in scripts/height-saturation-queue.py), so no per-row laser pair is committed.

    python3 scripts/height-calibration.py --write-manifest   # re-pin the inputs (its own commit)
    python3 scripts/height-calibration.py --write            # rewrite result.json
    python3 scripts/height-calibration.py --check            # self-test, then recompute and byte-compare result.json
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import statistics
import sys
from collections import defaultdict
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Any, Final, Literal

import _city
import _heights_evidence as ev
import numpy as np
import shapely
from _city import Metres
from shapely.geometry import Polygon
from shapely.strtree import STRtree

ROOT: Final = Path(__file__).resolve().parents[1]
REL: Final = "data/research/height-review/calibration"
OUT_ROOT: Final = ROOT / REL
MANIFEST_REL: Final = f"{REL}/manifest.json"
RESULT_REL: Final = f"{REL}/result.json"
AREAS: Final = tuple(sorted(a for a, v in _city.AREAS.items() if v.city == "hyderabad"))
BASELINE_RELS: Final = tuple(f"data/cities/hyderabad/{a}-buildings.json" for a in AREAS)
ICESAT_REL: Final = "data/cities/hyderabad/icesat2-roofs.json"
CURRENT_REL: Final = "data/cities/hyderabad/heights/current.json"
TERMS_REL: Final = "data/cities/hyderabad/heights/source-terms.json"
MODEL: Final = ev.SourceId("ob25d-temporal-2023")
ICESAT: Final = ev.SourceId("icesat2-atl03-v007")
MODELLED_RUNGS: Final = frozenset({"ob25d", "ob25d-unverified"})
MIN_N: Final = 30
WITHIN_M: Final = 5.0
CI_ALPHA_20: Final = 1           # one-sided tail 1/20 = 0.05 each side: a 90 % interval
# The cached granules span the mission; the file records no per-row date (see LIMITATIONS), so the gate is shown the whole window.
ICESAT_WINDOW: Final = ev.DateSpan(date(2018, 10, 14), date(2026, 8, 31), "year")
LIMITATIONS: Final = ("icesat2-roofs.json carries no per-row observation date", "a 2019 laser pass predates the 2023 model epoch",
                      "comparison on sampled tracks, not a per-building accuracy",
                      "the 0 to 40 m comparison is in-sample: the same ICESat-2 roof data was used when the height rule was fitted (fit_max_m 40), so it is not an independent test of the model",
                      "new laser acquisitions are blocked by the compliance gate pending legal review")
BAND_RULE: Final = "a pair belongs to the band lo < independent value <= hi; the last band has no hi"

Band = tuple[Metres, Metres | None]
Reason = Literal["no-footprint", "several-footprints", "not-modelled-rung", "gate-refused"]


@dataclass(frozen=True, slots=True)
class ManifestInput:
    path: str
    sha256: str
    source: ev.SourceId
    role: Literal["model", "independent", "terms"]


@dataclass(frozen=True, slots=True)
class Manifest:
    baseline: str
    min_n: int
    bands: tuple[Band, ...]
    inputs: tuple[ManifestInput, ...]


@dataclass(frozen=True, slots=True)
class CellStats:
    area: str                                # an area id, or "all"
    band: Band
    n: int
    reported: bool                           # n >= min_n
    median_diff: Metres | None               # model minus independent; None when not reported
    median_abs_diff: Metres | None
    within_5m: float | None
    ci90: tuple[Metres, Metres] | None       # distribution-free interval of the median difference


@dataclass(frozen=True, slots=True)
class Excluded:
    key: str                                 # "icesat2:<row index>" or "current:<overtureId>"
    reason: Reason


@dataclass(frozen=True, slots=True)
class Pair:
    key: str
    area: str
    model: float
    independent: float


@dataclass(frozen=True, slots=True)
class BaseRow:
    id: str
    h: float
    rung: str


DEFAULT_BANDS: Final[tuple[Band, ...]] = ((Metres(0.0), Metres(40.0)), (Metres(40.0), Metres(94.0)), (Metres(94.0), None))


# ── files: every write goes through `_write`, which refuses any path outside this script's folder ──
def _write(rel: str, text: str) -> None:
    target = (ROOT / rel).resolve()
    if not target.is_relative_to(OUT_ROOT.resolve()):
        raise ValueError(f"refusing to write outside {REL}/: {rel}")
    target.write_text(text, encoding="utf-8")


def sha256_of(rel: str) -> str:
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()


def band_json(b: Band) -> list[float | None]:
    return [b[0], b[1]]


def manifest_json(m: Manifest) -> dict[str, Any]:
    return {"schema": 1, "baseline": m.baseline, "minN": m.min_n, "bands": [band_json(b) for b in m.bands],
            "inputs": [{"path": i.path, "sha256": i.sha256, "source": i.source, "role": i.role} for i in m.inputs]}


def dumps(doc: dict[str, Any]) -> str:
    return json.dumps(doc, indent=1, sort_keys=True, ensure_ascii=False) + "\n"


def live_manifest() -> Manifest:
    """The manifest as the working tree stands now: the pin that `--write-manifest` writes."""
    inputs = [ManifestInput(p, sha256_of(p), MODEL, "model") for p in BASELINE_RELS]
    inputs.append(ManifestInput(ICESAT_REL, sha256_of(ICESAT_REL), ICESAT, "independent"))
    if (ROOT / CURRENT_REL).exists():
        inputs.append(ManifestInput(CURRENT_REL, sha256_of(CURRENT_REL), ev.SourceId("current-inventory"), "independent"))
    inputs.append(ManifestInput(TERMS_REL, sha256_of(TERMS_REL), ev.SourceId("source-terms"), "terms"))     # the gate's rules decide which observations count
    return Manifest(ev.BASELINE_ID, MIN_N, DEFAULT_BANDS, tuple(sorted(inputs, key=lambda i: i.path)))


def load_manifest() -> Manifest:
    raw = json.loads((ROOT / MANIFEST_REL).read_text(encoding="utf-8"))
    if set(raw) != {"schema", "baseline", "minN", "bands", "inputs"} or raw["schema"] != 1:
        raise SystemExit(f"{MANIFEST_REL}: unexpected keys {sorted(raw)}")
    bands = tuple((Metres(float(lo)), None if hi is None else Metres(float(hi))) for lo, hi in raw["bands"])
    inputs = tuple(ManifestInput(i["path"], i["sha256"], ev.SourceId(i["source"]), i["role"]) for i in raw["inputs"])
    return Manifest(raw["baseline"], int(raw["minN"]), bands, inputs)


def live_paths(root: Path) -> frozenset[str]:
    """The input paths a manifest must pin: every baseline file, the laser file, the terms registry and, when it exists, the current inventory."""
    return frozenset((*BASELINE_RELS, ICESAT_REL, TERMS_REL, *((CURRENT_REL,) if (root / CURRENT_REL).exists() else ())))


def verify(m: Manifest, root: Path = ROOT) -> None:
    """Refuse (exit 1, naming the path) when the manifest is not for this baseline, does not pin exactly the live input set, or any input differs from its pin."""
    if m.baseline != ev.BASELINE_ID:
        raise SystemExit(f"manifest baseline {m.baseline!r} != {ev.BASELINE_ID!r}")
    pinned, live_set = {i.path for i in m.inputs}, live_paths(root)
    if pinned != live_set:
        raise SystemExit(f"manifest inputs differ from the live input set: unpinned {sorted(live_set - pinned)}, stale {sorted(pinned - live_set)}; re-pin with --write-manifest")
    for i in m.inputs:
        live = hashlib.sha256((root / i.path).read_bytes()).hexdigest()
        if live != i.sha256:
            raise SystemExit(f"input changed since it was pinned: {i.path} (pinned {i.sha256[:12]}, live {live[:12]}); re-pin with --write-manifest")


# ── statistics ──
def median_ci90(d: list[float]) -> tuple[float, float] | None:
    """Distribution-free 90 % interval of the median: the k-th and (n+1-k)-th order statistics, k the largest with P(Bin(n, 1/2) <= k-1) <= 0.05 (exact, math.comb)."""
    n = len(d)
    s = sorted(d)
    cum, k = 0, 0
    for j in range(n):
        cum += math.comb(n, j)
        if 20 * cum <= CI_ALPHA_20 * 2**n:
            k = j + 1
        else:
            break
    return (s[k - 1], s[n - k]) if k else None


def r2(x: float) -> Metres:
    return Metres(round(x, 2))


def cell_stats(area: str, band: Band, diffs: list[float], min_n: int) -> CellStats:
    n = len(diffs)
    if n < min_n:
        return CellStats(area, band, n, False, None, None, None, None)
    ci = median_ci90(diffs)
    return CellStats(area, band, n, True, r2(statistics.median(diffs)), r2(statistics.median(abs(x) for x in diffs)),
                     round(sum(abs(x) <= WITHIN_M for x in diffs) / n, 4), None if ci is None else (r2(ci[0]), r2(ci[1])))


def band_index(v: float, bands: tuple[Band, ...]) -> int | None:
    for k, (lo, hi) in enumerate(bands):
        if v > lo and (hi is None or v <= hi):
            return k
    return None


# ── pairing ──
def load_base() -> dict[str, tuple[list[BaseRow], list[Polygon]]]:
    out: dict[str, tuple[list[BaseRow], list[Polygon]]] = {}
    for a in AREAS:
        doc = json.loads((ROOT / f"data/cities/hyderabad/{a}-buildings.json").read_text(encoding="utf-8"))
        rows = [BaseRow(b["src_id"], float(b["h"]), str(b["hSource"])) for b in doc["b"]]
        polys = [Polygon(np.asarray(b["p"], dtype=np.float64).reshape(-1, 2)).buffer(0) for b in doc["b"]]
        out[a] = (rows, polys)
    return out


def icesat_pairs(base: dict[str, tuple[list[BaseRow], list[Polygon]]], terms: dict[ev.SourceId, ev.SourceTerms]) -> tuple[list[Pair], list[Excluded]]:
    """ICESat-2 roof heights paired BY POSITION (as check-city-frame `gh5`): the laser's building is the one shipped footprint containing its point."""
    doc = json.loads((ROOT / ICESAT_REL).read_text(encoding="utf-8"))
    sha = sha256_of(ICESAT_REL)
    pairs: list[Pair] = []
    out: list[Excluded] = []
    trees = {a: STRtree(base[a][1]) for a in AREAS}
    for i, (sq, lon, lat, _fp, lh) in enumerate(doc["rows"]):
        key = f"icesat2:{i}"
        obs = ev.Observation(ICESAT, "icesat2-atl03-roof", float(lh), "roof", ICESAT_WINDOW,
                             ev.Uncertainty("none-stated", None, None, "p75 of roof photons per beam pass; the file records no spread"), "exact", None, ICESAT_REL)
        if ev.gate(obs, terms, artefact_sha=sha) is not None:
            out.append(Excluded(key, "gate-refused"))
            continue
        x, y = _city.to_local(_city.AREAS[sq], lon, lat)
        hit = trees[sq].query(shapely.Point(x, y), predicate="within")
        if len(hit) == 0:
            out.append(Excluded(key, "no-footprint"))
        elif len(hit) > 1:
            out.append(Excluded(key, "several-footprints"))
        else:
            row = base[sq][0][int(hit[0])]
            if row.rung in MODELLED_RUNGS:
                pairs.append(Pair(key, sq, row.h, float(lh)))
            else:
                out.append(Excluded(key, "not-modelled-rung"))
    return pairs, out


def current_pairs(base: dict[str, tuple[list[BaseRow], list[Polygon]]], terms: dict[ev.SourceId, ev.SourceTerms]) -> tuple[list[Pair], list[Excluded]]:
    """Entries of the CURRENT inventory with status `current`: the independent value is the entry's documented basis, joined to the baseline by Overture id."""
    pairs: list[Pair] = []
    out: list[Excluded] = []
    if not (ROOT / CURRENT_REL).exists():
        return pairs, out
    shas = {p: sha256_of(p) for p in (*BASELINE_RELS, ICESAT_REL)}
    for entry in ev.load_current(str(ROOT / CURRENT_REL)):
        if entry.status != "current":
            continue
        key = f"current:{entry.overture_id}"
        a = ev.derive(entry, terms, shas)
        if a.conflict is not None or a.basis is None:
            out.append(Excluded(key, "gate-refused"))
            continue
        rows = [r for r in base[entry.area][0] if r.id == entry.overture_id]
        if not rows:
            out.append(Excluded(key, "no-footprint"))
        elif rows[0].rung not in MODELLED_RUNGS:
            out.append(Excluded(key, "not-modelled-rung"))
        else:
            pairs.append(Pair(key, entry.area, rows[0].h, float(a.h)))
    return pairs, out


def compute(m: Manifest) -> str:
    verify(m)
    terms = ev.load_terms(str(ROOT / TERMS_REL))
    base = load_base()
    p1, e1 = icesat_pairs(base, terms)
    p2, e2 = current_pairs(base, terms)
    pairs = sorted(p1 + p2, key=lambda p: p.key)
    return render(m, pairs, sorted(e1 + e2, key=lambda e: e.key))


def render(m: Manifest, pairs: list[Pair], excluded: list[Excluded]) -> str:
    cells: list[CellStats] = []
    for area in ("all", *AREAS):
        mine = pairs if area == "all" else [p for p in pairs if p.area == area]
        for k, band in enumerate(m.bands):
            inband = [p for p in mine if band_index(p.independent, m.bands) == k]
            cs = cell_stats(area, band, [p.model - p.independent for p in inband], m.min_n)
            cells.append(cs)
    doc = {"schema": 1, "baseline": m.baseline, "bandRule": BAND_RULE, "minN": m.min_n, "manifest": manifest_json(m),
           "cells": [{"area": c.area, "band": band_json(c.band), "n": c.n, "reported": c.reported, "medianDiff": c.median_diff,
                      "medianAbsDiff": c.median_abs_diff, "within5m": c.within_5m, "ci90": None if c.ci90 is None else list(c.ci90),
                      "reason": None if c.reported else f"fewer than {m.min_n} pairs: count only"} for c in cells],
           "excluded": [{"key": e.key, "reason": e.reason} for e in excluded],
           "pairs": len(pairs), "limitations": list(LIMITATIONS)}
    return dumps(doc)


# ── self-test ──
def self_test(m: Manifest) -> None:
    assert median_ci90([float(i) for i in range(30)]) == (10.0, 19.0)
    assert [round(sum(math.comb(30, j) for j in range(k)) / 2**30, 4) for k in (11, 12)] == [0.0494, 0.1002]      # P(Bin(30, 1/2) <= 10) and <= 11
    c29 = cell_stats("x", DEFAULT_BANDS[0], [float(i) for i in range(29)], MIN_N)
    assert (c29.n, c29.reported, c29.median_diff, c29.median_abs_diff, c29.within_5m, c29.ci90) == (29, False, None, None, None, None)
    c30 = cell_stats("x", DEFAULT_BANDS[0], [float(i) for i in range(30)], MIN_N)
    assert c30.reported and c30.median_diff == 14.5 and c30.ci90 == (10.0, 19.0) and c30.within_5m == round(6 / 30, 4)
    assert [band_index(v, DEFAULT_BANDS) for v in (0.0, 0.1, 40.0, 40.5, 94.0, 94.5)] == [None, 0, 0, 1, 1, 2]
    first = m.inputs[0]
    bad = Manifest(m.baseline, m.min_n, m.bands, (ManifestInput(first.path, "0" * 64, first.source, first.role), *m.inputs[1:]))
    try:
        verify(bad)
        raise AssertionError("a sha mismatch must refuse")
    except SystemExit as e:
        assert e.code not in (0, None) and first.path in str(e.code), e.code
    for dropped in (m.inputs[0], next(i for i in m.inputs if i.path == TERMS_REL)):       # deleting a pin must be refused, not skipped
        short = Manifest(m.baseline, m.min_n, m.bands, tuple(i for i in m.inputs if i is not dropped))
        try:
            verify(short)
            raise AssertionError(f"a manifest without {dropped.path} must be refused")
        except SystemExit as e:
            assert e.code not in (0, None) and dropped.path in str(e.code), e.code
    stale = Manifest(m.baseline, m.min_n, m.bands, (*m.inputs, ManifestInput("data/cities/hyderabad/not-an-input.json", "0" * 64, m.inputs[0].source, "model")))
    try:
        verify(stale)
        raise AssertionError("a manifest pinning a non-input must be refused")
    except SystemExit as e:
        assert e.code not in (0, None) and "not-an-input" in str(e.code), e.code
    refused = False
    try:
        _write("data/research/height-review/saturation/x.json", "")
    except ValueError:
        refused = True
    assert refused, "_write must refuse a path outside calibration/"
    terms = ev.load_terms(str(ROOT / TERMS_REL))
    sha = sha256_of(ICESAT_REL)
    probe = ev.Observation(ICESAT, "icesat2-atl03-roof", 50.0, "roof", ICESAT_WINDOW, ev.Uncertainty("none-stated", None, None, "probe"), "exact", None, ICESAT_REL)
    assert ev.gate(probe, terms, artefact_sha=sha) is None, "the pinned icesat2-roofs.json must pass the gate"
    assert ev.gate(probe, terms, artefact_sha="0" * 64) is not None, "the same path with another sha must be refused"
    leak = [Pair("icesat2:0", "kokapet-neopolis", 75.0, 117.31), Pair("icesat2:1", "kokapet-neopolis", 81.0, 118.47)]
    text = render(m, leak, [])
    assert "117.31" not in text and "118.47" not in text and "members" not in text, "an unreported cell must publish a count and a reason, never the paired values"
    cell = next(c for c in json.loads(text)["cells"] if (c["area"], c["band"]) == ("kokapet-neopolis", [94.0, None]))
    assert (cell["n"], cell["reported"], cell["medianDiff"], cell["reason"]) == (2, False, None, "fewer than 30 pairs: count only"), cell
    text = render(m, [], [])
    assert text.encode() != bytes([text.encode()[0] ^ 1]) + text.encode()[1:]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--write-manifest", action="store_true")
    g.add_argument("--write", action="store_true")
    g.add_argument("--check", action="store_true")
    args = ap.parse_args()
    if args.write_manifest:
        _write(MANIFEST_REL, dumps(manifest_json(live_manifest())))
        print(f"wrote {MANIFEST_REL}")
        return
    m = load_manifest()
    text = compute(m)
    if args.write:
        _write(RESULT_REL, text)
        print(f"wrote {RESULT_REL}")
        return
    self_test(m)
    if (ROOT / RESULT_REL).read_bytes() != text.encode("utf-8"):
        print(f"STALE: {RESULT_REL} differs from a fresh run; rerun with --write", file=sys.stderr)
        raise SystemExit(1)
    reported = [c for c in json.loads(text)["cells"] if c["reported"]]
    print(f"ok: {len(reported)} reported cell(s) of {len(m.bands) * (len(AREAS) + 1)}; {RESULT_REL} current")


if __name__ == "__main__":
    main()
