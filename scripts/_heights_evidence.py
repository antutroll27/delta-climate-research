"""Building-height evidence: typed records, confidence classes, inventories, municipal schema, compliance gate.

    python3 scripts/_heights_evidence.py        # self-test

An OBSERVATION is one value from one source with its own date, uncertainty and citation. An ASSESSMENT is what `derive` makes of a CURRENT
inventory entry. The three inventories:
  HISTORICAL  the 2023 baseline `<area>-buildings.json` (id `hyd-2023.1`), pinned, never copied; `assess_baseline` classes a row by its rung.
  CURRENT     `data/cities/hyderabad/heights/current.json`, curated; admits an entry only with a measured or documented basis.
  PLANNED     generated from the municipal registry; a permit height is a ceiling, never a basis for CURRENT.
`gate` is the compliance gate: no value from a source on the terms registry's refusal lists can enter an inventory, and a lead (OSM tag, GEDI
shot, listing, floor count) is never a basis. Rules are IMPORTED from `_src_obheights` (`states`, `states_height`, host lists), never copied.
"""
from __future__ import annotations

import hashlib
import json
import math
import os
import re
import sys
import unicodedata
from collections.abc import Collection, Iterable, Mapping, Sequence
from dataclasses import dataclass, replace
from datetime import date
from typing import Any, Callable, Final, Literal, NewType, cast, get_args
from urllib.parse import unquote, urlparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _src_obheights as obh                             # noqa: E402
from _city import HSource, Metres                        # noqa: E402

SourceId = NewType("SourceId", str)
OvertureId = NewType("OvertureId", str)
RecordId = NewType("RecordId", str)  # "mun-0001" ...

ROOT: Final = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
HEIGHTS_DIR: Final = "data/cities/hyderabad/heights"
BASELINE_ID: Final = "hyd-2023.1"
EPOCH: Final = date(2023, 6, 30)     # OB 2.5D Temporal layer 3bcbc_2023_06_30
AGREE_FLOOR_M: Final = 3.0
AGREE_FRAC: Final = 0.05
CEILING_M: Final = 99.0              # ceiling.json global_max_m
PLATEAU_M: Final = 94.0              # the twelve-tower plateau (EVIDENCE-TABLE)
STOREY_M: Final = (3.3, 4.5)         # floors-rung storey range; internal, never printed
MAX_HEIGHT_M: Final = 600.0          # no building on Earth is taller; anything above is a typo or a unit error
MAX_FLOORS: Final = 200


def agree_m(a: float, b: float) -> Metres:
    """Two heights agree when they differ by no more than this."""
    return Metres(max(AGREE_FLOOR_M, AGREE_FRAC * max(a, b)))


SourceClass = Literal["measured", "modelled", "declared"]
Method = Literal["published-height", "floor-count", "ob25d-median", "ob25d-p98", "icesat2-atl03-roof", "gedi-l2a-rh98", "municipal-record"]
Refers = Literal["roof", "architectural-top", "height-unspecified", "surface-percentile", "permitted-max", "proposed", "floors-above-ground"]
METRES_REFERS: Final = frozenset({"roof", "architectural-top", "height-unspecified", "surface-percentile"})
Correspondence = Literal["exact", "contains", "part-of", "complex", "nearby", "unknown"]
Precision = Literal["day", "month", "year", "epoch"]
UncertaintyKind = Literal["instrument", "none-stated", "storey-range", "pooled-band", "unbounded", "none"]
Confidence = Literal["measured", "documented", "counted", "modelled", "modelled-beyond-range", "placeholder"]
Restriction = Literal["open", "attribution", "share-alike", "fact-citation", "non-commercial", "no-redistribution", "unknown"]
IndiaThreshold = Literal["coarser", "finer", "mixed-axis"]
LegalReview = Literal["not-needed", "requested", "cleared", "refused"]
FlagKind = Literal["saturation", "date-mismatch", "aggregation"]
DocKind = Literal["building-permit", "occupancy-certificate", "completion-certificate", "rera-registration",
                  "environmental-clearance", "fire-noc", "aai-height-noc"]
Authority = Literal["GHMC", "HMDA", "TGIIC", "TG-bPASS", "TG-RERA", "SEIAA-TG", "MoEFCC", "TGFRS", "AAI"]
MunicipalRefers = Literal["permitted-max", "proposed", "as-built-roof", "as-built-top", "unspecified"]
Datum = Literal["ground", "amsl", "unstated"]


class EvidenceError(ValueError):
    """A malformed or refused record."""


@dataclass(frozen=True, slots=True)
class DateSpan:
    start: date
    end: date
    precision: Precision


@dataclass(frozen=True, slots=True)
class Uncertainty:
    kind: UncertaintyKind
    lo: Metres | None
    hi: Metres | None
    basis: str                       # one clause: how it was obtained


@dataclass(frozen=True, slots=True)
class Citation:
    url: str                         # https; host rules = _src_obheights refusal lists
    quote: str                       # must state the value (obh.states_height / obh.states)
    retrieved: date
    archive_url: str | None = None   # https://web.archive.org/web/...
    quote_parts: tuple[int, ...] = ()  # floor counts: the parts the quote states the count in (each stated, summing to it)


@dataclass(frozen=True, slots=True)
class Observation:
    source: SourceId                 # key into source-terms.json; class comes from there
    method: Method
    value: float                     # metres, or floors when refers == "floors-above-ground"
    refers: Refers
    observed: DateSpan               # when the value was true
    uncertainty: Uncertainty
    correspondence: Correspondence
    citation: Citation | None        # required when the source class is declared
    artefact: str | None = None      # repo path or "sha256:<hex>" of the raster/statistic it was read from


@dataclass(frozen=True, slots=True)
class Completion:
    on: DateSpan
    citation: Citation


@dataclass(frozen=True, slots=True)
class Flag:
    kind: FlagKind
    state: Literal["suspected", "supported"]
    basis: str


@dataclass(frozen=True, slots=True)
class Assessment:
    h: Metres
    confidence: Confidence
    uncertainty: Uncertainty
    observed: DateSpan
    basis: Observation | None
    corroborating: tuple[Observation, ...]
    flags: tuple[Flag, ...]
    conflict: str | None             # None, or why the entry cannot be CURRENT


@dataclass(frozen=True, slots=True)
class SourceTerms:
    id: SourceId
    source_class: SourceClass
    licence_quote: str
    restriction: Restriction
    india_threshold: IndiaThreshold
    legal_review: LegalReview
    stored_in_india: bool
    grandfathered: tuple[tuple[str, str], ...]   # (repo path, sha256) of pre-existing committed uses


@dataclass(frozen=True, slots=True)
class CurrentEntry:
    overture_id: OvertureId
    area: str
    name: str
    status: Literal["candidate", "current"]
    baseline_h: Metres               # fingerprint: must equal the baseline row's h
    completion: Completion | None
    observations: tuple[Observation, ...]


