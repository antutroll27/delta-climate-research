/**
 * Per-building height provenance, and the building card's wording for it (plan section 2.1, "Browser contract").
 *
 * A city's `{area}.json` may carry two optional parallel arrays beside the rows `b`, and a key list:
 *   heightTiers  ordered `HSource` names, the index space of `hs`
 *   hs           per building, an index into `heightTiers`
 *   hb           per building, `[lo, hi]` metres (the 80 % band) or null
 *   hRefs        OPTIONAL and SPARSE: `{"<row index>": ["https://...", ...]}`, the citation URLs of a `published` or `floors` row,
 *                so the card links the source its line names (AUDIT-final M5); absent means no row has one
 *   hFloors      OPTIONAL and SPARSE: `{"<row index>": <integer floors>}`, the sourced floor count of a `floors` row (QA M3), so
 *                the card's Floors row prints the count that was counted, never round(h / 3.2); absent means no row has one
 *   hFloorsApprox OPTIONAL and SPARSE: `["<row index>", ...]`, the `floors` rows (each with an `hFloors` count) whose count is
 *                project-wide or approximate (Hyderabad final audit NIT 8: one Rainbow Vistas count on thirteen blocks), so the
 *                card's header reads "Floors ≈" over that count; absent means every exported count is a counted one
 * and, read by `parseBuildingNames` because a name is not a height and needs no ladder:
 *   bNames       OPTIONAL and SPARSE: `{"<row index>": "<name>"}`, the building's name (Overture `names.primary`, else the
 *                landmark table's), printed in the card's title row instead of "#825" (QA M3); absent means no row has one
 * ABSENT MEANS TODAY'S BEHAVIOUR, byte for byte: `parseHeightProvenance` returns null and the card prints what it always printed,
 * so Kolkata, Bengaluru and Amsterdam do not move. PRESENT-BUT-MALFORMED THROWS: a guard that parses more loosely than the
 * contract it guards is worse than none, so a short `hs` array is a build-time failure and never a card that quietly says nothing.
 *
 * THE FIVE SOURCES are the rungs of the heights ladder, first applicable wins:
 *   published         a published height with a cited source (developer page, Wikipedia, ...); filed (permitted) heights and
 *                     CTBUH-only values are refused by the pipeline and never reach a file
 *   floors            a sourced floor count times a storey height for the use (3.3 residential, ~4.0 office, ~4.5 hospital or hotel)
 *   ob25d             Open Buildings 2.5D MEDIAN over the footprint, under 40 m, with an 80 % band
 *   ob25d-unverified  the same median above 40 m: above the range the laser comparison covered, and the dataset tops out near 98 m
 *   fill              no positive pixel: 2.5 m, the existing fill convention, carried openly
 * The wording says only what each rung is. It never gives a per-building precision (HEIGHTS-STATEMENT forbidden claim 4) and
 * never says "checked", "validated" or "calibrated" of a building or a band: the band is ONE pooled comparison over the three
 * squares (115 laser plus 7 floor-count heights), not an area-level check, and two of the squares are badged Not yet checked (forbidden claim 5). The only form allowed is the
 * negation "not laser-checked".
 */

import { CLASS_WORDS, EPOCH_WORDS, EVIDENCE_LABEL, REFERS_WORDS, UNCERTAINTY_WORDS, analysisUses, documentedRecord } from '../../../data/height-confidence-copy.ts';

export const H_SOURCES = ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill'] as const;
export type HSource = (typeof H_SOURCES)[number];

export interface SourceWording {
  /** the first words of the small line under the height */
  readonly label: string;
  /** the rest of it: what the number is, in one clause */
  readonly detail: string;
}

