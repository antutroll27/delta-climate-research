import type { PvFile } from './types';
import type { Owner, RoiResult } from './solar-roi.ts';
import { citedLeaves, installedCostPerKw, type PaybackBasis } from './solar-cost.ts';
import { connectionOf, lowVoltageLimitKw, LT_MAX_KW, type Connection, type ConnectionId } from './solar-tariff.ts';
import { isGross } from './solar-roi.ts';
import type { CityKey } from './scope/registry.ts';
import { canopyDateSentence, SUN_POSITIONS } from '../../data/hyderabad-copy.ts';

type Validated = NonNullable<PvFile['tiers']['validated']>;

/** `1 real rooftop`, `31 real rooftops` — the plural the reader's own sample size
    happens to need, never hardcoded to the many case. */
const plural = (n: number, noun: string): string => `${n} ${noun}${n === 1 ? '' : 's'}`;

/** THE FLAT-GROUND SENTENCE, when the artefact carries one (`flat_ground_note_pp`, present only where real ground height moves the
    average shading loss by more than 1.0 pp). One sentence, printed beside the headline loss: the card's note, the ward block and the
    brief's footer. It states a sensitivity; it never replaces the headline. */
export function flatGroundSentence(pv: Pick<PvFile, 'flat_ground_note_pp'>): string | null {
  const pp = pv.flat_ground_note_pp;
  if (pp === undefined) return null;
  const a = Math.abs(pp);
  /* The sign is real ground minus flat ground (scripts/build-pv-yield.py): positive, real ground height RAISES the shading loss. */
  const verb = pp < 0 ? 'lowers' : 'raises';
  /* One decimal, except that a value past 1.0 never prints as "1.0" (or 0.x): the note exists only because the change EXCEEDS 1.0 pp, so it reads "just over 1 point". */
  const by = a > 1 && Number(a.toFixed(1)) <= 1 ? 'just over 1 point' : `about ${a.toFixed(1)} points`;
  return `Assumes flat ground; using real ground height ${verb} the average shading loss here by ${by}.`;
}

/** `text` with the flat-ground sentence after it, where there is one. */
const withFlat = (text: string, pv: Pick<PvFile, 'flat_ground_note_pp'>): string => {
  const flat = flatGroundSentence(pv);
  return flat === null ? text : `${text}${/[.!?]$/.test(text) ? '' : '.'} ${flat}`;
};

/** THE WARD BLOCK'S ONE-LINE LADDER SUMMARY (spec 2026-09-07-solar-guide §5): the
    same limits the card's five rungs name, condensed to a sentence for the pane
    that opens before any building is selected. Pure string building only — no
    currency lives here, so a future consumer (the installer brief, Task 5) can
    import it without pulling in `fmtMoney`. */
export function wardSummary(pv: Pick<PvFile, 'tiers' | 'flat_ground_note_pp'>): string {
  const v = pv.tiers.validated;
  return withFlat(v === null
    ? 'Screened from satellites and open data. What limits it: roof obstacles, canopy over roofs, '
      + 'sunlight from a coarse cell, unverified heights, and no comparison with real rooftops yet. '
      + 'Open any roof for what would narrow each.'
    : `Checked against ${plural(v.n, 'real rooftop')} over ${plural(v.months, 'month')} `
      + `(median ratio ${v.median_ratio.toFixed(2)}). Still limited by roof obstacles, canopy over roofs, `
      + 'sunlight from a coarse cell and unverified heights; open any roof for what would narrow each.', pv);
}

/** The card's fifth rung once a validation result exists (`#bcSureValid`, spec §2.3). */
export function validatedSentence(v: Validated): string {
  return `Compared with ${plural(v.n, 'real rooftop')} over ${plural(v.months, 'month')}: `
    + `median ratio ${v.median_ratio.toFixed(2)}, ${Math.round(v.within_15pct_share * 100)}% within 15%.`;
}

/** THE TWO "NARROWS TO" BANDS ON THE LADDER (about ±10 % for a roof walk, about ±5 % for a
    ground station) were written for Kolkata, where the validation study is also under way. They are an
    engineering expectation (docs/evidence/known-limitations.md, "The ladder on the card"), not a
    measurement, and nothing in the repository establishes either one, or a study, for another city.
    Any other city prints the fix with no number and says nothing of a study. */
const BAND_CITIES: ReadonlySet<CityKey> = new Set<CityKey>(['kolkata']);

