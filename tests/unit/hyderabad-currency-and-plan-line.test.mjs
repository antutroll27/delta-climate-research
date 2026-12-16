// tests/unit/hyderabad-currency-and-plan-line.test.mjs — release blocker (16 Dec): Hyderabad has no prices of its own (climate.costs is null), but a rate
// the reader types is in rupees. The currency comes from the COUNTRY (currencyCostsOrNull), never from a template and never from the city's null costs;
// the plan score and computeCost still read the null. And Hyderabad's plan-score line says "No local cost basis yet", not "No cost basis for India yet".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { capitalOrNone, costsOrNull, currencyCostsOrNull, resolve } from '../../src/scripts/climate-engine/scope/resolve.ts';
import { fmtMoney, fmtRate, currencyMark, planScoreLine } from '../../src/scripts/climate-engine/money.ts';

test('currencyCostsOrNull: Hyderabad has the country\'s rupees while its own costs stay null; Kolkata is the same entry; the Netherlands has none', () => {
  const hyd = resolve('in/hyderabad/jubilee-hills'), kol = resolve('in/kolkata/ballygunge'), ams = resolve('nl/amsterdam/canal-ring');
  assert.equal(costsOrNull(hyd), null, 'no price of its own');
  assert.notEqual(currencyCostsOrNull(hyd), null);
  assert.equal(currencyCostsOrNull(hyd).currency, 'INR');
  assert.equal(currencyMark(currencyCostsOrNull(hyd)), '₹');
  assert.equal(currencyCostsOrNull(kol), costsOrNull(kol));
  assert.equal(costsOrNull(ams), null);
  assert.equal(currencyCostsOrNull(ams), null);
  /* what the worth line prints for a typed rate: rupees, never the refusal */
  assert.match(fmtMoney(5_221_000, currencyCostsOrNull(hyd)), /^₹/);
  assert.match(fmtRate(9.5, currencyCostsOrNull(hyd)), /^₹/);
});

test('the plan-score line: Hyderabad says "No local cost basis yet"; Kolkata, Bengaluru and the Netherlands keep main\'s wording', () => {
  const line = (key, cost) => { const s = resolve(key); return planScoreLine(3.2, cost, costsOrNull(s), s.country.name, 'g', capitalOrNone(cost, s)); };
  assert.equal(line('in/hyderabad/jubilee-hills', null), '3.2 pts from this plan · No local cost basis yet<br>g');
  assert.match(line('in/kolkata/ballygunge', 1_250_000), /^3\.2 pts from this plan · ₹/);
  assert.equal(line('nl/amsterdam/canal-ring', null), '3.2 pts from this plan · No cost basis for Netherlands yet<br>g');
  assert.equal(planScoreLine(3.2, null, null, 'Netherlands', 'g'), '3.2 pts from this plan · No cost basis for Netherlands yet<br>g', 'the old three-argument call is unchanged');
  assert.doesNotMatch(line('in/hyderabad/jubilee-hills', null), /for India/);
});

test('the app: the currency read is CURRENCY at the five solar sites, and COSTS (null) still feeds computeCost and the plan score', () => {
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  assert.match(app, /const CURRENCY = currencyCostsOrNull\(SCOPE\);/);
  assert.match(app, /solarMoney = \(n: number\): string => \(CURRENCY \? fmtMoney\(n, CURRENCY\)/);
  assert.match(app, /solarRate = \(n: number\): string => \(CURRENCY \? fmtRate\(n, CURRENCY\)/);
  assert.match(app, /\['currency', CURRENCY\?\.currency \?\? 'n\/a'\]/);
  assert.match(app, /setText\('solCur', CURRENCY \? currencyMark\(CURRENCY\) : ''\)/);
  assert.match(app, /Tariff, \$\{CURRENCY \? currencyMark\(CURRENCY\)/);
  assert.match(app, /const cost = COSTS === null \? null : M\.computeCost\(iv, state\.spatial, COSTS\);/);
  assert.match(app, /planScoreLine\(now - U\.dcUrs\(base\), cost, COSTS, SCOPE\.country\.name, tier\.guidance, capitalOrNone\(cost, SCOPE\)\)/);
});
