import assert from 'node:assert/strict';
import test from 'node:test';

import {
  wardSummary, validatedSentence, noteFor, sharePct, ladderFix, flatGroundSentence, unvalidatedRung,
  ESTIMATE_TAG, BANNED_PAYBACK_WORDS, paybackText, savingText, capFirst, subsidyLine, assumptionsLine, sizingText, surplusText, flatCaveat, oldestAsOf,
  NEEDS_UNITS, grossWarning, loadLimitNote, connectionNote, daytimeRateText, daytimeRateNote,
} from '../../src/scripts/climate-engine/solar-copy.ts';
import { computeRoi } from '../../src/scripts/climate-engine/solar-roi.ts';
import { SOLAR_COST, paybackBasisFor, installedCostPerKw } from '../../src/scripts/climate-engine/solar-cost.ts';
import { connectionOf } from '../../src/scripts/climate-engine/solar-tariff.ts';

const MANY = { n: 31, months: 9, median_ratio: 0.97, within_15pct_share: 0.84, date: '2026-10-01' };
const ONE = { n: 1, months: 1, median_ratio: 1.02, within_15pct_share: 1, date: '2026-10-01' };

test('wardSummary: screened names the five limits, no numbers to pluralise', () => {
  const s = wardSummary({ tiers: { validated: null } });
  assert.match(s, /^Screened from satellites and open data\./);
  assert.match(s, /roof obstacles/);
  assert.match(s, /no comparison with real rooftops yet/);
});

test('wardSummary: validated pluralises the roster size and the months, many and one', () => {
  assert.match(wardSummary({ tiers: { validated: MANY } }), /Checked against 31 real rooftops over 9 months/);
  assert.match(wardSummary({ tiers: { validated: ONE } }), /Checked against 1 real rooftop over 1 month\b/);
});

test('validatedSentence pluralises the same way, many and one', () => {
  assert.equal(
    validatedSentence(MANY),
    'Compared with 31 real rooftops over 9 months: median ratio 0.97, 84% within 15%.',
  );
  assert.equal(
    validatedSentence(ONE),
    'Compared with 1 real rooftop over 1 month: median ratio 1.02, 100% within 15%.',
  );
});

test('noteFor: screened returns the default note untouched', () => {
  const DEFAULT = 'Screening estimate · canopy Meta/WRI CHM v2 · 0.5 m grid · NASA POWER irradiance';
  assert.equal(noteFor({ tiers: { validated: null } }, DEFAULT), DEFAULT);
});

test('noteFor: validated strips the "Screening estimate" prefix and pluralises the roster', () => {
  const DEFAULT = 'Screening estimate · canopy Meta/WRI CHM v2 · 0.5 m grid · NASA POWER irradiance';
  assert.equal(
    noteFor({ tiers: { validated: MANY } }, DEFAULT),
    'Checked against 31 real rooftops · still a screening estimate · '
    + 'canopy Meta/WRI CHM v2 · 0.5 m grid · NASA POWER irradiance',
  );
  assert.equal(
    noteFor({ tiers: { validated: ONE } }, DEFAULT),
    'Checked against 1 real rooftop · still a screening estimate · '
    + 'canopy Meta/WRI CHM v2 · 0.5 m grid · NASA POWER irradiance',
  );
  assert.doesNotMatch(noteFor({ tiers: { validated: MANY } }, DEFAULT), /^Screening estimate/);
  /* the brief's footer is the tier alone: nothing left over, and no dangling separator */
  assert.equal(
    noteFor({ tiers: { validated: MANY } }, 'Screening estimate'),
    'Checked against 31 real rooftops · still a screening estimate',
  );
});

/* THE FLOOR UNDER A ROUNDED SHARE. The card's tree line and the brief's
   buildings/trees split print this side by side, and a second copy of the rule is
   how they would come to disagree at the boundary. */
test('a share rounds, but never rounds a real one down to none', () => {
  assert.equal(sharePct(0), 'under 1%');
  assert.equal(sharePct(0.0049), 'under 1%');   // a real share, a rounding away from none
  assert.equal(sharePct(0.005), '1%');          // the first share that may be printed as a number
  assert.equal(sharePct(0.094), '9%');
  assert.equal(sharePct(1), '100%');
});

