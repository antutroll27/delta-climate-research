// tests/unit/solar-tariff.test.mjs — the Hyderabad connections, hand-computed against Table 3-52 of the FY 2026-27 order
import assert from 'node:assert/strict';
import test from 'node:test';
import { HYDERABAD_CONNECTIONS, connectionOf, defaultConnection, lowVoltageLimitKw, monthlyEnergyCharge } from '../../src/scripts/climate-engine/solar-tariff.ts';

const sets = (id) => connectionOf(id).sets;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} !~ ${b}`);

test('the connections are cited and carry the order\'s rates', () => {
  const c = HYDERABAD_CONNECTIONS;
  assert.ok(c.source.length > 100 && /^\d{4}-\d{2}-\d{2}$/.test(c.as_of));
  for (const part of ['Table 3-52', 'Table 3-53', 'cl. 3.30.4', 'RST%20Order%20FY%202026-27.pdf', 'Energy charge only', 'cl. 4.17.4 p. 273', 'cl. 8.1.3(b)']) assert.ok(c.source.includes(part), part);
  assert.deepEqual(c.value.map((x) => [x.id, x.rate]),
    [['home', 10], ['lt-office', 11], ['lt-school', 8.3], ['ht-office', 8.3], ['ht-industry', 7.15]]);
  assert.equal(connectionOf('own'), null);
  assert.equal(connectionOf('ht-office').sets, null);
  for (const x of c.value) assert.ok(x.label.length > 3 && !/ward/i.test(x.label));
});

test('time-of-day arithmetic: HT-II(A) 11 kV 8.80 - 0.50 = 8.30 and HT-I(A) 11 kV 7.65 - 0.50 = 7.15', () => {
  near(8.80 - 0.50, connectionOf('ht-office').rate);
  near(7.65 - 0.50, connectionOf('ht-industry').rate);
});

test('a daytime rate is carried as data: the normal rate, the rebate and the hours, and the two give the rate', () => {
  for (const id of ['ht-office', 'ht-industry']) {
    const c = connectionOf(id);
    near(c.daytime.normalRate - c.daytime.rebate, c.rate);
    assert.equal(c.daytime.hours, '10 am to 6 pm');
  }
  assert.deepEqual([connectionOf('ht-office').daytime.normalRate, connectionOf('ht-industry').daytime.normalRate], [8.8, 7.65]);
  for (const id of ['home', 'lt-office', 'lt-school']) assert.equal(connectionOf(id).daytime, undefined);
});

test('home: every slab edge, billed on the month\'s units (energy charge only)', () => {
  const h = sets('home');
  near(monthlyEnergyCharge(0, h), 0);
  near(monthlyEnergyCharge(50, h), 50 * 1.95);                       // 97.5
  near(monthlyEnergyCharge(51, h), 50 * 1.95 + 3.10);                // 100.6
  near(monthlyEnergyCharge(100, h), 50 * 1.95 + 50 * 3.10);          // 252.5, still the up-to-100 set
  near(monthlyEnergyCharge(101, h), 100 * 3.40 + 1 * 4.80);          // 344.8, the 101-200 set
  near(monthlyEnergyCharge(200, h), 100 * 3.40 + 100 * 4.80);        // 820
  near(monthlyEnergyCharge(201, h), 200 * 5.10 + 1 * 7.70);          // 1027.7, the above-200 set
  near(monthlyEnergyCharge(300, h), 200 * 5.10 + 100 * 7.70);        // 1790
  near(monthlyEnergyCharge(400, h), 1790 + 100 * 9.00);              // 2690
  near(monthlyEnergyCharge(500, h), 2690 + 100 * 9.50);              // 3640
  near(monthlyEnergyCharge(800, h), 2690 + 400 * 9.50);              // 6490
  near(monthlyEnergyCharge(900, h), 6490 + 100 * 10.00);             // 7490
});

test('home: net units can drop the home to a cheaper slab set (cl. 3.30.4)', () => {
  const h = sets('home');
  /* 300 units, solar covers 120: the bill is on 180 net units, in the 101-200 set */
  const saving = monthlyEnergyCharge(300, h) - monthlyEnergyCharge(180, h);
  near(monthlyEnergyCharge(180, h), 100 * 3.40 + 80 * 4.80);         // 724
  near(saving, 1790 - 724);                                          // 1066, not 120 x 7.70 = 924 nor 120 x 10
  /* and 500 units, solar covers 400: 100 net units, the cheapest set */
  near(monthlyEnergyCharge(500, h) - monthlyEnergyCharge(100, h), 3640 - 252.5);
});

test('lt-office: LT-II(A) up to 50 units flat 7.00, LT-II(B) above 50 on 8.50 / 9.90 / 10.40 / 11.00', () => {
  const o = sets('lt-office');
  near(monthlyEnergyCharge(50, o), 50 * 7.00);                       // 350, the A set, not 425
  near(monthlyEnergyCharge(51, o), 51 * 8.50);                       // 433.5, the whole bill moves to B
  near(monthlyEnergyCharge(100, o), 100 * 8.50);
  near(monthlyEnergyCharge(101, o), 850 + 9.90);
  near(monthlyEnergyCharge(300, o), 850 + 200 * 9.90);               // 2830
  near(monthlyEnergyCharge(301, o), 2830 + 10.40);
  near(monthlyEnergyCharge(500, o), 2830 + 200 * 10.40);             // 4910
  near(monthlyEnergyCharge(501, o), 4910 + 11.00);
  near(monthlyEnergyCharge(600, o), 4910 + 100 * 11.00);             // 6010
});

test('a month of no use or a negative figure is a zero bill', () => {
  assert.equal(monthlyEnergyCharge(0, sets('home')), 0);
  assert.equal(monthlyEnergyCharge(-5, sets('home')), 0);
  assert.equal(monthlyEnergyCharge(Number.NaN, sets('lt-office')), 0);
});

test('slab data: edges ascend and each set ends open', () => {
  for (const c of HYDERABAD_CONNECTIONS.value.filter((x) => x.sets)) {
    c.sets.forEach((set, i) => {
      assert.equal(set.maxUnits === null, i === c.sets.length - 1, `${c.id} set ${i}`);
      set.slabs.forEach((s, j) => { if (j > 0 && s.upTo !== null) assert.ok(s.upTo > set.slabs[j - 1].upTo); });
    });
    const last = c.sets[c.sets.length - 1].slabs;
    assert.equal(last[last.length - 1].rate, c.rate, `${c.id}: the headline rate is the top slab`);
  }
});

test('the low-voltage limit: 56 kW of load, and a business may put solar on 80 % of it', () => {
  assert.equal(lowVoltageLimitKw('business'), 44.8);
  for (const o of ['home', 'society', 'government']) assert.equal(lowVoltageLimitKw(o), 56);
});

test('defaultConnection: home, society, and the size that implies high voltage; a small government roof is a school', () => {
  assert.equal(defaultConnection('home', 3), 'home');
  assert.equal(defaultConnection('home', 400), 'home');
  assert.equal(defaultConnection('society', 30), 'own');
  assert.equal(defaultConnection('business', 5), 'lt-office');
  assert.equal(defaultConnection('business', 44.8), 'lt-office');
  assert.equal(defaultConnection('business', 45), 'ht-office');
  assert.equal(defaultConnection('business', 500), 'ht-office');
  assert.equal(defaultConnection('government', 5), 'lt-school');
  assert.equal(defaultConnection('government', 56), 'lt-school');
  assert.equal(defaultConnection('government', 56.5), 'ht-office');
  assert.equal(defaultConnection('government', 500), 'ht-office');
});