@dataclass(frozen=True, slots=True)
class PlannedEntry:                  # generated from municipal records, never typed by hand
    record: RecordId
    overture_ids: tuple[OvertureId, ...]
    project_name: str
    height_m: Metres
    datum: Datum
    refers: Literal["permitted-max", "proposed"]
    issued: date


@dataclass(frozen=True, slots=True)
class MunicipalRecord:
    id: RecordId
    city: Literal["hyderabad"]
    kind: DocKind
    authority: Authority
    document_number: str
    issued: date
    valid_until: date | None
    overture_ids: tuple[OvertureId, ...]     # may be empty (unbuilt plot)
    project_name: str
    height_m: Metres | None
    datum: Datum
    refers: MunicipalRefers | None           # required when height_m is set
    floors_above_ground: int | None
    url: str | None                          # https
    obtained_via: Literal["public-portal", "rti", "owner-supplied"]
    retrieved: date
    licence: str                             # verbatim terms, or "none stated"
    legal_review: LegalReview
    notes: str


# ── baseline (HISTORICAL) ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

#: Total over the five Hyderabad rungs (`height-provenance.ts` H_SOURCES); mirrored by `CONFIDENCE_OF_SOURCE` in TS.
CONFIDENCE_OF_RUNG: Final[Mapping[HSource, Confidence]] = {
    "published": "documented", "floors": "counted", "ob25d": "modelled", "ob25d-unverified": "modelled-beyond-range", "fill": "placeholder"}
CONFIDENCES: Final[tuple[Confidence, ...]] = get_args(Confidence)


def _num(x: object, ctx: str) -> float:
    if isinstance(x, bool) or not isinstance(x, (int, float)) or not math.isfinite(x):
        raise EvidenceError(f"{ctx}: not a finite number: {x!r}")
    return float(x)


def value_problem(refers: str, value: float) -> str | None:
    """Why an observation value is absurd: metres finite and 0 < v <= 600; floors an integer 1..200. NaN, infinities and negatives are refused."""
    if not math.isfinite(value):
        return f"value {value!r} is not finite"
    if refers == "floors-above-ground":
        return None if value == int(value) and 1 <= value <= MAX_FLOORS else f"{value:g} is not a floor count of 1..{MAX_FLOORS}"
    return None if 0 < value <= MAX_HEIGHT_M else f"{value:g} m is outside (0, {MAX_HEIGHT_M:g}]"


def assess_baseline(row: Mapping[str, object], floors: int | None = None) -> Assessment:
    """The class of one baseline row: a pure function of its rung. The height is the row's, never changed."""
    rung = row["hSource"]
    if rung not in CONFIDENCE_OF_RUNG:
        raise EvidenceError(f"rung {rung!r} is not a Hyderabad rung")
    rung = cast(HSource, rung)
    h = Metres(_num(row["h"], "row h"))
    if rung == "published":
        u = Uncertainty("none-stated", None, None, "the source states no range")
    elif rung == "floors":
        if floors is None:
            raise EvidenceError("a floors row needs its floor count")
        u = Uncertainty("storey-range", Metres(floors * STOREY_M[0]), Metres(floors * STOREY_M[1]), "floors x 3.3-4.5 m; internal, never printed")
    elif rung == "ob25d":
        hb = row.get("hb")
        if not isinstance(hb, Sequence) or len(hb) != 2:
            raise EvidenceError("an ob25d row needs its band hb")
        u = Uncertainty("pooled-band", Metres(_num(hb[0], "hb")), Metres(_num(hb[1], "hb")), "pooled 80 % band of the laser comparison, not per building")
    elif rung == "ob25d-unverified":
        u = Uncertainty("unbounded", None, None, "above the laser comparison range")
    else:
        u = Uncertainty("none", None, None, "a placeholder")
    return Assessment(h, CONFIDENCE_OF_RUNG[rung], u, DateSpan(EPOCH, EPOCH, "epoch"), None, (), (), None)


# ── compliance gate ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────

_NEVER: Final = frozenset({"non-commercial", "no-redistribution", "unknown"})


def _citation_problem(o: Observation) -> str | None:
    if o.source == "municipal" and o.method == "municipal-record" and (o.artefact or "").startswith("municipal:"):
        return None                  # the validated municipal record is the citation (validate_municipal checks the record; any other source needs a citation)
    c = o.citation
    if c is None:
        return "a declared source needs a citation"
    if o.refers == "floors-above-ground":
        n = round(o.value)
        stated = (sum(c.quote_parts) == n and all(obh.states(c.quote, p) for p in c.quote_parts)) if c.quote_parts else obh.states(c.quote, n)
        if n != o.value or not stated:
            return f"the quote does not state {o.value:g} floors"
    elif not obh.states_height(c.quote, o.value):
        return f"the quote does not state {o.value:g} m as a height"
    return None


def _host_problem(c: Citation) -> str | None:
    if not c.url.startswith("https://"):
        return "citation url is not https"
    if c.archive_url is not None and not c.archive_url.startswith("https://web.archive.org/web/"):
        return "archive url is not a web.archive.org snapshot"
    host = (urlparse(c.url).hostname or "").lower()
    if obh._is_ctbuh(c.url) or obh.wiki_list_only(c.url) or obh._on(host, obh.LISTING_HOSTS):
        return f"citation host {host} is on the refusal list (CTBUH-derived, a tall-building list or a listing)"
    return None


def gate(obs: Observation, terms: Mapping[SourceId, SourceTerms], *, artefact_sha: str | None = None) -> str | None:
    """None if the observation may be used; else the refusal reason. Refuses in plan order; a `refused` legal review is never grandfathered."""
    if (bad := value_problem(obs.refers, obs.value)) is not None:
        return f"{obs.source}: {bad}"
    t = terms.get(obs.source)
    if t is None:
        return f"source {obs.source!r} is not in the registry"
    if t.restriction in _NEVER:
        return f"{obs.source}: restriction {t.restriction} forbids use"
    if t.india_threshold == "finer" and not (t.legal_review == "cleared" and t.stored_in_india):
        return f"{obs.source}: finer than the Indian geospatial threshold, not cleared and stored in India"
    grand = obs.artefact is not None and artefact_sha is not None and (obs.artefact, artefact_sha) in t.grandfathered
    if t.legal_review == "refused" or ((t.legal_review == "requested" or t.india_threshold == "mixed-axis") and not grand):
        return f"{obs.source}: legal review {t.legal_review}, threshold {t.india_threshold}, and not a grandfathered artefact at this sha"
    if t.source_class == "declared" and (why := _citation_problem(obs)) is not None:
        return f"{obs.source}: {why}"
    if obs.citation is not None and (why := _host_problem(obs.citation)) is not None:
        return f"{obs.source}: {why}"
    return None