const money = (n) => `M${Math.round(n)}`;
const rate = (n) => `R${n.toFixed(2)}`;
const LIVE = SOLAR_COST.kolkata;

/* A frozen fixture basis, so the assertions below do not move when the shipped data is refreshed.
   Every value an assertion names is set here, and every as_of is pinned. Only the banned-word
   sweep at the bottom reads the LIVE basis: it guards what actually ships. */
const pinDates = (o) => (o !== null && typeof o === 'object'
  ? ('source' in o ? { ...o, as_of: '2026-09-30' } : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pinDates(v)])))
  : o);
const deepFreeze = (o) => { if (o !== null && typeof o === 'object') { Object.values(o).forEach(deepFreeze); Object.freeze(o); } return o; };
const set = (cited, value) => ({ ...cited, value });
const B = deepFreeze(pinDates({
  ...LIVE,
  subsidy: {
    home: set(LIVE.subsidy.home, { perKwFirst2: 30000, perKwThird: 18000, cap: 78000 }),
    society: set(LIVE.subsidy.society, { perKw: 18000, capKw: 500 }),
  },
  costPerKw: set(LIVE.costPerKw, [55000, 65000]),
  tariff: set(LIVE.tariff, 8),
  surplusCreditPerKwh: set(LIVE.surplusCreditPerKwh, 0),
  degradation: set(LIVE.degradation, { firstYear: 0.03, perYear: 0.005 }),
  upkeepPerYear: set(LIVE.upkeepPerYear, 0.01),
  inverter: set(LIVE.inverter, { year: 10, perKw: 8000 }),
  horizonYears: set(LIVE.horizonYears, 25),
}));
const paidBasis = { ...B, surplusCreditPerKwh: { ...B.surplusCreditPerKwh, value: 3.5 } };
const TOO_SMALL = { status: 'too_small', slow: null, fast: null };
const roi = (over = {}) => computeRoi({ sizeKw: 3, kwhPerKw: [1000, 1300], owner: 'home', costPerKw: [55000, 65000],
  tariff: 8, unitsPerMonth: null, basis: B, ...over });
const sc = (paybackYear, net = 0) => ({ upfront: 0, subsidy: 0, paybackYear, net, years: [] });
const home3 = { owner: 'home', sizeKw: 3, costPerKw: [55000, 65000], subsidy: 78000, tariff: 8, unitsPerMonth: null, basis: B };

test('paybackText: a range, a single year, never, too small', () => {
  assert.equal(paybackText(roi(), 25), '4–6 years');
  assert.equal(paybackText(computeRoi({ sizeKw: 0.5, kwhPerKw: [1, 1], owner: 'home', costPerKw: [1, 1], tariff: 1, unitsPerMonth: null, basis: B }), 25),
    'Too small for a useful system');
  assert.equal(paybackText(roi({ owner: 'business', tariff: 0.5 }), 25), 'Does not pay back within 25 years at these assumptions');
});

test('paybackText: singular and plural, and no number past the horizon', () => {
  assert.equal(paybackText({ status: 'ok', fast: sc(7), slow: sc(7) }, 25), '7 years');
  assert.equal(paybackText({ status: 'ok', fast: sc(1), slow: sc(1) }, 25), '1 year');
  assert.equal(paybackText({ status: 'ok', fast: sc(1), slow: sc(2) }, 25), '1–2 years');
  assert.equal(paybackText({ status: 'ok', fast: sc(6), slow: sc(9) }, 25), '6–9 years');
  assert.equal(paybackText({ status: 'ok', fast: sc(7), slow: sc(null) }, 25), '7 years at best; may not pay back within 25 years');
  assert.equal(paybackText({ status: 'ok', fast: sc(1), slow: sc(null) }, 25), '1 year at best; may not pay back within 25 years');
});

