// tests/unit/solar-cost.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { SOLAR_COST, costBasisFor, isComplete, installedCostPerKw, paybackBasisFor } from '../../src/scripts/climate-engine/solar-cost.ts';

const sourcedFields = (b) => [b.subsidy.home, b.subsidy.society, b.costPerKw, b.tariff, b.degradation,
  b.upkeepPerYear, b.inverter, b.horizonYears, b.sizingByUnits, b.surplusCreditPerKwh];

test('every Kolkata default carries a source and an as-of date', () => {
  const b = SOLAR_COST.kolkata;
  for (const f of sourcedFields(b)) {
    assert.ok(typeof f.source === 'string' && f.source.trim().length > 10, `unsourced value: ${JSON.stringify(f.value)}`);
    assert.match(f.as_of, /^\d{4}-\d{2}-\d{2}$/, `bad as_of on ${JSON.stringify(f.value)}`);
  }
  assert.equal(isComplete(b), true);
});

test('every registry key names its own city', () => {
  for (const k of Object.keys(SOLAR_COST)) assert.equal(SOLAR_COST[k].city, k);
});

test('every Kolkata value is pinned', () => {
  const b = SOLAR_COST.kolkata;
  assert.deepEqual(b.subsidy.home.value, { perKwFirst2: 30000, perKwThird: 18000, cap: 78000 });
  assert.deepEqual(b.subsidy.society.value, { perKw: 18000, capKw: 500 });
  assert.deepEqual(b.costPerKw.value, [55000, 70000]);
  assert.equal(b.tariff.value, 8);
  assert.equal(b.surplusCreditPerKwh.value, 0);
  assert.deepEqual(b.degradation.value, { firstYear: 0.03, perYear: 0.005 });
  assert.equal(b.upkeepPerYear.value, 0.01);
  assert.deepEqual(b.inverter.value, { year: 10, perKw: 8000 });
  assert.equal(b.horizonYears.value, 25);
  assert.deepEqual(b.sizingByUnits.value, [
    { maxUnits: 150, kw: [1, 2] },
    { maxUnits: 300, kw: [2, 3] },
    { maxUnits: null, kw: [3, null] },
  ]);
});

test('the sources name the documents the values come from', () => {
  const b = SOLAR_COST.kolkata;
  assert.match(b.subsidy.home.source, /CFA_structure20240307\.pdf/); // PM Surya Ghar CFA PDF, 7 Mar 2024
  assert.match(b.surplusCreditPerKwh.source, /81\/WBERC/); // WBERC 2025 rooftop regulations
  assert.match(b.surplusCreditPerKwh.source, /reset to zero/);
  /* the installed-cost default names its documents, not "the market" (audit fix 5) */
  assert.match(b.costPerKw.source, /202507081690964295\.pdf/); // MNRE PM Surya Ghar guidelines, clause 2(g) benchmark
  assert.match(b.costPerKw.source, /SECONDARY/);
  for (const site of ['myrsolar.com', 'vikramsolar.com', 'ushasolarindia.com', 'avaadaelectro.com']) {
    assert.ok(b.costPerKw.source.includes(site), `the cost source does not name ${site}`);
  }
});

test('costBasisFor: a known city, or null', () => {
  assert.equal(costBasisFor('kolkata'), SOLAR_COST.kolkata);
  assert.equal(costBasisFor('bengaluru'), null);
});

test('costBasisFor is fail-closed for inherited property names', () => {
  for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.equal(costBasisFor(name), null, `costBasisFor(${name})`);
  }
});

test('isComplete: an empty source is refused', () => {
  const broken = { ...SOLAR_COST.kolkata, tariff: { ...SOLAR_COST.kolkata.tariff, source: '' } };
  assert.equal(isComplete(broken), false);
});

test('costBasisFor refuses an incomplete REGISTERED basis', () => {
  // node:test runs a file's tests sequentially; the finally removes the key before any other test runs.
  SOLAR_COST.broken = {
    ...SOLAR_COST.kolkata,
    city: 'broken',
    tariff: { ...SOLAR_COST.kolkata.tariff, source: '' },
  };
  try {
    assert.equal(costBasisFor('broken'), null);
  } finally {
    delete SOLAR_COST.broken;
  }
  assert.equal(costBasisFor('broken'), null);
});