# ── CURRENT: derive ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────

def _fmt(x: float) -> str:
    return f"{x:.1f}"


def derive(entry: CurrentEntry, terms: Mapping[SourceId, SourceTerms], shas: Mapping[str, str] | None = None) -> Assessment:
    """What the observations of a CURRENT entry add up to (plan 3.3). Flags are computed, never typed in. `shas` maps an artefact path to its live sha."""
    shas = shas or {}

    def cls(o: Observation) -> SourceClass:
        return terms[o.source].source_class

    eligible = tuple(o for o in entry.observations
                     if gate(o, terms, artefact_sha=shas.get(o.artefact or "")) is None and o.correspondence in ("exact", "contains")
                     and o.refers in METRES_REFERS and o.method != "gedi-l2a-rh98")
    cand = [o for o in eligible if cls(o) != "modelled"]
    unc0 = Uncertainty("unbounded", None, None, "no independent basis")
    if not cand:
        return Assessment(entry.baseline_h, "modelled", unc0, DateSpan(EPOCH, EPOCH, "epoch"), None, (), (), "no measured or documented basis")
    basis = max(cand, key=lambda o: (cls(o) == "measured", o.observed.end))
    b = basis.value
    comp = entry.completion
    conflict: str | None = None
    if cls(basis) == "declared" and comp is None:
        conflict = "a declared basis needs a completion date to be ordered against"
    elif comp is not None and basis.observed.start < comp.on.start:
        conflict = f"the basis ({basis.observed.start}) predates the completion ({comp.on.start})"
    med = next((o for o in eligible if o.method == "ob25d-median"), None)
    p98 = next((o for o in eligible if o.method == "ob25d-p98"), None)
    flags: list[Flag] = []
    if med is not None and p98 is not None and abs(med.value - b) > agree_m(med.value, b) and abs(p98.value - b) <= agree_m(p98.value, b):
        flags.append(Flag("aggregation", "supported", f"median {_fmt(med.value)} m is {_fmt(b - med.value)} m from the {_fmt(b)} m record, but the 98th "
                          f"percentile {_fmt(p98.value)} m agrees within {_fmt(agree_m(p98.value, b))} m: the model sees the top and the median is pulled down by lower parts"))
    ref = p98 or med
    if ref is not None and comp is not None and comp.on.end <= EPOCH and b - ref.value > agree_m(ref.value, b) and ref.value >= PLATEAU_M:
        flags.append(Flag("saturation", "supported" if ref is p98 else "suspected",
                          f"the model's {ref.method} {_fmt(ref.value)} m sits on the {_fmt(PLATEAU_M)} m plateau, {_fmt(b - ref.value)} m below the {_fmt(b)} m record"))
    if comp is not None and comp.on.start > EPOCH:
        flags.append(Flag("date-mismatch", "supported", f"completed {comp.on.start}, after the {EPOCH} model epoch"))
    elif comp is not None and comp.on.start <= EPOCH < comp.on.end:
        flags.append(Flag("date-mismatch", "suspected", f"the completion ({comp.on.start} to {comp.on.end}) straddles the {EPOCH} model epoch"))
    supported = {f.kind for f in flags if f.state == "supported"}

    def explained(o: Observation) -> bool:
        if "date-mismatch" in supported and o.method in ("ob25d-median", "ob25d-p98"):
            return o.value < b          # a tower finished after the epoch explains a model reading BELOW the record; a model above it is a conflict
        return (o.method == "ob25d-median" and bool(supported & {"aggregation", "saturation"})) or (o.method == "ob25d-p98" and "saturation" in supported)

    others = [o for o in eligible if o is not basis]       # every eligible observation is held against the basis, same class or not
    corroborating = tuple(o for o in others if abs(o.value - b) <= agree_m(o.value, b))
    bad = [o for o in others if o not in corroborating and not explained(o)]
    if conflict is None and bad:
        o = bad[0]
        conflict = f"{o.method} {_fmt(o.value)} m disagrees with the basis {_fmt(b)} m by more than {_fmt(agree_m(o.value, b))} m"
    conf: Confidence = "measured" if cls(basis) == "measured" else "documented"
    return Assessment(Metres(b), conf, basis.uncertainty, basis.observed, basis, corroborating, tuple(flags), conflict)


def admission(entry: CurrentEntry, terms: Mapping[SourceId, SourceTerms], baseline: Mapping[str, Mapping[OvertureId, Metres]],
              shas: Mapping[str, str] | None = None) -> tuple[Assessment, list[str]]:
    """The assessment and every reason the entry cannot hold its status (empty: admitted). A candidate needs only the gate."""
    a = derive(entry, terms, shas)
    problems = [f"{o.method} from {o.source}: {why}" for o in entry.observations if (why := gate(o, terms, artefact_sha=(shas or {}).get(o.artefact or ""))) is not None]
    if entry.status == "current":
        if a.conflict is not None:
            problems.append(f"conflict: {a.conflict}")
        if a.confidence not in ("measured", "documented"):
            problems.append(f"class {a.confidence} is not measured or documented")
        if entry.completion is None:
            problems.append("no completion")
        row_h = baseline.get(entry.area, {}).get(entry.overture_id)
        if row_h is None:
            problems.append(f"{entry.overture_id} is not in the {entry.area} baseline")
        elif round(row_h, 2) != round(entry.baseline_h, 2):
            problems.append(f"baselineH {entry.baseline_h:g} is not the baseline row's h {row_h:g}")
    return a, problems


# ── loaders (camelCase on disk; unknown keys refused) ───────────────────────────────────────────────────────────────────────────────────

def _keys(d: object, ctx: str, req: Sequence[str], opt: Sequence[str] = ()) -> dict[str, Any]:
    if not isinstance(d, dict):
        raise EvidenceError(f"{ctx}: not an object")
    if (unknown := set(d) - set(req) - set(opt)) or (missing := set(req) - set(d)):
        raise EvidenceError(f"{ctx}: unknown keys {sorted(unknown)}" if unknown else f"{ctx}: missing keys {sorted(missing)}")
    return cast(dict[str, Any], d)


def _str(x: object, ctx: str) -> str:
    if not isinstance(x, str):
        raise EvidenceError(f"{ctx}: not a string: {x!r}")
    return x


def _opt_str(x: object, ctx: str) -> str | None:
    return None if x is None else _str(x, ctx)


def _date(x: object, ctx: str) -> date:
    try:
        return date.fromisoformat(_str(x, ctx))
    except ValueError as e:
        raise EvidenceError(f"{ctx}: {e}") from None


def _lit(x: object, vocab: Any, ctx: str) -> Any:
    if x not in get_args(vocab):
        raise EvidenceError(f"{ctx}: {x!r} is not one of {get_args(vocab)}")
    return x


