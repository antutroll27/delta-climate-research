// tests/unit/solar-roi.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeRoi, subsidyFor, degradationFactor,
  roofKwhPerKw, roofMaxKw, defaultSizeKw, suggestedSize, wardInput, roiCsv,
  wardRoi, MIN_SYSTEM_KW, tariffOk, costOk, unitsOk, roiFinite, TARIFF_MAX, COST_PER_KW_MAX, UNITS_MAX,
  systemMaxKw, isGross, defaultSystemKw,
} from '../../src/scripts/climate-engine/solar-roi.ts';
import { SOLAR_COST, paybackBasisFor, installedCostPerKw } from '../../src/scripts/climate-engine/solar-cost.ts';
import { connectionOf, monthlyEnergyCharge } from '../../src/scripts/climate-engine/solar-tariff.ts';
import { createHash } from 'node:crypto';

const S = (value) => ({ value, source: 'test fixture source', as_of: '2026-09-30' });
/* keep values integer-exact: paybackYear compares cumulative >= 0 exactly, and several goldens land on 0 */
/* A flat basis: no degradation, no upkeep, no inverter inside the horizon, so a
   payback is a division a reader can do in their head. */
const FLAT = {
  city: 'test',
  subsidy: { home: S({ perKwFirst2: 30000, perKwThird: 18000, cap: 78000 }), society: S({ perKw: 18000, capKw: 500 }) },
  costPerKw: S([60000, 60000]), tariff: S(10), surplusCreditPerKwh: S(4),
  degradation: S({ firstYear: 0, perYear: 0 }), upkeepPerYear: S(0),
  inverter: S({ year: 99, perKw: 0 }), horizonYears: S(25),
  sizingByUnits: S([{ maxUnits: 150, kw: [1, 2] }, { maxUnits: 300, kw: [2, 3] }, { maxUnits: null, kw: [3, null] }]),
};
const input = (over = {}) => ({ sizeKw: 3, kwhPerKw: [1000, 1000], owner: 'home', costPerKw: [60000, 60000],
  tariff: 10, unitsPerMonth: null, basis: FLAT, ...over });

test('subsidyFor: home 30k/kW to 2 kW, 18k for the 3rd, cap 78k; society 18k/kW to 500 kW; business none', () => {
  assert.equal(subsidyFor('home', 1, FLAT), 30000);
  assert.equal(subsidyFor('home', 2.5, FLAT), 69000);
  assert.equal(subsidyFor('home', 3, FLAT), 78000);
  assert.equal(subsidyFor('home', 10, FLAT), 78000);
  assert.equal(subsidyFor('society', 3, FLAT), 54000);
  assert.equal(subsidyFor('society', 600, FLAT), 9_000_000);
  assert.equal(subsidyFor('business', 3, FLAT), 0);
  /* the cap hides the 3 kW tier limit in FLAT, so lift it: kW past the third earn nothing */
  assert.equal(subsidyFor('home', 10, { ...FLAT, subsidy: { ...FLAT.subsidy, home: S({ perKwFirst2: 30000, perKwThird: 18000, cap: 1e9 }) } }), 78000);
});

test('golden: 3 kW home, 1,000 kWh/kW, 60k/kW, 10/kWh: cost 180k - 78k = 102k, 30k a year, pays back in year 4', () => {
  const r = computeRoi(input());
  assert.equal(r.status, 'ok');
  assert.equal(r.fast.upfront, 102000);
  assert.equal(r.fast.subsidy, 78000);
  assert.equal(r.fast.paybackYear, 4);        // 3 × 30k = 90k < 102k; 4 × 30k = 120k
  assert.equal(r.fast.net, 25 * 30000 - 102000);
  assert.equal(r.slow.paybackYear, 4);
});

test('golden: society pays back in year 5, business in year 6', () => {
  assert.equal(computeRoi(input({ owner: 'society' })).fast.paybackYear, 5);   // 126k upfront
  const biz = computeRoi(input({ owner: 'business' }));
  assert.equal(biz.fast.paybackYear, 6);                                         // 180k upfront, 6 × 30k = 180k
  assert.equal(biz.fast.net, 750000 - 180000);
});