export const SOURCE_WORDING: Readonly<Record<HSource, SourceWording>> = Object.freeze({
  published: { label: 'Published height', detail: 'a published figure with a cited source, not laser-checked' },
  floors: { label: 'From floor count', detail: 'floors times a storey height for its use, not laser-checked' },
  'ob25d': { label: 'Satellite estimate', detail: 'Open Buildings 2.5D, median over the footprint' },
  'ob25d-unverified': { label: 'Unverified height', detail: 'from satellite data above the range of the laser comparison (about 40 m); it cannot show heights above about 98 m' },
  fill: { label: 'No height data', detail: '2.5 m fill value, not a measurement' },
});

/**
 * HEIGHTS-STATEMENT Amendment 7 (applies founder Amendment 5 per building): on the two satellite rungs the line's label adds
 * when the measurement was made ("Satellite estimate, as measured in 2023"), so a tower part-built in 2023 reads as a 2023
 * reading, not as a wrong height. THE YEAR IS THE FILE'S, not a constant (Fable FE re-check N3): it is read from the area file's
 * own `source`, the year in brackets after "Open Buildings 2.5D" ("Google Open Buildings 2.5D Temporal (2023) median ..."). A file
 * whose source names no such year (another city's height source, a later release written differently) prints no phrase at all.
 */
const SATELLITE: ReadonlySet<HSource> = new Set<HSource>(['ob25d', 'ob25d-unverified']);
const SATELLITE_YEAR = /Open Buildings 2\.5D[^()]*\((\d{4})\)/;

/** The Open Buildings 2.5D year an area file's `source` names, or null when it names none. */
export function satelliteYear(source: unknown): number | null {
  if (typeof source !== 'string') return null;
  const m = SATELLITE_YEAR.exec(source);
  return m === null ? null : Number(m[1]);
}

/** The phrase the satellite rungs add for a measurement year. */
export const measuredWhen = (year: number): string => `as measured in ${year}`;

/** The card line's label for a rung: SOURCE_WORDING's, with `measuredWhen(year)` on the satellite rungs when the file names a year. */
export function rungLabel(src: HSource, year: number | null): string {
  const { label } = SOURCE_WORDING[src];
  return SATELLITE.has(src) && year !== null ? `${label}, ${measuredWhen(year)}` : label;
}

export type HeightBand = readonly [number, number];

export interface HeightProvenance {
  readonly tiers: readonly HSource[];
  readonly hs: readonly number[];
  readonly hb: readonly (HeightBand | null)[];
  /** row index -> its citation URLs (published and floors rows only); empty when the file carries no `hRefs` */
  readonly refs: ReadonlyMap<number, readonly string[]>;
  /** row index -> its sourced floor count (floors rows only); empty when the file carries no `hFloors` */
  readonly floors: ReadonlyMap<number, number>;
  /** rows whose `hFloors` count is project-wide or approximate (`hFloorsApprox`); empty when the file carries none */
  readonly floorsApprox: ReadonlySet<number>;
  /** the Open Buildings 2.5D year the file's `source` names (`satelliteYear`), or null: the satellite rungs' "as measured in" */
  readonly measuredYear: number | null;
}

/** The most floors a count may claim: above any building on Earth (163), so a unit slip (a height in metres) is refused. */
export const MAX_FLOORS = 200;
/** The longest name the title row takes; a longer string is a joined list or a description, not a name. */
export const MAX_NAME_CHARS = 120;

/** The rungs a citation may sit on. */
const CITED: ReadonlySet<HSource> = new Set<HSource>(['published', 'floors']);

/** A sparse block's key: a canonical row index below `count` (no sign, no leading zero, no fraction). */
const rowIndex = (k: string, count: number): number | null => {
  const idx = Number(k);
  return /^(0|[1-9]\d*)$/.test(k) && idx < count ? idx : null;
};

const isPlainObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