test('savingText: a saving range, a loss-to-saving range, and a plain loss', () => {
  const r = (slowNet, fastNet) => ({ status: 'ok', slow: sc(9, slowNet), fast: sc(6, fastNet) });
  assert.equal(savingText(r(1000, 5000), money, 25), 'M1000 to M5000');
  assert.equal(savingText(r(-1000, 5000), money, 25), 'a loss of M1000 to a saving of M5000');
  assert.equal(savingText({ status: 'no_payback', slow: sc(null, -9000), fast: sc(null, -2000) }, money, 25),
    'A net loss over 25 years at these assumptions');
  assert.equal(savingText(TOO_SMALL, money, 25), '');
  assert.match(savingText(roi(), money, 25), /^M-?\d+ to M-?\d+$/);
});

test('subsidyLine assumes, it does not promise, and speaks through the injected formatter only', () => {
  assert.equal(subsidyLine('home', 78000, money), 'Home: assumes the PM Surya Ghar subsidy of M78000, if eligible');
  assert.equal(subsidyLine('society', 54000, money), 'Housing society: assumes M54000 for common areas, if eligible');
  assert.equal(subsidyLine('business', 0, money), 'Business: no subsidy assumed');
});

test('assumptionsLine: flat mode declares that it assumes you use every kWh', () => {
  const s = assumptionsLine(home3, money, rate);
  assert.equal(s, 'Home · 3 kW · installed cost M55000–M65000 per kW · subsidy M78000 if eligible · every kWh valued at R8.00 per unit (kWh), assuming you use all of it'
    + ' · output falls 3% in year 1, then 0.5% a year · upkeep 1% of cost a year · inverter replaced in year 10'
    + ' · today\'s prices, no tariff rise · reference defaults as of Sep 2026');
});

test('assumptionsLine: a subsidy is assumed only if eligible; a business with none says "no subsidy"', () => {
  const biz = assumptionsLine({ ...home3, owner: 'business', subsidy: 0 }, money, rate);
  assert.ok(biz.includes(' · no subsidy · '), biz);
  assert.ok(!biz.includes('if eligible'), biz);
  assert.ok(assumptionsLine({ ...home3, owner: 'society', subsidy: 54000 }, money, rate).includes(' · subsidy M54000 if eligible · '));
});

test('capFirst: a saving sentence that begins a cell begins with a capital', () => {
  assert.equal(capFirst(savingText({ status: 'ok', slow: sc(9, -1000), fast: sc(6, 5000) }, money, 25)),
    'A loss of M1000 to a saving of M5000');
  assert.equal(capFirst('M1000 to M5000'), 'M1000 to M5000');
  assert.equal(capFirst(''), '');
});

test('assumptionsLine: bill mode names the units and what happens to surplus; sizes print whole or to a half', () => {
  const bill = assumptionsLine({ ...home3, owner: 'society', sizeKw: 2.5, unitsPerMonth: 120 }, money, rate);
  assert.ok(bill.includes('2.5 kW'), bill);
  assert.ok(bill.includes('R8.00 per unit (kWh) for your own use, 120 units a month, surplus not paid'), bill);
  assert.ok(assumptionsLine({ ...home3, unitsPerMonth: 1 }, money, rate).includes('1 unit a month'));
  assert.ok(assumptionsLine({ ...home3, unitsPerMonth: 119.6 }, money, rate).includes('120 units a month'));
  const paid = assumptionsLine({ ...home3, unitsPerMonth: 120, basis: paidBasis }, money, rate);
  assert.ok(paid.includes('surplus at R3.50'), paid);
  assert.ok(assumptionsLine({ ...home3, costPerKw: [65000, 55000] }, money, rate).includes('M55000–M65000 per kW'));
});