test('golden, bill mode: 100 units a month, so 1,200 kWh at 10 and 1,800 surplus at 4 = 19.2k a year: year 6', () => {
  const r = computeRoi(input({ unitsPerMonth: 100 }));
  assert.equal(r.fast.years[0].value, 1200 * 10 + 1800 * 4);
  assert.equal(r.fast.paybackYear, 6);        // 5 × 19.2k = 96k < 102k
});

test('bill mode where surplus lapses (Kolkata): only the 1,200 self-used kWh earn anything', () => {
  const r = computeRoi(input({ unitsPerMonth: 100, basis: { ...FLAT, surplusCreditPerKwh: S(0) } }));
  assert.equal(r.fast.years[0].value, 12000);
});

test('golden: upkeep 1 % and an inverter in year 12', () => {
  const basis = { ...FLAT, upkeepPerYear: S(0.01), inverter: S({ year: 12, perKw: 10000 }) };
  const r = computeRoi(input({ sizeKw: 1, owner: 'business', costPerKw: [50000, 50000], basis }));
  assert.equal(r.fast.years[0].upkeep, 500);
  assert.equal(r.fast.years[11].inverter, 10000);
  assert.equal(r.fast.paybackYear, 6);         // 9,500 a year against 50,000
  assert.equal(r.fast.net, 25 * 9500 - 10000 - 50000);
});

test('degradation: year 1 loses firstYear, each later year perYear more', () => {
  const basis = { ...FLAT, degradation: S({ firstYear: 0.025, perYear: 0.007 }) };
  assert.equal(degradationFactor(1, basis), 0.975);
  assert.ok(Math.abs(degradationFactor(3, basis) - 0.975 * 0.993 ** 2) < 1e-12);
});

test('no payback within the horizon is a status, not a number', () => {
  const r = computeRoi(input({ owner: 'business', tariff: 1 }));
  assert.equal(r.status, 'no_payback');
  assert.equal(r.fast.paybackYear, null);
  assert.equal(r.fast.net, 25 * 3000 - 180000);
});

test('under 1 kW is too small: no scenarios at all', () => {
  const r = computeRoi(input({ sizeKw: 0.8 }));
  assert.deepEqual(r, { status: 'too_small', slow: null, fast: null });
});

test('the range: slow takes low yield and high cost, fast the opposite; pairs given either way round', () => {
  const r = computeRoi(input({ kwhPerKw: [1200, 800], costPerKw: [70000, 50000], owner: 'business' }));
  assert.equal(r.slow.years[0].kwh, 3 * 800);
  assert.equal(r.slow.upfront, 3 * 70000);
  assert.equal(r.fast.years[0].kwh, 3 * 1200);
  assert.equal(r.fast.upfront, 3 * 50000);
  assert.notEqual(r.fast.paybackYear, null);
  assert.notEqual(r.slow.paybackYear, null);
  assert.ok((r.fast.paybackYear ?? Infinity) <= (r.slow.paybackYear ?? Infinity));
  assert.ok(r.fast.net >= r.slow.net);
});

test('properties over a sweep: more subsidy never lengthens payback; bill mode never beats flat', () => {
  for (const size of [1, 2, 3, 5, 10]) for (const tariff of [4, 8, 12]) for (const kwh of [900, 1200, 1400]) {
    const base = { sizeKw: size, tariff, kwhPerKw: [kwh, kwh] };
    const biz = computeRoi(input({ ...base, owner: 'business' })).fast;
    const soc = computeRoi(input({ ...base, owner: 'society' })).fast;
    const home = computeRoi(input({ ...base, owner: 'home' })).fast;
    const yrs = (s) => s.paybackYear ?? Infinity;
    assert.ok(yrs(home) <= yrs(biz) && yrs(soc) <= yrs(biz), `size ${size} tariff ${tariff}`);
    const bill = computeRoi(input({ ...base, owner: 'home', unitsPerMonth: 150 })).fast;
    assert.ok(bill.net <= home.net + 1e-6, `bill mode out-earned flat at size ${size}`);
  }
});

