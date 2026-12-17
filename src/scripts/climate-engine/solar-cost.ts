/**
 * THE SOLAR PAYBACK COST BASIS (spec 2026-09-30-solar-roi §3.1), one per city.
 *
 * Every number the payback sheet starts from is here, and every one carries the
 * document it came from and the day it was read. The sheet prints the assumptions
 * it used and lets the reader change the price and the tariff; it never asserts a
 * price. A basis with any unsourced value is refused whole. A payback basis
 * may require the reader's own tariff, while the area roll-up requires a local default.
 *
 * Money values are whole units of the scope's `Costs.currency` (INR for Kolkata); the UI
 * formats them through money.ts, never by hand.
 *
 * Sources and search trails: docs/evidence/solar-payback-cost-basis.md.
 */
export interface Cited<T> {
  readonly value: T;
  readonly source: string;
  readonly as_of: string;
}

export interface SizingBand {
  /** inclusive upper bound of average monthly units; null = no upper bound */
  readonly maxUnits: number | null;
  /** suggested system size, kW; hi null = "above lo" */
  readonly kw: readonly [number, number | null];
}

export interface SolarCostBasis {
  readonly city: string;
  readonly subsidy: {
    readonly home: Cited<{ readonly perKwFirst2: number; readonly perKwThird: number; readonly cap: number }>;
    readonly society: Cited<{ readonly perKw: number; readonly capKw: number }>;
  };
  /** installed cost per kW before subsidy, [low, high], in whole units of the currency */
  readonly costPerKw: Cited<readonly [number, number]>;
  /** per kWh; also the solar pane's default tariff */
  readonly tariff: Cited<number>;
  /** per kWh credited by the model for generation beyond yearly use */
  readonly surplusCreditPerKwh: Cited<number>;
  /** fractions: 0.025 = 2.5 % */
  readonly degradation: Cited<{ readonly firstYear: number; readonly perYear: number }>;
  /** fraction of gross installed cost per year: 0.01 = 1 % */
  readonly upkeepPerYear: Cited<number>;
  readonly inverter: Cited<{ readonly year: number; readonly perKw: number }>;
  readonly horizonYears: Cited<number>;
  /** ascending by maxUnits, the null (no upper bound) band last; the first band whose maxUnits >= units wins */
  readonly sizingByUnits: Cited<readonly SizingBand[]>;
}

/** One installed-cost band: systems up to `maxKw` (inclusive; null = no upper bound) cost `perKw` [low, high] per kW. */
export interface CostBand {
  readonly maxKw: number | null;
  readonly perKw: readonly [number, number];
}

/** How a state settles rooftop solar (Hyderabad only; a basis without it keeps the old annual arithmetic). */
export interface Settlement {
  /** per kWh paid for exported units, and for every unit under gross metering */
  readonly creditPerKwh: Cited<number>;
  /** largest system allowed net metering, kW */
  readonly netMaxKw: Cited<number>;
  /** largest system the rooftop regulation covers, kW; above netMaxKw it names gross metering only */
  readonly grossMaxKw: Cited<number>;
  /** 12 shares of a year's generation, January to December, summing to 1 */
  readonly monthShare: Cited<readonly number[]>;
}

/** Cost and production assumptions. The sheet takes the tariff as a separate input. */
export type PaybackBasis = Omit<SolarCostBasis, 'tariff'> & {
  /** ascending by maxKw, the null band last; when present, `installedCostPerKw` prices by size instead of `costPerKw` */
  readonly costBands?: Cited<readonly CostBand[]>;
  readonly settlement?: Settlement;
};

const PSG_PDF = 'PM Surya Ghar CFA structure, official PDF 7 Mar 2024: '
  + 'https://pmsg-production-public.s3.ap-south-1.amazonaws.com/CFA_structure20240307.pdf';
const READ = '2026-09-30';

const INDIA_INSTALLATION_SOURCE = 'SECONDARY, 2026 installer and manufacturer price guides for an on-grid home system before subsidy: '
  + 'myrsolar.com (25 May 2026, 55,000-65,000 per kW installed, incl. GST, DCR panels), '
  + 'vikramsolar.com (27 Apr 2026, 55,000-85,000 per kW), ushasolarindia.com (updated 27 Jul 2026, 3 kW 170,000-210,000), '
  + 'avaadaelectro.com (updated 30 Sep 2026, 3 kW 189,000-215,000); 70,000 is the upper end most of them reach. '
  + 'Floor reference, PRIMARY: MNRE PM Surya Ghar guidelines cl. 2(g), benchmark 50,000 per kW for the first 2 kW and 45,000 after, '
  + 'from 13 Feb 2024: https://cdnbbsr.s3waas.gov.in/s3716e1b8c6cd17b771da77391355749f3/uploads/2025/07/202507081690964295.pdf.';

