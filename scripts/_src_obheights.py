"""Hyderabad building heights (P2b-2): Overture footprints + a five-rung heights ladder.

FOOTPRINTS are Overture Maps 2026-11-18.0 buildings, read from the sha-verified local archive (never S3: the release leaves the
bucket in January 2027) and clipped per area by CENTROID, simplified and sliver-dropped by `_src_3dbag._row`, exactly like Amsterdam.

THE LADDER. Each footprint takes the FIRST rung that applies (`HEIGHT_TIERS` is also the order of the file's `heightTiers` keys, which the
browser indexes):

  published         a published, as-built height of a completed building (landmark-heights v2 `published (high|medium)`, towers-audited
                    group "A published" at high/medium confidence). Filed / EC values are permitted maxima, not as-built: never used.
  floors            landmark-heights v2 `floors estimate (high|medium)`: floors above ground x a USE-BASED storey height (residential
                    3.3, office/IT 4.0, hospital/hotel 4.5 m), computed here, never the table's height and never a blanket ground
                    allowance (floors x 3.3 + 4). Any other use has no evidenced storey height: no floors rung.
  ob25d             Google Open Buildings 2.5D (2023) median over the footprint's positive band-2 pixels, up to 40.0 m. The pre-registered
                    ratio fit came out r = 1.0 (`height-rule.json`), so nothing is "corrected": h IS the raw median. `hb` is the 80 % band.
  ob25d-unverified  the same raw median above 40 m. OB is censored near 98 m, and nothing is verified there: no band.
  fill              no accepted OB median (under 20 % positive pixels, or off the tiles), or an accepted median below 2.5 m (rule L1 of
                    heights-PREREG Amendment A: under the shared fill height a median is not a usable building height): the shared 2.5 m.

OB MEDIAN is the research routine (`height-rule/fit_ratio.py::ob_stat`) reproduced pixel for pixel: band 2, a windowed read, `geometry_mask`
(not all-touched), nodata -99, accepted only if at least 20 % of the footprint's pixels are > 0. `height-rule/ob_stats.csv` is the PARITY
ORACLE: `build_area` compares every footprint id the csv knows and refuses on any difference. The two tiles are one 0.5 m grid side by side;
a footprint that straddles their seam reads both.

CROSS-CHECK. `hCheck` is UT-GLOBUS's height of the polygon covering at least 50 % of the footprint (clipped to [0, 150] m), never blended
into `h`; `flag` is |h - hCheck| > `_city.DISAGREE_M`. The Open Buildings max > 1.5 x median check is INTERNAL QA: per-area counts in the file's
`qa`, never per building, never displayed.

WORDING. `height_note` is assembled from HEIGHTS-STATEMENT.md sentences only (Amendment 1's scope sentence for the file's own area).
"""
from __future__ import annotations

import csv
import hashlib
import json
import math
import os
import re
import sqlite3
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, replace
from typing import Any, Final, Literal, NamedTuple, TypedDict, cast, get_args
from urllib.parse import parse_qs, urlparse

import duckdb
import numpy as np
import numpy.typing as npt
import rasterio
import shapely
from pyproj import Transformer
from rasterio.features import geometry_mask
from rasterio.transform import from_origin
from rasterio.windows import Window
from shapely.geometry import GeometryCollection, MultiPolygon, Polygon
from shapely.geometry.base import BaseGeometry
from shapely.strtree import STRtree

import _city
import _src_3dbag as bag
from _city import Area, CityBuilding, CityBuildingsFile, HRef, Metres

Rung = Literal["published", "floors", "ob25d", "ob25d-unverified", "fill"]
#: The rungs in ladder order = the key order of `heightTiers`.
HEIGHT_TIERS: Final[tuple[Rung, ...]] = get_args(Rung)
F32 = npt.NDArray[np.float32]

OB_RES_M: Final = 0.5
OB_NODATA: Final = -99.0
#: A footprint's OB median is accepted only when this share of its pixels is > 0 (the pre-registered rule).
MIN_POS_FRAC: Final = 0.20
#: A UT-GLOBUS polygon must cover at least this share of the footprint to be its match (the ICESat-2 study's rule).
UTGLOBUS_MIN_SHARE: Final = 0.5
UTGLOBUS_CLIP_M: Final = (0.0, 150.0)
#: Metres of raster read beyond the square, so a footprint just inside the edge needs no second read.
RASTER_PAD_M: Final = 300.0
OB_FORBIDDEN_NAMES: Final = ("Vasavi GP Trends", "Phoenix Centaurus", "Prestige High Fields Tower 9", "Prestige High Fields Tower 10",
                             "Qualcomm Commerzone")                    # HEIGHTS-STATEMENT forbidden claim 8

# ── completion gate (HEIGHTS-STATEMENT Amendment 5: heights as in 2023, never raised to a planned height) ──
StatusConfidence = Literal["high", "medium", "low"]
StatusRefusal = Literal["not_built", "status_low", "built_after_2023", "completion_undated", "status_before_completion",
                        "completed_2023_unproven"]
#: Why a row that passes the completion gate still gives no value: its height or floor count rests on OpenStreetMap / a listing (the
#: wave-2 `listing_osm` class, applied to the v1 table too), or on an environmental-clearance filing (a permit, never as-built).
ValueRefusal = Literal["listing_osm", "ec_filing"]
#: The Open Buildings 2.5D Temporal epoch the shipped heights describe (layer `3bcbc_2023_06_30`): a 2023 completion must be by its month.
STATUS_EPOCH_YEAR: Final = 2023
EPOCH_MONTH: Final = 6
#: Confidence of a status by the class of the source stating it. Listings and OSM are low (wave-2 heights/REPORT.md rule 9; My Home
#: Tarkshya's "Ready to Occupy" was an unopened listing snippet), as is no source; a public record is high; any other class is medium.
STATUS_CONF_BY_SOURCE: Final[dict[str, StatusConfidence]] = {"listing": "low", "osm": "low", "": "low", "government": "high", "rera": "high"}
#: Listing hosts among the tables' urls (v1 has no source-type column, so its status source class is read from the url host).
LISTING_HOSTS: Final = ("houssed.com", "squareyards.com", "roofandfloor.com", "99acres.com", "magicbricks.com", "housing.com",
                        "nobroker.in", "myhq.in", "housiey.com", "gharpe.com", "hotels.com")
#: A v1 floor count read from OpenStreetMap or a listing (Q-City's "2 blocks (OSM levels 10)").
V1_FLOORS_OSM_RE: Final = re.compile(r"\bOSM\b|openstreetmap|building:levels|\blisting\b", re.IGNORECASE)
#: A value cited to an environmental-clearance filing: a bracketed EC / EAC / SEIAA / PARIVESH citation ("[EC Form-1 p.19]") or a
#: "SOURCE: SEIAA ..." note, or a url on the clearance portals. "EC not found online" is no citation and does not match.
EC_CITE_RE: Final = re.compile(r"\[(?:EC|EAC|SEIAA|PARIVESH)\b[^\]]*\]|SOURCE:\s*(?:SEIAA|PARIVESH|EC\b)", re.IGNORECASE)
EC_HOSTS: Final = ("environmentclearance.nic.in", "parivesh.nic.in")
#: A proposed / expected completion stated in a row's text; the date is read from the few characters after the phrase.
EXPECTED_RE: Final = re.compile(r"(?:proposed|expected|scheduled|target(?:ed)?)\s+completion(?:\s+date)?|completion\s+(?:is\s+)?(?:expected|due|scheduled)"
                                r"|expected\s+to\s+be\s+completed|\brest\s+by\b", re.IGNORECASE)
_MONTHS: Final = ("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")
#: (year, month, day); 0 = not stated.
Day = tuple[int, int, int]


def _date(cell: str) -> Day | None:
    """The first date in a cell: ISO "2018-11-27" / "2023-05", "14 Apr 2020" / "Dec 2020", or a bare year."""
    if m := re.search(r"\b((?:19|20)\d{2})-(\d{1,2})(?:-(\d{1,2}))?\b", cell):
        return int(m[1]), int(m[2]), int(m[3] or 0)
    if m := re.search(r"\b(?:(\d{1,2})\s+)?(" + "|".join(_MONTHS) + r")[a-z]*\.?,?\s+((?:19|20)\d{2})\b", cell, re.IGNORECASE):
        return int(m[3]), _MONTHS.index(m[2].lower()) + 1, int(m[1] or 0)
    if m := re.search(r"\b(?:19|20)\d{2}\b", cell):
        return int(m.group()), 0, 0
    return None


def _before(a: Day, b: Day) -> bool:
    """`a` is provably earlier than `b`, compared at the precision both state."""
    k = next((i for i in range(3) if a[i] == 0 or b[i] == 0), 3)
    return k > 0 and a[:k] < b[:k]


def expected_completion(text: str) -> Day | None:
    """The first proposed / expected completion date a row states ("proposed completion 14 Apr 2020", "rest by 2016")."""
    for m in EXPECTED_RE.finditer(text):
        if (d := _date(text[m.end():m.end() + 25])) is not None:
            return d
    return None


@dataclass(frozen=True, slots=True)
class StatusEvidence:
    """What a row says of its building's state. An anchor applies only when the row says built, its status source is medium or better,
    nothing in the row puts completion after the 2023 epoch, and something in it puts completion BY the epoch: a completion year < 2023
    (2023 itself only with a month <= June, a built status dated by June 2023, or a second dated non-Wikipedia source: the layer is dated
    30 June 2023), a built status dated (`status_as_of`) by June 2023 (a bare 2023 refuses) and not before a completion the row itself calls proposed or
    expected (S1: Sohini's 2018 record against its proposed 2020), or an explicit post_2023_epoch "no". No such evidence is refused:
    the footprint falls to the Open Buildings rungs."""
    built: bool
    confidence: StatusConfidence
    completion_year: int | None
    post_epoch: bool | None                 # the row's post_2023_epoch: "yes" True, "no" False, unstated None
    status_date: Day | None = None          # the date the built status was stated (`status_as_of`)
    completion_month: int = 0               # the month of a 2023 completion, 0 unstated
    expected: Day | None = None             # a proposed / expected completion the row states
    dated_source: bool = False              # a second dated non-Wikipedia source puts completion by June 2023 (anchor-overrides.json)

    def refusal(self) -> StatusRefusal | None:
        if not self.built:
            return "not_built"
        if self.confidence == "low":
            return "status_low"
        if self.post_epoch or (self.completion_year is not None and self.completion_year > STATUS_EPOCH_YEAR):
            return "built_after_2023"
        by_june = self.status_date is not None and self.status_date[0] <= STATUS_EPOCH_YEAR and \
            (self.status_date[0] < STATUS_EPOCH_YEAR or 0 < self.status_date[1] <= EPOCH_MONTH)
        if self.completion_year is not None:
            if self.completion_year == STATUS_EPOCH_YEAR and not (0 < self.completion_month <= EPOCH_MONTH or by_june or self.dated_source):
                return "completed_2023_unproven"
            return None
        if self.post_epoch is False:
            return None
        if by_june:                         # S-3 (Fable re-check): dated on or before 30 June 2023; a bare "2023" is no date
            assert self.status_date is not None
            return "status_before_completion" if self.expected is not None and _before(self.status_date, self.expected) else None
        return "completion_undated"


def _year(cell: str) -> int | None:
    m = re.search(r"\b(?:19|20)\d{2}\b", cell)
    return int(m.group()) if m else None


def _on(host: str, hosts: Sequence[str]) -> bool:
    return any(host == h or host.endswith("." + h) for h in hosts)


def url_source_class(cell: str) -> str:
    """The best status-source class among a cell's urls: "other" (anything not a listing or OSM) > "listing" > "osm" > "" (no url)."""
    hosts = [(urlparse(u).hostname or "").lower() for u in re.split(r"[;\s]+", cell.strip()) if u.startswith("http")]
    classes = {"osm" if _on(h, ("openstreetmap.org",)) else "listing" if _on(h, LISTING_HOSTS) else "other" for h in hosts}
    return next((c for c in ("other", "listing", "osm") if c in classes), "")


def status_conf(source_class: str) -> StatusConfidence:
    return STATUS_CONF_BY_SOURCE.get(source_class.strip().lower(), "medium")


def status_of_row(row: dict[str, str], dated_source: bool = False) -> StatusEvidence:
    """A landmark-table row (v1 or wave 2): `build_status`, `status_as_of`, `completion_year` (with its month, if stated),
    `post_2023_epoch`, and a proposed / expected completion stated in `notes`, `status_note` or `quote`; the status source class is the
    row's `source_type` where the table has one (wave 2), else read from `source_url` (v1)."""
    src = row["source_type"] if "source_type" in row else url_source_class(row["source_url"])
    epoch = row["post_2023_epoch"].strip().lower()
    done = _date(row["completion_year"])
    text = " ".join(row.get(k, "") for k in ("notes", "status_note", "quote"))
    return StatusEvidence(row["build_status"].strip() == "built", status_conf(src), _year(row["completion_year"]),
                          True if epoch == "yes" else False if epoch == "no" else None, _date(row["status_as_of"]),
                          done[1] if done is not None else 0, expected_completion(text), dated_source)


def value_refusal(row: dict[str, str], v1: bool) -> ValueRefusal | None:
    """Why a row's value cannot ship although its building is dated: an EC filing behind it (any table), or, in v1 (no `source_type`),
    a floor count read from OpenStreetMap or a listing."""
    hosts = [(urlparse(u).hostname or "").lower() for u in re.split(r"[;\s]+", row["source_url"]) if u.startswith("http")]
    if EC_CITE_RE.search(row.get("notes", "")) or any(_on(h, EC_HOSTS) for h in hosts):
        return "ec_filing"
    if v1 and row["best_height_basis"].startswith("floors") and V1_FLOORS_OSM_RE.search(row.get("floors", "")):
        return "listing_osm"
    return None


#: A floors anchor whose count is project-wide (one figure for several blocks) or a midpoint of a range: the card says "Floors ≈".
APPROX_RE: Final = re.compile(r"\bproject-wide\b|\bnot block-specific\b|\bdoes not say which block\b", re.IGNORECASE)


def floors_approx(row: dict[str, str]) -> bool:
    return bool(APPROX_RE.search(row.get("notes", ""))) or row.get("floors_flag", "").startswith("RANGE")


def status_of_tower(row: dict[str, str]) -> StatusEvidence:
    """A towers-audited row: `status` exactly "completed", its audited confidence, its `year` (the table has no status date or epoch flag,
    so a completed row with no year is undated)."""
    conf = row["confidence_audited"]
    return StatusEvidence(row["status"] == "completed", cast(StatusConfidence, conf) if conf in get_args(StatusConfidence) else "low",
                          _year(row["year"]), None)

#: Rule L1 (heights-PREREG Amendment A): an accepted OB median below this is not a building height and takes the fill rung. It is the
#: pre-existing fill height, chosen before any count; a median of exactly 2.5 m stays ob25d.
OB_VALIDITY_FLOOR_M: Final = _city.FILL_HEIGHT_M

#: sha256 of every input, by file name. Verified before the first read; a mismatch refuses.
SHA256: Final[dict[str, str]] = {
    "overture-2026-11-18.0-buildings.parquet": "7c051a96daa928328a11ab16707a1d930ca70d91d95cdd065eb9fd8ecc9936b6",
    "tile_8qaURWYP6Fk.tif": "24031126a8749c90221ff4abb4516c280850b02b00911b7fa6e596f31845a799",
    "tile_0PX-jEEaiBo.tif": "cd47a9f567e06a22a3764819d5e25130f72bc5a070ea3e465a0283a518f31cd6",
    "Hyderabad.gpkg": "eb5c7e38803d3e1fbc3bba707d260dd5362b7487ffb6f5b56c53c6b769b74c2c",
    "landmark-heights-all-nocomment.csv": "5cbde22dca5c201a85ec35e832acec48937620a812df4dbcfb2883efb493bd9c",
    "towers-audited.csv": "dc00cbe9a38fd398fe817df197041b224a822e7d9955e76c36f462e9e7bffe5c",
    "height-rule.json": "20a8585285d782f16825b8aa15bba19b8285112b2922a797b5f6d691f05c10c9",
    "ob_stats.csv": "7032290f0d314267351f4dd4dd28d88da42074ef8a25e538880648e6efcfbfe8"}