test('payback means paid back AND stays paid back: an inverter that dips the cumulative below zero postpones it', () => {
  /* 1 kW business at 50k: 10k a year, so 0 at year 5; year 7 is 70k - 50k - 30k = -10k; year 8 is 0 again */
  const basis = { ...FLAT, inverter: S({ year: 7, perKw: 30000 }) };
  const r = computeRoi(input({ sizeKw: 1, owner: 'business', costPerKw: [50000, 50000], basis }));
  assert.equal(r.fast.years[4].cumulative, 0);
  assert.equal(r.fast.years[6].cumulative, -10000);
  assert.equal(r.fast.years[7].cumulative, 0);
  assert.equal(r.fast.paybackYear, 8);
});

test('invariant over both bases: paybackYear is null exactly when the horizon net is negative, and the cumulative never dips after it', () => {
  for (const basis of [FLAT, SOLAR_COST.kolkata]) for (const owner of ['home', 'society', 'business'])
    for (const size of [1, 2, 3, 5, 10]) for (const tariff of [4, 6, 8, 12]) for (const kwh of [700, 900, 1200, 1400])
      for (const unitsPerMonth of [null, 150]) {
        const r = computeRoi(input({ owner, sizeKw: size, tariff, kwhPerKw: [kwh, kwh], unitsPerMonth, basis }));
        for (const s of [r.slow, r.fast]) {
          const tag = `${basis.city} ${owner} ${size} kW tariff ${tariff} kwh ${kwh} units ${unitsPerMonth}`;
          assert.equal(s.paybackYear === null, s.net < 0, tag);
          if (s.paybackYear !== null) for (const y of s.years.slice(s.paybackYear - 1)) assert.ok(y.cumulative >= 0, `${tag} year ${y.year}`);
        }
      }
});

test("status 'ok' means the FAST scenario pays back; the SLOW one may still not", () => {
  /* 3 kW business at 60k = 180k. Slow: 500 kWh/kW at 4 = 6k a year, 150k in 25 years, never. Fast: 1,300 kWh/kW = 15.6k a year, 11 × = 171.6k < 180k, 12 × = 187.2k */
  const r = computeRoi(input({ owner: 'business', kwhPerKw: [500, 1300], tariff: 4 }));
  assert.equal(r.status, 'ok');
  assert.equal(r.slow.paybackYear, null);
  assert.equal(r.fast.paybackYear, 12);
});

const PV = { kwp: [7.3, 0.5], loss: [0.09, 0], loss_strict: [0.04, 0], packing_factor: 0.28,
  tiers: { yield_bracket_kwh_per_kwp: [1200, 1450], packing_range: [0.28, 0.40] },
  totals: { capacity_mwp: 17.494, generation_gwh_yr: 19.762, mean_loss_strict: 0.1282 } };

test('roofKwhPerKw: low yield under the headline loss, high yield under the strict floor', () => {
  const [lo, hi] = roofKwhPerKw(PV, 0);
  assert.ok(Math.abs(lo - 1200 * 0.91) < 1e-9);
  assert.ok(Math.abs(hi - 1450 * 0.96) < 1e-9);
});

test('roofMaxKw is the top of the published packing interval: 7.3 kW x 0.40 / 0.28', () => {
  assert.equal(roofMaxKw(PV, 0), 10.43);
});

test('the default size is min(3, max) in half-kW steps', () => {
  assert.equal(defaultSizeKw(10.43), 3);
  assert.equal(defaultSizeKw(2.3), 2);
});

test("defaultSizeKw below 1 kW is the caller's to refuse", () => {
  assert.equal(defaultSizeKw(0.7), 0.5);
});

test('suggestedSize follows the official sizing table', () => {
  assert.deepEqual(suggestedSize(100, FLAT), [1, 2]);
  assert.deepEqual(suggestedSize(150, FLAT), [1, 2]);
  assert.deepEqual(suggestedSize(151, FLAT), [2, 3]);
  assert.deepEqual(suggestedSize(900, FLAT), [3, null]);
  assert.deepEqual(suggestedSize(300, FLAT), [2, 3]);
});