const isHttps = (x: unknown): x is string => {
  if (typeof x !== 'string' || /["<>\s]/.test(x)) return false;
  try { return new URL(x).protocol === 'https:'; } catch { return false; }
};

const isSource = (x: unknown): x is HSource => typeof x === 'string' && (H_SOURCES as readonly string[]).includes(x);

/**
 * Read the optional provenance off a parsed area file. `count` is the number of building rows; every array must have exactly
 * that length. Returns null when the file carries no `hs` (every city but Hyderabad); throws RangeError when it carries one that
 * does not satisfy the contract.
 */
export function parseHeightProvenance(d: Readonly<Record<string, unknown>>, count: number): HeightProvenance | null {
  if (d['hs'] === undefined) return null;
  const { heightTiers, hs, hb } = d;
  if (!Array.isArray(heightTiers) || heightTiers.length === 0 || !heightTiers.every(isSource)) {
    throw new RangeError(`height provenance: heightTiers must be a non-empty list of ${H_SOURCES.join(' | ')}`);
  }
  if (new Set(heightTiers).size !== heightTiers.length) throw new RangeError('height provenance: heightTiers repeats a key');
  if (!Array.isArray(hs) || hs.length !== count) {
    throw new RangeError(`height provenance: hs has ${Array.isArray(hs) ? hs.length : 'no'} entries for ${count} buildings`);
  }
  if (!hs.every((i) => Number.isInteger(i) && i >= 0 && i < heightTiers.length)) {
    throw new RangeError('height provenance: an hs entry is not an index into heightTiers');
  }
  if (!Array.isArray(hb) || hb.length !== count) {
    throw new RangeError(`height provenance: hb has ${Array.isArray(hb) ? hb.length : 'no'} entries for ${count} buildings`);
  }
  const band = (x: unknown): x is HeightBand =>
    Array.isArray(x) && x.length === 2 && x.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0) && x[0] <= x[1];
  if (!hb.every((x) => x === null || band(x))) throw new RangeError('height provenance: an hb entry is neither null nor [lo, hi] with 0 <= lo <= hi');
  const refs = new Map<number, readonly string[]>();
  const { hRefs, hFloors } = d;
  if (hRefs !== undefined) {
    if (!isPlainObject(hRefs)) throw new RangeError('height provenance: hRefs must be an object');
    for (const [k, v] of Object.entries(hRefs)) {
      const idx = rowIndex(k, count);
      if (idx === null) throw new RangeError(`height provenance: hRefs key ${k} is not a row index`);
      const tier = heightTiers[hs[idx] as number];
      if (tier === undefined || !CITED.has(tier)) throw new RangeError(`height provenance: hRefs on row ${k}, a ${String(tier)} row; only published and floors rows cite a source`);
      if (!Array.isArray(v) || v.length === 0 || !v.every(isHttps)) throw new RangeError(`height provenance: hRefs row ${k} is not a list of https URLs`);
      refs.set(idx, v);
    }
  }
  const floors = new Map<number, number>();
  if (hFloors !== undefined) {
    if (!isPlainObject(hFloors)) throw new RangeError('height provenance: hFloors must be an object');
    for (const [k, v] of Object.entries(hFloors)) {
      const idx = rowIndex(k, count);
      if (idx === null) throw new RangeError(`height provenance: hFloors key ${k} is not a row index`);
      const tier = heightTiers[hs[idx] as number];
      if (tier !== 'floors') throw new RangeError(`height provenance: hFloors on row ${k}, a ${String(tier)} row; only floors rows carry a floor count`);
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > MAX_FLOORS) throw new RangeError(`height provenance: hFloors row ${k} is not an integer from 1 to ${MAX_FLOORS}`);
      floors.set(idx, v);
    }
  }
  const floorsApprox = new Set<number>();
  const { hFloorsApprox } = d;
  if (hFloorsApprox !== undefined) {
    if (!Array.isArray(hFloorsApprox)) throw new RangeError('height provenance: hFloorsApprox must be a list of row-index strings');
    for (const k of hFloorsApprox) {
      const idx = typeof k === 'string' ? rowIndex(k, count) : null;
      if (idx === null) throw new RangeError(`height provenance: hFloorsApprox entry ${JSON.stringify(k)} is not a row index`);
      if (!floors.has(idx)) throw new RangeError(`height provenance: hFloorsApprox row ${k} has no hFloors count; only a floors row with a count can be approximate`);
      if (floorsApprox.has(idx)) throw new RangeError(`height provenance: hFloorsApprox repeats row ${k}`);
      floorsApprox.add(idx);
    }
  }
  return { tiers: heightTiers, hs: hs as number[], hb: hb as (HeightBand | null)[], refs, floors, floorsApprox, measuredYear: satelliteYear(d['source']) };
}