#: HEIGHTS-STATEMENT.md sentences (2026-12-05, with Amendments 1 and 2 of 2026-12-06 and Amendment 6 of 2026-12-07), verbatim. The first area is named "Jubilee Hills" in
#: sentence text and its id is `jubilee-hills` (founder D5). Amendment 1's scope sentence is one sentence per area.
_PRIMARY: Final = (
    "Building heights from Google Open Buildings 2.5D (2023) were checked against NASA ICESat-2 laser returns on 127 buildings (116 in "
    "Jubilee Hills and HITEC City-Madhapur, 11 in Gachibowli-IIIT). For buildings under about 40 m the median difference is about 3 m, "
    "three quarters are within 5 m, and the dataset reads slightly low, by about 1 m. The dataset cannot show heights above about 98 m.")
_SCOPE: Final[dict[str, str]] = {
    "jubilee-hills": "The laser check is conclusive for Jubilee Hills (61 buildings under 40 m; 52 with ground measured without bridging "
                       "over gaps).",
    "hitec-madhapur": "For HITEC City-Madhapur there are not yet enough laser crossings once long bridged ground gaps are excluded "
                      "(23 buildings under 40 m).",
    "gachibowli-iiit": "The Gachibowli-IIIT area had too few laser crossings (9 without bridged ground, 11 in all) to be assessed.",
    # Wave 2: the deciding (gap-capped) run of next-areas/wave2/icesat2/RESULT.md judged none of the five squares (n under 40 m: 3, 22,
    # 5, 19, 22; statistics withheld below 30). HEIGHTS-STATEMENT "Amendment 4 (wave 2)" (2026-12-06) adopts them verbatim.
    "moosapet-erragadda": "The Moosapet–Erragadda area had too few laser crossings (3 buildings under 40 m without bridged ground) to be "
                          "assessed.",
    "ameerpet-punjagutta": "For Ameerpet–Punjagutta there are not yet enough laser crossings once long bridged ground gaps are excluded "
                           "(22 buildings under 40 m).",
    "hussain-sagar": "The Hussain Sagar–Necklace Road area had too few laser crossings (5 buildings under 40 m without bridged ground) to "
                     "be assessed.",
    "kokapet-neopolis": "For Kokapet–Neopolis there are not yet enough laser crossings to assess (19 buildings under 40 m without bridged "
                        "ground).",
    "financial-district": "For Financial District–Nanakramguda there are not yet enough laser crossings to assess (22 buildings under 40 m "
                          "without bridged ground)."}
#: Amendment 2's towers sentence, shortened by Amendment 8 (7 Dec 2026): no tower ships on the published rung, so the clause "in the model,
#: towers above about 60-90 m take published heights where we have them" is gone. Restore it only when a tower ships published or floors.
_TOWERS: Final = "For towers, Open Buildings 2.5D under-reads and tops out near 98 m."
_LANDMARKS: Final = (
    "Landmark heights are a best estimate from a stated ladder: published value, floor count times a use-based storey height, then the Open "
    "Buildings median. They are not individually laser-verified.")
_AS_MEASURED: Final = (                                  # Amendment 5 (founder D-wave2): one sentence, ALL areas, after the statement
    "Heights are as measured in 2023; buildings under construction then are shown at the height they had reached.")
_UTGLOBUS_STATEMENT: Final = (
    "UT-GLOBUS heights are less reliable than Open Buildings 2.5D: 34 of the 130 laser-checked buildings had no match, and the values are much "
    "more scattered in HITEC City (mean absolute error 15 m against 5.6 m).")
SOURCE: Final = ("Footprints: Overture Maps buildings 2026-11-18.0 (OpenStreetMap contributors, ODbL 1.0). Heights: published values and floor "
                 "counts from the landmark tables, otherwise the Google Open Buildings 2.5D Temporal (2023) median over each footprint (Google offers it "
                 "under CC BY 4.0 or ODbL 1.0; used here under ODbL 1.0). "
                 "UT-GLOBUS (CC BY 4.0) is a cross-check only.")
HEIGHT_SOURCE: Final = ("published height, floor count times a use-based storey height, then the Open Buildings 2.5D (2023) median over the "
                        "footprint; the median is used as read")
CROSS_CHECK: Final = (f"UT-GLOBUS height of the polygon covering at least {UTGLOBUS_MIN_SHARE:.0%} of the footprint, clipped to "
                      f"{UTGLOBUS_CLIP_M[0]:g}-{UTGLOBUS_CLIP_M[1]:g} m, compared and never blended into h; a building is flagged where it differs "
                      f"from h by more than {float(_city.DISAGREE_M):g} m. {_UTGLOBUS_STATEMENT}")


def height_note(area_id: str) -> str:
    """The user-visible note for one area: HEIGHTS-STATEMENT sentences only (primary, this area's scope, towers, landmarks, then
    Amendment 5's measured-in-2023 sentence)."""
    return " ".join((_PRIMARY, _SCOPE[area_id], _TOWERS, _LANDMARKS, _AS_MEASURED))


# ── inputs ─────────────────────────────────────────────────────────────────

def _sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for block in iter(lambda: fh.read(1 << 22), b""):
            h.update(block)
    return h.hexdigest()


_VERIFIED: dict[str, str] = {}


def verify(path: str, pinned: dict[str, str] = SHA256) -> str:
    """The path, after its sha256 matched the pin for its file name (once per process). Refuses on a mismatch or an unpinned name."""
    real = os.path.realpath(path)
    name = os.path.basename(path)
    want = pinned.get(name)
    if want is None:
        raise SystemExit(f"{path}: no pinned sha256 for {name!r}")
    if real not in _VERIFIED:
        if not os.path.isfile(real):
            raise SystemExit(f"{path}: not staged")
        got = _sha256(real)
        if got != want:
            raise SystemExit(f"{path}: sha256 {got} != pinned {want}")
        _VERIFIED[real] = got
    return real


@dataclass(frozen=True, slots=True)
class HeightRule:
    """`height-rule.json` (the pre-registered fit, a committed copy of the research folder's rule.json)."""
    r: float
    band_lo: Metres
    band_hi: Metres
    fit_max_m: Metres
    max_median_flag: float


def load_rule(path: str, pinned: dict[str, str] = SHA256) -> HeightRule:
    with open(verify(path, pinned), encoding="utf-8") as fh:
        d = json.load(fh)
    rule = HeightRule(r=float(d["r"]), band_lo=Metres(float(d["band_lo"])), band_hi=Metres(float(d["band_hi"])),
                      fit_max_m=Metres(float(d["fit_max_m"])), max_median_flag=float(d["max_median_flag"]))
    if rule.r != 1.0:
        raise SystemExit(f"{path}: r = {rule.r}, but this build ships the raw median (r = 1.0); the rung names and the notes assume it")
    return rule


@dataclass(frozen=True, slots=True)
class Anchor:
    """A published or floors-based height for one footprint, with where it came from."""
    rung: Literal["published", "floors"]
    height_m: Metres
    ref: HRef
    #: the floor count behind a `floors` height (None on `published`), and the table's name for the building ("" if none)
    floors: float | None = None
    name: str = ""
    #: the recorded words of the cited source that state the shipped number ("" if the table has none), and the parts the number is
    #: the sum of when the source states it in parts (Amazon: 3 amenity + 12 office floors); `approx` a project-wide / midpoint count
    quote: str = ""
    quote_parts: tuple[int, ...] = ()
    approx: bool = False


def _num(v: str) -> float | None:
    try:
        x = float(v)
    except ValueError:
        return None
    return x if math.isfinite(x) and x > 0.0 else None


def _forbidden(name: str) -> bool:
    return any(f.lower() in name.lower() for f in OB_FORBIDDEN_NAMES)


# Founder licence decision E5 (6 Dec 2026): CTBUH may corroborate, never be the sole source of a shipped value.
CTBUH_HOSTS: Final = ("skyscrapercenter.com", "ctbuh.org")
#: Wikipedia pages whose heights are sourced to SkyscraperPage / the Skyscraper Center: CTBUH-derived, so refused as a sole source too.
CTBUH_DERIVED_WIKI: Final = frozenset({"List_of_tallest_buildings_in_Hyderabad"})


def _is_ctbuh(url: str) -> bool:
    u = urlparse(url)
    host = (u.hostname or "").lower()
    if any(host == h or host.endswith("." + h) for h in CTBUH_HOSTS):
        return True
    if host != "wikipedia.org" and not host.endswith(".wikipedia.org"):
        return False
    title = u.path.split("/wiki/", 1)[1] if u.path.startswith("/wiki/") else parse_qs(u.query).get("title", [""])[0]
    return title.replace(" ", "_") in CTBUH_DERIVED_WIKI


def primary_url(cell: str) -> str | None:
    """The source cell with its CTBUH urls removed, or None when CTBUH was the only source. A cell with no CTBUH url is returned as it is
    (an empty cell too: that is a missing source, which this rule does not judge); urls are separated by `;` or whitespace."""
    cell = cell.strip()
    urls = [u for u in re.split(r"[;\s]+", cell) if u]
    if not any(_is_ctbuh(u) for u in urls):
        return cell
    kept = [u for u in urls if not _is_ctbuh(u)]
    return "; ".join(kept) if kept else None


#: overture id -> None (a row dates the building complete by 2023) or the reason the completion gate refused its rows.
Gate = dict[str, StatusRefusal | None]


def _note(gate: Gate | None, oid: str, why: StatusRefusal | None) -> None:
    """Record one row's gate verdict: a pass is final; a refusal stands only while no row of the footprint has passed."""
    if gate is not None and (why is None or gate.get(oid, why) is not None):
        gate[oid] = why