test('oldestAsOf: the OLDEST as_of across every cited field, as month and year', () => {
  assert.equal(oldestAsOf(B), 'Sep 2026');
  const older = { ...B, tariff: { ...B.tariff, as_of: '2025-03-04' } };
  assert.equal(oldestAsOf(older), 'Mar 2025');
  assert.ok(assumptionsLine({ ...home3, basis: older }, money, rate).endsWith('reference defaults as of Mar 2025'));
  const nested = { ...B, subsidy: { ...B.subsidy, society: { ...B.subsidy.society, as_of: '2024-12-01' } } };
  assert.equal(oldestAsOf(nested), 'Dec 2024');
  assert.throws(() => oldestAsOf({ ...B, tariff: { ...B.tariff, as_of: '!soon' } }), /unreadable as_of/);
  assert.equal(paybackText(TOO_SMALL, 25), 'Too small for a useful system');
});

test('flatCaveat: says surplus earns nothing for home and society, nothing for business', () => {
  const said = 'In West Bengal, power beyond your own yearly use earns nothing. Add your monthly units under "Use my bill" to see the payback on what you actually use.';
  assert.equal(flatCaveat('home', B), said);
  assert.equal(flatCaveat('society', B), said);
  assert.equal(flatCaveat('business', B), '');
  assert.equal(flatCaveat('home', paidBasis), '');
});

test('sizingText and surplusText', () => {
  assert.equal(sizingText(180, [2, 3]), 'PM Surya Ghar suggests 2–3 kW for 180 units a month');
  assert.equal(sizingText(400, [3, null]), 'PM Surya Ghar suggests above 3 kW for 400 units a month');
  assert.equal(sizingText(1, [1, 2]), 'PM Surya Ghar suggests 1–2 kW for 1 unit a month');
  assert.equal(surplusText(3, [0.2, 0.4], 8, paidBasis, rate),
    'At 3 kW about 20–40% of your generation is beyond your own yearly use, credited at R3.50 per kWh, not your R8.00 tariff.');
  assert.equal(surplusText(2.5, [0.2, 0.4], 8, B, rate),
    'At 2.5 kW about 20–40% of your generation is beyond your own yearly use. Under West Bengal\'s 2025 rooftop solar rules (WBERC), credit for it is set to zero at the end of each year and nothing is paid.');
  assert.ok(surplusText(3, [0.3, 0.3], 8, B, rate).includes('about 30% of'));
});

/* Every exported sentence, built from the LIVE shipped basis. */
const EVERY_SENTENCE = (() => {
  const roiLive = (over = {}) => roi({ basis: LIVE, ...over });
  const live3 = { ...home3, basis: LIVE };
  const r = roiLive();
  return [
    paybackText(r, 25), paybackText(roiLive({ owner: 'business', tariff: 0.5 }), 25), paybackText(TOO_SMALL, 25),
    paybackText({ status: 'ok', fast: sc(7), slow: sc(null) }, 25), paybackText({ status: 'ok', fast: sc(1), slow: sc(2) }, 25),
    savingText(r, money, 25), savingText({ status: 'ok', slow: sc(9, -1000), fast: sc(6, 5000) }, money, 25),
    savingText({ status: 'no_payback', slow: sc(null, -9), fast: sc(null, -2) }, money, 25),
    subsidyLine('home', 1, money), subsidyLine('society', 1, money), subsidyLine('business', 0, money),
    sizingText(180, [2, 3]), sizingText(400, [3, null]),
    surplusText(3, [0.2, 0.4], 8, paidBasis, rate), surplusText(3, [0.2, 0.4], 8, LIVE, rate),
    flatCaveat('home', LIVE), flatCaveat('society', LIVE), flatCaveat('business', LIVE),
    assumptionsLine(live3, money, rate),
    assumptionsLine({ ...live3, owner: 'business', sizeKw: 2, costPerKw: [1, 2], subsidy: 0, unitsPerMonth: 120 }, money, rate),
  ];
})();

test('BANNED_PAYBACK_WORDS matches what it must, and no sentence of any kind matches it', () => {
  for (const w of ['guaranteed', 'assured', 'ROI of 20%', 'returns', 'return']) assert.match(w, BANNED_PAYBACK_WORDS, w);
  for (const s of [...EVERY_SENTENCE, ESTIMATE_TAG]) assert.doesNotMatch(s, BANNED_PAYBACK_WORDS, s);
});