test('wardInput: the capacity-weighted aggregate of the roofs\' own ranges, so never more optimistic than they are', () => {
  const w = wardInput(PV);
  assert.ok(Math.abs(w.sizeKw - 7.8) < 1e-9);
  const lo = (7.3 * 1200 * 0.91 + 0.5 * 1200 * 1) / 7.8;
  const hi = (7.3 * 1450 * 0.96 + 0.5 * 1450 * 1) / 7.8;
  assert.ok(Math.abs(w.kwhPerKw[0] - lo) < 1e-9);
  assert.ok(Math.abs(w.kwhPerKw[1] - hi) < 1e-9);
  /* a weighted average lies between the roofs it averages (1,092 and 1,200), nearer the bigger roof */
  const [a] = roofKwhPerKw(PV, 0);
  const [b] = roofKwhPerKw(PV, 1);
  assert.ok(w.kwhPerKw[0] > a && w.kwhPerKw[0] < b);
  assert.ok(w.kwhPerKw[0] - a < b - w.kwhPerKw[0]);
});

test('wardInput with no capacity is zero, not NaN', () => {
  assert.deepEqual(wardInput({ ...PV, kwp: [0, 0] }), { sizeKw: 0, kwhPerKw: [0, 0] });
});

test('roiCsv: one row per year, both scenarios, the assumptions on every row', () => {
  const r = computeRoi(input());
  const csv = roiCsv(r, 'Home · 3.0 kW');
  const lines = csv.trim().split('\n');
  assert.equal(lines[0], 'year,kwh_slow,value_slow,cumulative_slow,kwh_fast,value_fast,cumulative_fast,upkeep_slow,upkeep_fast,inverter,assumptions');
  assert.equal(lines.length, 26);
  assert.ok(lines.slice(1).every((l) => l.endsWith(',"Home · 3.0 kW"')));
  assert.equal(roiCsv(computeRoi(input({ sizeKw: 0.5 })), 'x'), '');
  assert.ok(csv.endsWith('\n'));
  assert.equal(lines[1].split(',')[0], '1');
  assert.equal(lines[1].split(',')[1], '3000');   // 3 kW x 1,000 kWh/kW, no degradation in FLAT
  /* an embedded quote is doubled, and a comma inside the quotes stays in the last cell */
  const quoted = roiCsv(r, 'a "b", c').trim().split('\n').slice(1);
  assert.ok(quoted.every((l) => l.endsWith(',"a ""b"", c"')));
});

test('input ceilings: tariff in (0, 100], cost per kW in (0, 1,500,000], units in (0, 100,000]', () => {
  assert.equal(TARIFF_MAX, 100);
  assert.equal(COST_PER_KW_MAX, 1_500_000);
  assert.equal(UNITS_MAX, 100_000);
  for (const [ok, max] of [[tariffOk, 100], [costOk, 1_500_000], [unitsOk, 100_000]]) {
    assert.equal(ok(max), true, `${max} is the ceiling, and allowed`);
    assert.equal(ok(max * 1.0001), false, `just above ${max} is refused`);
    for (const bad of [0, -1, NaN, Infinity, 1e308]) assert.equal(ok(bad), false, `${bad} is refused`);
  }
  assert.equal(tariffOk(8), true);
  assert.equal(tariffOk(0.01), true);
});

test('roiFinite: an overflowing tariff is caught before it can paint "∞"', () => {
  assert.equal(roiFinite(computeRoi(input())), true);
  assert.equal(roiFinite(computeRoi(input({ sizeKw: 0.5 }))), true);   // too small has no figures to overflow
  const r = computeRoi(input({ tariff: 1e308 }));
  assert.equal(Number.isFinite(r.fast.net), false, 'the fixture must actually overflow');
  assert.equal(roiFinite(r), false);
  assert.equal(roiFinite(computeRoi(input({ tariff: NaN }))), false);
});

