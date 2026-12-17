import assert from 'node:assert/strict';
import test from 'node:test';
import { costBasisFor, isComplete, paybackBasisFor } from '../../src/scripts/climate-engine/solar-cost.ts';
import { assumptionsLine, flatCaveat, surplusText } from '../../src/scripts/climate-engine/solar-copy.ts';
import { computeRoi } from '../../src/scripts/climate-engine/solar-roi.ts';

const basis = paybackBasisFor('hyderabad');
const input = {
  owner: 'home', sizeKw: 3, costPerKw: basis.costPerKw.value, tariff: 7.5,
  unitsPerMonth: 100, kwhPerKw: [1400, 1500], basis,
};

test('Hyderabad has cited payback assumptions and no default local tariff', () => {
  assert.equal(costBasisFor('hyderabad'), null);
  assert.equal(Object.hasOwn(basis, 'tariff'), false);
  assert.equal(isComplete(basis), true);
  assert.equal(isComplete({ ...basis, inverter: undefined }), false);
  assert.equal(isComplete({ ...basis, inverter: { ...basis.inverter, source: undefined } }), false);
  assert.equal(paybackBasisFor('kolkata'), costBasisFor('kolkata'));
  assert.equal(paybackBasisFor('bengaluru'), null);
  assert.equal(paybackBasisFor('__proto__'), null);
  /* v2: exports are paid the TGERC settlement rate, so the old "excluded" assumption is gone */
  assert.equal(basis.surplusCreditPerKwh.value, 2.57);
  assert.match(basis.surplusCreditPerKwh.source, /TGERC\/Secy\/22\/2025.*Telangana Electricity Regulatory Commission|Rs 2\.57/);
  assert.doesNotMatch(basis.surplusCreditPerKwh.source, /excluded/);
  assert.equal(basis.settlement.creditPerKwh.value, basis.surplusCreditPerKwh.value);
  assert.equal(basis.costBands.value[0].perKw[0], basis.costPerKw.value[0]);
  for (const city of ['kolkata', 'bengaluru', 'amsterdam']) assert.equal(paybackBasisFor(city)?.settlement, undefined, city);
});

test('Hyderabad bill estimate settles month by month: use is valued at the rate, the rest at Rs 2.57', () => {
  const result = computeRoi(input);
  assert.equal(result.status, 'ok');
  const kwh = result.fast.years[0].kwh;
  assert.equal(kwh, 3 * 1500 * 0.97);
  let expected = 0;
  for (const share of basis.settlement.monthShare.value) {
    const gen = kwh * share;
    expected += Math.min(gen, 100) * 7.5 + Math.max(0, gen - 100) * 2.57;
  }
  assert.ok(Math.abs(result.fast.years[0].value - expected) < 1e-6);
  /* every month of a 3 kW system out-generates 100 units here, so use is 12 x 100 and the rest is surplus */
  assert.ok(Math.abs(result.fast.years[0].value - (100 * 12 * 7.5 + (kwh - 1200) * 2.57)) < 1e-6);
  /* the annual cap that used to apply would have valued the surplus at nothing */
  assert.ok(result.fast.years[0].value > 100 * 12 * 7.5);
});

test('Hyderabad payback wording describes monthly settlement at Rs 2.57 and what the estimate leaves out', () => {
  const money = n => String(n);
  const billed = assumptionsLine({ ...input, subsidy: 78000 }, money, money);
  const flat = assumptionsLine({ ...input, subsidy: 78000, unitsPerMonth: null }, money, money);
  assert.match(billed, /100 units a month, settled month by month, extra power paid 2\.57/);
  assert.match(flat, /assuming you use all the generation/);
  for (const line of [billed, flat]) {
    assert.match(line, /energy charge only: fixed and demand charges, electricity duty, fuel adjustment and the yearly true-up left out/);
    assert.match(line, /national installer price guides/);
    assert.doesNotMatch(line, /export revenue excluded|annual use/);
  }
  const notes = [flatCaveat('home', basis), surplusText(3, [.5, .6], 7.5, basis, money)];
  for (const note of notes) {
    assert.match(note, /2\.57 a unit/);
    assert.doesNotMatch(note, /West Bengal|WBERC|nothing is paid|excludes revenue/);
  }
});