def _metres(x: object, ctx: str) -> Metres | None:
    if x is None:
        return None
    v = _num(x, ctx)
    if not 0 <= v <= MAX_HEIGHT_M:
        raise EvidenceError(f"{ctx}: {v:g} m is outside [0, {MAX_HEIGHT_M:g}]")
    return Metres(v)


def _positive_metres(x: object, ctx: str) -> Metres:
    v = _num(x, ctx)
    if (bad := value_problem("roof", v)) is not None:
        raise EvidenceError(f"{ctx}: {bad}")
    return Metres(v)


def _span(x: object, ctx: str) -> DateSpan:
    d = _keys(x, ctx, ("start", "end", "precision"))
    s = DateSpan(_date(d["start"], ctx), _date(d["end"], ctx), _lit(d["precision"], Precision, ctx))
    if s.start > s.end:
        raise EvidenceError(f"{ctx}: start after end")
    return s


def _citation(x: object, ctx: str) -> Citation:
    d = _keys(x, ctx, ("url", "quote", "retrieved"), ("archiveUrl", "quoteParts"))
    parts = d.get("quoteParts", [])
    if not isinstance(parts, list) or not all(isinstance(p, int) and not isinstance(p, bool) for p in parts):
        raise EvidenceError(f"{ctx}: quoteParts is not a list of integers")
    return Citation(_str(d["url"], ctx), _str(d["quote"], ctx), _date(d["retrieved"], ctx), _opt_str(d.get("archiveUrl"), ctx), tuple(parts))


def _observation(x: object, ctx: str) -> Observation:
    d = _keys(x, ctx, ("source", "method", "value", "refers", "observed", "uncertainty", "correspondence", "citation"), ("artefact",))
    u = _keys(d["uncertainty"], ctx + ".uncertainty", ("kind", "lo", "hi", "basis"))
    refers: Refers = _lit(d["refers"], Refers, ctx)
    if (bad := value_problem(refers, _num(d["value"], ctx))) is not None:
        raise EvidenceError(f"{ctx}: {bad}")
    return Observation(SourceId(_str(d["source"], ctx)), _lit(d["method"], Method, ctx), _num(d["value"], ctx), refers,
                       _span(d["observed"], ctx + ".observed"),
                       Uncertainty(_lit(u["kind"], UncertaintyKind, ctx), _metres(u["lo"], ctx), _metres(u["hi"], ctx), _str(u["basis"], ctx)),
                       _lit(d["correspondence"], Correspondence, ctx), None if d["citation"] is None else _citation(d["citation"], ctx + ".citation"),
                       _opt_str(d.get("artefact"), ctx))


def _read_json(path: str) -> object:
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def load_terms(path: str) -> dict[SourceId, SourceTerms]:
    d = _keys(_read_json(path), path, ("schema", "sources"))
    if d["schema"] != 1:
        raise EvidenceError(f"{path}: schema {d['schema']!r}")
    out: dict[SourceId, SourceTerms] = {}
    for i, s in enumerate(d["sources"]):
        r = _keys(s, f"{path}[{i}]", ("id", "class", "licenceQuote", "restriction", "indiaThreshold", "legalReview", "storedInIndia", "grandfathered"))
        sid = SourceId(_str(r["id"], path))
        if sid in out:
            raise EvidenceError(f"{path}: {sid} repeats")
        gf = tuple((_str(p[0], path), _str(p[1], path)) for p in r["grandfathered"])
        if not isinstance(r["storedInIndia"], bool):
            raise EvidenceError(f"{path}[{i}]: storedInIndia is not a boolean")
        out[sid] = SourceTerms(sid, _lit(r["class"], SourceClass, path), _str(r["licenceQuote"], path), _lit(r["restriction"], Restriction, path),
                               _lit(r["indiaThreshold"], IndiaThreshold, path), _lit(r["legalReview"], LegalReview, path), r["storedInIndia"], gf)
    return out


def load_current(path: str) -> tuple[CurrentEntry, ...]:
    d = _keys(_read_json(path), path, ("schema", "inventory", "baseline", "entries"))
    if d["schema"] != 1 or d["inventory"] != "current" or d["baseline"] != BASELINE_ID:
        raise EvidenceError(f"{path}: not a schema-1 current inventory on {BASELINE_ID}")
    out: list[CurrentEntry] = []
    for i, e in enumerate(d["entries"]):
        r = _keys(e, f"{path}[{i}]", ("overtureId", "area", "name", "status", "baselineH", "completion", "observations"))
        comp = None
        if r["completion"] is not None:
            c = _keys(r["completion"], "completion", ("on", "citation"))
            comp = Completion(_span(c["on"], "completion.on"), _citation(c["citation"], "completion.citation"))
        out.append(CurrentEntry(OvertureId(_str(r["overtureId"], path)), _str(r["area"], path), _str(r["name"], path),
                                _lit(r["status"], Literal["candidate", "current"], path), _positive_metres(r["baselineH"], path), comp,
                                tuple(_observation(o, f"{path}[{i}].observations") for o in r["observations"])))
    return tuple(out)


_MUN_KEYS: Final = ("id", "city", "kind", "authority", "documentNumber", "issued", "validUntil", "overtureIds", "projectName", "heightM", "datum",
                    "refers", "floorsAboveGround", "url", "obtainedVia", "retrieved", "licence", "legalReview", "notes")


def _municipal(x: object, ctx: str) -> MunicipalRecord:
    r = _keys(x, ctx, _MUN_KEYS)
    floors = r["floorsAboveGround"]
    if floors is not None and (isinstance(floors, bool) or not isinstance(floors, int)):
        raise EvidenceError(f"{ctx}: floorsAboveGround is not an integer")
    if not isinstance(r["overtureIds"], list):
        raise EvidenceError(f"{ctx}: overtureIds is not a list")
    return MunicipalRecord(
        RecordId(_str(r["id"], ctx)), _lit(r["city"], Literal["hyderabad"], ctx), _lit(r["kind"], DocKind, ctx), _lit(r["authority"], Authority, ctx),
        _str(r["documentNumber"], ctx), _date(r["issued"], ctx), None if r["validUntil"] is None else _date(r["validUntil"], ctx),
        tuple(OvertureId(_str(i, ctx)) for i in r["overtureIds"]), _str(r["projectName"], ctx), _metres(r["heightM"], ctx), _lit(r["datum"], Datum, ctx),
        None if r["refers"] is None else _lit(r["refers"], MunicipalRefers, ctx), floors, _opt_str(r["url"], ctx),
        _lit(r["obtainedVia"], Literal["public-portal", "rti", "owner-supplied"], ctx), _date(r["retrieved"], ctx), _str(r["licence"], ctx),
        _lit(r["legalReview"], LegalReview, ctx), _str(r["notes"], ctx))