/** Whether this city has ever been compared with measured rooftops (today, only the cities with a validation study: BAND_CITIES). */
export const hasMeasuredRooftops = (cityId: CityKey): boolean => BAND_CITIES.has(cityId);

export type LadderRung = 'roof' | 'irradiance';

/** The sentence for a rung's fix. Kolkata keeps the markup's own sentence (passed in as `written`);
    every other city gets the same fix with no figure. */
export function ladderFix(rung: LadderRung, cityId: CityKey, written: string): string {
  if (BAND_CITIES.has(cityId)) return written;
  return rung === 'roof'
    ? 'A ten-minute walk of the roof with a phone would narrow it. No band is measured for this city yet.'
    : 'A ground station inside that cell would narrow it. No band is measured for this city yet.';
}

/** WHAT THE STUDY AREA IS CALLED ON SCREEN. Kolkata's are wards (an official unit; Ballygunge is KMC Ward 68), so its text keeps "ward".
    Every other city's areas are squares of the instrument's own choosing (Hyderabad's are 2.8 km across, and the same page names the
    real GHMC wards), and calling one a ward would put a place on the wrong side of an official boundary. */
export const areaNoun = (cityId: CityKey): 'ward' | 'area' => (BAND_CITIES.has(cityId) ? 'ward' : 'area');

/** The one caveat on heights that bears on shading (prereg 2026-12-15, "Heights and canopy": towers read low, and low casters understate
    shading). Shown on the pane of a city whose heights come from a satellite layer. */
export const HEIGHT_CAVEAT = 'Building heights mostly come from satellite data. Tall buildings can read low, which understates shading; buildings with no height data are set to 2.5 m, which can overstate it.';

/** What the pane says when it has no screen to show. `undeclared`: the area is listed without a solar file; `unloaded`: the area is listed
    WITH one and it is missing, malformed or the wrong length (the footprints are fine, so nothing is said about them); `none`: the area was
    never meant to have one (every city that declares nothing), and the old sentence stands. */
export type NoScreen = 'undeclared' | 'unloaded' | 'none';
export function noScreenSentence(why: NoScreen, areaName: string): string {
  if (why === 'undeclared') return `No rooftop-solar screen for ${areaName} yet.`;
  if (why === 'unloaded') return `The rooftop-solar screen for ${areaName} could not be loaded.`;
  return `No solar screen ships for ${areaName}. The screen needs footprints, heights and canopy, and this area ships none.`;
}

/** The fifth rung while nothing has been compared with real rooftops. The markup's sentence ("The validation study is under way", with its
    "Join the study" button) is Kolkata's; for any other city it is replaced by a sentence that claims nothing about a study. HTML, like the markup it replaces. */
export function unvalidatedRung(cityId: CityKey, written: string): string {
  if (BAND_CITIES.has(cityId)) return written;
  return 'Never compared with real rooftops in this city. '
    + '<button type="button" class="bc-ask" data-limit="validation" aria-label="Ask about comparing with real rooftops">Ask about this</button>';
}

/** A SHARE OF A WHOLE, FLOORED AT "under 1%". `Math.round` turns anything under
    half a percent into `0%`, which reads as "none" when it means "a rounding away
    from none" — and the card and the brief print the same tree share side by side,
    so they cannot each own a copy of the rule. */
export function sharePct(f: number): string {
  return f < 0.005 ? 'under 1%' : `${Math.round(f * 100)}%`;
}

/** `#bcSolNote`'s tier-aware line. The static default names the tier in its own
    prose ("Screening estimate · …"), so once a roof is checked that prefix is
    stripped rather than left standing beside a note that now says otherwise. */
export function noteFor(pv: Pick<PvFile, 'tiers' | 'flat_ground_note_pp'>, defaultNote: string): string {
  const v = pv.tiers.validated;
  if (v === null) return withFlat(defaultNote, pv);
  const rest = defaultNote.replace(/^Screening estimate(?: · )?/, '');
  return withFlat(`Checked against ${plural(v.n, 'real rooftop')} · still a screening estimate${rest && ` · ${rest}`}`, pv);
}

/* ── the payback sheet's sentences (spec 2026-09-30-solar-roi §4) ──
   Money arrives as formatter functions, so this file never names a currency. */

/** Printed beside every payback figure, on screen and on paper. */
export const ESTIMATE_TAG = 'screened · estimate, not a quote';

