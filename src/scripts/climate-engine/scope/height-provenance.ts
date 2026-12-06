/**
 * Per-building height provenance, and the building card's wording for it (plan section 2.1, "Browser contract").
 *
 * A city's `{area}.json` may carry two optional parallel arrays beside the rows `b`, and a key list:
 *   heightTiers  ordered `HSource` names, the index space of `hs`
 *   hs           per building, an index into `heightTiers`
 *   hb           per building, `[lo, hi]` metres (the 80 % band) or null
 *   hRefs        OPTIONAL and SPARSE: `{"<row index>": ["https://...", ...]}`, the citation URLs of a `published` or `floors` row,
 *                so the card links the source its line names (AUDIT-final M5); absent means no row has one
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
 * squares (115 laser plus 7 floor-count heights), not an area-level check, and two of the squares are badged Planned (forbidden claim 5). The only form allowed is the
 * negation "not laser-checked".
 */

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

export type HeightBand = readonly [number, number];

export interface HeightProvenance {
  readonly tiers: readonly HSource[];
  readonly hs: readonly number[];
  readonly hb: readonly (HeightBand | null)[];
  /** row index -> its citation URLs (published and floors rows only); empty when the file carries no `hRefs` */
  readonly refs: ReadonlyMap<number, readonly string[]>;
}

/** The rungs a citation may sit on. */
const CITED: ReadonlySet<HSource> = new Set<HSource>(['published', 'floors']);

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
  const { hRefs } = d;
  if (hRefs !== undefined) {
    if (typeof hRefs !== 'object' || hRefs === null || Array.isArray(hRefs)) throw new RangeError('height provenance: hRefs must be an object');
    for (const [k, v] of Object.entries(hRefs)) {
      const idx = Number(k);
      if (!/^(0|[1-9]\d*)$/.test(k) || idx >= count) throw new RangeError(`height provenance: hRefs key ${k} is not a row index`);
      const tier = heightTiers[hs[idx] as number];
      if (tier === undefined || !CITED.has(tier)) throw new RangeError(`height provenance: hRefs on row ${k}, a ${String(tier)} row; only published and floors rows cite a source`);
      if (!Array.isArray(v) || v.length === 0 || !v.every(isHttps)) throw new RangeError(`height provenance: hRefs row ${k} is not a list of https URLs`);
      refs.set(idx, v);
    }
  }
  return { tiers: heightTiers, hs: hs as number[], hb: hb as (HeightBand | null)[], refs };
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
 * The building card's Height cell for a building, as innerHTML: the number, then one small line. A band appears only on a
 * satellite estimate that has one ("likely 9–27 m", HEIGHTS-STATEMENT Amendment 3; what it means is the tooltip's and the methods
 * card's sentence), and a "source" link on a published or floors row whose file names one (`hRefs`). Null for an index the arrays
 * do not cover.
 */
export function heightCardHtml(p: HeightProvenance, idx: number, h: number): string | null {
  const src = sourceOf(p, idx);
  if (src === null) return null;
  const w = SOURCE_WORDING[src];
  const b = shownBand(p, idx);
  const band = b !== null ? ` · likely ${Math.round(b[0])}–${Math.round(b[1])} m` : '';
  const refs = p.refs.get(idx);
  const links = refs !== undefined && CITED.has(src) ? sourceLinks(refs) : '';
  return `${metres(h)} m<small>${w.label} · ${w.detail}${band}${links}</small>`;
}

/**
 * Whether the card's "Floors" row is shown. A file with no provenance (every city but Hyderabad) shows it, as it always has. A file
 * with provenance hides it for EVERY rung: the row prints `round(h / 3.2)`, a count nobody counted, and even on the `floors` rung
 * `h` is floors times a use-based storey height (4.0 m office, 4.5 m hotel), so h / 3.2 is not the sourced count (The Skyview: 22
 * floors sourced, 28 printed). The provenance line already says "From floor count".
 */
export function showFloorsRow(p: HeightProvenance | null): boolean {
  return p === null;
}