def load_municipal(path: str) -> tuple[MunicipalRecord, ...]:
    d = _keys(_read_json(path), path, ("schema", "city", "records"))
    if d["schema"] != 1 or d["city"] != "hyderabad":
        raise EvidenceError(f"{path}: not a schema-1 hyderabad registry")
    return tuple(_municipal(r, f"{path}[{i}]") for i, r in enumerate(d["records"]))


def sha256_file(path: str) -> str:
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def span_label(s: DateSpan) -> str:
    """'YYYY-MM-DD' | 'YYYY-MM' | 'YYYY' by precision (an epoch is a day)."""
    return {"day": s.start.isoformat(), "epoch": s.start.isoformat(), "month": s.start.isoformat()[:7], "year": str(s.start.year)}[s.precision]


# ── municipal: validation and routing ─────────────────────────────────────────────────────────────────────────────────────────────────

PLANNED_KINDS: Final = frozenset({"building-permit", "environmental-clearance", "rera-registration", "fire-noc", "aai-height-noc"})
_PLAN_REFERS: Final = frozenset({"permitted-max", "proposed", "unspecified"})
ALLOWED_REFERS: Final[Mapping[str, frozenset[str]]] = {
    **{k: _PLAN_REFERS for k in ("building-permit", "environmental-clearance", "rera-registration", "fire-noc")},
    "aai-height-noc": frozenset({"permitted-max"}),
    "occupancy-certificate": frozenset({"as-built-roof", "as-built-top", "unspecified"}),
    "completion-certificate": frozenset({"as-built-roof", "as-built-top", "unspecified"})}
OBS_REFERS: Final[Mapping[str, str]] = {"as-built-roof": "roof", "as-built-top": "architectural-top", "unspecified": "height-unspecified"}
_ID_RE: Final = re.compile(r"^mun-\d{4}$")
# A SCREEN, not a guarantee. It catches an Indian mobile number (bare or with +91 / 91 / 0), any number with a plus sign, an STD landline with its
# separator, an e-mail address (also "[at]" / "dot" spelt out, and a full-width ＠ after NFKC), and a title followed by a name written as a person writes
# one ("Mr. Rao", "Smt.Lakshmi", "mr rao"). It does NOT catch a plain name with no title, a local landline of 7-8 digits, or a number spelt in words. A title
# followed by several words ("Dr Ambedkar Road", "Sri Sai Towers") is a place and passes. ISO dates are not numbers of this kind and pass.
_PHONE_RE: Final = re.compile(r"(?<!\d)(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)|\+\d{1,3}[\s.-]?\d[\d\s().-]{7,}\d|(?<!\d)0\d{2,4}[\s-]\d{3,4}[\s-]?\d{3,4}(?!\d)")
_EMAIL_RE: Final = re.compile(r"[\w.+-]+\s*(?:@|[\[(]\s*at\s*[\])])\s*[\w-]+(?:\s*(?:\.|[\[(]?\s*dot\s*[\])]?)\s*[\w-]+)+", re.IGNORECASE)
_TITLE: Final = r"\b(?:mr|mrs|ms|dr|shri|smt|sri)"
_HONORIFIC_RE: Final = re.compile(rf"{_TITLE}\.\s*[a-z]|{_TITLE}\s+[a-z][a-z'-]*\s*(?:$|[,;:)\]])", re.IGNORECASE)


def personal_data(field: str, text: str) -> bool:
    """True when a free-text field of a municipal record seems to hold a phone number, an e-mail address or a titled person's name."""
    t = unicodedata.normalize("NFKC", unquote(text) if field == "url" else text)
    return bool(_PHONE_RE.search(t) or _EMAIL_RE.search(t) or (field not in ("documentNumber", "url") and _HONORIFIC_RE.search(t)))


def validate_municipal(records: Sequence[MunicipalRecord], known_ids: Collection[str], current: Iterable[CurrentEntry] = ()) -> list[str]:
    """Every reason the registry is refused (plan 3.4). `known_ids`: the Overture ids of the baseline; `current`: entries citing as-built records."""
    errs: list[str] = []
    seen: set[str] = set()
    cited: dict[str, list[Observation]] = {}
    for e in current:
        for o in e.observations:
            if (o.artefact or "").startswith("municipal:"):            # whatever its source: a municipal artefact is always checked against a record
                cited.setdefault((o.artefact or "").removeprefix("municipal:"), []).append(o)
                if o.source != "municipal" or o.method != "municipal-record":
                    errs.append(f"{o.artefact}: an observation from source {o.source} by {o.method} cannot cite a municipal record")
    for r in records:
        w = f"{r.id}"
        if not _ID_RE.match(r.id) or r.id in seen:
            errs.append(f"{w}: id is malformed or repeats")
        seen.add(r.id)
        if r.url is not None and not r.url.startswith("https://"):
            errs.append(f"{w}: url is not https")
        if (r.height_m is None) != (r.refers is None):
            errs.append(f"{w}: heightM and refers go together")
        if r.height_m is not None and not 0 < r.height_m <= 600:
            errs.append(f"{w}: heightM {r.height_m:g} is outside (0, 600]")
        if r.floors_above_ground is not None and not 1 <= r.floors_above_ground <= 200:
            errs.append(f"{w}: floorsAboveGround is outside 1..200")
        if r.valid_until is not None and r.valid_until < r.issued:
            errs.append(f"{w}: validUntil precedes issued")
        if r.retrieved < r.issued:
            errs.append(f"{w}: retrieved precedes issued")
        errs += [f"{w}: {i} is not in the baseline" for i in r.overture_ids if i not in known_ids]
        if r.legal_review != "cleared":
            errs.append(f"{w}: legal review is {r.legal_review}; no municipal record lands until counsel clears the source class")
        if r.refers is not None and r.refers not in ALLOWED_REFERS[r.kind]:
            errs.append(f"{w}: a {r.kind} cannot be {r.refers}")
        if (r.datum == "amsl") != (r.kind == "aai-height-noc") and (r.height_m is not None or r.datum == "amsl"):
            errs.append(f"{w}: datum {r.datum} does not fit a {r.kind} (AMSL belongs to an AAI NOC alone, and it is always AMSL)")
        for field, text in (("documentNumber", r.document_number), ("projectName", r.project_name), ("url", r.url or ""), ("licence", r.licence), ("notes", r.notes)):
            if personal_data(field, text):
                errs.append(f"{w}: {field} holds personal data (phone, email or a named person)")
        n = cited.pop(r.id, [])
        if r.kind not in PLANNED_KINDS and r.height_m is not None:
            if len(n) != 1:
                errs.append(f"{w}: an as-built height must be cited by exactly one CURRENT observation, found {len(n)}")
            elif n[0].method != "municipal-record" or n[0].value != r.height_m or n[0].refers != OBS_REFERS.get(r.refers or ""):
                errs.append(f"{w}: the citing observation does not match the record")
        elif n:
            errs.append(f"{w}: a record without an as-built height cannot be cited by a CURRENT observation")
    errs += [f"municipal:{k} cites no record" for k in sorted(cited)]
    return errs