/** Words that turn an estimate into a promise. No payback sentence may use them. */
export const BANNED_PAYBACK_WORDS = /guarantee|assured|\bROI of\b|\breturns?\b/i;

const OWNER_LABEL: Record<Owner, string> = { home: 'Home', society: 'Housing society', government: 'Government building', business: 'Business' };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** The OLDEST as_of across every cited value in the basis, as `Sep 2026`: the line is only as fresh as its stalest default. */
export function oldestAsOf(basis: PaybackBasis): string {
  const dates = citedLeaves(basis).map((c) => c.as_of).sort();
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(dates[0] ?? '');
  const name = m === null ? undefined : MONTHS[Number(m[2]) - 1];
  if (m === null || name === undefined) throw new Error('unreadable as_of');
  return `${name} ${m[1]}`;
}

/** A fraction as a percentage, trailing zeros trimmed, no space: 0.03 to `3%`, 0.005 to `0.5%`. */
const pctText = (f: number): string => `${parseFloat((f * 100).toFixed(2))}%`;

/** `3 kW`, `2.5 kW`: whole numbers print whole. */
const kwText = (kw: number): string => `${Number.isInteger(kw) ? kw : kw.toFixed(1)} kW`;

export function paybackText(r: RoiResult, horizon: number): string {
  if (r.status === 'too_small') return 'Too small for a useful system';
  const fast = r.fast.paybackYear;
  if (fast === null) return `Does not pay back within ${plural(horizon, 'year')} at these assumptions`;
  const slow = r.slow.paybackYear;
  if (slow === null) return `${plural(fast, 'year')} at best; may not pay back within ${plural(horizon, 'year')}`;
  return fast === slow ? plural(fast, 'year') : `${fast}–${plural(slow, 'year')}`;
}

export function savingText(r: RoiResult, money: (n: number) => string, horizon: number): string {
  if (r.status === 'too_small') return '';
  if (r.fast.net < 0) return `A net loss over ${plural(horizon, 'year')} at these assumptions`;
  if (r.slow.net < 0) return `a loss of ${money(-r.slow.net)} to a saving of ${money(r.fast.net)}`;
  return `${money(r.slow.net)} to ${money(r.fast.net)}`;
}

/** First letter up, for a sentence that begins a cell; the copy itself stays lower case so it can follow a colon. */
export const capFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function subsidyLine(owner: Owner, subsidy: number, money: (n: number) => string): string {
  if (owner === 'home') return `Home: assumes the PM Surya Ghar subsidy of ${money(subsidy)}, if eligible`;
  if (owner === 'society') return `Housing society: assumes ${money(subsidy)} for common areas, if eligible`;
  if (owner === 'government') return 'No central subsidy for government buildings.';
  return 'Business: no subsidy assumed';
}

/** What flat valuation quietly assumes. Empty where it is not an assumption (business) or where surplus is paid.
    Hyderabad pays for surplus (monthly settlement), so its caveat says what the reader gains by adding units. */
export function flatCaveat(owner: Owner, basis: PaybackBasis, rate?: (n: number) => string): string {
  if (basis.settlement !== undefined) {
    const credit = rate ? rate(basis.settlement.creditPerKwh.value) : String(basis.settlement.creditPerKwh.value);
    return 'This estimate assumes you use all the generation. '
      + `Add average monthly units under "Use my bill" to count the extra power each month, which is paid ${credit} a unit.`;
  }
  if (owner === 'business' || basis.surplusCreditPerKwh.value !== 0) return '';
  return 'In West Bengal, power beyond your own yearly use earns nothing. '
    + 'Add your monthly units under "Use my bill" to see the payback on what you actually use.';
}

/** Hyderabad only. What the sheet says in place of a payback when a home has no units. */
export const NEEDS_UNITS = 'Enter your average monthly units to estimate payback.';

/** Hyderabad only (TGERC Reg. 1 of 2025 cl. 4.2, 8.3.3): net metering stops at `netMaxKw`. Above it the regulation names only gross metering, and it does not
    say what applies to a system that exports nothing, so the sheet states what it does (it prices the whole output as sold) and not what Telangana "allows". */
export function grossWarning(netMaxKw: number, creditPerKwh: number, rate: (n: number) => string): string {
  return `Under Telangana's rooftop solar rules, net metering stops at ${netMaxKw.toLocaleString('en-US')} kW. `
    + `This estimate uses gross metering: all power is sold to the grid at ${rate(creditPerKwh)} a unit.`;
}