test('the tag is exact, and "quote" appears in no sentence but the tag', () => {
  assert.equal(ESTIMATE_TAG, 'screened · estimate, not a quote');
  for (const s of EVERY_SENTENCE) assert.doesNotMatch(s, /quot/i, s);
});

test('ladderFix: Kolkata keeps the written band, any other city prints the fix with no figure', () => {
  const written = 'A ten-minute walk of the roof with a phone narrows it to about ±10%.';
  assert.equal(ladderFix('roof', 'kolkata', written), written);
  for (const rung of ['roof', 'irradiance']) {
    const s = ladderFix(rung, 'amsterdam', written);
    assert.ok(!/[±%\d]/.test(s), `no figure outside Kolkata: ${s}`);
    assert.match(s, /No band is measured for this city yet\./);
  }
});

/* ── Hyderabad: the flat-ground sentence, and a fifth rung that claims no study ── */

test('flatGroundSentence: absent field, no sentence; present, one plain sentence, signed, with the magnitude to one decimal', () => {
  assert.equal(flatGroundSentence({}), null);
  assert.equal(flatGroundSentence({ flat_ground_note_pp: 1.26 }),
    'Assumes flat ground; using real ground height raises the average shading loss here by about 1.3 points.');
  assert.equal(flatGroundSentence({ flat_ground_note_pp: -2 }),
    'Assumes flat ground; using real ground height lowers the average shading loss here by about 2.0 points.', 'a negative value lowers the loss');
  assert.equal(flatGroundSentence({ flat_ground_note_pp: 1.04 }),
    'Assumes flat ground; using real ground height raises the average shading loss here by just over 1 point.');
  assert.equal(flatGroundSentence({ flat_ground_note_pp: 1.26 }).split(/(?<=\.) /).length, 1, 'one sentence');
});

test('the flat-ground sentence rides on the card note, the ward summary and the brief footer, and only when the field is there', () => {
  const DEFAULT = 'Screening estimate · canopy Meta/WRI CHM v2 · 0.5 m grid · NASA POWER irradiance';
  const FLAT = 'Assumes flat ground; using real ground height raises the average shading loss here by about 1.3 points.';
  const withNote = { tiers: { validated: null }, flat_ground_note_pp: 1.3 };
  assert.equal(noteFor(withNote, DEFAULT), `${DEFAULT}. ${FLAT}`);
  assert.equal(noteFor(withNote, 'Screening estimate'), `Screening estimate. ${FLAT}`);
  assert.ok(wardSummary(withNote).endsWith(` ${FLAT}`));
  assert.equal(noteFor({ tiers: { validated: null } }, DEFAULT), DEFAULT, 'absent: the note is untouched');
  assert.ok(!wardSummary({ tiers: { validated: null } }).includes('flat ground'));
});

test('unvalidatedRung: Kolkata keeps the markup\'s sentence; any other city claims no study and still names nothing checked', () => {
  const WRITTEN = 'Never compared with real rooftops yet. The validation study is under way. <button>Join the study</button>';
  assert.equal(unvalidatedRung('kolkata', WRITTEN), WRITTEN);
  const hyd = unvalidatedRung('hyderabad', WRITTEN);
  assert.doesNotMatch(hyd.replace(/<[^>]+>/g, ''), /study|validat|calibrat|checked|bankable/i, 'the words a reader sees');
  assert.match(hyd, /^Never compared with real rooftops in this city\./);
  assert.match(hyd, /data-limit="validation"/, 'the ask button keeps its limit key');
});

test('Hyderabad has no tariff-inclusive defaults for area-wide payback', () => {
  assert.equal(Object.hasOwn(SOLAR_COST, 'hyderabad'), false);
});

/* ── Hyderabad's payback v2 (spec 2026-12-17): connections, monthly settlement, gross metering ── */

const HYD = paybackBasisFor('hyderabad');
const hydCost = (kw) => installedCostPerKw(HYD, kw).map(Math.round);
const hyd = (over = {}) => ({ owner: 'business', sizeKw: 3, costPerKw: hydCost(3), subsidy: 0, tariff: 8.3, unitsPerMonth: null,
  basis: HYD, connection: 'lt-school', ...over });