/**
 * Read the optional `bNames` block off a parsed area file: row index -> the building's name. EMPTY when the file carries none
 * (every city today), so the card's title row prints "#825" as it always has. Independent of the height arrays: a name is not a
 * height. PRESENT-BUT-MALFORMED THROWS, as `hRefs` does: a key that is not a row index below `count`, or a value that is not a
 * trimmed, non-empty string of at most MAX_NAME_CHARS characters with no control character and no `<` or `>`.
 */
export function parseBuildingNames(d: Readonly<Record<string, unknown>>, count: number): ReadonlyMap<number, string> {
  const names = new Map<number, string>();
  const { bNames } = d;
  if (bNames === undefined) return names;
  if (!isPlainObject(bNames)) throw new RangeError('building names: bNames must be an object');
  for (const [k, v] of Object.entries(bNames)) {
    const idx = rowIndex(k, count);
    if (idx === null) throw new RangeError(`building names: bNames key ${k} is not a row index`);
    if (typeof v !== 'string' || v.length === 0 || v.length > MAX_NAME_CHARS || v.trim() !== v
      || /[\u0000-\u001f\u007f<>]/.test(v)) {
      throw new RangeError(`building names: bNames row ${k} is not a trimmed name of 1 to ${MAX_NAME_CHARS} characters`);
    }
    names.set(idx, v);
  }
  return names;
}

/** The source of building `idx`. */
export function sourceOf(p: HeightProvenance, idx: number): HSource | null {
  const i = p.hs[idx];
  return i === undefined ? null : p.tiers[i] ?? null;
}

const metres = (v: number): string => v.toFixed(1);
const attr = (v: string): string => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The row's source link(s), in the card's existing link form: "source", then "source 2", ... for a row that cites several. */
const sourceLinks = (urls: readonly string[]): string => urls.map((u, i) =>
  ` · <a href="${attr(u)}" target="_blank" rel="noopener noreferrer">source${i === 0 ? '' : ` ${i + 1}`}</a>`).join('');

/**
 * The band building `idx` SHOWS: its `[lo, hi]` on the `ob25d` rung when the file carries one, else null. The one condition the
 * card's "likely X–Y m" and the tooltip's band sentence (hyderabad-copy.ts `hyderabadHeightsNote`) both follow.
 */
export function shownBand(p: HeightProvenance, idx: number): HeightBand | null {
  return sourceOf(p, idx) === 'ob25d' ? p.hb[idx] ?? null : null;
}

/**
 * The building card's Height cell for a building, as innerHTML: the number (in a span the stylesheet keeps on one line, its
 * unit joined by a no-break space), then one small line. A band appears only on a satellite estimate that has one ("likely
 * 9–27 m", HEIGHTS-STATEMENT Amendment 3, or "up to 9 m" under rule L2, `bandWords`; what it means is the tooltip's and the
 * methods card's sentence), and a "source" link on a published or floors row whose file names one (`hRefs`). Null for an index the arrays
 * do not cover.
 */
export function heightCardHtml(p: HeightProvenance, idx: number, h: number): string | null {
  const src = sourceOf(p, idx);
  if (src === null) return null;
  const w = SOURCE_WORDING[src];
  const b = shownBand(p, idx);
  const band = b !== null ? ` · ${bandWords(b)}` : '';
  const refs = p.refs.get(idx);
  const links = refs !== undefined && CITED.has(src) ? sourceLinks(refs) : '';
  return `<span class="bc-hv">${metres(h)}${NBSP}m</span><small>${rungLabel(src, p.measuredYear)} · ${w.detail}${band}${links}</small>`;
}