def route(r: MunicipalRecord) -> PlannedEntry | None:
    """The PLANNED entry of a permitted or proposed height; None for an as-built kind (CURRENT evidence) or a record with no height."""
    if r.kind not in PLANNED_KINDS or r.height_m is None:
        return None
    return PlannedEntry(r.id, r.overture_ids, r.project_name, r.height_m, r.datum, "permitted-max" if r.refers == "permitted-max" else "proposed", r.issued)


# ── self-test ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

def _refuses(fn: Callable[[], object], needle: str) -> None:
    try:
        fn()
    except EvidenceError as e:
        assert needle in str(e), (needle, str(e))
        return
    raise AssertionError(f"expected a refusal containing {needle!r}")


def self_test() -> None:
    d = date.fromisoformat

    def day(s: str) -> DateSpan:
        return DateSpan(d(s), d(s), "day")

    epoch = DateSpan(EPOCH, EPOCH, "epoch")
    ndtv = "https://www.ndtv.com/india-news/49-elevators-zumba-classes-amazons-new-india-headquarters-matches-its-ambitions-2098978"
    ICE = ("data/cities/hyderabad/icesat2-roofs.json", "ab" * 32)

    def terms(source: str, cls: SourceClass, restriction: Restriction = "open", threshold: IndiaThreshold = "coarser", review: LegalReview = "not-needed",
              india: bool = False, gf: tuple[tuple[str, str], ...] = ()) -> SourceTerms:
        return SourceTerms(SourceId(source), cls, "fixture", restriction, threshold, review, india, gf)

    T = {t.id: t for t in (terms("ob25d-temporal-2023", "modelled", "attribution"), terms("declared-web", "declared", "fact-citation"),
                           terms("icesat2-atl03-v007", "measured", "open", "mixed-axis", "requested", gf=(ICE,)), terms("gedi-l2a", "measured", "open", "mixed-axis", "requested"),
                           terms("osm-tags", "declared", "share-alike", review="requested"), terms("municipal-requested", "declared", "fact-citation", review="requested"),
                           terms("nc-source", "modelled", "non-commercial"), terms("fine-source", "measured", "open", "finer"),
                           terms("municipal", "declared", "fact-citation", review="cleared"))}
    unc = Uncertainty("none-stated", None, None, "fixture")
    cite = Citation(ndtv, "86-metre (282-feet) tall office building", d("2026-12-19"))

    def obs(method: Method, value: float, source: str = "ob25d-temporal-2023", refers: Refers = "surface-percentile", on: DateSpan = epoch,
            citation: Citation | None = None, artefact: str | None = None) -> Observation:
        return Observation(SourceId(source), method, value, refers, on, unc, "exact", citation, artefact)

    pub = obs("published-height", 86, "declared-web", "height-unspecified", day("2019-09-11"), cite)
    med, p98 = obs("ob25d-median", 71.5), obs("ob25d-p98", 87.5)
    comp = Completion(day("2019-09-11"), cite)
    amazon = CurrentEntry(OvertureId("8ff53e1e"), "financial-district", "Amazon", "current", Metres(71.5), comp, (pub, med, p98))
    base = {"financial-district": {OvertureId("8ff53e1e"): Metres(71.5)}}

    # confidence of a rung
    assert set(CONFIDENCE_OF_RUNG) == {"published", "floors", "ob25d", "ob25d-unverified", "fill"} and set(CONFIDENCE_OF_RUNG.values()) <= set(CONFIDENCES)
    a = assess_baseline({"hSource": "ob25d", "h": 12.0, "hb": [0.8, 14.1]})
    assert (a.confidence, a.uncertainty.kind, a.uncertainty.lo, a.uncertainty.hi, a.observed, a.basis, a.flags) == ("modelled", "pooled-band", 0.8, 14.1, epoch, None, ())
    assert assess_baseline({"hSource": "floors", "h": 60.0}, 15).uncertainty.hi == 67.5 and assess_baseline({"hSource": "fill", "h": 2.5}).confidence == "placeholder"
    _refuses(lambda: assess_baseline({"hSource": "3dbag-p70", "h": 5.0}), "not a Hyderabad rung")

    # derive: Amazon
    r = derive(amazon, T)
    assert (r.confidence, r.h, r.conflict, [(f.kind, f.state) for f in r.flags], r.corroborating == (p98,)) == ("documented", 86.0, None, [("aggregation", "supported")], True), r
    assert admission(amazon, T, base)[1] == [] and admission(replace(amazon, status="candidate"), T, {})[1] == []
    r = derive(replace(amazon, observations=(pub, med)), T)
    assert r.conflict is not None and "ob25d-median" in r.conflict and "disagrees" in r.conflict
    assert any("conflict" in p for p in admission(replace(amazon, observations=(pub, med)), T, base)[1])
    # a lead is never a basis
    for o in (replace(pub, refers="permitted-max"), obs("gedi-l2a-rh98", 90, "gedi-l2a", "roof"), obs("floor-count", 15, "declared-web", "floors-above-ground", day("2019-09-11"),
                                                                                                    Citation("https://example.org/a", "15 floors", d("2026-12-19")))):
        assert derive(replace(amazon, observations=(o, med)), T).conflict == "no measured or documented basis", o
    assert derive(replace(amazon, observations=(replace(pub, correspondence="part-of"),)), T).conflict == "no measured or documented basis"
    # every eligible observation is held against the basis, the same class too
    pub2 = replace(pub, value=120, citation=replace(cite, quote="120-metre tall tower"))
    r = derive(replace(amazon, observations=(pub, pub2)), T)
    assert r.conflict is not None and "disagrees" in r.conflict, r
    assert derive(replace(amazon, observations=(pub, replace(pub2, value=87, citation=replace(cite, quote="87-metre tall tower")))), T).conflict is None
    laser70 = obs("icesat2-atl03-roof", 70, "icesat2-atl03-v007", "roof", day("2020-01-01"), None, ICE[0])
    laser100 = replace(laser70, value=100, observed=day("2020-02-01"))
    r = derive(replace(amazon, observations=(laser70, laser100)), T, {ICE[0]: ICE[1]})
    assert r.conflict is not None and "disagrees" in r.conflict, r
    # the tolerance is the LARGER of 3 m and 5 %, not the smaller
    assert agree_m(100, 96) == 5.0 and agree_m(10, 10) == 3.0 and agree_m(60, 100) == 5.0
    assert derive(replace(amazon, observations=(pub, replace(pub, value=90, citation=replace(cite, quote="90-metre tall tower")), obs("ob25d-p98", 90))), T).conflict is None
    # a basis that predates the completion it belongs to is a conflict
    r = derive(replace(amazon, completion=Completion(day("2020-01-01"), cite)), T)
    assert r.conflict is not None and "predates the completion" in r.conflict, r
    # absurd values are refused at load and at the gate
    def raw(value: float, refers: str = "roof") -> dict[str, Any]:
        return {"source": "declared-web", "method": "published-height", "value": value, "refers": refers, "correspondence": "exact", "citation": None,
                "observed": {"start": "2019-09-11", "end": "2019-09-11", "precision": "day"}, "uncertainty": {"kind": "none", "lo": None, "hi": None, "basis": "x"}}
    for bad_value in (float("nan"), float("inf"), float("-inf"), 0.0, -5.0, 600.5, 1e9):
        _refuses(lambda v=bad_value: _observation(raw(v), "o"), "")                                             # type: ignore[misc]
        assert gate(replace(pub, value=bad_value), T) is not None, bad_value
    for bad_floors in (0, 201, 12.5, -3):
        _refuses(lambda v=bad_floors: _observation(raw(v, "floors-above-ground"), "o"), "floor count")           # type: ignore[misc]
    assert _observation(raw(600.0), "o").value == 600.0 and _observation(raw(200, "floors-above-ground"), "o").value == 200
    _refuses(lambda: _observation({**raw(80.0), "uncertainty": {"kind": "instrument", "lo": float("nan"), "hi": 90.0, "basis": "x"}}, "o"), "not a finite number")
    # date mismatch: a 2024 completion explains a model that is 30 m lower
    late = CurrentEntry(OvertureId("x"), "financial-district", "Late", "current", Metres(60), Completion(day("2024-03-01"), cite),
                        (replace(pub, value=90, observed=day("2024-06-01"), citation=replace(cite, quote="90-metre tall tower")), obs("ob25d-median", 60), obs("ob25d-p98", 60)))
    r = derive(late, T)
    assert r.conflict is None and [(f.kind, f.state) for f in r.flags] == [("date-mismatch", "supported")], r
    assert admission(late, T, {"financial-district": {OvertureId("x"): Metres(60)}})[1] == []
    # ... but never one that is HIGHER than the record: a 40 m record made after the epoch against a 2023 reading of 90 m conflicts
    low = replace(late, observations=(replace(late.observations[0], value=40, citation=replace(cite, quote="40-metre tall tower")), obs("ob25d-median", 90), obs("ob25d-p98", 90)))
    r = derive(low, T)
    assert r.conflict is not None and "disagrees" in r.conflict, r
    # saturation: basis 105 over a 96 m plateau, built before the epoch
    sat = replace(late, completion=Completion(day("2019-01-01"), cite), observations=(replace(late.observations[0], value=105, observed=day("2020-01-01"),
                  citation=replace(cite, quote="105-metre tall tower")), obs("ob25d-median", 90), obs("ob25d-p98", 96)))
    assert [(f.kind, f.state) for f in derive(sat, T).flags] == [("saturation", "supported")] and derive(sat, T).conflict is None
    assert derive(replace(sat, completion=Completion(DateSpan(d("2023-01-01"), d("2024-01-01"), "year"), cite)), T).flags[-1] == Flag(
        "date-mismatch", "suspected", derive(replace(sat, completion=Completion(DateSpan(d("2023-01-01"), d("2024-01-01"), "year"), cite)), T).flags[-1].basis)
    # a measured basis ranks above a declared one; one that disagrees with it and is unexplained is a conflict
    laser = obs("icesat2-atl03-roof", 70, "icesat2-atl03-v007", "roof", day("2020-01-01"), None, ICE[0])
    assert derive(replace(amazon, observations=(pub, laser)), T, {ICE[0]: ICE[1]}).basis == laser
    assert derive(replace(amazon, observations=(pub, laser)), T).basis == pub          # no sha: the gate refuses the laser value
    # admission refusals
    assert any("baselineH" in p for p in admission(replace(amazon, baseline_h=Metres(70)), T, base)[1])
    assert any("not in the" in p for p in admission(amazon, T, {"financial-district": {}})[1]) and any("no completion" in p for p in admission(replace(amazon, completion=None), T, base)[1])
    assert any("osm-tags" in p for p in admission(replace(amazon, observations=(*amazon.observations, obs("published-height", 90, "osm-tags", "roof", day("2020-01-01"), cite))), T, base)[1])
    assert admission(replace(amazon, observations=(med,)), T, base)[1] and admission(replace(amazon, observations=(pub,)), T, base)[1] == []

    # gate: the seven refusals, in order
    good = replace(pub)
    assert gate(good, T) is None
    checks = {"not in the registry": obs("published-height", 86, "nope"), "forbids use": obs("ob25d-median", 70, "nc-source"),
              "finer than": obs("ob25d-median", 70, "fine-source"), "legal review requested": obs("published-height", 86, "osm-tags", "roof", day("2020-01-01"), cite),
              "needs a citation": replace(pub, citation=None), "does not state": replace(pub, value=85, citation=cite),
              "refusal list": replace(pub, citation=replace(cite, url="https://www.skyscrapercenter.com/building/amazon/1"))}
    for needle, o in checks.items():
        why = gate(o, T)
        assert why is not None and needle in why, (needle, why)
    assert "listing" in (gate(replace(pub, citation=replace(cite, url="https://www.squareyards.com/x")), T) or "")
    assert "https" in (gate(replace(pub, citation=replace(cite, url="http://www.ndtv.com/x")), T) or "")
    assert "web.archive.org" in (gate(replace(pub, citation=replace(cite, archive_url="https://example.org/a")), T) or "")
    assert gate(obs("gedi-l2a-rh98", 90, "gedi-l2a", "roof"), T) is not None
    # grandfathered by sha, and only by sha
    ice = obs("icesat2-atl03-roof", 70, "icesat2-atl03-v007", "roof", day("2020-01-01"), None, ICE[0])
    assert gate(ice, T, artefact_sha=ICE[1]) is None
    assert "grandfathered" in (gate(ice, T, artefact_sha="cd" * 32) or "") and gate(ice, T) is not None
    assert gate(replace(ice, artefact="data/cities/hyderabad/icesat2-new.json"), T, artefact_sha=ICE[1]) is not None
    T2 = {**T, SourceId("icesat2-atl03-v007"): replace(T[SourceId("icesat2-atl03-v007")], legal_review="refused")}
    assert gate(ice, T2, artefact_sha=ICE[1]) is not None
    # a floor count is checked with its parts
    fl = obs("floor-count", 15, "declared-web", "floors-above-ground", day("2019-09-11"),
             Citation("https://www.aboutamazon.in/x", "the first three floors are amenity floors, the remaining 12 floors are office floors", d("2026-12-07"), None, (3, 12)))
    assert gate(fl, T) is None and gate(replace(fl, value=16), T) is not None and gate(replace(fl, citation=replace(fl.citation or cite, quote_parts=(3, 11))), T) is not None

    # municipal
    def rec(**kw: Any) -> MunicipalRecord:
        base_rec = MunicipalRecord(RecordId("mun-0001"), "hyderabad", "building-permit", "GHMC", "TEST-ONLY-0001", d("2025-01-10"), None, (OvertureId("8ff53e1e"),),
                                   "Test Project A", Metres(120.0), "ground", "permitted-max", 30, "https://example.org/record", "public-portal", d("2026-12-19"),
                                   "none stated", "cleared", "synthetic fixture")
        return replace(base_rec, **kw)

    known = {"8ff53e1e"}
    ok = rec()
    assert validate_municipal([ok], known) == []
    planned = route(ok)
    assert planned == PlannedEntry(RecordId("mun-0001"), (OvertureId("8ff53e1e"),), "Test Project A", Metres(120.0), "ground", "permitted-max", d("2025-01-10"))
    assert route(rec(refers="unspecified")) is not None and (route(rec(refers="unspecified")) or planned).refers == "proposed"
    assert derive(replace(amazon, observations=(replace(pub, refers="permitted-max", value=120, citation=None, source=SourceId("municipal"), method="municipal-record",
                                                        artefact="municipal:mun-0001"), med)), T).conflict == "no measured or documented basis"   # a permit is never a basis
    bad = [
        ("malformed", rec(id=RecordId("m-1"))), ("not https", rec(url="http://x.org/a")), ("go together", rec(refers=None)),
        ("outside (0, 600]", rec(height_m=Metres(700.0))), ("outside 1..200", rec(floors_above_ground=300)), ("validUntil precedes", rec(valid_until=d("2024-01-01"))),
        ("retrieved precedes", rec(retrieved=d("2024-01-01"))), ("not in the baseline", rec(overture_ids=(OvertureId("zz"),))),
        ("counsel clears", rec(legal_review="requested")), ("cannot be as-built-roof", rec(refers="as-built-roof")), ("AMSL belongs", rec(datum="amsl")),
        ("notes holds personal data", rec(notes="call 90000 00000")), ("notes holds personal data", rec(notes="mail a.b@example.org")),
        ("projectName holds personal data", rec(project_name="Dr. Rao")), ("notes holds personal data", rec(notes="Shri Rao"))]
    for needle, m in bad:
        errs = validate_municipal([m], known)
        assert any(needle in e for e in errs), (needle, errs)
    assert validate_municipal([ok, rec()], known)
    # the personal-data screen: ISO dates and places named after a person pass; a phone anywhere (document number, URL query), a titled name and a spelt-out address do not
    assert validate_municipal([rec(notes="issued 2025-01-10", licence="CC BY 4.0, 2025-01-10", project_name="Dr Ambedkar Road"),
                               rec(id=RecordId("mun-0002"), project_name="Sri Sai Towers", document_number="TG-bPASS/2025/0100/0045")], known) == []
    for field, m in (("documentNumber", rec(document_number="+91 90000 00000")), ("url", rec(url="https://example.org/r?ph=9000000000")),
                     ("url", rec(url="https://example.org/r?ph=%2B91-90000-00000")), ("notes", rec(notes="MR. RAO")), ("notes", rec(notes="mr rao")),
                     ("notes", rec(notes="Smt.Lakshmi")), ("notes", rec(notes="a.b [at] example dot org")), ("notes", rec(notes="ab\uff20example.org")),
                     ("notes", rec(notes="call 040 2345 6789"))):
        assert any(f"{field} holds personal data" in e for e in validate_municipal([m], known)), (field, m)
    # a municipal artefact is the municipal record's alone: another source cannot borrow its exemption from the citation rule
    attack = obs("municipal-record", 140, "declared-web", "roof", day("2025-01-01"), None, "municipal:mun-9999")
    assert "needs a citation" in (gate(attack, T) or "") and "needs a citation" in (gate(replace(attack, method="published-height"), T) or "")
    errs = validate_municipal([ok], known, [replace(amazon, observations=(*amazon.observations, attack))])
    assert any("cannot cite a municipal record" in e for e in errs) and "municipal:mun-9999 cites no record" in errs, errs
    assert validate_municipal([rec(kind="aai-height-noc", datum="amsl")], known) == [] and validate_municipal([rec(kind="aai-height-noc")], known)
    assert validate_municipal([rec(height_m=None, refers=None)], known) == [] and route(rec(height_m=None, refers=None)) is None
    # an as-built record reaches CURRENT only through exactly one municipal observation
    occ = rec(kind="occupancy-certificate", refers="as-built-roof", height_m=Metres(86.0))
    assert route(occ) is None and any("exactly one" in e for e in validate_municipal([occ], known))
    cite_obs = obs("municipal-record", 86, "municipal", "roof", day("2024-01-01"), None, "municipal:mun-0001")
    cit = replace(amazon, observations=(*amazon.observations, cite_obs))
    assert validate_municipal([occ], known, [cit]) == [] and validate_municipal([ok], known, [cit]) and validate_municipal([], known, [cit]) == ["municipal:mun-0001 cites no record"]
    assert gate(cite_obs, T) is None and gate(replace(cite_obs, source=SourceId("municipal-requested")), T) is not None

    # loaders refuse unknown keys; the real registry loads
    _refuses(lambda: _keys({"a": 1, "b": 2}, "t", ("a",)), "unknown keys")
    _refuses(lambda: _keys({}, "t", ("a",)), "missing keys")
    _refuses(lambda: _observation({"source": "x"}, "o"), "missing keys")
    _refuses(lambda: _date("2026-13-01", "d"), "month")
    _refuses(lambda: _citation({"url": "https://x", "quote": "q", "retrieved": "2026-12-19", "extra": 1}, "c"), "unknown keys")
    _refuses(lambda: _municipal({k: None for k in (*_MUN_KEYS, "phone")}, "m"), "unknown keys")
    hd = os.path.join(ROOT, HEIGHTS_DIR)
    real = load_terms(os.path.join(hd, "source-terms.json"))
    assert len(load_municipal(os.path.join(hd, "municipal-records.json"))) == 0
    cur = load_current(os.path.join(hd, "current.json"))
    live = {p: sha256_file(os.path.join(ROOT, p)) for t in real.values() for p, _ in t.grandfathered}
    assert [(e.overture_id, derive(e, real, live).confidence) for e in cur] == [(OvertureId("8ff53e1e-674b-4e7b-a7a7-2cf27132a41e"), "documented")]
    ice_real = replace(ice, source=SourceId("icesat2-atl03-v007"))
    assert gate(ice_real, real, artefact_sha=live[ICE[0]]) is None and gate(ice_real, real, artefact_sha="00" * 32) is not None
    print(f"ok: _heights_evidence self-test ({len(checks)} gate refusals, {len(bad)} municipal refusals)")


if __name__ == "__main__":
    self_test()