test('wardRoi: a business (no subsidy, every kWh valued) on the aggregate of the roofs of 1 kW or more only', () => {
  assert.equal(MIN_SYSTEM_KW, 1);
  /* roof 1 is 0.5 kWp, at most 0.5 x 0.40 / 0.28 = 0.71 kW: the sheet calls it too small, so the ward must too */
  assert.ok(roofMaxKw(PV, 1) < MIN_SYSTEM_KW && roofMaxKw(PV, 0) >= MIN_SYSTEM_KW);
  const basis = { ...FLAT, costPerKw: S([50000, 70000]) };
  const r = wardRoi(PV, basis, 10);
  const big = wardInput(PV, [0]);
  assert.equal(big.sizeKw, 7.3);
  const want = computeRoi({ ...big, owner: 'business', costPerKw: [50000, 70000], tariff: 10, unitsPerMonth: null, basis });
  assert.deepEqual(r, want);
  /* the sub-1 kW roof is out: 7.3 kW, not 7.8 */
  assert.equal(r.fast.upfront, 7.3 * 50000);
  assert.ok(Math.abs(r.fast.years[0].kwh - 7.3 * 1450 * 0.96) < 1e-6);
  /* not a home: a home-subsidy ward is a different (better-looking) answer */
  assert.equal(r.fast.subsidy, 0);
  assert.notDeepEqual(r, computeRoi({ ...big, owner: 'home', costPerKw: [50000, 70000], tariff: 10, unitsPerMonth: null, basis }));
  /* flat valuation: bill mode would cap what counts */
  assert.notDeepEqual(r, computeRoi({ ...big, owner: 'business', costPerKw: [50000, 70000], tariff: 10, unitsPerMonth: 100, basis }));
});

test('wardRoi: a ward with no roof of 1 kW or more is too small, not a NaN', () => {
  assert.equal(wardRoi({ ...PV, kwp: [0.5, 0.3] }, FLAT, 10).status, 'too_small');
});

test('wardInput takes an index list; without one it is every roof', () => {
  assert.deepEqual(wardInput(PV, [0, 1]), wardInput(PV));
  assert.deepEqual(wardInput(PV, []), { sizeKw: 0, kwhPerKw: [0, 0] });
});

test('the subsidy is capped at the gross cost: a 1 kW home at 20,000/kW gets 20,000, not 30,000', () => {
  const r = computeRoi(input({ sizeKw: 1, costPerKw: [20000, 20000] }));
  assert.equal(subsidyFor('home', 1, FLAT), 30000);
  assert.equal(r.fast.subsidy, 20000);
  assert.equal(r.slow.subsidy, 20000);
  assert.equal(r.fast.upfront, 0);
});

/* ---- Hyderabad payback v2 ---- */