const INDIA_PAYBACK: Omit<PaybackBasis, 'city' | 'surplusCreditPerKwh'> = {
  subsidy: {
    home: { value: { perKwFirst2: 30000, perKwThird: 18000, cap: 78000 }, source: PSG_PDF, as_of: READ },
    society: { value: { perKw: 18000, capKw: 500 }, source: `${PSG_PDF} (GHS/RWA, common facilities)`, as_of: READ },
  },
  costPerKw: {
    value: [55000, 70000],
    source: `${INDIA_INSTALLATION_SOURCE} These references are national, rather than city-level installer quotes`,
    as_of: '2026-10-01',
  },
  degradation: {
    value: { firstYear: 0.03, perYear: 0.005 },
    source: 'MNRE PM Surya Ghar guidelines (Jul 2025), module spec 1.9: more than 97 % output in year 1 and below 0.5 % degradation per annum; the minimum every subsidised module must meet',
    as_of: READ,
  },
  upkeepPerYear: {
    value: 0.01,
    source: 'KERC order KERC/S/F-32/V-29/2407 (25.08.2026) s.7: O&M at 1 % of capital cost '
      + '(a Karnataka generator norm used as a reference assumption); applied flat in constant rupees. '
      + 'PM Surya Ghar vendors maintain free for the first 5 years',
    as_of: READ,
  },
  inverter: {
    value: { year: 10, perKw: 8000 },
    source: 'Waaree 3 kW on-grid inverter at 7,866 per kW incl. taxes, excluding installation labour (shop.waaree.com, 2026-09-30); 8,000 per kW is that price rounded up to allow for labour (a decision, not a quoted figure); replaced in year 10, the end of the Havells Enviro GTi 10-year warranty (assumption: no primary lifetime study found)',
    as_of: READ,
  },
  horizonYears: { value: 25, source: 'Module performance warranty life; both Waaree and Vikram calculators use 25 years', as_of: READ },
  sizingByUnits: {
    value: [
      { maxUnits: 150, kw: [1, 2] },
      { maxUnits: 300, kw: [2, 3] },
      { maxUnits: null, kw: [3, null] },
    ],
    source: `${PSG_PDF} (suitable capacity by average monthly consumption)`,
    as_of: READ,
  },
};

export const SOLAR_COST: Readonly<Record<string, SolarCostBasis>> = {
  kolkata: {
    ...INDIA_PAYBACK,
    city: 'kolkata',
    costPerKw: {
      ...INDIA_PAYBACK.costPerKw,
      source: `${INDIA_INSTALLATION_SOURCE} None is Kolkata-specific`,
    },
    upkeepPerYear: {
      ...INDIA_PAYBACK.upkeepPerYear,
      source: 'KERC order KERC/S/F-32/V-29/2407 (25.08.2026) s.7: O&M at 1 % of capital cost (a Karnataka generator norm; no West Bengal or MNRE residential figure found); applied flat in constant rupees, like the tariff, so the 5.72 %/yr escalation in the norm is not modelled; PM Surya Ghar vendors maintain free for the first 5 years',
    },
    tariff: {
      value: 8,
      source: 'Assumed. CESC domestic slabs run 4.07-9.21 per unit (2025-26 tariff order); a solar unit displaces the top of the bill',
      as_of: READ,
    },
    surplusCreditPerKwh: {
      value: 0,
      source: 'WBERC Grid Interactive Rooftop Solar PV Regulations 2025 (notified as No. 81/WBERC, Kolkata Gazette 31 Jul 2025): under both net billing and net metering, a net amount receivable or net exported energy remaining at the end of the settlement period (1 April to 31 March) is reset to zero; the FY 2025-26 L&MV feed-in tariff of 4.80 per kWh (WBERC SM-40, 20.08.2025, para 5.0) only offsets imports within the year',
      as_of: READ,
    },
  },
};

const TGERC_RTS = 'Telangana Electricity Regulatory Commission, Rooftop Solar PV Grid Interactive Systems Regulation No. 1 of 2025 (15 Nov 2025): '
  + 'https://www.tgerc.telangana.gov.in/file_upload/uploads/Regulations/Final/tserc/2025/Final%20Solar%20Roof%20top%20Regulation%201%20of%202025%2015112025.pdf';
const HYD_READ = '2026-12-17';