/** The no-break space that keeps a number on the line of its unit ("13.5 m" never wraps to "13.5" / "m", QA M2). */
export const NBSP = '\u00a0';

/** The fill height (heights-PREREG Amendment A rule L1): no drawn building is lower, so a band reaching it has no lower end. */
export const FILL_HEIGHT_M = 2.5;

/**
 * The band's words (heights-PREREG Amendment A rule L2; display only, the numbers are unchanged): "up to Y m" when the band's
 * lower end is at or below the fill height, since "likely 0–9 m" reads as a building that may be 0 m tall; otherwise
 * HEIGHTS-STATEMENT Amendment 3's "likely X–Y m".
 */
export function bandWords(b: HeightBand): string {
  return b[0] <= FILL_HEIGHT_M
    ? `up to ${Math.round(b[1])}${NBSP}m`
    : `likely ${Math.round(b[0])}–${Math.round(b[1])}${NBSP}m`;
}

/** The sourced floor count of building `idx` (`hFloors`, on the `floors` rung only), or null. */
export function sourcedFloors(p: HeightProvenance, idx: number): number | null {
  return sourceOf(p, idx) === 'floors' ? p.floors.get(idx) ?? null : null;
}

/** Whether building `idx`'s sourced floor count is project-wide or approximate (`hFloorsApprox`): its header reads "Floors ≈". */
export function floorsApproximate(p: HeightProvenance, idx: number): boolean {
  return sourcedFloors(p, idx) !== null && p.floorsApprox.has(idx);
}

/** The Floors row's header: "Floors" for a counted (sourced) number, "Floors ≈" for the `round(h / 3.2)` estimate or an approximate count. */
export function floorsHeader(sourced: boolean): string {
  return sourced ? 'Floors' : 'Floors ≈';
}

/**
 * Whether the card's "Floors" row is shown. A file with no provenance (every city but Hyderabad) shows it, as it always has. A file
 * with provenance shows it ONLY on a `floors` row whose file exports the count (`hFloors`), and then the row prints that count
 * (`sourcedFloors`): everywhere else the row would print `round(h / 3.2)`, a count nobody counted, and even on the `floors` rung
 * `h` is floors times a use-based storey height (4.0 m office, 4.5 m hotel), so h / 3.2 is not the sourced count (The Skyview: 22
 * floors sourced, 28 printed).
 */
