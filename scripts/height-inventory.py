"""Build and check the height inventories: HISTORICAL (the pinned 2023 baseline), CURRENT (curated) and PLANNED (municipal registry).

    python3 scripts/height-inventory.py --write            # write the two generated files
    python3 scripts/height-inventory.py --check            # self-test, rebuild in memory, byte-compare; exit 1 naming the file
    python3 scripts/height-inventory.py --check --baseline-ref origin/main
                                                           # read the baseline files from a git ref instead of the work tree

Reads `data/cities/hyderabad/heights/{source-terms,current,municipal-records}.json`, validates them (the compliance gate, the admission rules of
`_heights_evidence`, the municipal schema) and reads the baseline `<area>-buildings.json` and public `<area>.json` files only to fingerprint them.
Writes exactly two files, neither under `data/cities/`:
  data/research/height-review/inventory-report.json              the report: baseline classes per area, CURRENT assessments, PLANNED view
  src/scripts/climate-engine/scope/heights-current.json          the client contract (bundled, read only under ?heightReview=1)
Every run prints the grandfathered artefacts: pre-existing committed uses of a source under legal review, admitted by exact sha only.
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import json
import os
import runpy
import subprocess
import sys
from collections.abc import Callable
from typing import Any, Final, cast

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _city                                             # noqa: E402
import _heights_evidence as ev                           # noqa: E402
from _city import CityBuildingsFile, HSource, Metres     # noqa: E402
from _heights_evidence import Assessment, CurrentEntry, OvertureId  # noqa: E402

REPORT: Final = "data/research/height-review/inventory-report.json"
CLIENT: Final = "src/scripts/climate-engine/scope/heights-current.json"
CLIENT_REFERS: Final = frozenset({"roof", "architectural-top", "height-unspecified"})


def need(ok: bool, why: str) -> None:
    """An export guard. Never an `assert`: those vanish under `python -O`, and the guard must hold in every run."""
    if not ok:
        raise SystemExit(why)


class Baseline:
    """One area's baseline: its buildings file (bytes, parsed), the exported row positions and the public file."""

    def __init__(self, area: str, src_bytes: bytes, public_bytes: bytes, exported: Callable[[CityBuildingsFile], list[int]]) -> None:
        self.area = area
        self.sha = hashlib.sha256(src_bytes).hexdigest()
        self.src = cast(CityBuildingsFile, json.loads(src_bytes))
        self.public = cast(dict[str, Any], json.loads(public_bytes))
        self.rows = exported(self.src)                  # the drop rule is export-city-obos.py's, never re-implemented
        need(len(self.rows) == len(self.public["b"]), f"{area}: exported rows do not match the public file")
        self.h: dict[OvertureId, Metres] = {}
        self.pos: dict[OvertureId, int] = {}
        for k, i in enumerate(self.rows):
            sid = self.src["b"][i]["src_id"]
            if "#" not in sid:                           # a split footprint is ambiguous: not addressable
                self.h[OvertureId(sid)] = Metres(float(self.src["b"][i]["h"]))
                self.pos[OvertureId(sid)] = k

    def classes(self) -> dict[str, int]:
        counts: dict[str, int] = {c: 0 for c in ev.CONFIDENCES}
        for i in self.rows:
            counts[ev.CONFIDENCE_OF_RUNG[self.src["b"][i]["hSource"]]] += 1
        tiers = cast(list[HSource], self.public["heightTiers"])
        pub: dict[str, int] = {ev.CONFIDENCE_OF_RUNG[t]: self.public["heightTierCounts"][t] for t in tiers}
        need(all(counts[c] == pub.get(c, 0) for c in counts), f"{self.area}: class counts {counts} differ from the public heightTierCounts {pub}")
        return counts


def read_bytes(rel: str, ref: str | None) -> bytes:
    if ref is None:
        with open(os.path.join(ev.ROOT, rel), "rb") as f:
            return f.read()
    return subprocess.run(["git", "-C", ev.ROOT, "show", f"{ref}:{rel}"], check=True, capture_output=True).stdout


def num(x: float) -> int | float:
    return int(x) if x == int(x) else round(x, 2)


def dump(doc: object, *, compact: bool) -> bytes:
    kw: dict[str, Any] = {"separators": (",", ":")} if compact else {"indent": 1}
    return (json.dumps(doc, sort_keys=True, ensure_ascii=False, **kw) + "\n").encode("utf-8")


def assessment_doc(e: CurrentEntry, a: Assessment) -> dict[str, Any]:
    return {"overtureId": e.overture_id, "area": e.area, "status": e.status, "h": num(a.h), "confidence": a.confidence,
            "observed": ev.span_label(a.observed), "uncertainty": a.uncertainty.kind, "baselineH": num(e.baseline_h),
            "corroborating": [f"{o.method} {num(o.value)}" for o in a.corroborating],
            "flags": [{"kind": f.kind, "state": f.state, "basis": f.basis} for f in a.flags], "conflict": a.conflict}


