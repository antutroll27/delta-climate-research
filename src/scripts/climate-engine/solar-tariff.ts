/**
 * THE HYDERABAD ELECTRICITY CONNECTIONS (spec 2026-12-17-hyderabad-payback-v2, fact 5).
 *
 * What one more kilowatt-hour from the roof is worth depends on the building's
 * connection, so the payback sheet offers the few connections the regulator's order
 * names, and "my own rate" for anything else. Energy charge only: fixed and demand
 * charges, electricity duty (6 paise), the fuel adjustment and the true-up charge
 * are left out, and the sheet says so. Pure: no DOM, no formatting.
 */
import type { Cited } from './solar-cost.ts';
import type { Owner } from './solar-roi.ts';

export type ConnectionId = 'home' | 'lt-office' | 'lt-school' | 'ht-office' | 'ht-industry' | 'own';

/** One tariff slab: units up to `upTo` in the month (cumulative, null = no limit) cost `rate` each. */
export interface Slab {
  readonly upTo: number | null;
  readonly rate: number;
}

/** One set of slabs, chosen by the month's NET units: the first set whose maxUnits is at least the net units. */
export interface SlabSet {
  readonly maxUnits: number | null;
  readonly slabs: readonly Slab[];
}

/** A high-voltage category's daytime rate is its normal rate less a rebate for a stretch of the day; the sheet explains the 8.30 by showing both. */
export interface Daytime {
  readonly normalRate: number;
  readonly rebate: number;
  /** e.g. '10 am to 6 pm' */
  readonly hours: string;
}

export interface Connection {
  readonly id: Exclude<ConnectionId, 'own'>;
  readonly label: string;
  /** the value of a unit when use is far above generation (the top slab for slabbed categories) */
  readonly rate: number;
  /** null = one flat rate */
  readonly sets: readonly SlabSet[] | null;
  /** present where `rate` is a daytime rate: rate = normalRate - rebate */
  readonly daytime?: Daytime;
}

const READ = '2026-12-17';

const ORDER = 'TGERC Retail Supply Tariff Order FY 2026-27 (30.03.2026): '
  + 'https://www.tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2026/RST%20Order%20FY%202026-27.pdf';

export const HYDERABAD_CONNECTIONS: Cited<readonly Connection[]> = {
  value: [
    {
      id: 'home',
      label: 'Home',
      rate: 10.00,
      sets: [
        { maxUnits: 100, slabs: [{ upTo: 50, rate: 1.95 }, { upTo: 100, rate: 3.10 }] },
        { maxUnits: 200, slabs: [{ upTo: 100, rate: 3.40 }, { upTo: 200, rate: 4.80 }] },
        { maxUnits: null, slabs: [
          { upTo: 200, rate: 5.10 }, { upTo: 300, rate: 7.70 }, { upTo: 400, rate: 9.00 },
          { upTo: 800, rate: 9.50 }, { upTo: null, rate: 10.00 },
        ] },
      ],
    },
    {
      id: 'lt-office',
      label: 'Shop, office or public building, low voltage',
      rate: 11.00,
      sets: [
        { maxUnits: 50, slabs: [{ upTo: 50, rate: 7.00 }] },
        { maxUnits: null, slabs: [
          { upTo: 100, rate: 8.50 }, { upTo: 300, rate: 9.90 }, { upTo: 500, rate: 10.40 }, { upTo: null, rate: 11.00 },
        ] },
      ],
    },
    { id: 'lt-school', label: 'Government school or charitable institution, low voltage', rate: 8.30, sets: null },
    { id: 'ht-office', label: 'Office, hospital or public building, high voltage', rate: 8.30, sets: null,
      daytime: { normalRate: 8.80, rebate: 0.50, hours: '10 am to 6 pm' } },
    { id: 'ht-industry', label: 'Industry, high voltage', rate: 7.15, sets: null,
      daytime: { normalRate: 7.65, rebate: 0.50, hours: '10 am to 6 pm' } },
  ],
  source: `${ORDER}Table 3-52 pp. 241-244 (LT-I domestic slabs, LT-II(A) up to 50 units and LT-II(B) above 50 units, LT-VII(A) general purpose 8.30, HT-I(A) industry 11 kV 7.65, HT-II(A) others 11 kV 8.80); `
    + 'Table 3-53 p. 245 (time-of-day: 0.50 less from 10 am to 6 pm, applied to HT-I(A) and HT-II(A), so 8.80 - 0.50 = 8.30 and 7.65 - 0.50 = 7.15; '
    + 'the dearer morning and evening peaks are left out, which is the cautious choice); '
    + 'cl. 3.30.4 p. 230 (the slab set follows net units, import minus export, for net-metered rooftop consumers); '
    + 'cl. 4.3.1-4.3.4 pp. 247-248 (LT-II covers offices and public buildings; LT-II(A) not exceeding 50 units a month); '
    + 'cl. 4.8.1 (LT-VII(A) covers government educational institutions and charitable institutions); '
    + 'cl. 4.17.4 p. 273 (HT-II(A) 11 kV, 10 AM to 6 PM, prints 8.30); '
    + 'cl. 4.1.3 p. 246 (low tension is a contracted load of 56 kW or below); '
    + 'and, for a high-voltage consumer, TGERC Rooftop Solar PV Regulation No. 1 of 2025 cl. 8.1.3(b) (use in each time block is first offset by exports in the same block, so daytime exports meet daytime use). '
    + 'Energy charge only: fixed and demand charges, electricity duty of 6 paise, fuel adjustment and the true-up charge are not included',
  as_of: READ,
};

/** The connection, or null for the reader's own rate. */
export function connectionOf(id: ConnectionId): Connection | null {
  return HYDERABAD_CONNECTIONS.value.find((c) => c.id === id) ?? null;
}

/** The month's energy charge for `units` of NET use: the slab set is picked by those units, then every unit is billed at its slab. */
export function monthlyEnergyCharge(units: number, sets: readonly SlabSet[]): number {
  if (!(units > 0)) return 0;
  const set = sets.find((s) => s.maxUnits === null || units <= s.maxUnits) ?? sets[sets.length - 1];
  let charge = 0;
  let from = 0;
  for (const slab of set.slabs) {
    const to = slab.upTo === null ? units : Math.min(units, slab.upTo);
    if (to > from) charge += (to - from) * slab.rate;
    from = slab.upTo ?? units;
    if (from >= units) break;
  }
  return charge;
}

/** Supply is high voltage above 56 kW of contracted load (cl. 4.1.3). */
export const LT_MAX_KW = 56;

/** Solar may not exceed 100 % of the sanctioned load for homes and government, 80 % for the rest (Reg. 1/2025 cl. 4.9). */
const BUSINESS_SOLAR_SHARE = 0.8;

/** The largest system that still fits a low-voltage connection: 56 kW of load, times the share of it solar may take. One rule for the default and for the sheet's note. */
export function lowVoltageLimitKw(owner: Owner): number {
  return owner === 'business' ? Math.round(LT_MAX_KW * BUSINESS_SOLAR_SHARE * 10) / 10 : LT_MAX_KW;
}

/** home -> 'home'; society -> 'own'; business and government -> high voltage above their low-voltage limit; below it a business is a shop or office and
    government is taken as a school (8.30, the cautious value: schools are the commonest small government roofs, and the reader can switch). */
export function defaultConnection(owner: Owner, sizeKw: number): ConnectionId {
  if (owner === 'home') return 'home';
  if (owner === 'society') return 'own';
  if (sizeKw > lowVoltageLimitKw(owner)) return 'ht-office';
  return owner === 'government' ? 'lt-school' : 'lt-office';
}