export function showFloorsRow(p: HeightProvenance | null, idx: number): boolean {
  return p === null || sourcedFloors(p, idx) !== null;
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * HEIGHT-REVIEW (flag-gated, Hyderabad only): an evidence class per building and the CURRENT inventory's documented record.
 *
 * NOTHING BELOW IS CALLED UNLESS THE PAGE IS OPENED WITH `?heightReview=1`; no export above this line changed. The class is a
 * pure function of the rung (the same table scripts/_heights_evidence.py CONFIDENCE_OF_RUNG holds; the unit test pins the two equal
 * through the generated scope/heights-current.json). It says WHAT KIND of evidence a height is, never how good it is.
 * ---------------------------------------------------------------------------------------------------------------------------- */

export const CONFIDENCES = ['measured', 'documented', 'counted', 'modelled', 'modelled-beyond-range', 'placeholder'] as const;
export type Confidence = (typeof CONFIDENCES)[number];

export const CONFIDENCE_OF_SOURCE: Readonly<Record<HSource, Confidence>> = Object.freeze({
  published: 'documented', floors: 'counted', ob25d: 'modelled', 'ob25d-unverified': 'modelled-beyond-range', fill: 'placeholder',
});

export type UncertaintyKind = 'instrument' | 'none-stated' | 'storey-range' | 'pooled-band' | 'unbounded' | 'none';

export const UNCERTAINTY_OF_SOURCE: Readonly<Record<HSource, UncertaintyKind>> = Object.freeze({
  published: 'none-stated', floors: 'storey-range', ob25d: 'pooled-band', 'ob25d-unverified': 'unbounded', fill: 'none',
});

/** One CURRENT record as compiled into scope/heights-current.json (generated by scripts/height-inventory.py; never hand-edited). */
export interface CurrentRecord {
  readonly area: string;
  /** exported row index */
  readonly idx: number;
  /** fingerprint: the public file's `b[idx][0..2]` = [h, x0, y0] */
  readonly row0: readonly [number, number, number];
  /** metres */
  readonly h: number;
  readonly c: 'measured' | 'documented';
  /** 'YYYY-MM-DD' | 'YYYY-MM' | 'YYYY' */
  readonly on: string;
  readonly refers: 'roof' | 'architectural-top' | 'height-unspecified';
  /** https, at least one */
  readonly urls: readonly string[];
}

export interface CurrentInventory {
  readonly baseline: 'hyd-2023.1';
  readonly confidenceOfRung: Readonly<Record<HSource, Confidence>>;
  readonly records: readonly CurrentRecord[];
}

const RECORD_KEYS: readonly string[] = ['area', 'idx', 'row0', 'h', 'c', 'on', 'refers', 'urls'];
const CURRENT_REFERS: readonly string[] = ['roof', 'architectural-top', 'height-unspecified'];
const MONTHS: readonly string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ON_DATE = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;

const onIsValid = (x: unknown): x is string => {
  if (typeof x !== 'string') return false;
  const m = ON_DATE.exec(x);
  if (m === null) return false;
  const month = m[2] === undefined ? 1 : Number(m[2]);
  const day = m[3] === undefined ? 1 : Number(m[3]);
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
};

/** Read `scope/heights-current.json`. Throws RangeError on any malformed field, an unknown key, or a baseline other than hyd-2023.1. */
export function parseCurrentInventory(x: unknown): CurrentInventory {
  if (!isPlainObject(x)) throw new RangeError('current inventory: not an object');
  const keys = Object.keys(x).sort().join();
  if (keys !== 'baseline,confidenceOfRung,records') throw new RangeError(`current inventory: unexpected keys ${keys}`);
  if (x['baseline'] !== 'hyd-2023.1') throw new RangeError('current inventory: baseline must be hyd-2023.1');
  const rung = x['confidenceOfRung'];
  if (!isPlainObject(rung) || Object.keys(rung).sort().join() !== [...H_SOURCES].sort().join()
    || !Object.values(rung).every((v) => (CONFIDENCES as readonly unknown[]).includes(v))) {
    throw new RangeError('current inventory: confidenceOfRung must map each of the five rungs to a confidence class');
  }
  const list = x['records'];
  if (!Array.isArray(list)) throw new RangeError('current inventory: records must be a list');
  const records = list.map((r: unknown, n): CurrentRecord => {
    if (!isPlainObject(r) || Object.keys(r).sort().join() !== [...RECORD_KEYS].sort().join()) throw new RangeError(`current inventory: record ${n} does not have exactly the keys ${RECORD_KEYS.join(', ')}`);
    const { area, idx, row0, h, c, on, refers, urls } = r;
    if (typeof area !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(area)) throw new RangeError(`current inventory: record ${n} area is not an area id`);
    if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0) throw new RangeError(`current inventory: record ${n} idx is not a row index`);
    if (!Array.isArray(row0) || row0.length !== 3 || !row0.every((v) => typeof v === 'number' && Number.isFinite(v))) throw new RangeError(`current inventory: record ${n} row0 is not three finite numbers`);
    if (typeof h !== 'number' || !Number.isFinite(h) || h <= 0 || h > 600) throw new RangeError(`current inventory: record ${n} h is not a height in (0, 600] m`);
    if (c !== 'measured' && c !== 'documented') throw new RangeError(`current inventory: record ${n} c must be measured or documented`);
    if (!onIsValid(on)) throw new RangeError(`current inventory: record ${n} on is not YYYY, YYYY-MM or YYYY-MM-DD`);
    if (typeof refers !== 'string' || !CURRENT_REFERS.includes(refers)) throw new RangeError(`current inventory: record ${n} refers is not a height reference`);
    if (!Array.isArray(urls) || urls.length === 0 || !urls.every(isHttps)) throw new RangeError(`current inventory: record ${n} urls is not a non-empty list of https URLs`);
    return { area, idx, row0: [row0[0], row0[1], row0[2]] as [number, number, number], h, c, on, refers: refers as CurrentRecord['refers'], urls: urls as string[] };
  });
  return { baseline: 'hyd-2023.1', confidenceOfRung: rung as Readonly<Record<HSource, Confidence>>, records };
}