/** Hyderabad only (cl. 4.9). The load is the reader's, not ours, so this is a note and never a calculation. A society is billed as domestic or as another
    category, and which one is not ours to know, so it gets both limits. */
export function loadLimitNote(owner: Owner): string {
  if (owner === 'society') {
    return 'The system may be at most 100% of your sanctioned load if the society\'s connection is billed as domestic, otherwise 80%. '
      + 'We do not know your load: check it before you buy.';
  }
  const share = owner === 'home' || owner === 'government' ? '100%' : '80%';
  return `The system may be at most ${share} of your sanctioned load, the load approved on your connection. We do not know your load: check it before you buy.`;
}

/** `44.8`, `56`: whole numbers print whole. */
const limitText = (kw: number): string => String(Number.isInteger(kw) ? kw : Number(kw.toFixed(1)));

/** Hyderabad only. Supply is at high voltage above 56 kW of contracted load (cl. 4.1.3), and solar may not exceed the load (80 % of it for a business),
    so a system above `lowVoltageLimitKw(owner)` on a low-voltage connection is worth a question. */
export function connectionNote(connection: ConnectionId, sizeKw: number, owner: Owner): string {
  const low = connection === 'lt-office' || connection === 'lt-school' || connection === 'home';
  const limit = lowVoltageLimitKw(owner);
  return low && sizeKw > limit
    ? `A system above ${limitText(limit)} kW usually means a connection above ${LT_MAX_KW} kW of load, which Telangana supplies at high voltage. Check yours.`
    : '';
}

/** Hyderabad only: why the high-voltage rate is 8.30 and not the 8.80 the order prints. */
export function daytimeRateText(c: Connection, rate: (n: number) => string): string {
  const d = c.daytime;
  return d === undefined ? '' : `daytime rate ${rate(c.rate)} (${rate(d.normalRate)} less ${rate(d.rebate)} from ${d.hours})`;
}

/** The note under the connection select for a daytime-rate connection. */
export function daytimeRateNote(c: Connection, rate: (n: number) => string): string {
  const d = c.daytime;
  return d === undefined ? '' : `Daytime rate ${rate(c.rate)} a unit: ${rate(d.normalRate)} less ${rate(d.rebate)} from ${d.hours}. The dearer morning and evening peaks are left out, which is the cautious choice.`;
}

export interface AssumptionInputs {
  readonly owner: Owner;
  readonly sizeKw: number;
  readonly costPerKw: readonly [number, number];
  readonly subsidy: number;
  readonly tariff: number;
  readonly unitsPerMonth: number | null;
  readonly basis: PaybackBasis;
  /** Hyderabad only: the electricity connection the rate comes from; 'own' means `tariff` is the reader's */
  readonly connection?: ConnectionId;
}

/** Hyderabad's valuation clause: the connection, its rate, and how the month is settled. Gross metering needs no rate. */
function settlementValuation(a: AssumptionInputs, rate: (n: number) => string): string {
  const s = a.basis.settlement;
  if (s === undefined) throw new Error('no settlement');
  const credit = rate(s.creditPerKwh.value);
  if (isGross(a.sizeKw, a.basis)) return `gross metering, used above ${s.netMaxKw.value.toLocaleString('en-US')} kW: all power sold to the grid at ${credit} per unit (kWh)`;
  const id = a.connection ?? 'own';
  const conn = connectionOf(id);
  const perUnit = (n: number) => `${rate(n)} per unit (kWh)`;
  let rateText: string;
  if (conn === null) rateText = perUnit(a.tariff);
  else if (conn.sets !== null && a.unitsPerMonth !== null) rateText = 'slab rates on net units (your use less the solar you use)';
  else if (conn.sets !== null) rateText = `top slab rate, ${perUnit(conn.rate)}`;
  else if (conn.daytime !== undefined) rateText = `${daytimeRateText(conn, rate)} per unit (kWh)`;
  else rateText = perUnit(conn.rate);
  const name = conn === null ? 'My own rate' : conn.label;
  if (a.unitsPerMonth === null) return `connection: ${name}, ${rateText}, assuming you use all the generation`;
  return `connection: ${name}, ${rateText}; ${plural(Math.round(a.unitsPerMonth), 'unit')} a month, settled month by month, `
    + `extra power paid ${credit} per unit (kWh)`;
}