def build(ref: str | None = None) -> dict[str, bytes]:
    """Both generated files, in memory. Exits (SystemExit) on any refused record."""
    hd = ev.HEIGHTS_DIR
    terms = ev.load_terms(os.path.join(ev.ROOT, hd, "source-terms.json"))
    entries = ev.load_current(os.path.join(ev.ROOT, hd, "current.json"))
    records = ev.load_municipal(os.path.join(ev.ROOT, hd, "municipal-records.json"))
    exported = cast(Callable[[CityBuildingsFile], list[int]], runpy.run_path(os.path.join(ev.ROOT, "scripts", "export-city-obos.py"))["exported"])

    grand = sorted({(p, s) for t in terms.values() for p, s in t.grandfathered})
    live = {p: ev.sha256_file(os.path.join(ev.ROOT, p)) for p, _ in grand}
    for p, s in grand:
        print(f"grandfathered: {p} sha256={s[:16]} ({'unchanged' if live[p] == s else 'CHANGED'})")
        if live[p] != s:
            raise SystemExit(f"{p} changed since it was grandfathered: it needs a fresh legal review and a new registry entry")

    areas = sorted(a.id for a in _city.AREAS.values() if a.city == "hyderabad")
    base = {a: Baseline(a, read_bytes(f"data/cities/hyderabad/{a}-buildings.json", ref), read_bytes(f"public/heat-map/data/{a}.json", ref), exported) for a in areas}
    historical = {a: {"buildingsSha256": b.sha, "classes": b.classes()} for a, b in base.items()}

    problems = [f"{e.area}/{e.overture_id}: {p}" for e in entries for p in ev.admission(e, terms, {a: b.h for a, b in base.items()}, live)[1]]
    problems += [f"{e.area}: unknown area" for e in entries if e.area not in base]
    problems += ev.validate_municipal(records, {i for b in base.values() for i in b.h}, entries)
    if problems:
        raise SystemExit("refused:\n  " + "\n  ".join(problems))

    cur, client = [], []
    for e in sorted(entries, key=lambda e: (e.area, e.overture_id)):
        a = ev.derive(e, terms, live)
        cur.append(assessment_doc(e, a))
        if e.status != "current":
            continue                                     # candidates are never exported
        b = base[e.area]
        idx = b.pos[e.overture_id]
        row = b.public["b"][idx]
        need(row[0] == round(e.baseline_h, 2), f"{e.overture_id}: public row {idx} is {row[0]}, not the baseline {e.baseline_h}")
        basis = a.basis
        if basis is None or basis.citation is None or basis.refers not in CLIENT_REFERS or a.confidence not in ("measured", "documented"):
            raise SystemExit(f"{e.overture_id}: the basis cannot be exported (needs a citation url and a roof / top / unspecified height)")
        client.append({"area": e.area, "idx": idx, "row0": row[:3], "h": num(a.h), "c": a.confidence, "on": ev.span_label(a.observed), "refers": basis.refers,
                       "urls": [basis.citation.url]})
    planned = [{"record": pl.record, "overtureIds": list(pl.overture_ids), "projectName": pl.project_name, "heightM": num(pl.height_m), "datum": pl.datum,
                "refers": pl.refers, "issued": pl.issued.isoformat()} for r in sorted(records, key=lambda r: r.id) if (pl := ev.route(r)) is not None]
    report = {"schema": 1, "baseline": ev.BASELINE_ID, "epoch": ev.EPOCH.isoformat(), "historical": historical, "current": cur, "planned": planned,
              "grandfathered": [list(g) for g in grand]}
    contract = {"baseline": ev.BASELINE_ID, "confidenceOfRung": dict(ev.CONFIDENCE_OF_RUNG), "records": client}
    return {REPORT: dump(report, compact=False), CLIENT: dump(contract, compact=True)}


def differs(rel: str, generated: bytes, on_disk: bytes | None) -> str | None:
    return None if generated == on_disk else f"{rel}: {'missing' if on_disk is None else 'differs from the rebuild'}"


def self_test() -> None:
    g = dump({"a": [1, 2], "b": None}, compact=False)
    flipped = bytes([g[0] ^ 1]) + g[1:]
    assert differs("x.json", g, g) is None and (differs("x.json", g, flipped) or "").startswith("x.json") and differs("x.json", g, None) == "x.json: missing"
    try:
        need(False, "refused")
        raise AssertionError("need(False) must raise SystemExit")
    except SystemExit as e:
        assert e.code == "refused", e.code
    need(True, "unreachable")
    # no export guard may be an `assert`: only this self-test may use one (asserts vanish under -O)
    tree = ast.parse(open(os.path.abspath(__file__), encoding="utf-8").read())
    guards = [n.lineno for fn in ast.walk(tree) if isinstance(fn, ast.FunctionDef) and fn.name != "self_test" for n in ast.walk(fn) if isinstance(n, ast.Assert)]
    assert not guards, f"asserts outside self_test: lines {guards}"
    assert dump({"b": 1, "a": 2}, compact=True) == b'{"a":2,"b":1}\n' and num(86.0) == 86 and num(71.5) == 71.5
    print("ok: height-inventory self-test")


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--baseline-ref", default=None, help="read the baseline files from this git ref (default: the work tree)")
    ns = ap.parse_args(argv)
    if ns.write == ns.check:
        ap.error("give exactly one of --write, --check")
    if ns.check:
        self_test()
    out = build(ns.baseline_ref)
    if ns.write:
        for rel, data in out.items():
            os.makedirs(os.path.dirname(os.path.join(ev.ROOT, rel)), exist_ok=True)
            with open(os.path.join(ev.ROOT, rel), "wb") as f:
                f.write(data)
            print(f"wrote {rel} ({len(data)} bytes)")
        return 0
    bad = []
    for rel, data in out.items():
        p = os.path.join(ev.ROOT, rel)
        disk = read_bytes(rel, None) if os.path.exists(p) else None
        if (why := differs(rel, data, disk)) is not None:
            bad.append(why)
    for why in bad:
        print(f"FAIL {why}", file=sys.stderr)
    report = json.loads(out[REPORT])
    print(f"{'FAIL' if bad else 'ok'}: {len(report['current'])} current, {len(report['planned'])} planned, {len(report['historical'])} areas, "
          f"{len(report['grandfathered'])} grandfathered")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
