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
  assert.match(basis.surplusCreditPerKwh.source, /export revenue is excluded.*Telangana Electricity Regulatory Commission/);
});

test('Hyderabad bill estimate caps valued generation at annual usage', () => {
  const result = computeRoi(input);
  assert.equal(result.status, 'ok');
  assert.equal(result.fast.years[0].value, 100 * 12 * 7.5);
  assert.ok(result.fast.years[0].kwh > 100 * 12);
});

test('Hyderabad payback wording describes annual use and excludes export revenue', () => {
  const money = n => String(n);
  const billed = assumptionsLine({ ...input, subsidy: 78000 }, money, money);
  const flat = assumptionsLine({ ...input, subsidy: 78000, unitsPerMonth: null }, money, money);
  assert.match(billed, /annual use estimated at 12 × 100 units a month/);
  assert.match(flat, /assuming you use all of it/);
  for (const line of [billed, flat]) assert.match(line, /export revenue excluded.*national residential cost references/);
  const notes = [flatCaveat('home', basis), surplusText(3, [.5, .6], 7.5, basis, money)];
  for (const note of notes) {
    assert.match(note, /excludes revenue/);
    assert.doesNotMatch(note, /West Bengal|WBERC|nothing is paid/);
  }
});
