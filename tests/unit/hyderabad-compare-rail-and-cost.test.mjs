// tests/unit/hyderabad-compare-rail-and-cost.test.mjs
// Rehearsal fixes for the Hyderabad demo: (1) Compare's menu follows area A instead of always opening Ballygunge; (3) a city with no cost basis of its own
// prints "No local cost basis yet" where Compare and the brief would print a rupee figure. Kolkata's behaviour is pinned beside each.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { compareRailTarget } from '../../src/scripts/climate-engine/v2/compare-v2.ts';
import { DEFAULT_AREA_PATH, HYDERABAD_OPTIONAL_ARTEFACTS, areaPath, declaresOptional } from '../../src/scripts/climate-engine/scope/paths.ts';
import { RAIL_ORDER, NO_SOLAR_REASON, sectionFromHash, sectionOf } from '../../src/scripts/climate-engine/v2/sections.ts';
import { capitalOrNone, costsOrNull, resolve } from '../../src/scripts/climate-engine/scope/resolve.ts';
import { areaPageDescription } from '../../src/scripts/climate-engine/scope/page-meta.ts';
import { fmtMoneyOrNone, noCostBasisLine, NO_LOCAL_COST_BASIS_LINE } from '../../src/scripts/climate-engine/money.ts';

const SECTION_IDS = RAIL_ORDER.filter((id) => id !== 'compare');
const HYD = Object.keys(HYDERABAD_OPTIONAL_ARTEFACTS).map((a) => `in/hyderabad/${a}`);
const WITH_PV = HYD.filter((k) => HYDERABAD_OPTIONAL_ARTEFACTS[k.split('/')[2]].includes('pv'));
/** SYNTHETIC: with every Hyderabad area now shipping a solar file, an area with none is stood for by a declaration that says no 'pv' for it
    (compareRailTarget's third parameter), so the withdrawn branch stays covered whatever ships. */
const noPv = (key, a) => (a === 'pv' ? false : declaresOptional(key, a));
const WITHOUT_PV = HYD;

test('1: for a Hyderabad pair every menu item opens area A\'s own page and screen, never Kolkata', () => {
  assert.ok(WITH_PV.length > 0, 'the fixtures cover an area with a solar file; the withdrawn case is the synthetic declaration below');
  for (const key of HYD) {
    for (const id of SECTION_IDS) {
      const t = compareRailTarget(key, id);
      assert.notEqual(t, null, `${key} ${id}`);
      if (t.href === null) continue;
      assert.ok(t.href.startsWith(areaPath(key)), `${key} ${id}: ${t.href}`);
      assert.ok(!/kolkata/.test(t.href), `${key} ${id} leads to Kolkata`);
      assert.equal(t.href, id === 'overview' ? areaPath(key) : `${areaPath(key)}#${id}`);
      assert.equal(sectionFromHash(`#${id}`), id, 'the page that receives the link knows the screen it names');
      assert.equal(t.title, sectionOf(id).label);
    }
  }
});

test('1: Solar is withdrawn, with the usual reason, where area A declares no rooftop-solar file; every other item stays a link', () => {
  for (const key of WITHOUT_PV) {
    assert.deepEqual(compareRailTarget(key, 'solar', noPv), { href: null, title: NO_SOLAR_REASON }, `${key} (synthetic: no pv declared)`);
    for (const id of SECTION_IDS.filter((x) => x !== 'solar')) assert.notEqual(compareRailTarget(key, id, noPv).href, null, `${key} ${id}`);
  }
  for (const key of WITH_PV) assert.equal(compareRailTarget(key, 'solar').href, `${areaPath(key)}#solar`, key);
});

test('1: Kolkata\'s pairs (and the frozen cities\') keep the rendered links; a bad key leaves the item alone', () => {
  for (const key of ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/kolkata/barrackpore', 'in/bengaluru/whitefield', 'nl/amsterdam/canal-ring', '', 'in/hyderabad/nowhere']) {
    for (const id of SECTION_IDS) assert.equal(compareRailTarget(key, id), null, `${key} ${id}`);
  }
  assert.ok(DEFAULT_AREA_PATH.includes('kolkata'));
});

test('1: sectionFromHash names a screen or nothing', () => {
  for (const bad of ['', '#', '#top', '#Solar', 'solar', '#solar2']) assert.equal(sectionFromHash(bad), null, bad);
  assert.equal(sectionFromHash('#solar'), 'solar');
});

test('1: the wiring: items carry data-rail-to, Compare and its brief bind the rail, an area page opens a named screen once the instrument is up', () => {
  const rail = readFileSync('src/components/ClimateEngine/v2/RailV2.astro', 'utf8');
  assert.match(rail, /<a class="nav-item" data-rail-to=\{id\} href=\{DEFAULT_AREA_PATH\} title=\{label\}>/);
  const shell = readFileSync('src/scripts/climate-engine/v2/shell-v2.ts', 'utf8');
  assert.match(shell, /if \(compare\) bindCompareRail\(ctx\);/);
  assert.match(shell, /openSectionFromHash\(ctx\);/);
  assert.match(shell, /whenInstrumentReady\(ctx, \(\) => ctx\.sections\?\.go\(id\)\);/);
  assert.match(readFileSync('src/styles/obos-v2/shell.css', 'utf8'), /\.nav-item:is\(\[disabled\], \[aria-disabled="true"\]\)/);
});

test('3: Hyderabad has no cost basis of its own: no figure, the local sentence, in all eight areas', () => {
  assert.equal(NO_LOCAL_COST_BASIS_LINE, 'No local cost basis yet');
  for (const key of HYD) {
    const s = resolve(key);
    assert.equal(costsOrNull(s), null, key);
    assert.equal(capitalOrNone(318_550_000, s), 'No local cost basis yet', key);
    assert.equal(capitalOrNone(null, s), 'No local cost basis yet', key);
    assert.ok(!/cost in/.test(areaPageDescription(s)), `${key}: the page description does not advertise a currency`);
  }
});

test('3: Kolkata prints rupees exactly as before; Bengaluru is untouched; the Netherlands keeps its own sentence', () => {
  for (const key of ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/kolkata/barrackpore', 'in/bengaluru/whitefield']) {
    const s = resolve(key);
    assert.equal(s.climate.costs?.currency, 'INR', key);
    assert.equal(capitalOrNone(123_456_789, s), fmtMoneyOrNone(123_456_789, costsOrNull(s), 'India'), key);
    assert.match(capitalOrNone(123_456_789, s), /₹/, key);
  }
  assert.match(areaPageDescription(resolve('in/kolkata/ballygunge')), /cost in ₹/);
  assert.equal(capitalOrNone(null, resolve('in/kolkata/ballygunge')), noCostBasisLine('India'), 'a null amount is never a zero');
  assert.equal(capitalOrNone(1e6, resolve('nl/amsterdam/canal-ring')), 'No cost basis for Netherlands yet');
});

test('3: Compare and the brief print through capitalOrNone, and the model still never prices without a basis', () => {
  for (const f of ['compare/paired-controller.ts', 'compare/paired-brief.ts']) {
    const src = readFileSync(`src/scripts/climate-engine/${f}`, 'utf8');
    assert.match(src, /capitalOrNone\(\w+\.capitalCost, scope\)/, f);
    assert.ok(!/fmtMoneyOrNone/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), `${f} does not format a figure by hand`);
  }
  assert.match(readFileSync('src/scripts/climate-engine/compare/paired-core.ts', 'utf8'), /costs === null \? null : computeCost/);
});