/* PINS taken from the code before the v2 change (git show HEAD, 2026-12-17): a basis without `settlement` runs the old arithmetic unchanged. */
const KOL = SOLAR_COST.kolkata;
const HYD = paybackBasisFor('hyderabad');
const HYD_OLD = { ...HYD, settlement: undefined, costBands: undefined, surplusCreditPerKwh: { ...HYD.surplusCreditPerKwh, value: 0 } };
const csvHash = (r) => createHash('sha256').update(roiCsv(r, 'a')).digest('hex').slice(0, 16);
const base = { kwhPerKw: [1287, 1591] };
const PINS = [
  ['home 3 kW, 300 units', { ...base, sizeKw: 3, owner: 'home', costPerKw: KOL.costPerKw.value, tariff: 8, unitsPerMonth: 300, basis: KOL },
    { status: 'ok', sp: 5, fp: 4, sn: 492130.3659565705, fn: 567750, up: 132000, fu: 87000, sub: 78000, csv: '36151c113d7eda2b' }],
  ['home 5 kW, no units', { ...base, sizeKw: 5, owner: 'home', costPerKw: KOL.costPerKw.value, tariff: 8, unitsPerMonth: null, basis: KOL },
    { status: 'ok', sp: 6, fp: 4, sn: 776780.5672411671, fn: 1148377.7253152267, up: 272000, fu: 197000, sub: 78000, csv: 'c452ce0b48c27516' }],
  ['society 40 kW, 900 units', { ...base, sizeKw: 40, owner: 'society', costPerKw: KOL.costPerKw.value, tariff: 9.5, unitsPerMonth: 900, basis: KOL },
    { status: 'ok', sp: null, fp: 23, sn: -535000, fn: 215000, up: 2080000, fu: 1480000, sub: 720000, csv: 'b349475e9e21d60a' }],
  ['business 100 kW, no units', { ...base, sizeKw: 100, owner: 'business', costPerKw: KOL.costPerKw.value, tariff: 8, unitsPerMonth: null, basis: KOL },
    { status: 'ok', sp: 8, fp: 5, sn: 13975611.344823342, fn: 21407554.506304532, up: 7000000, fu: 5500000, sub: 0, csv: 'd652ba5b5c2bb06b' }],
  ['business 800 kW, 5,000 units (Kolkata has no gross metering)', { ...base, sizeKw: 800, owner: 'business', costPerKw: KOL.costPerKw.value, tariff: 8, unitsPerMonth: 5000, basis: KOL },
    { status: 'no_payback', sp: null, fp: null, sn: -64400000, fn: -49400000, up: 56000000, fu: 44000000, sub: 0, csv: 'ff966d0ca9fe4f24' }],
  ['Hyderabad basis with the new fields removed: home 3 kW, 100 units', { sizeKw: 3, kwhPerKw: [1400, 1500], owner: 'home', costPerKw: HYD.costPerKw.value, tariff: 7.5, unitsPerMonth: 100, basis: HYD_OLD },
    { status: 'ok', sp: 23, fp: 16, sn: 16500, fn: 72750, up: 132000, fu: 87000, sub: 78000, csv: '33bffd3d7528b6b4' }],
  ['Hyderabad basis with the new fields removed: business 10 kW', { ...base, sizeKw: 10, owner: 'business', costPerKw: HYD.costPerKw.value, tariff: 9, unitsPerMonth: null, basis: HYD_OLD },
    { status: 'ok', sp: 7, fp: 5, sn: 1691631.2762926258, fn: 2504287.38195926, up: 700000, fu: 550000, sub: 0, csv: 'ae783e493baf7bdd' }],
];
for (const [name, inp, pin] of PINS) {
  test(`unchanged: ${name}`, () => {
    const r = computeRoi(inp);
    assert.deepEqual({ status: r.status, sp: r.slow.paybackYear, fp: r.fast.paybackYear, sn: r.slow.net, fn: r.fast.net,
      up: r.slow.upfront, fu: r.fast.upfront, sub: r.slow.subsidy, csv: csvHash(r) }, pin);
  });
}

test('unchanged: a connection passed to a basis with no settlement is ignored', () => {
  const inp = PINS[0][1];
  assert.deepEqual(computeRoi({ ...inp, connection: connectionOf('home') }), computeRoi(inp));
  assert.equal(isGross(800, KOL), false);
  assert.equal(systemMaxKw(1200, KOL), 1200);
});

/* A settled basis whose month shares are binary-exact, so the monthly sums are hand-computable. */
const SET = (share, over = {}) => ({ ...FLAT, settlement: {
  creditPerKwh: S(2), netMaxKw: S(500), grossMaxKw: S(1000), monthShare: S(share), ...over } });