/* The shares come from scripts/hyderabad-month-share.py, written to
   data/cities/hyderabad/payback-month-share.json; a unit test keeps the two equal. */
const HYDERABAD_MONTH_SHARE = [0.0857, 0.0932, 0.0989, 0.0916, 0.0912, 0.0784, 0.0661, 0.0723, 0.0703, 0.0897, 0.0796, 0.083] as const;

const HYDERABAD_PAYBACK: PaybackBasis = {
  ...INDIA_PAYBACK,
  city: 'hyderabad',
  surplusCreditPerKwh: {
    value: 2.57,
    source: 'TGERC Proceeding No. TGERC/Secy/22/2025 (29.12.2025) s.4: settlement rate Rs 2.57 per unit (the NLC India 200 MW solar agreement approved 17.05.2025, the lowest Section 63 solar rate of the previous financial year), '
      + 'for net, gross, group and virtual net metering, until revised: https://www.tgerc.telangana.gov.in/file_upload/uploads/Regulations/Final/tserc/2025/Proceeding%20Solar.pdf. '
      + `Units exported beyond the month's use are paid that rate: ${TGERC_RTS}cl. 8.1.3(a)`,
    as_of: HYD_READ,
  },
  costBands: {
    value: [
      { maxKw: 10, perKw: [55000, 70000] },
      { maxKw: 100, perKw: [39507, 63700] },
      { maxKw: 500, perKw: [37271, 63700] },
      { maxKw: null, perKw: [36185, 63700] },
    ],
    source: 'Low end, above 10 kW: Uttarakhand Electricity Regulatory Commission, suo-moto benchmark capital cost for grid-interactive rooftop solar, Petition 56/2024 (19.11.2024) s.7.1 pp. 6-7, '
      + 'Rs 39,507 (10-100 kW), 37,271 (100-500 kW), 36,185 (500 kW-1 MW) per kW including taxes, FY 2024-25 onward: '
      + 'https://cdnbbsr.s3waas.gov.in/s3cf05968255451bdefe3c5bc64d550517/uploads/2025/07/202507151320678087.pdf; another state, and before the September 2025 GST cut on solar equipment. '
      + 'High end, above 10 kW: the 2026 Telangana Renewable Energy Development Corporation award for 46.7 MW of rooftop solar on 9,937 government schools (2-10 kW each). '
      + 'Rs 2,731.9 million EXCLUDING GST (pv-magazine India, 23.09.2026, SECONDARY: https://www.pv-magazine-india.com/2026/09/23/oswal-pumps-wins-tgredco-order-for-46-7-mw-rooftop-solar-projects-across-government-schools-in-telangana/); '
      + 'Rs 2,975 million INCLUDING GST (exchange-filing coverage of the letter of intent, SECONDARY: https://mercomindia.com/telangana-announces-winner-of-46-7-mw-rooftop-solar-auction). '
      + 'The two differ by an effective GST of 8.9 % (5 % on goods, 70:30 goods-to-services split: CERC Suo-moto Order 13/SM/2025, 04.11.2025, pp. 2, 6-7), so Rs 2,975 million is about Rs 63,700 per kW including GST '
      + '(Rs 2,731.9 million is about Rs 58,500 excluding it). It includes 5 years of maintenance; the 1 % upkeep is still charged from year 1, which is cautious. '
      + 'The only Telangana price found, for small systems, so an upper bound for larger ones. Up to 10 kW: the national range already used for every city (see the cost range). '
      + 'The total cost never falls as the system grows: each band is priced at no less than the largest system of every smaller band',
    as_of: HYD_READ,
  },
  settlement: {
    creditPerKwh: {
      value: 2.57,
      source: 'TGERC Proceeding No. TGERC/Secy/22/2025 (29.12.2025) s.4: Rs 2.57 per unit; '
        + `${TGERC_RTS}cl. 8.1.3(a) (net metering: the month's excess is settled at the rate) and cl. 8.3.3 (gross metering: the whole output is bought at the rate)`,
      as_of: HYD_READ,
    },
    netMaxKw: { value: 500, source: `${TGERC_RTS}cl. 4.2: net metering up to 500 kWp`, as_of: HYD_READ },
    grossMaxKw: { value: 1000, source: `${TGERC_RTS}cl. 4.4: the rooftop rules cover gross metering up to 1 MWp; cl. 4.2 limits net metering to 500 kWp`, as_of: HYD_READ },
    monthShare: {
      value: HYDERABAD_MONTH_SHARE,
      source: 'Delta Climate, scripts/hyderabad-month-share.py (data/cities/hyderabad/payback-month-share.json): NASA POWER hourly irradiance and air temperature 2020-2024 at 17.43 N 78.41 E, '
        + 'Erbs decomposition, Hay-Davies transposition onto 21 degrees facing south, nominal cell temperature, 12.9 % system loss, the same chain as the area yields; '
        + 'an unshaded series: shading scales the year, not the shape',
      as_of: HYD_READ,
    },
  },
};