def read_anchors(landmarks_csv: str, towers_csv: str, pinned: dict[str, str] = SHA256, refused: list[str] | None = None,
                 gate: Gate | None = None, dated: frozenset[str] = frozenset(),
                 value_refused: dict[str, ValueRefusal] | None = None) -> dict[str, Anchor]:
    """overture id -> its best published / floors height. Landmark rows win a tie with a towers row; a published height beats a floors one.

    Every kept row passes the completion gate (`StatusEvidence.refusal`, Amendment 5): `gate` (when given) maps each gated overture id to
    None when any of its rows passes the gate (dated complete by 2023), else to the reason the gate refused its last row. Kept: landmark rows with basis `published (high|medium` / `floors estimate (high|medium`;
    towers-audited rows of group "A published", used in the audited stats, footprint match ok, confidence high or medium, status exactly
    "completed", with no audit flag (the Lodha 153 m rows carry one: their cited page lacks the figure). Dropped: filed / EC values, the
    HEIGHTS-STATEMENT claim 8 names, rows with no Overture id or no positive height, floors rows whose use has no evidenced storey height
    (`floors_height`), and rows whose only source is CTBUH (skyscrapercenter.com, ctbuh.org, or Wikipedia's CTBUH-derived tallest-buildings
    list; licence decision E5): they fall to the next rung, and `refused` (when given) collects "table:overture id" for each CTBUH refusal.
    A row with a primary url beside a CTBUH one is kept and cites the primary url only. A floors row's height is `floors_height` of its
    `floors_above_ground` and `use_class`, never its `best_height_m` (which carries the table's +4 m residential ground allowance).
    `dated`: footprints a second dated source puts complete by June 2023 (`read_completion_sources`). A dated row whose value rests on
    OpenStreetMap, a listing or an EC filing (`value_refusal`) still dates the footprint but gives no value (`value_refused` collects it)."""
    found: list[tuple[int, int, str, Anchor]] = []
    with open(verify(landmarks_csv, pinned), encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            basis, oid = row["best_height_basis"], row["overture_id"].strip()
            rung: Literal["published", "floors"]
            if basis.startswith(("published (high", "published (medium")):
                rung = "published"
            elif basis.startswith(("floors estimate (high", "floors estimate (medium")):
                rung = "floors"
            else:
                continue
            fl = _num(row["floors_above_ground"])
            h = _num(row["best_height_m"]) if rung == "published" else None if fl is None else floors_height(fl, row["use_class"])
            if not oid or h is None or _forbidden(row["name"]):
                continue
            if (why := status_of_row(row, oid in dated).refusal()) is not None:
                _note(gate, oid, why)
                continue
            if (bad := value_refusal(row, v1=True)) is not None:
                _note(gate, oid, None)
                if value_refused is not None:
                    value_refused[oid] = bad
                continue
            url = primary_url(row["source_url"])
            if url is None:     # E5: a CTBUH-only row gives no value, and no completion date either (it is the same source)
                _note(gate, oid, "completion_undated")
                if refused is not None:
                    refused.append(f"landmark-heights-v2:{oid}")
                continue
            _note(gate, oid, None)
            found.append((HEIGHT_TIERS.index(rung), 0, oid, Anchor(rung, Metres(h), {"id": f"landmark-heights-v2:{oid}", "url": url},
                                                                    fl if rung == "floors" else None, row["name"].strip(),
                                                                    approx=rung == "floors" and floors_approx(row))))
    with open(verify(towers_csv, pinned), encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            oid = row["overture_id"].strip()
            h = _num(row["height_m_published"])
            if (row["stats_group_audited"] != "A published" or row["used_in_stats_audited"] != "yes" or row["footprint_match"] != "ok"
                    or row["confidence_audited"] not in ("high", "medium") or row["status"] != "completed" or row["audit_flag"].strip()
                    or not oid or h is None or _forbidden(row["name"])):
                continue
            if (why := status_of_tower(row).refusal()) is not None:
                _note(gate, oid, why)
                continue
            url = primary_url(row["source_url"])
            if url is None:
                _note(gate, oid, "completion_undated")
                if refused is not None:
                    refused.append(f"towers-audited:{oid}")
                continue
            _note(gate, oid, None)
            found.append((0, 1, oid, Anchor("published", Metres(h), {"id": f"towers-audited:{oid}", "url": url}, None, row["name"].strip())))
    out: dict[str, Anchor] = {}
    for _, _, oid, a in sorted(found, key=lambda t: (t[0], t[1])):
        out.setdefault(oid, a)
    return out


Use = Literal["residential", "office/IT", "hospital/hotel"]
#: Storey height by use, with no ground allowance. Any other use (retail, campus, "other") has no evidenced storey height.
STOREY_M: Final[dict[Use, Metres]] = {"residential": Metres(3.3), "office/IT": Metres(4.0), "hospital/hotel": Metres(4.5)}


def floors_height(floors: float, use: str) -> Metres | None:
    """Floors above ground x the use's storey height (podium and stilt levels only as the source counts them in `floors`); None when the
    use has no evidenced storey height."""
    return Metres(round(floors * STOREY_M[use], 2)) if use in STOREY_M else None


OverrideTable = Literal["v1", "wave2"]


@dataclass(frozen=True, slots=True)
class UseOverride:
    """A floors anchor re-typed from a primary source (`data/cities/hyderabad/anchor-overrides.json`); the research csvs stay untouched.
    `was_m` None: the tables give the footprint no anchor (its only source was refused) and the primary source supplies the floor count.
    `was_rung` "published": a published height whose cited page does not state it, replaced by the floor count the page does state
    (field "rung"). `table` "wave2": applied after the wave-2 merge, in the wave-2 areas only. `quote_parts`: the parts the quote states
    the floor count in, summing to `floors`."""
    overture_id: str
    use: Use
    floors: int
    was_m: Metres | None
    source_url: str
    quote: str
    name: str = ""
    was_rung: Literal["published", "floors"] = "floors"
    table: OverrideTable = "v1"
    quote_parts: tuple[int, ...] = ()


def _overrides_doc(path: str) -> dict[str, Any]:
    with open(path, encoding="utf-8") as fh:
        return cast(dict[str, Any], json.load(fh))


def read_overrides(path: str) -> list[UseOverride]:
    out: list[UseOverride] = []
    for r in cast(list[dict[str, Any]], _overrides_doc(path)["overrides"]):
        if r["field"] not in ("use_class", "rung") or r["value"] not in get_args(Use) or (r["field"] == "rung") != (r.get("from") == "published"):
            raise SystemExit(f"anchor override {r['overtureId']}: unsupported {r['field']}={r['value']} from {r.get('from')}")
        was = None if r["wasM"] is None else Metres(float(r["wasM"]))
        parts = tuple(int(x) for x in r.get("quoteParts", ()))
        if parts and sum(parts) != int(r["floors"]):
            raise SystemExit(f"anchor override {r['overtureId']}: quoteParts {parts} do not sum to {r['floors']} floors")
        table = cast(OverrideTable, r.get("table", "v1"))
        if table not in get_args(OverrideTable):
            raise SystemExit(f"anchor override {r['overtureId']}: table {table!r}")
        out.append(UseOverride(r["overtureId"], cast(Use, r["value"]), int(r["floors"]), was, r["sourceUrl"], r["quote"], str(r.get("name", "")),
                               "published" if r["field"] == "rung" else "floors", table, parts))
    return out


@dataclass(frozen=True, slots=True)
class SourceQuote:
    """The words of a table row's cited page that state its number, recorded where the table has no quote column (v1)."""
    overture_id: str
    source_url: str
    quote: str


def read_quotes(path: str) -> dict[str, SourceQuote]:
    return {r["overtureId"]: SourceQuote(r["overtureId"], r["sourceUrl"], r["quote"])
            for r in cast(list[dict[str, Any]], _overrides_doc(path).get("quotes", []))}


def read_completion_sources(path: str) -> frozenset[str]:
    """Footprints a second, dated, non-Wikipedia source puts complete by June 2023 (S2), from `completionSources`: each entry is
    {overtureId, url, date "YYYY-MM-DD", quote}; a later date, a Wikipedia url or no quote refuses."""
    out: set[str] = set()
    for r in cast(list[dict[str, Any]], _overrides_doc(path).get("completionSources", [])):
        d = _date(str(r["date"]))
        host = (urlparse(str(r["url"])).hostname or "").lower()
        if d is None or 0 in d or d[:2] > (STATUS_EPOCH_YEAR, EPOCH_MONTH) or _on(host, ("wikipedia.org",)) or not str(r.get("quote", "")).strip():
            raise SystemExit(f"completion source {r['overtureId']}: needs a dated (by June 2023) non-Wikipedia url with a quote")
        out.add(str(r["overtureId"]))
    return frozenset(out)


def read_completion_quotes(path: str) -> frozenset[str]:
    """S-4 (Fable re-check): footprints whose completion by June 2023 a source states, from `completionQuotes`: each entry is {overtureIds,
    url, date (when the quoted words were true: "YYYY", "YYYY-MM" or "YYYY-MM-DD"), quote}. A date after June 2023 (or a bare 2023), a
    CTBUH url or an empty quote refuses."""
    out: set[str] = set()
    for r in cast(list[dict[str, Any]], _overrides_doc(path).get("completionQuotes", [])):
        d = _date(str(r["date"]))
        if d is None or d[:2] > (STATUS_EPOCH_YEAR, EPOCH_MONTH) or (d[0] == STATUS_EPOCH_YEAR and d[1] == 0) or _is_ctbuh(str(r["url"])) \
                or not str(r["url"]).startswith("https://") or not str(r.get("quote", "")).strip() or not r["overtureIds"]:
            raise SystemExit(f"completion quote {r.get('overtureIds')}: needs an https url (not CTBUH), a quote and a date by June 2023")
        out.update(str(i) for i in r["overtureIds"])
    return frozenset(out)


def require_completion(anchors: dict[str, Anchor], completed: frozenset[str], fell: list[str] | None = None) -> dict[str, Anchor]:
    """S-4: a cited (published / floors) anchor ships only with a recorded completion quote; otherwise the footprint falls to the
    satellite rung, and `fell` (when given) collects its id."""
    if fell is not None:
        fell.extend(sorted(k for k in anchors if k not in completed))
    return {k: a for k, a in anchors.items() if k in completed}


def attach_quotes(anchors: dict[str, Anchor], quotes: dict[str, SourceQuote]) -> dict[str, Anchor]:
    """Each anchor with no quote of its own takes the recorded one for its footprint; the record must cite one of the anchor's urls."""
    out = dict(anchors)
    for oid, q in quotes.items():
        a = out.get(oid)
        if a is None or a.quote:
            continue
        if q.source_url not in (u.strip() for u in re.split(r"[;\s]+", a.ref["url"]) if u.strip()):
            raise SystemExit(f"quote for {oid}: {q.source_url} is not a url the anchor cites ({a.ref['url']})")
        out[oid] = replace(a, quote=q.quote)
    return out


def apply_overrides(anchors: dict[str, Anchor], overrides: Sequence[UseOverride], gate: Gate | None = None,
                    unapplied: list[str] | None = None) -> dict[str, Anchor]:
    """Each override's footprint must hold an anchor of `was_rung` and exactly `was_m`, or no anchor when `was_m` is None (else refuse:
    the table moved under it); it becomes floors x the use's storey height, cited to the override's own source and quote. An override
    re-types a use or a rung, never a completion: on a footprint no other row anchors, it applies only when a table row dates the building
    complete by 2023 (`gate`, from `read_anchors`, says None); otherwise (refused, or no table row at all: undated) it is not applied, the
    footprint keeps the Open Buildings rungs, and `unapplied` (when given) collects "overture id: reason"."""
    out = dict(anchors)
    for o in overrides:
        a = out.get(o.overture_id)
        if a is None and gate is not None and (why := gate.get(o.overture_id, "completion_undated")) is not None:
            if unapplied is not None:
                unapplied.append(f"{o.overture_id}: {why}")
            continue
        if (a is not None or o.was_m is not None) and (a is None or a.rung != o.was_rung or a.height_m != o.was_m):
            raise SystemExit(f"anchor override {o.overture_id}: expected {'no anchor' if o.was_m is None else f'a {o.was_rung} anchor of {o.was_m} m'}, found {a}")
        h = floors_height(o.floors, o.use)
        assert h is not None
        out[o.overture_id] = Anchor("floors", h, {"id": f"anchor-overrides:{o.overture_id}", "url": o.source_url}, float(o.floors),
                                    o.name or (a.name if a is not None else ""), o.quote, o.quote_parts)
    return out


# ── wave 2 (additive: the three wave-1 areas never read any of this, so their files and `sourceSha256` do not move) ──

#: The wave-2 inputs, pinned like `SHA256`. The csvs are next-areas/wave2/heights/*.csv staged as `heights/wave2-<file>`; the tile is the
#: Open Buildings tile WAVE2-PLAN §5 fetched for Kokapet (sha256 as in data/MANIFEST.md).
SHA256_WAVE2: Final[dict[str, str]] = {
    "tile_f00yNfQ-CZo.tif": "97a0539929c8d50f838dc0b949c40c1b3a5f355d87a4d6f06028f6470c019397",
    "wave2-sanathnagar-moosapet.csv": "72233f5828b1065e4470a9a62f80d47f3a0946c014582a4795d87267266573f7",
    "wave2-ameerpet-punjagutta.csv": "00693efc7c181fd6da76885ac98e44d164d603787f5674d34e81c3b59843ef59",
    "wave2-hussainsagar-necklace.csv": "8993285878ed7152f0f6f048ec376fbcbbd0655618507e8a27350a31993ba686",
    "wave2-kokapet-neopolis.csv": "3d4697a8e0c584ac890283874c07c14925151c2a4ce09fe2218e6466a593badb",
    "wave2-financial-district.csv": "94065b68f6b526b92635d0d9756bda02ed69065444ba76e0838e07077e32b896"}
PINS_ALL: Final[dict[str, str]] = SHA256 | SHA256_WAVE2
WAVE2_CSVS: Final = tuple(n for n in SHA256_WAVE2 if n.endswith(".csv"))
#: Open Buildings tiles read per area. Every area reads the two held tiles, except Kokapet (WAVE2-PLAN §5: f00yNfQ-CZo + 0PX-jEEaiBo).
OB_TILES: Final = ("tile_0PX-jEEaiBo.tif", "tile_8qaURWYP6Fk.tif")
OB_TILES_BY_AREA: Final[dict[str, tuple[str, ...]]] = {"kokapet-neopolis": ("tile_0PX-jEEaiBo.tif", "tile_f00yNfQ-CZo.tif")}
#: heights/REPORT.md "Do NOT use" 7: matches judged unreliable that carry no `do_not_use` cell of their own.
WAVE2_UNRELIABLE: Final = ("Prestige Tranquil",)
#: Footprints the wave-2 tables call a non-building object and "not a footprint for the heights ladder": dropped, never extruded (the Buddha
#: statue on Gibraltar Rock, Hussain Sagar). The Ambedkar statue's footprint stays: its pedestal row is a base building, and it reads fill.
WAVE2_NOT_A_BUILDING: Final = frozenset({"e4ca15a1-153a-425a-a3b9-31276d99b48a"})
#: Licence decision E5 as wave 2 applies it (heights/REPORT.md rule 1): a Wikipedia tall-building LIST cites SkyscraperPage / Skyscraper
#: Center, so a value whose only source is such a list is CTBUH-derived and never ships.
WIKI_LIST_RE: Final = re.compile(r"wikipedia\.org/.*List_of_tallest", re.IGNORECASE)

Wave2Skip = Literal["do_not_use", "e5", "basis", "not_built", "status_low", "built_after_2023", "completion_undated", "status_before_completion",
                    "completed_2023_unproven", "lower_bound", "listing_osm", "ec_filing", "unlocated", "outside", "unreliable", "forbidden",
                    "no_height", "no_storey", "part_floor"]


def ob_tiles(area: Area) -> tuple[str, ...]:
    return OB_TILES_BY_AREA.get(area.id, OB_TILES)


def is_wave2(area: Area) -> bool:
    return area.id in _city.HYDERABAD_WAVE2


def wiki_list_only(url: str) -> bool:
    """True when every url in the cell is a Wikipedia tall-building list (E5 as wave 2 applies it)."""
    urls = [u for u in re.split(r"[;\s]+", url.strip()) if u]
    return bool(urls) and all(WIKI_LIST_RE.search(u) for u in urls)


def wave2_skip(row: dict[str, str]) -> Wave2Skip | None:
    """Why a wave-2 row gives no anchor, or None. Every `do_not_use` reason of heights/REPORT.md is honoured: a row with any
    `do_not_use` cell, a CTBUH/Wikipedia-list-derived value (`e5_db_derived`), a basis below high/medium published or floors (so low
    listing/OSM floors lose to the OB median), a lower-bound floor count, a listing/OSM source, a row the completion gate holds (not
    stated built, a low status source, completed after 2023, or no evidence of completion by 2023: Amendment 5), an unlocated row, a row outside its square, a match the report calls unreliable, and the HEIGHTS-STATEMENT claim 8 names."""
    basis = row["best_height_basis"]
    if row["do_not_use"].strip():
        return "do_not_use"
    if row["e5_db_derived"].strip():
        return "e5"
    if not basis.startswith(("published (high", "published (medium", "floors estimate (high", "floors estimate (medium")):
        return "basis"
    if row["floors_flag"].startswith("LOWER_BOUND"):
        return "lower_bound"
    if row["source_type"].strip().lower() in ("listing", "osm"):
        return "listing_osm"
    if (held := status_of_row(row).refusal()) is not None:              # the completion gate (Amendment 5)
        return held
    if (bad := value_refusal(row, v1=False)) is not None:               # an EC filing is a permit, never as-built
        return bad
    if not row["overture_id"].strip() or row["match_method"].startswith(("none", "no coordinat")):
        return "unlocated"
    if row["in_square"].startswith("no"):
        return "outside"
    if any(u.lower() in row["name"].lower() for u in WAVE2_UNRELIABLE):
        return "unreliable"
    if _forbidden(row["name"]):
        return "forbidden"
    if _num(row["best_height_m"]) is None:
        return "no_height"
    return None


def wave2_height(row: dict[str, str]) -> tuple[Literal["published", "floors"], Metres] | None:
    """The row's rung and height: a published value as read; a floors estimate as `floors_height` (floors above ground x the use's storey
    height, the shared rule of ccbc38e0, never the table's height and never a ground allowance). None: a use with no evidenced storey height."""
    if row["best_height_basis"].startswith("published"):
        h = _num(row["best_height_m"])
        assert h is not None
        return "published", Metres(h)
    fl = _num(row["floors_above_ground"])
    fh = None if fl is None else floors_height(fl, row["use_class"])
    return None if fh is None else ("floors", fh)


def read_wave2_anchors(paths: Sequence[str], pinned: dict[str, str] = PINS_ALL,
                       skipped: dict[str, list[str]] | None = None) -> dict[str, Anchor]:
    """overture id -> anchor from the wave-2 csvs. A group row (`;`-separated ids) anchors every id; published beats floors, then the
    first row read wins. `skipped` (when given) collects "<reason>" -> row names."""
    found: list[tuple[int, int, str, Anchor]] = []
    k = 0
    for path in paths:
        with open(verify(path, pinned), encoding="utf-8", newline="") as fh:
            for row in csv.DictReader(fh):
                why = wave2_skip(row)
                url = primary_url(row["source_url"]) if why is None else None
                if why is None and (url is None or wiki_list_only(url)):
                    why = "e5"
                if why is not None:
                    if skipped is not None:
                        skipped.setdefault(why, []).append(row["name"])
                    continue
                assert url is not None
                rh = wave2_height(row)
                if rh is None:
                    if skipped is not None:
                        skipped.setdefault("no_storey", []).append(row["name"])
                    continue
                rung, h = rh
                fl = _num(row["floors_above_ground"]) if rung == "floors" else None
                if rung == "floors" and (fl is None or not fl.is_integer()):
                    # a card states a whole floor count (QA M3); a part-floor estimate (Meenakshi Technova, 12.5) falls to the OB median
                    if skipped is not None:
                        skipped.setdefault("part_floor", []).append(row["name"])
                    continue
                for oid in (o.strip() for o in row["overture_id"].split(";") if o.strip()):
                    found.append((HEIGHT_TIERS.index(rung), k, oid, Anchor(rung, h, {"id": f"landmark-heights-wave2:{oid}", "url": url}, fl,
                                                                          row["name"].strip(), row["quote"].strip(),
                                                                          approx=rung == "floors" and floors_approx(row))))
                    k += 1
    out: dict[str, Anchor] = {}
    for _, _, oid, a in sorted(found, key=lambda t: (t[0], t[1])):
        out.setdefault(oid, a)
    return out


def anchors_for(area: Area, base: dict[str, Anchor], wave2: dict[str, Anchor]) -> dict[str, Anchor]:
    """The anchors an area reads. Wave 1: `base`, untouched. Wave 2: `base` without its Wikipedia-list-only values (E5 as wave 2 applies
    it: Prestige High Fields T1-T8 and One West sit in the Financial District square), then the wave-2 rows; on one footprint a
    published height beats a floors one, and at the same rung the base table (audited earlier) wins."""
    if not is_wave2(area):
        return base
    # ... and without a part-floor estimate (the card states a whole floor count; Microsoft Building 4, 6.5 floors, sits in the FD square)
    out = {k: a for k, a in base.items() if not wiki_list_only(a.ref["url"])
           and not (a.rung == "floors" and (a.floors is None or not float(a.floors).is_integer()))}
    for oid, a in wave2.items():
        cur = out.get(oid)
        if cur is None or (cur.rung == "floors" and a.rung == "published"):
            out[oid] = a
    return out


# ── Open Buildings 2.5D ────────────────────────────────────────────────────

@dataclass(frozen=True, slots=True)
class ObStat:
    """Median / max of band 2 over the footprint's positive pixels; `None` unless at least MIN_POS_FRAC of its pixels are > 0."""
    median_m: Metres | None
    max_m: Metres | None
    note: str

    @property
    def accepted(self) -> bool:
        return self.median_m is not None


class ObReader:
    """The Open Buildings 2.5D tiles as ONE 0.5 m grid (tiles are placed by their own bounds), read through windows only."""

    def __init__(self, paths: Sequence[str]) -> None:
        self._tiles = [rasterio.open(p) for p in paths]
        for t in self._tiles:
            if t.crs.to_epsg() != 32644 or t.res != (OB_RES_M, OB_RES_M) or t.nodata != OB_NODATA or t.count < 2:
                raise SystemExit(f"{t.name}: not an EPSG:32644 0.5 m tile with nodata {OB_NODATA:g} and a height band")
        self.x0 = min(t.bounds.left for t in self._tiles)
        self.y0 = max(t.bounds.top for t in self._tiles)
        self._cache: tuple[int, int, F32] | None = None

    def close(self) -> None:
        for t in self._tiles:
            t.close()

    def _offsets(self, t: rasterio.io.DatasetReader) -> tuple[int, int]:
        return round((t.bounds.left - self.x0) / OB_RES_M), round((self.y0 - t.bounds.top) / OB_RES_M)

    def _covered(self, c0: int, r0: int, w: int, h: int) -> bool:
        for t in self._tiles:
            tc0, tr0 = self._offsets(t)
            if max(c0, tc0) < min(c0 + w, tc0 + t.width) and max(r0, tr0) < min(r0 + h, tr0 + t.height):
                return True
        return False

    def _read(self, c0: int, r0: int, w: int, h: int) -> F32:
        arr = np.full((h, w), OB_NODATA, dtype=np.float32)
        for t in self._tiles:
            tc0, tr0 = self._offsets(t)
            a, b = max(c0, tc0), min(c0 + w, tc0 + t.width)
            ra, rb = max(r0, tr0), min(r0 + h, tr0 + t.height)
            if a < b and ra < rb:
                arr[ra - r0:rb - r0, a - c0:b - c0] = t.read(2, window=Window(a - tc0, ra - tr0, b - a, rb - ra))
        return arr

    def preload(self, box: tuple[float, float, float, float]) -> None:
        """Hold the window over an (minx, miny, maxx, maxy) box in memory; `stat` slices it and reads the tiles only outside it."""
        minx, miny, maxx, maxy = box
        c0, r0 = math.floor((minx - self.x0) / OB_RES_M), math.floor((self.y0 - maxy) / OB_RES_M)
        c1, r1 = math.ceil((maxx - self.x0) / OB_RES_M), math.ceil((self.y0 - miny) / OB_RES_M)
        self._cache = (c0, r0, self._read(c0, r0, c1 - c0, r1 - r0))

    def _window(self, c0: int, r0: int, w: int, h: int) -> F32:
        if self._cache is not None:
            cc, cr, arr = self._cache
            if cc <= c0 and cr <= r0 and c0 + w <= cc + arr.shape[1] and r0 + h <= cr + arr.shape[0]:
                return arr[r0 - cr:r0 - cr + h, c0 - cc:c0 - cc + w]
        return self._read(c0, r0, w, h)

    def stat(self, geom: BaseGeometry) -> ObStat:
        """`fit_ratio.py::ob_stat`: median/max of band 2 over pixels > 0 inside the footprint (not all-touched)."""
        minx, miny, maxx, maxy = geom.bounds
        c0, c1 = math.floor((minx - self.x0) / OB_RES_M), math.ceil((maxx - self.x0) / OB_RES_M)
        r0, r1 = math.floor((self.y0 - maxy) / OB_RES_M), math.ceil((self.y0 - miny) / OB_RES_M)
        w, h = c1 - c0, r1 - r0
        if w <= 0 or h <= 0:
            return ObStat(None, None, "empty window")
        if not self._covered(c0, r0, w, h):
            return ObStat(None, None, "outside tiles")
        arr = self._window(c0, r0, w, h)
        tf = from_origin(self.x0 + c0 * OB_RES_M, self.y0 - r0 * OB_RES_M, OB_RES_M, OB_RES_M)
        inside = geometry_mask([cast(Any, geom)], out_shape=(h, w), transform=tf, invert=True)
        v = arr[inside].astype(np.float64)
        if v.size == 0:
            return ObStat(None, None, "no pixels")
        pos = v[np.isfinite(v) & (v != OB_NODATA) & (v > 0)]
        frac = float(pos.size / v.size)
        if frac < MIN_POS_FRAC:
            return ObStat(None, None, f"positive fraction {frac:.2f} < {MIN_POS_FRAC}")
        return ObStat(Metres(float(np.median(pos))), Metres(float(pos.max())), "ok")


def max_over_median(ob: ObStat, rule: HeightRule) -> bool:
    """INTERNAL QA flag: the footprint's tallest pixel is more than `max_median_flag` x its median."""
    return ob.median_m is not None and ob.max_m is not None and ob.median_m > 0 and ob.max_m > rule.max_median_flag * ob.median_m


# ── the ladder ─────────────────────────────────────────────────────────────

class Height(NamedTuple):
    h: float
    rung: Rung
    hb: list[float] | None
    ref: HRef | None


def decide(rule: HeightRule, anchor: Anchor | None, ob: ObStat | None) -> Height:
    """The first rung that applies. `r` is 1.0 (asserted on load), so `h` is the median itself; the band is [h + lo, h + hi], low end >= 0."""
    # S-1 (Fable re-check): a floors anchor below the footprint's own satellite median used a storey height too low for that building
    # (Amazon's 15 x 4.0 = 60 m under a 71.5 m median); the satellite rung stands instead.
    below = anchor is not None and anchor.rung == "floors" and ob is not None and ob.median_m is not None and anchor.height_m < ob.median_m
    if anchor is not None and not below:
        return Height(float(anchor.height_m), anchor.rung, None, anchor.ref)
    if ob is not None and ob.median_m is not None and float(ob.median_m) >= float(OB_VALIDITY_FLOOR_M):
        h = rule.r * float(ob.median_m)
        if h <= float(rule.fit_max_m):
            return Height(h, "ob25d", [round(max(0.0, h + float(rule.band_lo)), 1), round(h + float(rule.band_hi), 1)], None)
        return Height(h, "ob25d-unverified", None, None)
    return Height(float(_city.FILL_HEIGHT_M), "fill", None, None)


# ── UT-GLOBUS cross-check ──────────────────────────────────────────────────

def _gpkg_geom(blob: bytes) -> BaseGeometry:
    """A GeoPackage geometry blob (`GP` header + WKB) of any polygon type."""
    if blob[:2] != b"GP":
        raise ValueError("not a GeoPackage geometry blob")
    return shapely.from_wkb(blob[8 + bag._ENVELOPE_BYTES[(blob[3] >> 1) & 7]:])


class UtGlobus(NamedTuple):
    polys: Sequence[BaseGeometry]
    heights: Sequence[float]


def read_utglobus(gpkg: str, box: tuple[float, float, float, float]) -> UtGlobus:
    """The UT-GLOBUS polygons meeting an EPSG:32644 box (its R-tree), repaired where invalid."""
    minx, miny, maxx, maxy = box
    con = sqlite3.connect(f"file:{verify(gpkg)}?mode=ro", uri=True)
    try:
        rows = con.execute("SELECT g.geom, g.height FROM GLOBUS g JOIN rtree_GLOBUS_geom r ON g.fid = r.id "
                           "WHERE r.minx <= ? AND r.maxx >= ? AND r.miny <= ? AND r.maxy >= ?", (maxx, minx, maxy, miny)).fetchall()
    finally:
        con.close()
    polys: list[BaseGeometry] = []
    heights: list[float] = []
    for blob, height in rows:
        if height is None or not math.isfinite(float(height)):
            continue
        g = _gpkg_geom(bytes(blob))
        polys.append(g if g.is_valid else shapely.make_valid(g))
        heights.append(float(height))
    return UtGlobus(polys, heights)


def match_utglobus(feet: Sequence[BaseGeometry], ut: UtGlobus) -> list[float | None]:
    """Per footprint: the height (clipped to UTGLOBUS_CLIP_M) of the UT-GLOBUS polygon covering the largest share of it, if that is >= 50 %."""
    out: list[float | None] = [None] * len(feet)
    if not ut.polys or not feet:
        return out
    tree = STRtree(np.array(ut.polys, dtype=object))
    f = np.array(feet, dtype=object)
    ii, jj = tree.query(f, predicate="intersects")
    if ii.size == 0:
        return out
    pa = np.array(ut.polys, dtype=object)
    share = shapely.area(shapely.intersection(f[ii], pa[jj])) / np.maximum(shapely.area(f[ii]), 1e-9)
    best: dict[int, tuple[float, float]] = {}
    for i, j, s in zip(ii.tolist(), jj.tolist(), share.tolist(), strict=True):
        if s >= UTGLOBUS_MIN_SHARE and s > best.get(i, (0.0, 0.0))[0]:
            best[i] = (s, ut.heights[j])
    lo, hi = UTGLOBUS_CLIP_M
    for i, (_, hgt) in best.items():
        out[i] = min(max(hgt, lo), hi)
    return out


# ── footprints ─────────────────────────────────────────────────────────────

class Footprint(NamedTuple):
    oid: str
    #: in EPSG:32644 (the OB tiles' CRS), repaired if invalid
    geom: BaseGeometry


def read_footprints(parquet: str, area: Area) -> list[Footprint]:
    """The archive's buildings whose CENTROID is inside the area's closed square, deduplicated by id, in EPSG:32644."""
    w, s, e, n = _city.bounds(area, 100.0)
    con = duckdb.connect()
    rows = con.execute(f"SELECT id, geometry FROM read_parquet('{verify(parquet)}') "
                       f"WHERE bbox.xmin <= {e} AND bbox.xmax >= {w} AND bbox.ymin <= {n} AND bbox.ymax >= {s} ORDER BY id").fetchall()
    to_m = _city.transformer_to_local_crs(area)
    half = area.size_m / 2.0
    seen: set[str] = set()
    out: list[Footprint] = []
    for oid, blob in rows:
        if oid in seen:
            continue
        seen.add(oid)
        g = shapely.from_wkb(bytes(blob))
        c = g.centroid
        cx, cy = _city.to_local(area, c.x, c.y)
        if abs(cx) > half or abs(cy) > half:
            continue
        g = shapely.transform(g, lambda xy: np.column_stack(to_m.transform(xy[:, 0], xy[:, 1])))
        out.append(Footprint(str(oid), g if g.is_valid else shapely.make_valid(g)))
    return out


def _pieces(g: BaseGeometry) -> list[Polygon]:
    if isinstance(g, Polygon):
        return [g]
    if isinstance(g, (MultiPolygon, GeometryCollection)):
        return [p for p in g.geoms if isinstance(p, Polygon) and not p.is_empty]
    return []


# ── one area ───────────────────────────────────────────────────────────────

@dataclass(frozen=True, slots=True)
class AreaReport:
    footprints: int
    rows: int
    tiers: dict[str, int]
    fill_fraction: float
    flagged: int
    qa_max_over_median: int
    ob_accepted: int
    ut_matched: int
    parity_compared: int
    parity_mismatches: int
    dropped_small: int
    split_multi: int


def check_parity(oracle_csv: str, ob_by_id: dict[str, ObStat], pinned: dict[str, str] = SHA256) -> tuple[int, list[str]]:
    """Compare each footprint's computed OB stat with `ob_stats.csv` (the research run): accepted flag, median and max within 1e-6 m
    (the csv rounds to 4 decimals, so the computed value is rounded the same way). Returns (compared, mismatch descriptions)."""
    bad: list[str] = []
    compared = 0
    with open(verify(oracle_csv, pinned), encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            ob = ob_by_id.get(row["overture_id"])
            if ob is None:
                continue
            compared += 1
            if (row["accepted"] == "True") != ob.accepted:
                bad.append(f"{row['overture_id']}: accepted {row['accepted']} vs {ob.accepted} ({ob.note})")
            elif ob.median_m is not None and ob.max_m is not None and (
                    abs(round(ob.median_m, 4) - float(row["median_m"])) > 1e-6 or abs(round(ob.max_m, 4) - float(row["max_m"])) > 1e-6):
                bad.append(f"{row['overture_id']}: median {ob.median_m:.4f} vs {row['median_m']}, max {ob.max_m:.4f} vs {row['max_m']}")
    return compared, bad


def build_area(area: Area, raw: str, retrieved: str, rule: HeightRule, anchors: dict[str, Anchor]) -> tuple[CityBuildingsFile, AreaReport]:
    """Footprints -> ladder -> rows -> the `<area>-buildings.json` document. Refuses if any OB stat differs from the research oracle."""
    feet = read_footprints(os.path.join(raw, "overture", "overture-2026-11-18.0-buildings.parquet"), area)
    if is_wave2(area):
        feet = [f for f in feet if f.oid not in WAVE2_NOT_A_BUILDING]
    tiles = ob_tiles(area)
    for n in tiles:
        verify(os.path.join(raw, "obheights", n), PINS_ALL)
    reader = ObReader([os.path.join(raw, "obheights", n) for n in tiles])
    try:
        reader.preload(_city.bounds_local_crs(area, RASTER_PAD_M))
        obs = {f.oid: reader.stat(f.geom) for f in feet}
    finally:
        reader.close()
    compared, bad = check_parity(os.path.join(raw, "heights", "ob_stats.csv"), obs)
    if bad:
        raise SystemExit(f"{area.id}: {len(bad)} of {compared} OB stats differ from ob_stats.csv; first: {bad[:3]}")

    ut_box = _city.bounds_local_crs(area, 200.0)
    ut = match_utglobus([f.geom for f in feet], read_utglobus(os.path.join(raw, "utglobus", "Hyderabad.gpkg"), ut_box))
    back: Transformer = _city.transformer_from_local_crs(area)
    rows: list[CityBuilding] = []
    tiers: dict[str, int] = dict.fromkeys(HEIGHT_TIERS, 0)
    n_small = n_multi = n_qa = n_ut = 0
    for f, hcheck in zip(feet, ut, strict=True):
        ob = obs[f.oid]
        n_qa += max_over_median(ob, rule)
        n_ut += hcheck is not None
        dec = decide(rule, anchors.get(f.oid), ob)
        pieces = _pieces(f.geom)
        n_multi += len(pieces) > 1
        for k, poly in enumerate(pieces):
            row = bag._row(area, back, poly, f.oid if len(pieces) == 1 else f"{f.oid}#{k}", dec.h, dec.rung, dec.rung != "fill")
            if row is None:
                n_small += 1
                continue
            if hcheck is not None:
                row["hCheck"] = round(hcheck, 2)
                row["flag"] = abs(row["h"] - hcheck) > float(_city.DISAGREE_M)
            if dec.hb is not None:
                row["hb"] = dec.hb
            if dec.ref is not None:
                row["hRef"] = dec.ref
            tiers[dec.rung] += 1
            rows.append(row)
    n_fill = tiers["fill"]
    shas = {n: SHA256[n] for n in SHA256 if n != "ob_stats.csv"}
    if is_wave2(area):                  # the inputs this area really read: its own tiles, plus the wave-2 tables
        shas = {n: PINS_ALL[n] for n in PINS_ALL if n != "ob_stats.csv" and (not n.startswith("tile_") or n in tiles)}
    doc = CityBuildingsFile(
        city=area.city, area=area.id, name=area.name, centre=[area.centre.lat, area.centre.lon], sizeM=float(area.size_m),
        release="Overture Maps 2026-11-18.0", retrieved=retrieved, count=len(rows), source=SOURCE, heightSource=HEIGHT_SOURCE,
        heightNote=height_note(area.id), fillFraction=round(n_fill / max(1, len(rows)), 4), heightTiers=tiers, pointCloudMix={},
        crossCheck=CROSS_CHECK, sourceSha256=shas,
        qa={"obMaxOverMedianGt1.5": n_qa, "obMedianAccepted": sum(o.accepted for o in obs.values()), "footprints": len(feet)}, b=rows)
    rep = AreaReport(len(feet), len(rows), tiers, doc["fillFraction"], sum(r["flag"] for r in rows), n_qa, sum(o.accepted for o in obs.values()),
                     n_ut, compared, len(bad), n_small, n_multi)
    return doc, rep


# ── card fields and footprint provenance (QA M3, M10) ────────────────────────

#: Overture's dataset strings -> the provenance key the browser shows, and whether a human traced it (Kolkata's table, build-footprint-provenance.py).
DATASETS: Final[dict[str, tuple[str, bool]]] = {
    "OpenStreetMap": ("osm", True), "Google Open Buildings": ("google", False), "Microsoft ML Buildings": ("microsoft", False)}


class CardQuote(TypedDict):
    """The recorded words of an anchored row's source that state its number, and the parts it is the sum of ([] when stated whole)."""
    text: str
    parts: list[int]


class CardsFile(TypedDict):
    """`data/cities/hyderabad/<area>-cards.json`, written beside the buildings file from the same archive read, so the export needs no raw
    data. `names`, `floors`, `quotes` and `floorsApprox` are keyed by the buildings file's `src_id`; `src` and `confidence` run parallel to
    its `b`."""
    city: str
    area: str
    release: str
    note: str
    names: dict[str, str]
    floors: dict[str, int]
    quotes: dict[str, CardQuote]
    floorsApprox: list[str]
    src: list[str]
    confidence: list[float]


def clean_name(raw: str | None) -> str | None:
    """Whitespace stripped and collapsed; None when empty. A name carrying `<` or `>` is refused (it would reach a card as text)."""
    if raw is None:
        return None
    s = " ".join(raw.split())
    if "<" in s or ">" in s:
        raise SystemExit(f"building name {s!r} carries '<' or '>': refused")
    return s or None


def clean_table_name(raw: str | None) -> str | None:
    """A landmark table's name, without its parentheticals: they are research notes ("(outside buffer)"), aliases or sources, never part
    of the name ("Continental Hospitals, Nanakramguda (outside buffer)" -> "Continental Hospitals, Nanakramguda")."""
    if raw is None:
        return None
    s = re.sub(r"\s*\([^()]*\)", "", raw)
    return clean_name(re.sub(r"\s+,", ",", s))


class OvMeta(NamedTuple):
    name: str | None
    dataset: str
    confidence: float | None
    cls: str | None
    subtype: str | None = None


def read_overture_meta(parquet: str, ids: set[str]) -> dict[str, OvMeta]:
    """id -> names.primary, first source's dataset, its confidence and the building class and subtype, for exactly `ids`, from the
    sha-verified buildings archive."""
    con = duckdb.connect()
    rows = con.execute(f"SELECT id, names.primary, sources[1].dataset, sources[1].confidence, class, subtype FROM read_parquet('{verify(parquet)}') "
                       "WHERE id IN (SELECT unnest(?::VARCHAR[])) ORDER BY id", [sorted(ids)]).fetchall()
    out = {str(i): OvMeta(None if n is None else str(n), str(d or ""), None if c is None else float(c), None if k is None else str(k),
                          None if t is None else str(t)) for i, n, d, c, k, t in rows}
    if missing := ids - set(out):
        raise SystemExit(f"{len(missing)} footprint id(s) are not in the archive, e.g. {sorted(missing)[:3]}")
    return out


#: Founder sensitivity rules (wave 2, 6 Dec 2026) as they reach a building card's name: Hussain Sagar-Necklace Road names nothing but the
#: lake, Tank Bund and Necklace Road, so its buildings carry no card name; and no card anywhere names the Secretariat, a seat or office of
#: government, the police, or a security, military or custodial site (Fable final audit M4, main session's call 7 Dec 2026).
CARD_NAMES_OFF: Final = frozenset({"hussain-sagar"})
#: Fable final round S-1 widened it (main session's call 15 Dec 2026): legislators (MLA), the bench (judges, a named kind of court: "Food court"
#: stays), the paramilitary and defence bodies (DRDO, CISF, CRPF, BSF, ITBP, naval / navy, air force, defence, ordnance), a collector, any minister or
#: ministry (word-bounded: "administer" stays), an official's quarters / colony / residence, and a state, government or VIP guest-house or circuit
#: house, hyphenated or not. A company's own guest house ("Tech Mahindra Guest House") is not one of them.
CARD_NAME_BANNED: Final = re.compile(r"secretariat|chief minister|cm['’]s|raj bhavan|governor|inspector general|commissioner of police|police|dgp|"
                                     r"security|intelligence|army|military|cantonment|jail|prison|\bsainik\b|"
                                     r"\bmlas?\b|\bjudges?\b|\bjudicial\b|\btribunals?\b|\b(?:high|supreme|district|civil|sessions|family|magistrate|law)\s+courts?\b|"
                                     r"\bdrdo\b|\bcisf\b|\bcrpf\b|\bbsf\b|\bitbp\b|\bnaval\b|\bnavy\b|\bair[\s\-]*force\b|\bdefen[cs]e\b|\bordnance\b|"
                                     r"\bcollector(?:ate)?s?\b|\bministers?\b|\bministry\b|\bofficers?['’]?s?\s+(?:quarters|colony|residen\w*)|"
                                     r"(?:state|government|govt\.?|vip)[\s\-]+guest[\s\-]*house|circuit\s+house", re.IGNORECASE)
#: Private names (Fable final audit M4; main session's call 7 Dec 2026: privacy wins over name coverage). Off an anchored landmark (a
#: published / floors row, which carries its own quote), a card is named ONLY when Overture calls the building public-facing: its class is
#: in PUBLIC_CLASSES, or its subtype is in PUBLIC_SUBTYPES. No class and no subtype means no name ("madhavis residence"); a home class or a
#: residential subtype means no name; a home word in the name means no name (a second net: "Amma Nilayam", "Villa No. 1"); and an id in
#: `name-withheld-ids.json` is never named. Chosen from the class/subtype values of the named footprints of all eight areas (7 Dec 2026):
#: left out are the residential subtype (apartments, residential, house, dormitory, garage, cabin, detached), outbuilding (shed) and service.
PUBLIC_CLASSES: Final = frozenset({"office", "commercial", "retail", "industrial", "warehouse", "supermarket", "hotel", "hospital", "clinic",
                                   "school", "kindergarten", "college", "university", "library", "temple", "mosque", "church", "stadium",
                                   "train_station", "transportation", "parking", "civic"})
PUBLIC_SUBTYPES: Final = frozenset({"commercial", "industrial", "medical", "education", "religious", "entertainment", "transportation", "civic"})
HOME_CLASSES: Final = frozenset({"residential", "house", "apartments", "dormitory", "detached", "semidetached_house", "terrace", "bungalow",
                                 "cabin", "garage", "garages", "hut", "static_caravan"})
#: Words that make a name a home's: nilayam (and its misspellings), nivas / nivasam, kuteer / kutir, residence, villa(s), a possessive house,
#: and bhavan outside a public institution (a school, hospital, temple or civic building keeps it).
HOME_WORDS: Final = re.compile(r"\bnil[a]?y[a]?m\b|\bnivas(?:am)?\b|\bkut(?:ee|i)r\b|\bresiden(?:ce|cy)\b|\bvillas?\b|['’]s\s+house\b", re.IGNORECASE)
BHAVAN: Final = re.compile(r"\bbhavan\b", re.IGNORECASE)
INSTITUTION_SUBTYPES: Final = frozenset({"education", "medical", "religious", "civic"})
#: (b) Fable re-check: OpenStreetMap often tags a business's building as a house or leaves it unclassed ("Hotel Halycon Jubilee",
#: "Janrise Advertising PVT Ltd", "CipherHub Solutions"). A name that says it is a business or a public institution is shown even then;
#: a home word still withholds it, and no personal name carries one of these words.
BUSINESS_WORDS: Final = re.compile(
    r"\b(?:pvt|ltd|limited|llp|inc|technologies|technology|tech|solutions|systems|services|software|consultancy|consulting|infotech|advertising|"
    r"labs|hotel|inn|resort|lodge|restaurant|caf[eé]|bakery|dhaba|kitchen|bar|pub|mall|mart|supermarket|stores?|showroom|bank|hospitals?|"
    r"clinic|diagnostics|pharmacy|school|college|academy|institute|university|temple|masjid|mosque|church|gurudwara|mandir|theatre|theater|"
    r"cinemas?|multiplex|stadium|convention|petrol|metro)\b", re.IGNORECASE)
NameDrop = Literal["off", "banned", "generic", "withheld", "home_class", "home_word", "unlisted"]


#: A name that is only a generic part of a building ("Building 11", "B Block", "Block-C", "Tower 3", "Wing A", "Phase II"): a title that names
#: nothing, so the card falls back to no name. Exactly {Building|Block|Tower|Wing|Phase} + a number / one letter / a roman numeral, either order,
#: and nothing else: "Himalaya Academic Block", "Hostel Block 1" and "Salapuria Sattva Knowledge Park Tower 1" are real names and stay.
_GENERIC_PART: Final = r"(?:\d{1,3}[A-Za-z]?|[A-Za-z]|[IVXivx]{2,4})"
_GENERIC_WORD: Final = r"(?:Building|Block|Tower|Wing|Phase)"
CARD_NAME_GENERIC: Final = re.compile(rf"^(?:{_GENERIC_WORD}[\s\-]*{_GENERIC_PART}|{_GENERIC_PART}[\s\-]*{_GENERIC_WORD})$", re.IGNORECASE)
#: NIT 3 (Fable re-check), more names that name nothing: two characters or fewer; a block / tower code ("T1", "SB 1", "Sar2"); a door number
#: ("7-1-222") or a name ending in one ("Satyanarayana Nilayam 14-20-130"); "Villa No. N"; one generic word ("hospital", "studio").
CARD_NAME_EMPTY: Final = re.compile(
    r"^.{0,2}$|^[A-Za-z]{1,3}[\s\-]?\d{1,3}[A-Za-z]?$|(?:^|\s)\d+(?:[-/]\d+)+[A-Za-z]?$|^villa\s*(?:no\.?\s*)?\d+$|"
    r"^(?:hospital|studio|gurudwara|gurdwara|temple|building|school|church|mosque|masjid|mandir|office|shop|store|hostel|canteen|cafe|"
    r"restaurant|clinic|bank|garage|warehouse|godown|parking|house|home|block|tower|mall|market|hall|library|creche|gym|apartments?|complex|"
    r"pharmacy|bakery|hotel|college|factory|workshop)s?$", re.IGNORECASE)


def name_drop(area_id: str, name: str, cls: str | None = None, anchored: bool = True, subtype: str | None = None, oid: str = "",
              withheld: frozenset[str] = frozenset()) -> NameDrop | None:
    """Why a card shows no name, or None to show it. The sensitivity, generic and withheld rules hold everywhere; the privacy allow-list
    (home class, home word, not public-facing) holds off an anchored landmark."""
    if area_id in CARD_NAMES_OFF:
        return "off"
    if CARD_NAME_BANNED.search(name):
        return "banned"
    if CARD_NAME_GENERIC.match(name) or CARD_NAME_EMPTY.search(name.strip()):
        return "generic"
    if oid in withheld:
        return "withheld"
    if anchored:
        return None
    if HOME_WORDS.search(name) or (BHAVAN.search(name) and subtype not in INSTITUTION_SUBTYPES):
        return "home_word"
    if BUSINESS_WORDS.search(name):
        return None
    if cls in HOME_CLASSES or subtype == "residential":
        return "home_class"
    if cls not in PUBLIC_CLASSES and subtype not in PUBLIC_SUBTYPES:
        return "unlisted"
    return None


def card_name(area_id: str, name: str | None, cls: str | None = None, anchored: bool = True) -> str | None:
    return None if name is None or name_drop(area_id, name, cls, anchored) is not None else name


def read_withheld(path: str) -> frozenset[str]:
    """Overture ids whose name is never shown (`name-withheld-ids.json`): each entry carries a reason."""
    with open(path, encoding="utf-8") as fh:
        rows = cast(list[dict[str, str]], json.load(fh)["ids"])
    if any(not r.get("overtureId") or not r.get("reason", "").strip() for r in rows):
        raise SystemExit(f"{path}: every withheld id needs an overtureId and a reason")
    return frozenset(r["overtureId"] for r in rows)


class NameFix(NamedTuple):
    """One display correction: the exact text a source carries, and the text shown instead."""
    old: str
    new: str


class DisplayFixes(NamedTuple):
    """`name-display-fixes.json`: building fixes by Overture building id, road-label fixes by Overture segment id (each with its area)."""
    buildings: dict[str, NameFix]
    roads: dict[str, NameFix]
    road_area: dict[str, str]


def read_display_fixes(path: str) -> DisplayFixes:
    """The explicit list of spelling and capitalisation corrections to what is DISPLAYED (never to the raw data). Every entry needs its source
    id(s), an exact old text, a different new text, normalised whitespace, no markup, and a `why`; an id listed twice is refused."""
    with open(path, encoding="utf-8") as fh:
        doc = cast(dict[str, list[dict[str, Any]]], json.load(fh))
    bld: dict[str, NameFix] = {}
    roads: dict[str, NameFix] = {}
    road_area: dict[str, str] = {}
    for kind, rows in (("buildings", doc["buildings"]), ("roads", doc["roads"])):
        for r in rows:
            old, new = str(r.get("old", "")), str(r.get("new", ""))
            ids = [str(r["overtureId"])] if kind == "buildings" else [str(i) for i in r.get("overtureIds", [])]
            if not ids or not str(r.get("why", "")).strip() or not str(r.get("area", "")).strip() or not old or not new or old == new \
                    or new != " ".join(new.split()) or "<" in new or ">" in new:
                raise SystemExit(f"{path}: a {kind} fix needs an area, source id(s), a why, an exact old text and a different, normalised new text: {r}")
            for i in ids:
                if i in (bld if kind == "buildings" else roads):
                    raise SystemExit(f"{path}: {kind} id {i} is listed twice")
                (bld if kind == "buildings" else roads)[i] = NameFix(old, new)
                if kind == "roads":
                    road_area[i] = str(r["area"])
    return DisplayFixes(bld, roads, road_area)


def apply_fix(fixes: Mapping[str, NameFix], oid: str, text: str) -> str:
    """`text` as displayed: the fix's new text when `oid` has one. A fix whose old text is not `text` is stale and stops the build."""
    fix = fixes.get(oid)
    if fix is None:
        return text
    if fix.old != text:
        raise SystemExit(f"display fix for {oid}: expected {fix.old!r}, the source now says {text!r}")
    return fix.new


_NUM_WORDS: Final = ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
                     "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty")
FT_M: Final = 0.3048


#: S-2 (Fable re-check): a number counts only beside the word that makes it a floor count or a height, so "11 acres", "50 specialties" and
#: "4 kms" state nothing. Floors: "18 floors", "20-floor", "15-storeyed", "three floors", or "G+9" (ground + 9 = 10). A height: metres or feet
#: that round to it, with roof / height / tall / high in the three words before it, or tall / high right after ("the roof level at 112 ft";
#: the same quote's "platform ... at 92 ft height" names no roof).
FLOOR_WORD: Final = r"(?:floors?|stor(?:e)?y(?:s|ed)?|stories|storied)\b"
HEIGHT_BEFORE: Final = re.compile(r"\b(?:roof|height|tall|high)\w*\W+(?:\w+\W+){0,3}$", re.IGNORECASE)


def states(text: str, n: int) -> bool:
    """The text states `n` floors, in digits or (to twenty) in words, beside a floor word; or as G+(n-1)."""
    num = rf"(?<![\d.]){n}(?![\d]|\.\d)" + (rf"|\b{_NUM_WORDS[n]}" if n < len(_NUM_WORDS) else "")
    return bool(re.search(rf"(?:{num})[\s\-]*{FLOOR_WORD}", text, re.IGNORECASE)) or (n > 1 and bool(re.search(rf"\bG\s*\+\s*{n - 1}(?![\d])", text)))


_HEIGHT_NUMBER: Final = re.compile(r"(?<![\d.])(\d+(?:\.\d+)?)([\s-]*)(m\b|metres?|meters?|ft\b|feet|foot)")
_FEET_PAREN: Final = re.compile(r"\s*\(\s*(\d+(?:\.\d+)?)[\s-]*(?:feet|ft|foot)\s*\)", re.IGNORECASE)
_TALL_AFTER: Final = re.compile(r"-?\s*(?:tall|high)\b(?!-\w)", re.IGNORECASE)


def states_height(text: str, h: float) -> bool:
    """The text gives `h` metres as a height. A hyphenated number ("86-metre") counts only when tall / high follows it ("86-metre tall",
    "86-metre (282-feet) tall"), never when it modifies another noun ("an 86-metre podium"); a parenthetical feet figure after the number
    must round to the same height, within a foot, or that number states nothing. A spaced number also counts after roof / height / tall /
    high. Mirrored in tests/unit/hyderabad-artefacts.test.mjs."""
    for m in _HEIGHT_NUMBER.finditer(text):
        v = float(m[1]) if m[3].startswith("m") else round(float(m[1]) * FT_M, 1)
        if abs(v - h) >= 0.05:
            continue
        end = m.end()
        paren = _FEET_PAREN.match(text, end)
        if paren:
            if abs(float(paren[1]) * FT_M - h) > FT_M:
                continue
            end = paren.end()
        if _TALL_AFTER.match(text, end) or ("-" not in m[2] and HEIGHT_BEFORE.search(text[:m.start()])):
            return True
    return False


def quote_supports(a: Anchor) -> bool:
    """The anchor's quote states the number it ships: the floor count (whole, or as `quote_parts` each stated and summing to it), or the
    published height of the roof, in metres or in feet that round to it (HMRL's "the roof level at 112 ft" = 34.1 m)."""
    if not a.quote:
        return False
    if a.rung == "floors":
        assert a.floors is not None
        n = int(a.floors)
        return sum(a.quote_parts) == n and all(states(a.quote, p) for p in a.quote_parts) if a.quote_parts else states(a.quote, n)
    return states_height(a.quote, float(a.height_m))


def area_cards(area: Area, raw: str, doc: CityBuildingsFile, anchors: dict[str, Anchor],
               dropped: dict[NameDrop, list[str]] | None = None, withheld: frozenset[str] = frozenset(),
               fixes: Mapping[str, NameFix] | None = None) -> CardsFile:
    """The card fields of each row: a name (Overture `names.primary`, else the landmark table's name without its parentheticals, on an
    anchored row; off an anchored landmark only on a public-facing building, `name_drop`), the integer floor count of a `floors` row (the count its height was
    computed from) and whether it is approximate, the quote that states an anchored row's number (refused when it does not), and the
    footprint's source dataset with its confidence (-1: none). `dropped` (when given) collects the names withheld, by reason."""
    meta = read_overture_meta(os.path.join(raw, "overture", "overture-2026-11-18.0-buildings.parquet"),
                              {r["src_id"].split("#")[0] for r in doc["b"]})
    names: dict[str, str] = {}
    floors: dict[str, int] = {}
    quotes: dict[str, CardQuote] = {}
    approx: list[str] = []
    src: list[str] = []
    conf: list[float] = []
    fixed: set[str] = set()
    for r in doc["b"]:
        oid = r["src_id"].split("#")[0]
        m = meta[oid]
        a = anchors.get(oid) if r["hSource"] in ("published", "floors") else None
        for cand in (clean_name(m.name), clean_table_name(a.name) if a is not None else None):
            if cand is None:
                continue
            if (why := name_drop(area.id, cand, m.cls, a is not None, m.subtype, oid, withheld)) is None:
                shown = apply_fix(fixes or {}, oid, cand)
                if shown != cand:
                    fixed.add(oid)
                    if name_drop(area.id, shown, m.cls, a is not None, m.subtype, oid, withheld) is not None:
                        raise SystemExit(f"{oid}: the display fix {cand!r} -> {shown!r} turns a shown name into one that is withheld")
                names[r["src_id"]] = shown
                break
            if dropped is not None:
                dropped.setdefault(why, []).append(cand)
        if a is not None:
            if not quote_supports(a):
                raise SystemExit(f"{r['src_id']}: the {a.rung} anchor {a.height_m} m ({a.floors} floors) has no recorded quote stating its number: {a.quote!r}")
            quotes[r["src_id"]] = CardQuote(text=a.quote, parts=list(a.quote_parts))
        if r["hSource"] == "floors":
            if a is None or a.floors is None or not float(a.floors).is_integer() or a.floors <= 0:
                raise SystemExit(f"{r['src_id']}: a floors row without a positive whole floor count ({a})")
            floors[r["src_id"]] = int(a.floors)
            if a.approx:
                approx.append(r["src_id"])
        if m.dataset not in DATASETS:
            raise SystemExit(f"{r['src_id']}: footprint dataset {m.dataset!r} is not in DATASETS")
        src.append(DATASETS[m.dataset][0])
        conf.append(round(m.confidence, 3) if m.confidence is not None else -1.0)
    return CardsFile(city=area.city, area=area.id, release="Overture Maps 2026-11-18.0",
                     note=("names: Overture names.primary (OpenStreetMap contributors, ODbL 1.0), else the landmark table's name (parentheticals "
                           "dropped) on a published/floors row; off such a row, only on a building Overture calls public-facing (class/subtype "
                           "allow-list), never on a home or a withheld id"
                           + (f"; {len(fixed)} name(s) spelled or capitalised for display by data/cities/{area.city}/name-display-fixes.json, "
                              "the source data untouched" if fixed else "") + "; "
                           "floors: the floor count a floors-rung height is computed from; floorsApprox: floors rows whose count is project-wide "
                           "or a range midpoint; quotes: the source's words that state each published/floors row's number; src/confidence: each "
                           "row's footprint dataset and its published confidence (-1: none published), parallel to the buildings file's b"),
                     names=names, floors=floors, quotes=quotes, floorsApprox=approx, src=src, confidence=conf)


# ── self-test ──────────────────────────────────────────────────────────────

def _write_tile(path: str, left: float, top: float, band2: npt.NDArray[np.float32]) -> None:
    h, w = band2.shape
    with rasterio.open(path, "w", driver="GTiff", width=w, height=h, count=3, dtype="float32", crs="EPSG:32644",
                       transform=from_origin(left, top, OB_RES_M, OB_RES_M), nodata=OB_NODATA) as dst:
        dst.write(np.zeros_like(band2), 1)
        dst.write(band2, 2)
        dst.write(np.ones_like(band2), 3)


def self_test() -> None:
    import tempfile
    rule = HeightRule(1.0, Metres(-6.22), Metres(7.05), Metres(40.0), 1.5)

    def ob(median: float | None, mx: float | None = None) -> ObStat:
        return ObStat(None if median is None else Metres(median), None if mx is None else Metres(mx), "t")

    pub = Anchor("published", Metres(101.05), {"id": "towers-audited:x", "url": "u"})
    flo = Anchor("floors", Metres(24.0), {"id": "landmark-heights-v2:y", "url": "u"})
    # rung order: published > floors > ob25d (<= 40.0) > ob25d-unverified (> 40.0) > fill
    assert decide(rule, pub, ob(12.0)).rung == "published" and decide(rule, pub, ob(12.0)).h == 101.05
    assert decide(rule, flo, ob(12.0)).rung == "floors" and decide(rule, flo, None).ref == flo.ref
    d = decide(rule, None, ob(12.0))
    assert (d.rung, d.h, d.hb, d.ref) == ("ob25d", 12.0, [5.8, 19.1], None), d
    assert decide(rule, None, ob(40.0)).rung == "ob25d" and decide(rule, None, ob(40.0)).hb == [33.8, 47.0]    # the 40.0 m boundary is inclusive
    u = decide(rule, None, ob(40.01))
    assert (u.rung, u.hb, u.h) == ("ob25d-unverified", None, 40.01), u
    assert decide(rule, None, ob(97.5)).rung == "ob25d-unverified"
    f = decide(rule, None, ob(None))
    assert (f.rung, f.h, f.hb) == ("fill", 2.5, None) and decide(rule, None, None).rung == "fill"
    # rule L1: an accepted median below 2.5 m takes the fill rung (h 2.5, no band); 2.5 m itself stays ob25d
    assert float(OB_VALIDITY_FLOOR_M) == 2.5
    for med in (0.01, 1.0, 2.49, 2.4999):
        lo = decide(rule, None, ob(med))
        assert (lo.rung, lo.h, lo.hb, lo.ref) == ("fill", 2.5, None, None), (med, lo)
    at = decide(rule, None, ob(2.5))
    assert (at.rung, at.h, at.hb) == ("ob25d", 2.5, [0.0, 9.6]), at
    assert decide(rule, flo, ob(1.0)).rung == "floors"                 # an anchor still wins over a sub-floor median
    low = Anchor("floors", Metres(60.0), {"id": "x", "url": "u"}, 15.0)
    assert decide(rule, low, ob(71.5)).rung == "ob25d-unverified" and decide(rule, low, ob(60.0)).rung == "floors", "S-1: floors below the median yield"
    assert decide(rule, Anchor("published", Metres(60.0), {"id": "x", "url": "u"}), ob(71.5)).rung == "published"
    assert _AS_MEASURED == "Heights are as measured in 2023; buildings under construction then are shown at the height they had reached."
    assert _PRIMARY.endswith("The dataset cannot show heights above about 98 m.") and "published heights" not in _PRIMARY, "Amendment 6"
    assert _TOWERS == "For towers, Open Buildings 2.5D under-reads and tops out near 98 m.", "Amendment 8"
    assert all("take published heights" not in height_note(a) for a in _SCOPE), "Amendment 8: the clause is gone from every note"
    for area in _SCOPE:                                                 # Amendment 5 ends every area's note, after the statement
        assert height_note(area).endswith(f"{_LANDMARKS} {_AS_MEASURED}"), area
    # card names: whitespace normalised, empty dropped, markup refused
    assert clean_name("  My Home\tTwitza \n") == "My Home Twitza" and clean_name(" ") is None and clean_name(None) is None
    assert card_name("hussain-sagar", "Prasads") is None and card_name("ameerpet-punjagutta", "Telangana State Secretariat") is None
    assert card_name("jubilee-hills", "My Home Twitza") == "My Home Twitza" and card_name("moosapet-erragadda", None) is None
    # M4: no seat or office of government, police, security, military or custodial site; a home is named only as an anchored landmark
    for banned in ("Chief Minister's Residence", "Chief Minister's Office", "Office of Inspector General (Security)", "Commissioner of Police, Cyberabad",
                   "Raj Bhavan", "CM's Camp Office", "Governor's Quarters", "DGP Office", "Intelligence Wing", "Army Quarters", "Military Hospital",
                   "Cantonment Board", "Chanchalguda Jail", "Central Prison", "Police Station"):
        assert name_drop("ameerpet-punjagutta", banned) == "banned", banned
    # the privacy allow-list, each rule on its own: off an anchored landmark a name needs a public-facing class or subtype
    assert name_drop("ameerpet-punjagutta", "sri vijaya laxmi", None, False, None) == "unlisted", "no class, no subtype: no name"
    assert name_drop("ameerpet-punjagutta", "madhavis residence", None, False, None) == "home_word", "and its home word catches it first"
    assert name_drop("hitec-madhapur", "Pinnacle Pride", "apartments", False, "residential") == "home_class"
    assert name_drop("hitec-madhapur", "Pinnacle Pride", None, False, "residential") == "home_class" and name_drop("x", "Yamuna", "house", False) == "home_class"
    assert name_drop("hitec-madhapur", "Amma Nilayam", None, False, "commercial") == "home_word"
    assert name_drop("kokapet-neopolis", "Villa No. 1", "commercial", False, "commercial") == "generic"
    # Fable re-check M-1, NIT 3 and (b)
    for banned in ("Sainik Welfare housing", "Telangana State Guesthouse", "State Guest House"):
        assert name_drop("ameerpet-punjagutta", banned, "civic", True, "civic") == "banned", banned
    # Fable final round S-1 (15 Dec 2026): each widened pattern on its own, with a name that must stay beside it
    for banned in ("MLA Quarters", "MLAs Colony", "Judges Quarters", "Judges' Colony", "High Court of Telangana", "District Court Complex", "Sessions Court",
                   "DRDO Guest House", "DRDO Township", "CISF Unit", "CRPF Camp", "BSF Camp", "ITBP Quarters", "Naval Dockyard", "Navy Hospital",
                   "Indian Air Force Station", "Airforce Mess", "Air-Force Club", "Defence Colony", "Ordnance Factory", "Collector's Office", "Collectorate",
                   "District Collector Residence", "Minister's Quarters", "Ministers Colony", "Ministry of Home", "Officers Quarters", "Officers' Colony",
                   "IAS Officer's Residence", "State Guest-House", "State Guest - House", "Government Guest House", "Govt. Guesthouse", "VIP Guest House", "Circuit House"):
        for anchored in (True, False):
            assert name_drop("x", banned, "commercial", anchored, "commercial") == "banned", (banned, anchored)
    for stays in ("Food court", "Administer Solutions", "Navya Hospital", "Collectiv Labs", "Tech Mahindra Guest House", "Government General and Chest Hospital",
                  "Mindspace Courtyard", "Lawn Tennis Academy", "Airport Cafe Pvt Ltd", "Judgement Labs"):
        assert name_drop("x", stays, "commercial", False, "commercial") is None, stays
    # S-1: "office" and "station" no longer vouch for a name; the class does. A commercial office or a metro interchange is still named
    for gone in ("Shell Filling Station", "Academic Office", "Holy Mary Corporate office"):
        assert name_drop("x", gone, None, False, None) == "unlisted", gone
    assert name_drop("x", "TV5 Office", "commercial", False, "commercial") is None and name_drop("x", "Microsoft Horticulture Office", "commercial", False, "commercial") is None
    assert name_drop("x", "Ameerpet Metro Interchange", "train_station", True, "transportation") is None
    # S-2: the three withheld Hyderabad ids hold, anchored or not, whatever the class (a PG, an owner's initials, a family mansion)
    pg_ids = frozenset({"ff17dca0", "b7bd9e70", "aac03eb3"})
    for gvr, oid in (("karthikeya mens PG", "ff17dca0"), ("Gvr building", "b7bd9e70"), ("Singhania Mansion", "aac03eb3")):
        for anchored in (True, False):
            assert name_drop("hitec-madhapur", gvr, "commercial", anchored, "commercial", oid, pg_ids) == "withheld", (gvr, anchored)
    # display fixes (Fable live-page walkthrough, 15 Dec 2026): exact old text, one new text, stale entries refused, the committed list loads
    fx = {"id1": NameFix("mohammedia masjid", "Mohammedia Masjid")}
    assert apply_fix(fx, "id1", "mohammedia masjid") == "Mohammedia Masjid" and apply_fix(fx, "other", "Anything") == "Anything"
    try:
        apply_fix(fx, "id1", "Mohammedia Masjid")
    except SystemExit:
        pass
    else:
        raise AssertionError("a fix whose old text is gone must stop the build")
    committed = read_display_fixes(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "cities", "hyderabad", "name-display-fixes.json"))
    assert len(committed.buildings) >= 15 and len(committed.roads) >= 30 and all(f.old != f.new for f in (*committed.buildings.values(), *committed.roads.values()))
    assert {f.new for f in committed.roads.values()} == {"Road No. 5", "Vittal Rao Nagar", "Golden Mile Extension Road"}
    for empty in ("B", "H", "T1", "T3", "SB 1", "Sar2", "7-1-222", "Satyanarayana Nilayam 14-20-130", "hospital", "studio", "gurudwara", "Temple",
                  "building", "Villa No. 27", "villa 3"):
        assert name_drop("x", empty, "hospital", True, "medical") == "generic", empty
    for kept in ("ADP", "JVP", "Q-City", "T-Hub 2.0", "Wave Rock Tower 2.3", "Ganesh Temple", "Pine"):
        assert name_drop("x", kept, "office", False, "commercial") is None, kept
    for biz, c in (("Hotel Halycon Jubilee", "house"), ("Janrise Advertising PVT Ltd", "residential"), ("CipherHub Solutions", None)):
        assert name_drop("jubilee-hills", biz, c, False, None) is None, biz
    for private, c in (("vellanki subba Rao", None), ("Himakar.V", None), ("CHATINYA BANKRU", None), ("Nandamuri", "house"),
                       ("prabhakar building", None), ("Riddhi's Nest", "apartments"), ("Abhi's NG", "residential")):
        assert name_drop("ameerpet-punjagutta", private, c, False, None) in ("unlisted", "home_class"), private
    assert name_drop("x", "Dubbaka Krishna Moorthy Residency", "office", False, "commercial") == "home_word"
    assert name_drop("x", "Vaishnavi's Ananda Nilayam Software", None, False, None) == "home_word", "a home word beats a business word"
    for home in ("Sri Balaji Nilaym", "Buddha Nivas", "Sai Nivasam", "Sai kuteer", "Ram Kutir", "Alekhya Villas", "Ravi's House"):
        assert name_drop("x", home, "office", False, "commercial") == "home_word", home
    assert name_drop("x", "Lakshmi Bhavan", None, False, "commercial") == "home_word" and name_drop("x", "Vidya Bhavan", "school", False, "education") is None
    assert name_drop("jubilee-hills", "geethika kanumili", "retail", False, "commercial", "f304670f", frozenset({"f304670f"})) == "withheld"
    assert name_drop("jubilee-hills", "geethika kanumili", "retail", True, "commercial", "f304670f", frozenset({"f304670f"})) == "withheld"
    assert name_drop("x", "Shed 4", "shed", False, "outbuilding") == "unlisted" and name_drop("x", "Pump", "service", False, "service") == "unlisted"
    for ok_cls, ok_sub in (("hospital", "medical"), ("office", "commercial"), (None, "religious"), (None, "education"), ("train_station", "transportation")):
        assert name_drop("x", "Apollo Hospital", ok_cls, False, ok_sub) is None, (ok_cls, ok_sub)
    assert name_drop("moosapet-erragadda", "Rainbow Vistas Phase 1, A Block", "apartments", True, "residential") is None, "an anchored landmark keeps its name"
    assert name_drop("x", "Police Quarters", "office", True, "commercial") == "banned", "the banned words hold on an anchored row too"
    # M3: a table name's parentheticals are notes, not the name
    assert clean_table_name("Continental Hospitals, Nanakramguda (outside buffer)") == "Continental Hospitals, Nanakramguda"
    assert clean_table_name("Rainbow Vistas Phase 1 (Cybercity), B Block") == "Rainbow Vistas Phase 1, B Block" and clean_table_name("(x)") is None
    # an anchored number must be stated by its quote: whole, in words, in parts, in metres, or in feet that round to it
    def qa(rung: Literal["published", "floors"], h: float, fl: float | None, q: str, parts: tuple[int, ...] = ()) -> bool:
        return quote_supports(Anchor(rung, Metres(h), {"id": "x", "url": "u"}, fl, "", q, parts))
    amazon = "While the first three floors are usually referred to as the ‘amenity floors’, the remaining 12 floors are referred to as the ‘office floors’."
    assert qa("floors", 60.0, 15, amazon, (3, 12)) and not qa("floors", 60.0, 15, amazon) and not qa("floors", 60.0, 15, amazon, (3, 11))
    assert qa("floors", 81.0, 18, "the healthcare institution is spread across 18 floors (1.4 million sq. ft)") and qa("floors", 36.0, 9, "(9 floors)")
    assert not qa("floors", 40.0, 10, "inaugurated on 28 June 2022") and not qa("floors", 40.0, 10, "") and not qa("floors", 40.0, 1, "10 floors")
    assert qa("floors", 36.0, 9, "a nine-storey block") and not qa("floors", 36.0, 9, "1.9 floors")
    assert qa("published", 34.1, None, "the roof level at 112 ft") and not qa("published", 86.0, None, amazon) and qa("published", 50.0, None, "50 m tall")
    # S-2: the number must sit beside its floor / height word; Fable's four wrong numbers must fail
    tcs = "The centre has been set up in 11 acres (45,000 m2) of land, with a built-up area around 320,000 sq ft (9 floors)."
    cont = "With 585 beds and more than 50 specialties, the healthcare institution is spread across 18 floors (1.4 million sq. ft)"
    hmrl = "station has massive heights with the platform level of corridor I being at 92 ft height and the roof level at 112 ft"
    rv = "Phase I - Rainbow Vistas, a 15-storeyed township, is already constructed and is just 4 kms away from Hi-Tec City"
    assert not qa("floors", 44.0, 11, tcs) and not qa("floors", 225.0, 50, cont) and not qa("published", 28.0, None, hmrl) and not qa("floors", 13.2, 4, rv)
    assert qa("floors", 36.0, 9, tcs) and qa("floors", 81.0, 18, cont) and qa("published", 34.1, None, hmrl) and qa("floors", 49.5, 15, rv)
    assert qa("floors", 80.0, 20, "The 20-floor building") and qa("floors", 40.0, 10, "a G+9 block") and not qa("floors", 36.0, 9, "a G+9 block")
    assert qa("published", 86.0, None, "a height of 86 m") and not qa("published", 86.0, None, "86 m from the gate")
    # a hyphenated number states a height only when tall / high follows it; a parenthetical feet figure must agree within a foot
    for not_height in ("a high-rise with an 86-metre-wide podium", "next to the tall tower beside the 86-metre podium", "its height dwarfs the 86-metre road",
                       "roof garden with an 86-metre running track", "86-metre (900-feet) tall", "the roof of the 86 metre (900 feet) tower"):
        assert not qa("published", 86.0, None, not_height), not_height
    for is_height in ("at the gleaming new 86-metre (282-feet) tall office building", "an 86-metre tall tower", "an 86-metre-tall tower", "86 metres high"):
        assert qa("published", 86.0, None, is_height), is_height
    for generic in ("Building 11", "Block 8", "B Block", "Tower 3", "Wing A", "Block-C", "Block - A", "building 12C", "A block", "BLOCK 4", "Phase II", "Tower-A", "Block 1A"):
        assert card_name("hitec-madhapur", generic) is None, generic
    for real in ("Salapuria Sattva Knowledge Park Tower 1", "Himalaya Academic Block", "Hostel Block 1", "Microsoft Building 2", "Oracle Campus Phase 1",
                 "Aqua (A Block)", "B Block, JOC", "SV3- A Block", "Mantri Celestia: Block - A B C", "Tower One", "Melange Tower", "Block Rd", "Wing Commander Tower 2"):
        assert card_name("hitec-madhapur", real) == real, real
    for markup in ("<b>x</b>", "a > b"):
        try:
            clean_name(markup)
        except SystemExit:
            pass
        else:
            raise AssertionError(f"{markup!r} must refuse")
    # the band's low end clamps at 0
    assert decide(rule, None, ob(3.0)).hb == [0.0, 10.1] and decide(rule, None, ob(6.22)).hb == [0.0, 13.3]
    assert HEIGHT_TIERS == ("published", "floors", "ob25d", "ob25d-unverified", "fill")
    assert set(HEIGHT_TIERS) <= set(get_args(_city.HSource))
    assert max_over_median(ob(10.0, 15.1), rule) and not max_over_median(ob(10.0, 15.0), rule) and not max_over_median(ob(None, None), rule)

    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as td:
        # a wrong sha is refused, an unpinned file is refused
        p = os.path.join(td, "tile_x.tif")
        with open(p, "wb") as fh:
            fh.write(b"not the tile")
        for pins in ({"tile_x.tif": "0" * 64}, {}):
            try:
                verify(p, pins)
            except SystemExit:
                pass
            else:
                raise AssertionError("a sha256 mismatch / an unpinned file must refuse")
        assert verify(p, {"tile_x.tif": hashlib.sha256(b"not the tile").hexdigest()}) == os.path.realpath(p)

        # OB median over a seam: two tiles side by side, a footprint across the join. Pixels: 10 m left, 20 m right, 0 elsewhere.
        a = np.zeros((40, 40), dtype=np.float32)
        a[:, :] = 10.0
        b = np.zeros((40, 40), dtype=np.float32)
        b[:, :] = 20.0
        b[0, 0] = OB_NODATA
        _write_tile(os.path.join(td, "a.tif"), 1000.0, 2000.0, a)         # x 1000..1020
        _write_tile(os.path.join(td, "b.tif"), 1020.0, 2000.0, b)         # x 1020..1040
        rd = ObReader([os.path.join(td, "b.tif"), os.path.join(td, "a.tif")])   # order must not matter
        try:
            across = shapely.box(1015.0, 1990.0, 1025.0, 1995.0)           # 5 m each side of the seam: 50 % of pixels 10, 50 % 20
            s = rd.stat(across)
            assert s.median_m == 15.0 and s.max_m == 20.0, s
            rd.preload((1000.0, 1980.0, 1040.0, 2000.0))
            assert rd.stat(across) == s, "the preloaded window and a direct read disagree"
            assert rd.stat(shapely.box(1030.0, 1990.0, 1032.0, 1992.0)).median_m == 20.0
            only_a = rd.stat(shapely.box(1002.0, 1995.0, 1006.0, 1998.0))
            assert only_a.median_m == 10.0
            assert not rd.stat(shapely.box(5000.0, 1990.0, 5004.0, 1994.0)).accepted and rd.stat(shapely.box(5000.0, 1990.0, 5004.0, 1994.0)).note == "outside tiles"
            # a footprint mostly on nodata (< 20 % positive) is not accepted: half off the top edge of the tiles
            edge = rd.stat(shapely.box(1005.0, 2000.0 - 1.0, 1007.0, 2000.0 + 9.0))
            assert not edge.accepted and "positive fraction" in edge.note, edge
        finally:
            rd.close()

        # anchors from synthetic tables: filed, under construction, low confidence, forbidden names, unflagged-only towers
        lm_head = ("name,best_height_m,best_height_basis,build_status,overture_id,source_url,floors_above_ground,use_class,completion_year,"
                   "post_2023_epoch,status_as_of")
        lm_rows = ["A,50,published (high),built,id-a,http://a,,,2019,,", "B,60,filed (EC) (high),built,id-b,http://b,,,2019,,",
                   "C,70,published (medium),under construction,id-c,http://c,,,,,", "D,24,floors estimate (medium; 4 m/storey),built,id-d,http://d,6,office/IT,,no,",
                   "E,30,floors estimate (low; 4 m/storey),built,id-e,http://e,7.5,office/IT,2019,,", "Qualcomm Commerzone (KRC),100,published (medium),built,id-f,http://f,,,2023,,",
                   "F,40,floors estimate (high; 4 m/storey),built,id-g,http://g,10,office/IT,,,2021-05-01", "G,45,published (medium),proposed,id-h,http://h,,,,,",
                   "H,65,published (high),built,id-c1,https://www.skyscrapercenter.com/building/h/1,,,2015,,", "I,66,floors estimate (high; 4 m/storey),built,id-c2,https://ctbuh.org/x,16.5,office/IT,2015,,",
                   "J,67,published (high),built,id-c3,https://www.skyscrapercenter.com/building/j/2; http://primary-j,,,2015,,",
                   # the table's residential 3.3 + 4 m height is never used; an unevidenced use ("other") has no floors rung; a hospital is 4.5 m
                   "K,70,floors estimate (medium; 3.3 m/storey +4 m ground),built,id-k,http://k,20,residential,2018,,",
                   "L,8,floors estimate (medium; 4 m/storey),built,id-l,http://l,2,other,2018,,", "M,36,floors estimate (medium; 4.5 m/storey),built,id-m,http://m,8,hospital/hotel,2018,,",
                   # Wikipedia's tallest-buildings list is CTBUH-derived: refused alone, dropped beside a primary url
                   "W,105,published (medium),built,id-w1,https://en.wikipedia.org/w/index.php?title=List_of_tallest_buildings_in_Hyderabad&oldid=1179950927,25,residential,2023,,",
                   "X,101,published (medium),built,id-w2,https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Hyderabad; http://primary-x,,,2023,,2023-05-01",
                   # the completion gate (Amendment 5): a listing or OSM status source, a status other than built, a completion after 2023
                   "N,50,published (high),built,id-n,https://houssed.com/x,,,2019,,", "O,50,published (high),built,id-o,https://www.openstreetmap.org/way/1,,,2019,,",
                   "P,30,floors estimate (medium; 4 m/storey),built,id-p,http://p,7,office/IT,2025,,", "Q,30,floors estimate (medium; 4 m/storey),built,id-q,http://q,7,office/IT,,yes,",
                   "R,30,floors estimate (medium; 4 m/storey),unknown,id-r,http://r,7,office/IT,,,", "S,30,floors estimate (medium; 4 m/storey),built,id-s,https://houssed.com/s; http://dev-s,7,office/IT,2022,,",
                   # ... and no evidence of completion BY 2023: built as of 2025 with no year (Vamsiram SD), built with no date at all
                   "U,30,floors estimate (medium; 4 m/storey),built,id-u,http://u,7,office/IT,,,2025-04-29", "V,30,floors estimate (medium; 4 m/storey),built,id-v,http://v,7,office/IT,,,"]
        tw_head = ("name,height_m_published,status,source_url,footprint_match,overture_id,used_in_stats_audited,confidence_audited,"
                   "audit_flag,stats_group_audited,year")
        tw_rows = ["T1,101.05,completed,http://t1,ok,id-t1,yes,medium,,A published,2019", "T2,153,completed,http://t2,ok,id-t2,yes,high,cited page lacks 153 m,A published,",
                   "T3,90,under construction,http://t3,ok,id-t3,yes,high,,A published,", "T4,80,completed,http://t4,ok,id-t4,yes,low,,A published,",
                   "T5,70,completed,http://t5,ok,id-g,yes,high,,A published,2016", "T6,60,completed,http://t6,ok,id-t6,yes,high,,B floors-only,",
                   "T7,65.5,completed,https://www.skyscrapercenter.com/building/t7/3,ok,id-c4,yes,high,,A published,2012",
                   "T8,88,completed,http://t8,ok,id-t8,yes,high,,A published,2025", "T9,77,completed,http://t9,ok,id-t9,yes,medium,,A published,2014",
                   # completed with no year: undated (on id-w1, Galaxy, the landmark row's 2023 is CTBUH-derived and dates nothing)
                   "T10,105,completed,http://t10,ok,id-w1,yes,medium,,A published,", "T11,90,completed,http://t11,ok,id-t11,yes,high,,A published,"]
        lmp, twp = os.path.join(td, "lm.csv"), os.path.join(td, "tw.csv")
        with open(lmp, "w", encoding="utf-8") as out:
            out.write("\n".join([lm_head, *lm_rows]) + "\n")
        with open(twp, "w", encoding="utf-8") as out:
            out.write("\n".join([tw_head, *tw_rows]) + "\n")
        pins = {"lm.csv": hashlib.sha256(open(lmp, "rb").read()).hexdigest(), "tw.csv": hashlib.sha256(open(twp, "rb").read()).hexdigest()}
        dropped: list[str] = []
        gate: Gate = {}
        got = read_anchors(lmp, twp, pins, dropped, gate)
        assert sorted(got) == ["id-a", "id-c3", "id-d", "id-g", "id-k", "id-m", "id-s", "id-t1", "id-t9", "id-w2"], sorted(got)
        held = {k: v for k, v in gate.items() if v is not None}
        assert held == {"id-c": "not_built", "id-h": "not_built", "id-n": "status_low", "id-o": "status_low", "id-p": "built_after_2023",
                        "id-q": "built_after_2023", "id-r": "not_built", "id-t8": "built_after_2023", "id-u": "completion_undated",
                        "id-v": "completion_undated", "id-t11": "completion_undated", "id-c1": "completion_undated", "id-c2": "completion_undated",
                        "id-c4": "completion_undated", "id-w1": "completion_undated"}, held
        assert gate["id-g"] is None and gate["id-d"] is None and gate["id-c3"] is None, "one dated row dates the footprint; a CTBUH-only row (id-w1, Galaxy) dates nothing (E5)"
        # an override never supplies a completion: on a footprint with no other anchor it applies only where a table row dates it by 2023
        skipped_ov: list[str] = []
        kept_ov = apply_overrides(got, [UseOverride(i, "office/IT", 25, None, "http://dev", "q") for i in ("id-n", "id-u", "id-zz", "id-w1")],
                                  gate, skipped_ov)
        assert skipped_ov == ["id-n: status_low", "id-u: completion_undated", "id-zz: completion_undated", "id-w1: completion_undated"], skipped_ov
        assert [i for i in ("id-n", "id-u", "id-zz", "id-w1") if i in kept_ov] == [], "Galaxy: its 2023 comes only from the CTBUH-derived list, so no anchor"
        assert (got["id-k"].height_m, got["id-m"].height_m, got["id-d"].height_m) == (66.0, 36.0, 24.0), got
        assert floors_height(25, "residential") == 82.5 and floors_height(2, "other") is None and floors_height(2, "") is None
        # E5: CTBUH-only rows (either table, either rung) fall through; a primary url beside a CTBUH one is kept and cited alone
        # (id-w1, Galaxy, is now held earlier, by S2: its 2023 has no month and no second dated source, so E5 never sees it)
        assert sorted(dropped) == ["landmark-heights-v2:id-c1", "landmark-heights-v2:id-c2", "towers-audited:id-c4"], dropped
        assert got["id-w2"].ref["url"] == "http://primary-x"
        for wiki in ("https://en.m.wikipedia.org/wiki/List_of_tallest_buildings_in_Hyderabad", "https://en.wikipedia.org/w/index.php?title=List+of+tallest+buildings+in+Hyderabad&action=history"):
            assert primary_url(wiki) is None, wiki
        assert primary_url("https://en.wikipedia.org/wiki/Park_Hyatt_Hyderabad") == "https://en.wikipedia.org/wiki/Park_Hyatt_Hyderabad"
        assert got["id-c3"].ref["url"] == "http://primary-j" and primary_url("") == "" and primary_url("https://skyscrapercenter.com/city/x") is None
        assert got["id-g"].rung == "published" and got["id-g"].height_m == 70.0 and got["id-g"].ref["id"] == "towers-audited:id-g", "published beats floors"
        assert got["id-d"].rung == "floors" and got["id-a"].ref == {"id": "landmark-heights-v2:id-a", "url": "http://a"}
        # a use override re-types a floors anchor of the stated height; any other anchor state refuses
        ov = UseOverride("id-d", "office/IT", 20, Metres(24.0), "http://dev", "q")
        moved = apply_overrides(got, [ov])
        assert moved["id-d"] == Anchor("floors", Metres(80.0), {"id": "anchor-overrides:id-d", "url": "http://dev"}, 20.0, got["id-d"].name, "q") \
            and got["id-d"].height_m == 24.0 and got["id-d"].floors is not None
        # an override of a footprint the tables leave without an anchor (was_m None) supplies the floors itself
        assert apply_overrides(got, [UseOverride("id-zz", "residential", 25, None, "http://dev2", "q")])["id-zz"] == \
            Anchor("floors", Metres(82.5), {"id": "anchor-overrides:id-zz", "url": "http://dev2"}, 25.0, "", "q")
        for bad in (UseOverride("id-a", "office/IT", 20, Metres(50.0), "u", "q"), UseOverride("id-d", "office/IT", 20, Metres(70.0), "u", "q"),
                    UseOverride("id-zz", "office/IT", 20, Metres(24.0), "u", "q"), UseOverride("id-d", "office/IT", 20, None, "u", "q")):
            try:
                apply_overrides(got, [bad])
            except SystemExit:
                pass
            else:
                raise AssertionError(f"{bad} must refuse")

    # the completion gate itself: positive evidence of completion by 2023 (a year <= 2023, a built status dated <= 2023, post_2023_epoch "no")
    # S2: the layer is dated 30 June 2023, so a 2023 completion needs its month by June, a built status dated by June, or a second dated source
    assert StatusEvidence(True, "medium", 2023, None).refusal() == "completed_2023_unproven", "Sattva Knowledge Park T1: 'completed 2023', no month"
    assert StatusEvidence(True, "medium", 2023, None, completion_month=6).refusal() is None
    assert StatusEvidence(True, "medium", 2023, None, completion_month=7).refusal() == "completed_2023_unproven"
    assert StatusEvidence(True, "medium", 2023, None, (2023, 6, 22)).refusal() is None, "a built status dated by June 2023"
    assert StatusEvidence(True, "medium", 2023, None, (2023, 0, 0)).refusal() == "completed_2023_unproven", "a 2023 status with no month"
    assert StatusEvidence(True, "medium", 2023, None, dated_source=True).refusal() is None and StatusEvidence(True, "medium", 2022, None).refusal() is None
    assert StatusEvidence(True, "medium", 2024, None).refusal() == StatusEvidence(True, "medium", 2019, True).refusal() == "built_after_2023"
    assert StatusEvidence(True, "high", None, None, (2025, 4, 29)).refusal() == "completion_undated", "built as of 2025, no year: refused"
    assert StatusEvidence(True, "medium", None, False).refusal() is None, "post_2023_epoch no: passes"
    assert StatusEvidence(True, "high", None, None, (2023, 0, 0)).refusal() == "completion_undated" and StatusEvidence(True, "high", None, None).refusal() == "completion_undated"
    # S1: a status recorded before a completion the row itself calls proposed / expected dates nothing (Sohini: 2018-11-27 against 14 Apr 2020)
    assert StatusEvidence(True, "high", None, None, (2018, 11, 27), expected=(2020, 4, 14)).refusal() == "status_before_completion"
    assert StatusEvidence(True, "high", None, None, (2020, 5, 1), expected=(2020, 4, 14)).refusal() is None
    assert StatusEvidence(True, "high", None, None, (2020, 0, 0), expected=(2020, 4, 14)).refusal() is None, "same year, no month: not provably earlier"
    assert StatusEvidence(True, "high", 2019, None, (2018, 1, 1), expected=(2020, 4, 14)).refusal() is None, "a completion year dates it, not the status"
    assert _date("2018-11-27") == (2018, 11, 27) and _date("14 Apr 2020") == (2020, 4, 14) and _date("Dec 2020") == (2020, 12, 0) and _date("2016 ->") == (2016, 0, 0)
    assert _date("2023-05") == (2023, 5, 0) and _date("") is None and _before((2015, 8, 27), (2016, 0, 0)) and not _before((2016, 8, 27), (2016, 0, 0))
    assert expected_completion("mirror says Project Status Completed, proposed completion 14 Apr 2020 (data itself flagged)") == (2020, 4, 14)
    assert expected_completion("2015 press says partly handed over, rest by 2016 -> status built inferred") == (2016, 0, 0)
    assert expected_completion("expected to be completed in the next three years") is None and expected_completion("EC not found online") is None
    sohini = {"build_status": "built", "source_type": "RERA", "completion_year": "", "post_2023_epoch": "", "status_as_of": "2018-11-27",
              "notes": "mirror says Project Status Completed, proposed completion 14 Apr 2020 (data itself flagged inconsistent by the mirror)"}
    assert status_of_row(sohini).refusal() == "status_before_completion" and status_of_row(sohini | {"notes": ""}).refusal() is None
    # value refusals: an EC filing is a permit, never as-built (T-Hub's "[EC Form-1 p.19]"); a v1 floor count read from OSM (Q-City)
    thub = {"notes": "Inaugurated 28 Jun 2022. | OVERRIDE high: 2B+G+9 confirmed [EC Form-1 p.19]", "source_url": "https://investindia.gov.in/x",
            "best_height_basis": "floors estimate (high; 4 m/storey)", "floors": "10"}
    assert value_refusal(thub, v1=True) == "ec_filing" and value_refusal(thub | {"notes": "Inaugurated 28 Jun 2022."}, v1=True) is None
    assert value_refusal(thub | {"notes": "", "source_url": "https://environmentclearance.nic.in/x.pdf"}, v1=False) == "ec_filing"
    assert value_refusal(thub | {"notes": "EC not found online (pre-2014 SEIAA AP likely)."}, v1=False) is None, "no EC citation in Rainbow Vistas' note"
    qcity = thub | {"notes": "Construction World 2009", "floors": "2 blocks (OSM levels 10)"}
    assert value_refusal(qcity, v1=True) == "listing_osm" and value_refusal(qcity, v1=False) is None, "wave 2 reads its own source_type"
    assert value_refusal(qcity | {"best_height_basis": "published (high)"}, v1=True) is None
    assert floors_approx({"notes": "Project-wide value for Phase 1 (448 apts). Not block-specific.", "floors_flag": ""})
    assert floors_approx({"notes": "", "floors_flag": "RANGE 19-23; midpoint used"}) and not floors_approx({"notes": "Single building.", "floors_flag": ""})
    assert StatusEvidence(True, "low", 2019, None).refusal() == "status_low" and StatusEvidence(False, "high", 2019, None).refusal() == "not_built"
    # My Home Tarkshya: developer floors, status not stated by the developer, "Ready to Occupy" only in an unopened listing snippet
    tarkshya = {"build_status": "unknown", "source_type": "developer", "completion_year": "", "post_2023_epoch": "", "status_as_of": "2026-12-06"}
    assert status_of_row(tarkshya).refusal() == "not_built"
    assert status_of_row(tarkshya | {"build_status": "built", "source_type": "listing"}).refusal() == "status_low"
    # Vamsiram SD Tech Park: RERA "Completed" as of 2025-04-29, no completion year: undated; a year or an epoch "no" would date it
    vamsiram = {"build_status": "built", "source_type": "RERA", "completion_year": "", "post_2023_epoch": "", "status_as_of": "2025-04-29"}
    assert status_of_row(vamsiram).refusal() == "completion_undated"
    assert status_of_row(vamsiram | {"completion_year": "2019"}).refusal() is None and status_of_row(vamsiram | {"post_2023_epoch": "No"}).refusal() is None
    assert status_of_row(vamsiram | {"status_as_of": "2021-05-01"}).refusal() is None and status_of_row(vamsiram | {"status_as_of": "Dec 2020"}).refusal() is None
    # S-3: a built status counts only when dated by 30 June 2023; a bare 2023 is no date
    assert status_of_row(vamsiram | {"status_as_of": "2023-06-30"}).refusal() is None and status_of_row(vamsiram | {"status_as_of": "2023-05"}).refusal() is None
    for late in ("2023-11-20", "2023-07-01", "2023", "Nov 2023"):
        assert status_of_row(vamsiram | {"status_as_of": late}).refusal() == "completion_undated", late

    # wave 2: every do_not_use reason refuses; floors x the use's storey height, no ground allowance (ccbc38e0); "other" use: no floors rung
    def w2(**kw: str) -> dict[str, str]:
        base = {"name": "R", "best_height_m": "70", "best_height_basis": "floors estimate (medium; 3.3 m/storey)", "build_status": "built",
                "floors_above_ground": "20", "use_class": "residential", "podium_stilt_above_ground": "", "ground_allowance_m": "0", "source_type": "press",
                "overture_id": "id-r", "match_method": "hint (agent-identified footprint)", "in_square": "yes", "e5_db_derived": "",
                "floors_flag": "", "do_not_use": "", "source_url": "http://r", "completion_year": "2019", "post_2023_epoch": "", "status_as_of": ""}
        return base | kw
    assert wave2_skip(w2()) is None and wave2_height(w2()) == ("floors", 66.0), "never the table's height, never +4 m"
    assert wave2_height(w2(podium_stilt_above_ground="3")) == ("floors", 66.0) and wave2_height(w2(use_class="office/IT")) == ("floors", 80.0)
    assert wave2_height(w2(use_class="hospital/hotel", floors_above_ground="8")) == ("floors", 36.0) and wave2_height(w2(use_class="other")) is None
    assert wave2_height(w2(best_height_basis="published (medium)")) == ("published", 70.0)
    for kw, why in (({"do_not_use": "x"}, "do_not_use"), ({"e5_db_derived": "yes"}, "e5"), ({"best_height_basis": "floors estimate (low; 3.3"}, "basis"),
                    ({"best_height_basis": "Open Buildings 2.5D median"}, "basis"), ({"build_status": "under construction"}, "not_built"),
                    ({"build_status": "unknown", "source_type": "developer"}, "not_built"), ({"source_type": ""}, "status_low"),
                    ({"completion_year": "2026"}, "built_after_2023"), ({"post_2023_epoch": "yes"}, "built_after_2023"),
                    ({"completion_year": ""}, "completion_undated"), ({"completion_year": "", "status_as_of": "2025-03-31"}, "completion_undated"),
                    ({"floors_flag": "LOWER_BOUND (not used)"}, "lower_bound"), ({"source_type": "listing"}, "listing_osm"),
                    ({"match_method": "none within 40 m"}, "unlocated"), ({"overture_id": ""}, "unlocated"), ({"in_square": "no (outside)"}, "outside"),
                    ({"name": "Prestige Tranquil (Towers 1-4)"}, "unreliable")):
        assert wave2_skip(w2(**kw)) == why, (kw, wave2_skip(w2(**kw)))
    assert wave2_skip(w2(completion_year="", status_as_of="2021-05-01")) is None and wave2_skip(w2(completion_year="", post_2023_epoch="no")) is None
    assert wiki_list_only("https://en.wikipedia.org/w/index.php?title=List_of_tallest_buildings_in_Hyderabad&oldid=1")
    assert not wiki_list_only("https://en.wikipedia.org/wiki/GVK_One") and not wiki_list_only("http://a; https://en.wikipedia.org/wiki/List_of_tallest_x")
    wl = Anchor("published", Metres(101.05), {"id": "towers-audited:p", "url": "https://en.wikipedia.org/w/index.php?title=List_of_tallest_buildings_in_Hyderabad"})
    fd = _city.AREAS["financial-district"]
    assert anchors_for(_city.AREAS["jubilee-hills"], {"p": wl}, {}) == {"p": wl}, "wave 1 reads its anchors untouched"
    assert anchors_for(fd, {"p": wl, "f": flo}, {"f": pub}) == {"f": pub}, "wave 2: list-only dropped, published beats floors"
    half = Anchor("floors", Metres(26.0), {"id": "landmark-heights-v2:h", "url": "u"}, 6.5, "Half")
    assert anchors_for(fd, {"h": half}, {}) == {} and anchors_for(_city.AREAS["jubilee-hills"], {"h": half}, {}) == {"h": half}, "part floors: wave 2 only"
    assert ob_tiles(_city.AREAS["kokapet-neopolis"]) == ("tile_0PX-jEEaiBo.tif", "tile_f00yNfQ-CZo.tif") and ob_tiles(fd) == OB_TILES

    # UT-GLOBUS match: the polygon with the largest share >= 50 %, height clipped to [0, 150]; None when no polygon covers half
    foot = [shapely.box(0, 0, 10, 10), shapely.box(100, 0, 110, 10), shapely.box(200, 0, 210, 10), shapely.box(300, 0, 310, 10)]
    polys = [shapely.box(-1, -1, 7, 11), shapely.box(100, 0, 104, 10), shapely.box(200, 0, 230, 10), shapely.box(205, 0, 209, 10)]
    m = match_utglobus(foot, UtGlobus(polys, [9.0, 30.0, 400.0, 12.0]))
    assert m == [9.0, None, 150.0, None], m
    assert match_utglobus(foot, UtGlobus([], [])) == [None] * 4

    # the note carries HEIGHTS-STATEMENT's sentences and no forbidden wording
    assert sorted(_SCOPE) == sorted(a.id for a in _city.AREAS.values() if a.city == "hyderabad"), sorted(_SCOPE)
    for aid, own in _SCOPE.items():
        note = height_note(aid)
        for banned in ("validated", "calibrated", "over-read", "accurate to", "censored", "4 of 8", "banjara", "lodha", "153 m"):
            assert banned not in (note + CROSS_CHECK).lower(), (aid, banned)
        assert own in note and not any(o in note for k, o in _SCOPE.items() if k != aid), aid
        assert note.startswith("Building heights from Google Open Buildings 2.5D (2023)") and _TOWERS in note, aid
    # licence decision E1 (6 Dec 2026): the Open Buildings heights are elected under ODbL, never granted as CC BY 4.0 inside this database
    ob_clause = SOURCE.split("Heights: ")[1].split("UT-GLOBUS")[0]
    assert "used here under ODbL 1.0" in ob_clause and "footprint (CC BY 4.0)" not in ob_clause, ob_clause

    staged = os.path.join(_city.raw_dir("hyderabad"), "obheights", "tile_8qaURWYP6Fk.tif")
    note_staged = "tiles not staged: parity against ob_stats.csv skipped"
    if os.path.isfile(staged):
        note_staged = _self_test_parity()
    print(f"_src_obheights self-test: ok (ladder order, 40.0 m boundary, band clamp, sha refusal, seam read, anchors, UT-GLOBUS match; {note_staged})")


def _self_test_parity(sample: int = 300) -> str:
    """With the tiles staged: recompute the OB stat of a spread of footprints of each area and require the research csv's values; and, for
    the committed buildings files, every ob25d / ob25d-unverified row's h equals the csv median to the row's 2-decimal rounding."""
    raw = _city.raw_dir("hyderabad")
    oracle = os.path.join(raw, "heights", "ob_stats.csv")
    if not os.path.isfile(oracle):
        return "ob_stats.csv not staged: parity skipped"
    tiles = [os.path.join(raw, "obheights", n) for n in ("tile_0PX-jEEaiBo.tif", "tile_8qaURWYP6Fk.tif")]
    for t in tiles:
        verify(t)
    reader = ObReader(tiles)
    compared = 0
    try:
        for area in (a for a in _city.AREAS.values() if a.city == "hyderabad"):
            feet = read_footprints(os.path.join(raw, "overture", "overture-2026-11-18.0-buildings.parquet"), area)
            pick = feet[::max(1, len(feet) // sample)]
            n, bad = check_parity(oracle, {f.oid: reader.stat(f.geom) for f in pick})
            assert not bad, (area.id, bad[:3])
            compared += n
    finally:
        reader.close()
    with open(verify(oracle), encoding="utf-8", newline="") as fh:
        med = {r["overture_id"]: float(r["median_m"]) for r in csv.DictReader(fh) if r["accepted"] == "True"}
    shipped = 0
    for area in (a for a in _city.AREAS.values() if a.city == "hyderabad"):
        path = os.path.join(_city.data_dir("hyderabad"), f"{area.id}-buildings.json")
        if not os.path.isfile(path):
            continue
        with open(path, encoding="utf-8") as fh:
            doc = cast(CityBuildingsFile, json.load(fh))
        for r in doc["b"]:
            oid = r["src_id"].split("#")[0]
            if r["hSource"] in ("ob25d", "ob25d-unverified") and oid in med:      # the csv's universe is a lon/lat box: a few edge ids are not in it
                shipped += 1
                assert abs(r["h"] - med[oid]) <= 0.005 + 1e-6, r["src_id"]
    return f"parity with ob_stats.csv: {compared} footprints recomputed, {shipped} shipped rows checked, 0 mismatches"


if __name__ == "__main__":
    self_test()