test('isComplete fails when ANY sourced field loses its source or has a bad date', () => {
  const b = SOLAR_COST.kolkata;
  const paths = [['subsidy', 'home'], ['subsidy', 'society'], ['costPerKw'], ['tariff'], ['surplusCreditPerKwh'],
    ['degradation'], ['upkeepPerYear'], ['inverter'], ['horizonYears'], ['sizingByUnits']];
  for (const path of paths) {
    for (const patch of [{ source: '' }, { as_of: 'soon' }]) {
      const copy = { ...b };
      if (path.length === 2) {
        copy[path[0]] = { ...b[path[0]], [path[1]]: { ...b[path[0]][path[1]], ...patch } };
      } else {
        copy[path[0]] = { ...b[path[0]], ...patch };
      }
      assert.equal(isComplete(copy), false, `${path.join('.')} with ${JSON.stringify(patch)}`);
    }
  }
});

test('isComplete covers a field added later, without anyone listing it', () => {
  const extended = { ...SOLAR_COST.kolkata, extra: { value: 1, source: '', as_of: '2026-09-30' } };
  assert.equal(isComplete(extended), false);
  assert.equal(isComplete({ ...extended, extra: { ...extended.extra, source: 'a real citation here' } }), true);
});

test('isComplete: a basis with no cited fields at all is not complete', () => {
  assert.equal(isComplete({ city: 'empty' }), false);
});

/* ---- Hyderabad payback v2: cost bands and settlement ---- */
const HYD = paybackBasisFor('hyderabad');
const cite = (value) => ({ value, source: 'a real citation here', as_of: '2026-12-17' });

test('Kolkata carries none of the new fields, and its cost per kW is its single range at every size', () => {
  const k = SOLAR_COST.kolkata;
  assert.equal(k.costBands, undefined);
  assert.equal(k.settlement, undefined);
  for (const kw of [0.5, 1, 3, 10, 100, 501, 1000]) assert.equal(installedCostPerKw(k, kw), k.costPerKw.value);
  assert.equal(installedCostPerKw(HYD, 0), HYD.costPerKw.value, 'no size, no band');
});

test('Hyderabad cost bands: the five documented rates, sourced, and the first band is the national range as now', () => {
  const b = HYD.costBands;
  assert.deepEqual(b.value, [
    { maxKw: 10, perKw: [55000, 70000] },
    { maxKw: 100, perKw: [39507, 63700] },
    { maxKw: 500, perKw: [37271, 63700] },
    { maxKw: null, perKw: [36185, 63700] },
  ]);
  assert.deepEqual(b.value[0].perKw, HYD.costPerKw.value);
  for (const part of ['Petition 56/2024', 's.7.1', '39,507', '37,271', '36,185', 'GST', '2,975 million INCLUDING GST', '2,731.9 million EXCLUDING GST', '8.9 %', 'pp. 6-7', 'mercomindia.com/telangana-announces-winner-of-46-7-mw-rooftop-solar-auction', '63,700', 'pv-magazine', 'never falls',
    "includes 5 years of maintenance; the 1 % upkeep is still charged from year 1, which is cautious"]) {
    assert.ok(b.source.includes(part), `the band source lacks ${part}`);
  }
});

test('installedCostPerKw: the band rate once the total clears the smaller system total', () => {
  assert.deepEqual(installedCostPerKw(HYD, 1), [55000, 70000]);
  assert.deepEqual(installedCostPerKw(HYD, 2.5), [55000, 70000]);
  assert.deepEqual(installedCostPerKw(HYD, 10), [55000, 70000]);
  assert.deepEqual(installedCostPerKw(HYD, 100), [39507, 63700]);
  assert.deepEqual(installedCostPerKw(HYD, 500), [37271, 63700]);
  assert.deepEqual(installedCostPerKw(HYD, 11), [550000 / 11, 63700]);
});

test('installedCostPerKw: just above an edge the TOTAL is held at the smaller system\'s total, not dropped', () => {
  const [lo, hi] = installedCostPerKw(HYD, 10.5);
  assert.equal(lo * 10.5, 550000);                       // 10 kW x 55,000, held
  assert.ok(Math.abs(hi * 10.5 - 700000) < 1e-6);        // 10 kW x 70,000, held
  const [lo501] = installedCostPerKw(HYD, 501);
  assert.ok(Math.abs(lo501 * 501 - 500 * 37271) < 1e-6);  // 500 kW x 37,271, held, although 501 x 36,185 is less
  assert.ok(501 * 36185 < 500 * 37271, 'the case the floor exists for');
});

test('the total cost never falls as the system grows, 1 to 1000 kW, low and high end alike', () => {
  for (const end of [0, 1]) {
    let prev = 0;
    for (let kw = 1; kw <= 1000; kw += 0.25) {
      const total = installedCostPerKw(HYD, kw)[end] * kw;
      assert.ok(total >= prev - 1e-6, `${kw} kW end ${end}: ${total} < ${prev}`);
      prev = total;
    }
  }
});