test('Hyderabad sentences: the plain notes, word for word', () => {
  assert.equal(NEEDS_UNITS, 'Enter your average monthly units to estimate payback.');
  assert.equal(grossWarning(500, 2.57, rate),
    "Under Telangana's rooftop solar rules, net metering stops at 500 kW. This estimate uses gross metering: all power is sold to the grid at R2.57 a unit.");
  assert.doesNotMatch(grossWarning(500, 2.57, rate), /allows/);
  assert.equal(loadLimitNote('home'),
    'The system may be at most 100% of your sanctioned load, the load approved on your connection. We do not know your load: check it before you buy.');
  assert.match(loadLimitNote('government'), /at most 100% of your sanctioned load/);
  assert.match(loadLimitNote('business'), /at most 80% of your sanctioned load/);
  assert.equal(loadLimitNote('society'),
    "The system may be at most 100% of your sanctioned load if the society's connection is billed as domestic, otherwise 80%. We do not know your load: check it before you buy.");
  assert.equal(subsidyLine('government', 0, money), 'No central subsidy for government buildings.');
  assert.equal(subsidyLine('business', 0, money), 'Business: no subsidy assumed');
  /* a business may install 80 % of its load, so its low-voltage limit is 44.8 kW; government stays at 56 */
  assert.equal(connectionNote('lt-office', 44.8, 'business'), '');
  assert.equal(connectionNote('lt-office', 45, 'business'),
    'A system above 44.8 kW usually means a connection above 56 kW of load, which Telangana supplies at high voltage. Check yours.');
  assert.equal(connectionNote('lt-school', 56, 'government'), '');
  assert.equal(connectionNote('lt-school', 57, 'government'),
    'A system above 56 kW usually means a connection above 56 kW of load, which Telangana supplies at high voltage. Check yours.');
  assert.equal(connectionNote('ht-office', 200, 'business'), '');
  assert.equal(connectionNote('own', 200, 'business'), '');
});

test('Hyderabad flatCaveat and surplusText price the extra power instead of excluding it', () => {
  const c = flatCaveat('business', HYD, rate);
  assert.equal(c, 'This estimate assumes you use all the generation. Add average monthly units under "Use my bill" to count the extra power each month, which is paid R2.57 a unit.');
  assert.doesNotMatch(c, /exclud/);
  const w = surplusText(5, [0.2, 0.4], 8.3, HYD, rate);
  assert.equal(w, 'At 5 kW about 20–40% of your generation is beyond your use in the same month, estimated from your average monthly units. That extra power is paid R2.57 a unit.');
  assert.doesNotMatch(w, /exclud/);
  /* Kolkata is untouched by the third argument */
  assert.equal(flatCaveat('home', B, rate), flatCaveat('home', B));
});

test('Hyderabad assumptions line: connection, rate, monthly settlement, cost source, and nothing about export being excluded', () => {
  const flat = assumptionsLine(hyd(), money, rate);
  assert.match(flat, /^Business · 3 kW · installed cost M55000–M70000 per kW · no subsidy · connection: Government school or charitable institution, low voltage, R8.30 per unit \(kWh\), assuming you use all the generation/);
  assert.match(flat, /cost from 2026 national installer price guides/);
  assert.match(flat, /energy charge only: fixed and demand charges, electricity duty, fuel adjustment and the yearly true-up left out/);
  assert.doesNotMatch(flat, /export revenue excluded|national residential/);
  const slab = assumptionsLine(hyd({ owner: 'home', connection: 'home', unitsPerMonth: 150 }), money, rate);
  assert.match(slab, /^Home · /);
  assert.match(slab, /connection: Home, slab rates on net units \(your use less the solar you use\); 150 units a month, settled month by month, extra power paid R2.57 per unit \(kWh\)/);
  const top = assumptionsLine(hyd({ connection: 'lt-office' }), money, rate);
  assert.match(top, /connection: Shop, office or public building, low voltage, top slab rate, R11.00 per unit \(kWh\)/);
  const own = assumptionsLine(hyd({ connection: 'own', tariff: 9.1 }), money, rate);
  assert.match(own, /connection: My own rate, R9.10 per unit \(kWh\)/);
  const gov = assumptionsLine(hyd({ owner: 'government' }), money, rate);
  assert.match(gov, /^Government building · /);
});