/** Where the installed cost came from, in plain words: the default for this size, or the reader's own. */
function costSourceText(a: AssumptionInputs, lo: number, hi: number): string {
  const [dLo, dHi] = installedCostPerKw(a.basis, a.sizeKw);
  if (Math.round(dLo) !== lo || Math.round(dHi) !== hi) return 'user-entered installed costs';
  const bands = a.basis.costBands?.value;
  return bands !== undefined && bands[0].maxKw !== null && a.sizeKw > bands[0].maxKw
    ? 'cost from a 2026 Telangana schools tender (upper) and an Uttarakhand regulator benchmark (lower)'
    : 'cost from 2026 national installer price guides';
}

/** Every input the result depends on, in one line. It travels with every figure. */
export function assumptionsLine(a: AssumptionInputs, money: (n: number) => string, rate: (n: number) => string): string {
  const b = a.basis;
  const [lo, hi] = [Math.min(...a.costPerKw), Math.max(...a.costPerKw)];
  const d = b.degradation.value;
  const settled = b.settlement !== undefined;
  const allUse = `every kWh valued at ${rate(a.tariff)} per unit (kWh), assuming you use all of it`;
  let valuation = allUse;
  if (settled) valuation = settlementValuation(a, rate);
  else if (a.unitsPerMonth !== null) {
    const monthly = plural(Math.round(a.unitsPerMonth), 'unit');
    valuation = `${rate(a.tariff)} per unit (kWh) for your own use, ${monthly} a month, `
        + (b.surplusCreditPerKwh.value === 0 ? 'surplus not paid' : `surplus at ${rate(b.surplusCreditPerKwh.value)}`);
  }
  const parts = [
    OWNER_LABEL[a.owner],
    kwText(a.sizeKw),
    `installed cost ${money(lo)}–${money(hi)} per kW`,
    /* assumed, never promised: eligibility is the scheme's to decide */
    a.subsidy > 0 ? `subsidy ${money(a.subsidy)} if eligible` : 'no subsidy',
    valuation,
    ...(settled ? [
      costSourceText(a, lo, hi),
      /* gross metering sells every unit at the settlement rate: no tariff is involved */
      ...(isGross(a.sizeKw, b) ? [] : ['energy charge only: fixed and demand charges, electricity duty, fuel adjustment and the yearly true-up left out']),
    ] : []),
    `output falls ${pctText(d.firstYear)} in year 1, then ${pctText(d.perYear)} a year`,
    `upkeep ${pctText(b.upkeepPerYear.value)} of cost a year`,
    `inverter replaced in year ${b.inverter.value.year}`,
    'today\'s prices, no tariff rise',
    `reference defaults as of ${oldestAsOf(b)}`,
  ];
  return parts.join(' · ');
}

export function sizingText(unitsPerMonth: number, kw: readonly [number, number | null]): string {
  const band = kw[1] === null ? `above ${kw[0]} kW` : `${kw[0]}–${kw[1]} kW`;
  return `PM Surya Ghar suggests ${band} for ${plural(Math.round(unitsPerMonth), 'unit')} a month`;
}

export function surplusText(sizeKw: number, share: readonly [number, number], tariff: number, basis: PaybackBasis,
  rate: (n: number) => string): string {
  const credit = basis.surplusCreditPerKwh.value;
  const [a, b] = [Math.round(share[0] * 100), Math.round(share[1] * 100)];
  const pct = a === b ? `${a}%` : `${a}–${b}%`;
  if (basis.settlement !== undefined) {
    return `At ${kwText(sizeKw)} about ${pct} of your generation is beyond your use in the same month, estimated from your average monthly units. `
      + `That extra power is paid ${rate(basis.settlement.creditPerKwh.value)} a unit.`;
  }
  const lead = `At ${kwText(sizeKw)} about ${pct} of your generation is beyond your own yearly use`;
  if (credit === 0) {
    return `${lead}. Under West Bengal's 2025 rooftop solar rules (WBERC), credit for it is set to zero at the end of each year and nothing is paid.`;
  }
  return `${lead}, credited at ${rate(credit)} per kWh, not your ${rate(tariff)} tariff.`;
}