test('the low end never exceeds the high end at any size', () => {
  for (let kw = 1; kw <= 1000; kw += 0.5) { const [lo, hi] = installedCostPerKw(HYD, kw); assert.ok(lo <= hi, `${kw}`); }
});

test('Hyderabad settlement: Rs 2.57 with its proceeding, 500 / 1,000 kW with the regulation clauses', () => {
  const st = HYD.settlement;
  assert.equal(st.creditPerKwh.value, 2.57);
  assert.equal(HYD.surplusCreditPerKwh.value, 2.57);
  assert.equal(st.netMaxKw.value, 500);
  assert.equal(st.grossMaxKw.value, 1000);
  assert.match(HYD.surplusCreditPerKwh.source, /TGERC\/Secy\/22\/2025.*2\.57/);
  assert.match(st.creditPerKwh.source, /cl\. 8\.1\.3\(a\)/);
  assert.match(st.creditPerKwh.source, /cl\. 8\.3\.3/);
  assert.match(st.netMaxKw.source, /cl\. 4\.2/);
  assert.match(st.grossMaxKw.source, /cl\. 4\.4/);
  assert.match(st.monthShare.source, /hyderabad-month-share\.py/);
});

test('monthShare: 12 non-negative shares that sum to 1, equal to the data file the script wrote', () => {
  const share = HYD.settlement.monthShare.value;
  assert.equal(share.length, 12);
  assert.ok(share.every((v) => v > 0 && v < 0.2));
  assert.ok(Math.abs(share.reduce((a, v) => a + v, 0) - 1) < 1e-6);
  const file = JSON.parse(readFileSync(new URL('../../data/cities/hyderabad/payback-month-share.json', import.meta.url), 'utf8'));
  assert.deepEqual([...share], file.share, 'the basis and data/cities/hyderabad/payback-month-share.json drifted apart');
});

test('isComplete: every new citation is required, whole', () => {
  assert.equal(isComplete(HYD), true);
  const patches = [
    { costBands: { ...HYD.costBands, source: '' } },
    { costBands: { ...HYD.costBands, as_of: 'soon' } },
    { settlement: { ...HYD.settlement, creditPerKwh: { ...HYD.settlement.creditPerKwh, source: '' } } },
    { settlement: { ...HYD.settlement, netMaxKw: { ...HYD.settlement.netMaxKw, as_of: 'soon' } } },
    { settlement: { ...HYD.settlement, grossMaxKw: { ...HYD.settlement.grossMaxKw, source: 'tbd' } } },
    { settlement: { ...HYD.settlement, monthShare: { ...HYD.settlement.monthShare, source: '' } } },
    { settlement: { ...HYD.settlement, monthShare: { value: HYD.settlement.monthShare.value } } },
    { surplusCreditPerKwh: { ...HYD.surplusCreditPerKwh, source: '' } },
  ];
  for (const patch of patches) assert.equal(isComplete({ ...HYD, ...patch }), false, JSON.stringify(patch).slice(0, 80));
  const { monthShare, ...rest } = HYD.settlement;
  assert.equal(isComplete({ ...HYD, settlement: rest }), false, 'a missing key is refused too');
});

test('isComplete: malformed new values are refused', () => {
  const bad = (patch) => isComplete({ ...HYD, ...patch });
  const st = (over) => ({ settlement: { ...HYD.settlement, ...over } });
  assert.equal(bad(st({ monthShare: cite(new Array(12).fill(0.1)) })), false, 'sums to 1.2');
  assert.equal(bad(st({ monthShare: cite(new Array(11).fill(1 / 11)) })), false, 'eleven months');
  assert.equal(bad(st({ monthShare: cite([1.1, ...new Array(10).fill(0.1), -1.1]) })), false, 'negative share');
  assert.equal(bad(st({ grossMaxKw: cite(400) })), false, 'gross below net');
  assert.equal(bad({ costBands: cite([]) }), false, 'no bands');
  assert.equal(bad({ costBands: cite([{ maxKw: 10, perKw: [1, 2] }]) }), false, 'last band must be open');
  assert.equal(bad({ costBands: cite([{ maxKw: 100, perKw: [1, 2] }, { maxKw: 10, perKw: [1, 2] }, { maxKw: null, perKw: [1, 2] }]) }), false, 'bands out of order');
  assert.equal(bad({ costBands: cite([{ maxKw: null, perKw: [0, 2] }]) }), false, 'zero rate');
});