test('Hyderabad assumptions line: above 500 kW all power is sold at the settlement rate, whatever the connection', () => {
  const big = assumptionsLine(hyd({ sizeKw: 600, costPerKw: hydCost(600), connection: 'ht-office', unitsPerMonth: 50000 }), money, rate);
  assert.match(big, /gross metering, used above 500 kW: all power sold to the grid at R2.57 per unit \(kWh\)/);
  assert.doesNotMatch(big, /connection:|slab|50,000|50000 units|energy charge only/);
});

test('Hyderabad assumptions line: the cost source follows the size and says when the figures are the reader\'s', () => {
  assert.match(assumptionsLine(hyd({ sizeKw: 10, costPerKw: hydCost(10) }), money, rate), /cost from 2026 national installer price guides/);
  assert.match(assumptionsLine(hyd({ sizeKw: 40, costPerKw: hydCost(40) }), money, rate),
    /cost from a 2026 Telangana schools tender \(upper\) and an Uttarakhand regulator benchmark \(lower\)/);
  assert.match(assumptionsLine(hyd({ sizeKw: 40, costPerKw: [50000, 60000] }), money, rate), /user-entered installed costs/);
});

test('Hyderabad sentences pass the banned-word and "quote" rules, and never say ward, validated, calibrated or bankable', () => {
  const all = [
    NEEDS_UNITS, grossWarning(500, 2.57, rate), loadLimitNote('home'), loadLimitNote('business'), connectionNote('lt-office', 100, 'business'),
    subsidyLine('government', 0, money), flatCaveat('business', HYD, rate), surplusText(5, [0.2, 0.4], 8.3, HYD, rate),
    assumptionsLine(hyd(), money, rate), assumptionsLine(hyd({ owner: 'home', connection: 'home', unitsPerMonth: 150 }), money, rate),
    assumptionsLine(hyd({ sizeKw: 600, costPerKw: hydCost(600) }), money, rate),
  ];
  for (const t of all) {
    assert.doesNotMatch(t, BANNED_PAYBACK_WORDS, t);
    assert.doesNotMatch(t, /quot|\bward\b|validated|calibrated|bankable|\bHT\b|\bLT\b/i, t);
  }
});

test('Hyderabad: a high-voltage rate shows where it comes from, the normal rate less the daytime rebate, in the line and the note', () => {
  const ht = connectionOf('ht-office'), ind = connectionOf('ht-industry');
  assert.equal(daytimeRateText(ht, rate), 'daytime rate R8.30 (R8.80 less R0.50 from 10 am to 6 pm)');
  assert.equal(daytimeRateText(ind, rate), 'daytime rate R7.15 (R7.65 less R0.50 from 10 am to 6 pm)');
  assert.equal(daytimeRateText(connectionOf('lt-school'), rate), '');
  assert.equal(daytimeRateNote(ht, rate),
    'Daytime rate R8.30 a unit: R8.80 less R0.50 from 10 am to 6 pm. The dearer morning and evening peaks are left out, which is the cautious choice.');
  assert.equal(daytimeRateNote(connectionOf('home'), rate), '');
  assert.match(assumptionsLine(hyd({ connection: 'ht-office' }), money, rate),
    /connection: Office, hospital or public building, high voltage, daytime rate R8\.30 \(R8\.80 less R0\.50 from 10 am to 6 pm\) per unit \(kWh\), assuming/);
  assert.match(assumptionsLine(hyd({ connection: 'ht-industry' }), money, rate), /daytime rate R7\.15 \(R7\.65 less R0\.50 from 10 am to 6 pm\)/);
  assert.doesNotMatch(assumptionsLine(hyd({ connection: 'lt-school' }), money, rate), /daytime/);
});