/** a real citation, not a placeholder like 'tbd' */
const MIN_SOURCE_CHARS = 10;

const sourced = (f: Cited<unknown> | undefined): boolean =>
  f?.value !== undefined && typeof f.source === 'string' && f.source.trim().length > MIN_SOURCE_CHARS && /^\d{4}-\d{2}-\d{2}$/.test(f.as_of);

/* Every Cited leaf in the basis, however deep: a field added later is checked without anyone remembering to list it. The walk stops at a citation, including malformed citations missing a key, so it never descends into a value. */
export const citedLeaves = (o: object): Cited<unknown>[] =>
  Object.values(o).flatMap((v): Cited<unknown>[] =>
    typeof v !== 'object' || v === null ? []
      : 'value' in v || 'source' in v || 'as_of' in v ? [v as Cited<unknown>]
      : citedLeaves(v));

/** True when every value carries a source and a date. */
export function isComplete(b: PaybackBasis): boolean {
  const required = [
    b.subsidy?.home, b.subsidy?.society, b.costPerKw, b.surplusCreditPerKwh, b.degradation,
    b.upkeepPerYear, b.inverter, b.horizonYears, b.sizingByUnits,
  ];
  if (!required.every(sourced)) return false;
  if (!citedLeaves(b).every(sourced)) return false;
  return bandsOk(b.costBands) && settlementOk(b.settlement);
}

/* The new optional fields are checked whole: a missing citation, a missing key, or a malformed value refuses the basis. */
const MONTH_SHARE_TOLERANCE = 1e-6;
function bandsOk(f: PaybackBasis['costBands']): boolean {
  if (f === undefined) return true;
  const bands = f.value;
  return sourced(f) && bands.length > 0
    && bands.every((x, i) => (x.maxKw === null) === (i === bands.length - 1)
      && x.perKw.every((v) => Number.isFinite(v) && v > 0) && (i === 0 || x.maxKw === null || x.maxKw > (bands[i - 1].maxKw ?? 0)));
}
function settlementOk(s: Settlement | undefined): boolean {
  if (s === undefined) return true;
  const share = s.monthShare?.value;
  return [s.creditPerKwh, s.netMaxKw, s.grossMaxKw, s.monthShare].every(sourced)
    && s.netMaxKw.value > 0 && s.grossMaxKw.value >= s.netMaxKw.value
    && Array.isArray(share) && share.length === 12 && share.every((v) => v >= 0)
    && Math.abs(share.reduce((a, v) => a + v, 0) - 1) < MONTH_SHARE_TOLERANCE;
}

/** Installed cost per kW before subsidy, [low, high]. With bands the TOTAL cost never falls as the system grows,
    so a size just above a band's edge is priced at no less than the biggest system of every cheaper-per-kW band below it. */
export function installedCostPerKw(basis: PaybackBasis, sizeKw: number): readonly [number, number] {
  const bands = basis.costBands?.value;
  if (bands === undefined || !(sizeKw > 0)) return basis.costPerKw.value;
  const k = Math.max(0, bands.findIndex((b) => b.maxKw === null || sizeKw <= b.maxKw));
  const perKw = (end: 0 | 1): number => {
    const rate = bands[k].perKw[end];
    const floor = Math.max(0, ...bands.slice(0, k).map((b) => (b.maxKw ?? 0) * b.perKw[end]));
    return floor > sizeKw * rate ? floor / sizeKw : rate;
  };
  return [perKw(0), perKw(1)];
}

/** The city's basis with a sourced local tariff, or null. */
export function costBasisFor(city: string): SolarCostBasis | null {
  const b = Object.hasOwn(SOLAR_COST, city) ? SOLAR_COST[city] : undefined;
  return b?.tariff !== undefined && sourced(b.tariff) && isComplete(b) ? b : null;
}

/** The sheet's assumptions; some cities require the reader to provide the tariff. */
export function paybackBasisFor(city: string): PaybackBasis | null {
  if (city !== 'hyderabad') return costBasisFor(city);
  return isComplete(HYDERABAD_PAYBACK) ? HYDERABAD_PAYBACK : null;
}
