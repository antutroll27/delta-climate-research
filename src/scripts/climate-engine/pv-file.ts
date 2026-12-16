import type { PvFile } from './types';
import type { CityKey } from './scope/registry.ts';
import { hasMeasuredRooftops } from './solar-copy.ts';

/**
 * THE GATE A ROOFTOP-SOLAR FILE PASSES BEFORE ANYTHING PAINTS FROM IT. `null` means "no screen for this area" and every solar surface
 * then says so; a file that gets past here is one the painters can read WITHOUT a guard of their own, so it checks every field they
 * touch and not only the ones that were once seen to break: the name (the join is by index with no id, so a neighbour's file would hand
 * every roof a stranger's figures), every array's length AND every element's type (one `null` in a 20,000-long array would throw in
 * the card, on the first selected roof), the ward totals, the stratum (only the members a painter reads: `mean_loss_raised` and the stratum's `mean_loss` are in the type and in no sentence), the tiers, `basis` and `packing_factor`. A refusal is logged
 * and returned as null, never thrown: one bad field must cost the area its solar screen, not the map.
 */
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const nums = (a: unknown, n: number): boolean => Array.isArray(a) && a.length === n && a.every(num);
const pair = (a: unknown): boolean => Array.isArray(a) && a.length === 2 && num(a[0]) && num(a[1]);
const obj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

function totalsOk(t: unknown): boolean {
  return obj(t) && pair(t.capacity_mwp_range)
    && ['capacity_mwp', 'generation_gwh_yr', 'shading_loss_gwh_yr', 'mean_loss', 'mean_loss_strict', 'mean_loss_trees'].every((k) => num(t[k]));
}
function stratumOk(s: unknown): boolean {
  return obj(s) && ['threshold_kwp', 'n', 'share_losing_5pct'].every((k) => num(s[k]));
}
function validatedOk(v: unknown): boolean {
  return v === null || (obj(v) && ['n', 'months', 'median_ratio', 'within_15pct_share'].every((k) => num(v[k])) && typeof v.date === 'string');
}

/**
 * `not_roof` is optional (absent is normal). Present, it is an array of UNIQUE integers, each a valid index into the file's arrays, and each
 * such entry has kwp and kwh of exactly 0: a polygon listed as "not a roof" that still carried a yield would be printed nowhere and counted
 * in the totals, which is the contradiction this refuses. An empty array is allowed.
 */
function notRoofOk(raw: Record<string, unknown>, buildings: number): boolean {
  const nr = raw.not_roof;
  if (nr === undefined) return true;
  if (!Array.isArray(nr) || new Set(nr).size !== nr.length) return false;
  const kwp = raw.kwp as readonly number[], kwh = raw.kwh as readonly number[];
  return nr.every((i) => Number.isInteger(i) && i >= 0 && i < buildings && kwp[i] === 0 && kwh[i] === 0);
}

/** Whether polygon `i` is one the file lists as not a roof. Absent `not_roof` is false for every index. */
export const isNotRoof = (pv: Pick<PvFile, 'not_roof'>, i: number): boolean => pv.not_roof?.includes(i) === true;

/** The indices of the file's roofs among `rows` (every row when the file lists no not-roofs): the rows any list, count or total may use. */
export const roofRows = (pv: Pick<PvFile, 'not_roof'>, rows: readonly number[]): readonly number[] =>
  pv.not_roof === undefined || pv.not_roof.length === 0 ? rows : rows.filter((i) => !isNotRoof(pv, i));

/** The ward polygon, as far as this gate needs it: the count of roofs inside it. */
export interface PvMask { readonly inWardCount: number }

export function asPvFile(raw: unknown, buildings: number, area: string, mask: PvMask | null, cityId: CityKey): PvFile | null {
  if (!obj(raw)) return null;
  let ok = false;
  try {
    const tiers = raw.tiers;
    ok = raw.ward === area
      && ['kwp', 'kwh', 'loss', 'loss_buildings', 'loss_trees', 'loss_raised', 'loss_strict'].every((k) => nums(raw[k], buildings))
      && num(raw.packing_factor) && typeof raw.basis === 'string'
      && totalsOk(raw.totals) && stratumOk(raw.stratum)
      && obj(tiers) && pair(tiers.packing_range) && pair(tiers.yield_bracket_kwh_per_kwp) && validatedOk(tiers.validated)
      /* "Checked against N real rooftops" is printed from this: a city with no measured rooftops can never carry one */
      && (tiers.validated === null || hasMeasuredRooftops(cityId))
      /* the flat-ground sentence prints this number: absent is the normal case, present must be finite */
      && (raw.flat_ground_note_pp === undefined || num(raw.flat_ground_note_pp))
      /* not_roof: absent is normal; present it names unique in-range polygons whose kwp and kwh are 0 (checked after the arrays above) */
      && notRoofOk(raw, buildings)
      /* A WARD WITH A POLYGON MUST SHIP THE WARD'S OWN FIGURES, for the roof count the boundary itself states: without them the panel
         would print the square's totals under the ward's name. */
      && (mask === null
        || (totalsOk(raw.totals_in_ward) && stratumOk(raw.stratum_in_ward)
          && obj(raw.totals_in_ward) && raw.totals_in_ward.buildings === mask.inWardCount));
  } catch { ok = false; }
  if (!ok) {
    console.warn(`solar screen "${String(raw.ward ?? '?')}" does not match ${area} (${buildings} buildings) — ignored`);
    return null;
  }
  return raw as unknown as PvFile;
}