const FOUR = [0.25, 0.25, 0.125, 0.125, 0.0625, 0.0625, 0.0625, 0.0625, 0, 0, 0, 0];   // 12 kW x 1,000 = 12,000 kWh: 3000, 3000, 1500, 1500, 750 x4
const EIGHT = [0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0.125, 0, 0, 0, 0];
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} !~ ${b}`);
const y1 = (inp) => computeRoi(inp).fast.years[0].value;

test('settlement: monthly, a month\'s surplus is paid the credit and is never carried over', () => {
  const b = SET(FOUR);
  const monthly = y1(input({ sizeKw: 12, owner: 'business', unitsPerMonth: 1000, basis: b }));
  /* used 1000,1000,1000,1000,750 x4 = 7,000 at 10; surplus 2000+2000+500+500 = 5,000 at 2 */
  near(monthly, 70000 + 10000);
  /* the old annual arithmetic would count all 12,000 kWh against 12 x 1,000 units of use */
  near(y1(input({ sizeKw: 12, owner: 'business', unitsPerMonth: 1000, basis: FLAT })), 12000 * 10);
  assert.ok(monthly < 120000);
});

test('settlement: with no units every kWh is worth the connection rate (or the reader\'s own)', () => {
  const b = SET(FOUR);
  near(y1(input({ sizeKw: 12, owner: 'business', basis: b, connection: connectionOf('ht-office') })), 12000 * 8.3);
  near(y1(input({ sizeKw: 12, owner: 'business', basis: b, connection: connectionOf('home') })), 12000 * 10);
  near(y1(input({ sizeKw: 12, owner: 'business', basis: b, connection: null, tariff: 9 })), 12000 * 9);
  near(y1(input({ sizeKw: 12, owner: 'business', basis: b, tariff: 9 })), 12000 * 9);
});

test('settlement: a flat connection values used units at its rate and surplus at the credit', () => {
  const b = SET(EIGHT);                                       // 3 kW x 1,000 = 3,000 kWh: 375 a month for 8 months
  near(y1(input({ basis: b, unitsPerMonth: 200, connection: connectionOf('lt-school') })), 8 * (200 * 8.3 + 175 * 2));
  near(y1(input({ basis: b, unitsPerMonth: 500, connection: connectionOf('ht-industry') })), 8 * 375 * 7.15);
  near(y1(input({ basis: b, unitsPerMonth: 200, connection: null, tariff: 9 })), 8 * (200 * 9 + 175 * 2));
});

test('settlement: a home whose net units fall into a cheaper slab set saves the DIFFERENCE of the two bills', () => {
  const b = SET(EIGHT);
  const home = connectionOf('home');
  /* 500 units, solar covers 375: net 125 is in the 101-200 set */
  near(monthlyEnergyCharge(125, home.sets), 100 * 3.4 + 25 * 4.8);
  const expected = 8 * ((3640) - (100 * 3.4 + 25 * 4.8));
  near(y1(input({ basis: b, unitsPerMonth: 500, connection: home })), expected);
  assert.ok(expected / (8 * 375) < 10 && expected / (8 * 375) > 8, 'between the average and the top slab');
  /* 300 units: the roof covers it all (375 a month), so the bill is zero and 75 a month is surplus */
  near(y1(input({ basis: b, unitsPerMonth: 300, connection: home })), 8 * (1790 + 75 * 2));
});

test('settlement: LT-II(A) -> (B) edge: use 50 vs 51 units a month with the roof covering nothing extra', () => {
  const b = SET(EIGHT);
  const lt = connectionOf('lt-office');
  /* 50 units, all covered: bill 50 x 7.00 saved; 51 units: 51 x 8.50 */
  near(y1(input({ basis: b, unitsPerMonth: 50, connection: lt })), 8 * (350 + 325 * 2));
  near(y1(input({ basis: b, unitsPerMonth: 51, connection: lt })), 8 * (433.5 + 324 * 2));
});

test('gross metering: above 500 kW every kWh is sold at the credit, whatever the connection, use or tariff', () => {
  const b = SET(FOUR);
  const gross = (over) => y1(input({ sizeKw: 501, basis: b, owner: 'business', ...over }));
  near(gross({}), 501 * 1000 * 2);
  near(gross({ unitsPerMonth: 100000 }), 501 * 1000 * 2);
  near(gross({ connection: connectionOf('ht-office'), tariff: 50 }), 501 * 1000 * 2);
  /* at 500 kW it is still net metering */
  near(y1(input({ sizeKw: 500, basis: b, owner: 'business', tariff: 10 })), 500 * 1000 * 10);
  assert.equal(isGross(500, b), false);
  assert.equal(isGross(500.5, b), true);
  assert.equal(isGross(501, b), true);
});

test('gross metering never beats net metering of the same energy (credit 2 < rate)', () => {
  const b = SET(FOUR);
  assert.ok(y1(input({ sizeKw: 500, basis: b, owner: 'business', tariff: 10 })) / 500 > y1(input({ sizeKw: 501, basis: b, owner: 'business', tariff: 10 })) / 501);
});

test('systemMaxKw: the roof, or the gross ceiling where the basis has one', () => {
  assert.equal(systemMaxKw(1200, HYD), 1000);
  assert.equal(systemMaxKw(1000, HYD), 1000);
  assert.equal(systemMaxKw(800, HYD), 800);
  assert.equal(systemMaxKw(7.3, HYD), 7.3);
  assert.equal(systemMaxKw(1200, KOL), 1200);
});

test('government: no subsidy at any size, and otherwise the same arithmetic as a business', () => {
  for (const kw of [1, 3, 10, 100, 500]) assert.equal(subsidyFor('government', kw, HYD), 0);
  assert.equal(subsidyFor('government', 3, KOL), 0);
  const inp = { sizeKw: 100, kwhPerKw: [1287, 1591], costPerKw: [40000, 60000], tariff: 8.3, unitsPerMonth: null, basis: HYD };
  const g = computeRoi({ ...inp, owner: 'government' });
  assert.equal(g.fast.subsidy, 0);
  assert.deepEqual(g, computeRoi({ ...inp, owner: 'business' }));
});

const PV_V2 = { kwp: [20.3, 2, 900, 0.4], loss: [0, 0, 0, 0], loss_strict: [0, 0, 0, 0],
  tiers: { packing_range: [0.28, 0.4], yield_bracket_kwh_per_kwp: [1300, 1600] } };

test('defaultSystemKw: homes and societies as before; business and government start at the roof\'s low capacity, capped at 500', () => {
  /* roof 0: low 20.3 kW, top 29 kW; roof 1: low 2, top 2.86; roof 2: low 900; roof 3: low 0.4, top 0.57 */
  assert.deepEqual([0, 1, 2, 3].map((i) => defaultSystemKw('home', PV_V2, i, HYD)), [3, 2.5, 3, 0.5]);
  assert.deepEqual([0, 1, 2, 3].map((i) => defaultSystemKw('society', PV_V2, i, HYD)), [3, 2.5, 3, 0.5]);
  for (const owner of ['business', 'government']) {
    assert.deepEqual([0, 1, 2, 3].map((i) => defaultSystemKw(owner, PV_V2, i, HYD)), [20, 2.5, 500, 0.5], owner);
  }
  /* never below the old default */
  assert.equal(defaultSystemKw('business', PV_V2, 1, HYD), defaultSizeKw(roofMaxKw(PV_V2, 1)));
  /* a basis without a settlement keeps the old default for everyone */
  assert.deepEqual([0, 1, 2].map((i) => defaultSystemKw('business', PV_V2, i, KOL)), [3, 2.5, 3]);
});

test('payback inputs are finite across the whole 1-1,000 kW range on the real Hyderabad basis', () => {
  for (const kw of [1, 5, 56, 100, 500, 501, 1000]) {
    for (const [owner, conn] of [['home', 'home'], ['business', 'lt-office'], ['government', 'ht-office']]) {
      const r = computeRoi({ sizeKw: kw, kwhPerKw: [1287, 1591], owner, costPerKw: installedCostPerKw(HYD, kw), tariff: 9,
        unitsPerMonth: kw < 100 ? 400 : null, basis: HYD, connection: connectionOf(conn) });
      assert.ok(roiFinite(r), `${owner} ${kw}`);
    }
  }
});

test('Hyderabad: units that are negative or not a number are refused (not finite), never "pays back in year 1"', () => {
  const conn = connectionOf('lt-school');
  const at = (unitsPerMonth) => computeRoi({ sizeKw: 5, kwhPerKw: [1300, 1600], owner: 'business', costPerKw: installedCostPerKw(HYD, 5), tariff: 8.3,
    unitsPerMonth, connection: conn, basis: HYD });
  for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    const r = at(bad);
    assert.equal(roiFinite(r), false, `units ${bad}`);
    assert.equal(r.fast.paybackYear, null, `units ${bad} must not pay back in year 1`);
    assert.equal(r.slow.paybackYear, null);
  }
  for (const ok of [0, 1, 300]) assert.equal(roiFinite(at(ok)), true, `units ${ok}`);
  /* above the net-metering limit the units do not matter, so they cannot spoil the figure */
  assert.equal(roiFinite(computeRoi({ sizeKw: 600, kwhPerKw: [1300, 1600], owner: 'business', costPerKw: installedCostPerKw(HYD, 600), tariff: 8.3,
    unitsPerMonth: -5, connection: conn, basis: HYD })), true);
});