/**
 * HYDERABAD'S AREA-SHADE SENTENCE. The headline loss on a roof card and in the pane is the AVERAGE ROOF's percentage; the area's GWh figure
 * printed straight after it invited a reader to multiply the two, which is wrong (a roof's loss is weighted by what it would have made).
 * This sentence carries its own percentage, over the area's energy, and the strict-mask floor the prereg requires wherever a headline loss appears.
 *
 * `strictShadeGwh`: the strict-mask floor in GWh, summed over the COUNTED roofs as kwh / (1 - loss) * loss_strict (kwh is net of the headline
 * loss, so dividing it back out gives the unshaded yield). A roof with loss = 1 makes nothing and its unshaded yield cannot be recovered, so it
 * adds nothing here (it cannot be guarded any other way without inventing a number).
 */
export function strictShadeGwh(pv: Pick<PvFile, 'kwh' | 'loss' | 'loss_strict'>, rows: readonly number[]): number {
  let kwh = 0;
  for (const i of rows) {
    const keep = 1 - pv.loss[i];
    if (keep > 0) kwh += pv.kwh[i] / keep * pv.loss_strict[i];
  }
  return kwh / 1e6;
}

/** "Across the whole area, shade costs about 4.8 GWh a year, 7% of what these roofs would make without it, or at least 2.6 GWh under a strict roof mask."
    `em` wraps the three figures (the pane bolds them; the legend block prints them plain). */
export function areaShadeSentence(t: Pick<PvFile['totals'], 'shading_loss_gwh_yr' | 'generation_gwh_yr'>, strictGwh: number,
  em: (figure: string) => string = (f) => f): string {
  const lost = t.shading_loss_gwh_yr, would = t.generation_gwh_yr + lost;
  const pct = would > 0 ? Math.round(100 * lost / would) : 0;
  return `Across the whole area, shade costs about ${em(`${lost.toFixed(1)} GWh`)} a year, ${em(`${pct}%`)} of what these roofs would make without it, `
    + `or at least ${em(`${strictGwh.toFixed(1)} GWh`)} under a strict roof mask.`;
}

/** The pane's roof count for Hyderabad: "8,421 mapped roofs", and, when the file lists polygons that are not roofs, one parenthesis saying so
    (the page's own count of buildings includes them: "8,422 real buildings"). `n` is the real roofs, `left` the outlines left out. */
export function mappedRoofsText(n: number, left: number): string {
  const out = left === 0 ? '' : left === 1 ? ' (1 outline is left out because it is not a roof)' : ` (${left.toLocaleString()} outlines are left out because they are not roofs)`;
  return `${n.toLocaleString()} mapped roofs${out}`;
}

/**
 * THE BASIS TEXT A HYDERABAD BRIEF AND DOWNLOAD PRINT, in plain words. The data file's own `basis` is the laboratory's record ("A1 mask",
 * "the shading record") and stays as it is; the app prints this instead, built from the file's own numbers where it has them. Every fact in it is
 * the file's (tests/unit/hyderabad-solar-text.test.mjs pins each against the shipped basis text, so a changed file cannot drift from this unseen).
 */
export function hyderabadBasis(pv: Pick<PvFile, 'packing_factor' | 'specific_yield' | 'tiers'>, areaId: string): string {
  const [lo, hi] = pv.tiers.yield_bracket_kwh_per_kwp;
  const dated = canopyDateSentence(areaId);
  return 'Screening estimate. Sunlight is NASA POWER satellite data for 2020 to 2024. '
    + 'Shade from trees comes from the Meta and World Resources Institute canopy-height map (about 1 m detail); shade from buildings comes from the mapped building heights. '
    + `Shading is worked out on a 0.5 m grid, for ${SUN_POSITIONS} sun positions: every daylight hour (sun above 5 degrees) on the 21st of each month. `
    + 'Tree crowns are treated as 70% opaque. The map\'s tree heights are typically about 3 m out, and that error is not carried into the figures. '
    + `The share of each roof that can take panels (${Math.round(pv.packing_factor * 100)}%) comes from a published study of Mumbai buildings. `
    + `The yearly yield used is ${Math.round(pv.specific_yield).toLocaleString('en-US')} kWh per kWp. `
    + `The ${lo.toLocaleString('en-US')} to ${hi.toLocaleString('en-US')} range around it comes from the Global Solar Atlas alone: no measured rooftop in or near this city backs it. `
    + (dated === null ? '' : `${dated} `)
    + 'Shading is worked out on flat ground. There is no model of site-level uncertainty.';
}