/** The CURRENT record for row `idx` of `area`, or null: also null when the row the record was written against is not `rows[idx]`. */
export function currentRecordFor(inv: CurrentInventory, area: string, rows: readonly (readonly number[])[], idx: number): CurrentRecord | null {
  const r = inv.records.find((q) => q.area === area && q.idx === idx);
  const row = rows[idx];
  if (r === undefined || row === undefined) return null;
  return r.row0.every((v, k) => row[k] === v) ? r : null;
}

/** Every CURRENT record of `area` whose fingerprint matches `rows` (the open area's `b`), by row index; the card looks one up per selection. */
export function currentRecordsOf(inv: CurrentInventory, area: string, rows: readonly (readonly number[])[]): ReadonlyMap<number, CurrentRecord> {
  const out = new Map<number, CurrentRecord>();
  for (const q of inv.records) {
    const r = q.area === area ? currentRecordFor(inv, area, rows, q.idx) : null;
    if (r !== null) out.set(r.idx, r);
  }
  return out;
}

/** The card's one "Evidence class" line for building `idx`, or null for an index the arrays do not cover. */
export function evidenceLineHtml(p: HeightProvenance, idx: number): string | null {
  const src = sourceOf(p, idx);
  if (src === null) return null;
  const year = SATELLITE.has(src) && p.measuredYear !== null ? String(p.measuredYear) : EPOCH_WORDS;
  return `<small class="bc-hreview">${EVIDENCE_LABEL}: ${CLASS_WORDS[CONFIDENCE_OF_SOURCE[src]]} · ${year} · ${UNCERTAINTY_WORDS[UNCERTAINTY_OF_SOURCE[src]]}</small>`;
}

/** "Sep 2019" for 'YYYY-MM' or 'YYYY-MM-DD'; "2019" for 'YYYY'. */
const whenWords = (on: string): string => {
  const m = ON_DATE.exec(on);
  if (m === null || m[2] === undefined) return on.slice(0, 4);
  return `${MONTHS[Number(m[2]) - 1] ?? ''} ${m[1]}`;
};

/**
 * The record the card may show for the picked building. None for a stepped-roof building (`?roofReview=1` AND `?heightReview=1`): its picked
 * `h` is the podium or a core, so "heat and solar use X m" would misstate what the analysis uses.
 */
export function documentedRecordFor(records: ReadonlyMap<number, CurrentRecord> | null, b: { readonly idx: number; readonly stepped?: boolean }): CurrentRecord | undefined {
  return b.stepped === true ? undefined : records?.get(b.idx);
}

/** The card's "Documented record" line: the CURRENT height, what it refers to and when, its source link(s), and the height heat and solar use. */
export function currentRecordHtml(r: CurrentRecord, baselineH: number): string {
  return `<small class="bc-hreview">${documentedRecord(metres(r.h), REFERS_WORDS[r.refers], whenWords(r.on))}${sourceLinks(r.urls)} · ${analysisUses(metres(baselineH))}</small>`;
}
