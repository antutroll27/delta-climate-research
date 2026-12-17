// tests/unit/hyderabad-solar-honesty.test.mjs — the audit of 9021d247: what the Hyderabad solar screen may print, and what it does with a bad file.
// Each test below fails on 9021d247 (the module, the export or the markup it reads did not exist, or said the opposite).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { asPvFile } from '../../src/scripts/climate-engine/pv-file.ts';
import { areaNoun, flatGroundSentence, HEIGHT_CAVEAT, noScreenSentence } from '../../src/scripts/climate-engine/solar-copy.ts';
import { listsOptional } from '../../src/scripts/climate-engine/scope/paths.ts';

const read = (p) => readFileSync(p, 'utf8');
const KOLKATA = ['ballygunge', 'baruipur', 'barrackpore'];
const pvOf = (a) => JSON.parse(read(`public/heat-map/data/pv-${a}.json`));
const nOf = (pv) => pv.kwp.length;
const maskOf = (pv) => (pv.totals_in_ward ? { inWardCount: pv.totals_in_ward.buildings } : null);
const silent = (fn) => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };

test('asPvFile accepts every shipped Kolkata file as it is', () => {
  for (const a of KOLKATA) {
    const pv = pvOf(a);
    assert.ok(asPvFile(structuredClone(pv), nOf(pv), a, maskOf(pv), 'kolkata') !== null, a);
  }
});

test('asPvFile refuses, without throwing, a file whose any painted field is bad (item 5)', () => {
  const base = pvOf('baruipur');
  const n = nOf(base);
  const bad = {
    'a null in an array': (f) => { f.loss_strict[7] = null; },
    'a string in an array': (f) => { f.kwh[n - 1] = '12'; },
    'an array one short': (f) => { f.kwp.pop(); },
    'another area\'s name': (f) => { f.ward = 'barrackpore'; },
    'no totals': (f) => { delete f.totals; },
    'a totals field missing': (f) => { delete f.totals.generation_gwh_yr; },
    'a totals field not a number': (f) => { f.totals.mean_loss_trees = '0.1'; },
    'a capacity range of one': (f) => { f.totals.capacity_mwp_range = [1]; },
    'no stratum': (f) => { delete f.stratum; },
    'a stratum field missing': (f) => { delete f.stratum.threshold_kwp; },
    'no basis': (f) => { delete f.basis; },
    'a basis that is not text': (f) => { f.basis = 5; },
    'no packing factor': (f) => { delete f.packing_factor; },
    'no tiers': (f) => { delete f.tiers; },
    'a half-written validation': (f) => { f.tiers.validated = { n: 3 }; },
    'a flat-ground note that is not a number': (f) => { f.flat_ground_note_pp = '1.3'; },
    'a flat-ground note that is infinite': (f) => { f.flat_ground_note_pp = 1e999; },
  };
  for (const [what, damage] of Object.entries(bad)) {
    const f = structuredClone(base);
    damage(f);
    assert.equal(silent(() => asPvFile(f, n, 'baruipur', null, 'kolkata')), null, what);
  }
  for (const raw of [null, undefined, 3, 'x', [], { tiers: null }, { ward: 'baruipur', tiers: 4 }]) {
    assert.equal(silent(() => asPvFile(raw, n, 'baruipur', null, 'kolkata')), null, JSON.stringify(raw));
  }
  const g = pvOf('ballygunge');
  assert.ok(asPvFile(structuredClone(g), nOf(g), 'ballygunge', null, 'kolkata') !== null, 'no mask: the square\'s figures are the area\'s');
  const noWard = structuredClone(g); delete noWard.totals_in_ward;
  assert.equal(silent(() => asPvFile(noWard, nOf(g), 'ballygunge', maskOf(g), 'kolkata')), null, 'a polygon area without its own ward figures');
});
const VALIDATED = { n: 3, months: 2, median_ratio: 0.97, within_15pct_share: 0.67, date: '2026-11-01' };
test('asPvFile refuses a "checked against real rooftops" result for a city with no measured rooftops, and keeps it for Kolkata', () => {
  const base = pvOf('baruipur');
  const n = nOf(base);
  const withResult = () => { const f = structuredClone(base); f.tiers.validated = { ...VALIDATED }; return f; };
  assert.ok(asPvFile(withResult(), n, 'baruipur', null, 'kolkata') !== null, 'Kolkata has a study, so its result stands');
  for (const city of ['hyderabad', 'bengaluru', 'amsterdam', 'dubai']) {
    assert.equal(silent(() => asPvFile(withResult(), n, 'baruipur', null, city)), null, `${city}: no measured rooftops, so no result is accepted`);
    assert.ok(asPvFile(structuredClone(base), n, 'baruipur', null, city) !== null, `${city}: a file that claims no result is still fine`);
  }
});

test('asPvFile accepts the real file of every shipping Hyderabad area (NEEDS THE MERGED DATA)', () => {
  const shipping = JSON.parse(read('tests/fixtures/hyderabad-shipping-areas.json')).areas;
  assert.ok(shipping.length > 0);
  for (const a of shipping) {
    const pv = pvOf(a);
    assert.ok(asPvFile(structuredClone(pv), nOf(pv), a, maskOf(pv), 'hyderabad') !== null, `${a}: the gate refuses the file the screen would ship`);
  }
});

test('flatGroundSentence never prints "1.0" for a value past 1.0, and says raises or lowers by the sign (item 7)', () => {
  for (const v of [1.001, 1.04, 1.049, -1.04]) {
    const s = flatGroundSentence({ flat_ground_note_pp: v });
    assert.match(s, /by just over 1 point\.$/, String(v));
    assert.doesNotMatch(s, /1\.0|about/, String(v));
  }
  assert.match(flatGroundSentence({ flat_ground_note_pp: 1.05 }), /by about 1\.1 points\.$/, 'from 1.05 the one decimal is honestly past 1.0');
  assert.match(flatGroundSentence({ flat_ground_note_pp: 1.26 }), /raises the average shading loss here by about 1\.3 points/);
  assert.match(flatGroundSentence({ flat_ground_note_pp: -12.04 }), /lowers the average shading loss here by about 12\.0 points/);
  assert.match(flatGroundSentence({ flat_ground_note_pp: 1.04 }), /raises .* just over 1 point/);
  assert.match(flatGroundSentence({ flat_ground_note_pp: -1.04 }), /lowers .* just over 1 point/);
});

test('"ward" is Kolkata\'s word; every other city\'s areas are areas (item 2)', () => {
  assert.equal(areaNoun('kolkata'), 'ward');
  for (const c of ['hyderabad', 'bengaluru', 'amsterdam', 'dubai']) assert.equal(areaNoun(c), 'area', c);
  /* the markup takes the noun from the scope, so Kolkata's rendered words are the old ones and no other city's carries "ward" */
  for (const f of ['SolarCards', 'RightColumn', 'SolarSide']) {
    const src = read(`src/components/ClimateEngine/v2/${f}.astro`);
    assert.match(src, /areaNoun\(scope\.city\.id\)/, f);
    assert.doesNotMatch(src, /whole ward|this ward|Ward payback|Ward estimate/, `${f}: no literal "ward" wording left in the markup`);
  }
  const app = read('src/scripts/climate-engine/heat-map-app.ts');
  assert.match(app, /label: `whole \$\{NOUN\}`/);
  assert.match(app, /`Across the \$\{NOUN\} that is /);
});

test('an area that lists a solar file but cannot load it says so, and never blames its footprints (item 3)', () => {
  assert.equal(noScreenSentence('unloaded', 'HITEC City–Madhapur'), 'The rooftop-solar screen for HITEC City–Madhapur could not be loaded.');
  assert.doesNotMatch(noScreenSentence('unloaded', 'X'), /footprints|heights|ships/);
  assert.equal(noScreenSentence('undeclared', 'X'), 'No rooftop-solar screen for X yet.');
  assert.match(noScreenSentence('none', 'X'), /^No solar screen ships for X\. The screen needs footprints/, 'Bengaluru keeps its sentence');
  assert.equal(listsOptional('in/hyderabad/jubilee-hills', 'pv'), true);
  assert.equal(listsOptional('in/bengaluru/mg-road', 'pv'), false, 'declared by default is not listed');
  assert.match(read('src/scripts/climate-engine/heat-map-app.ts'), /noScreenSentence\(!declaresOptional\(state\.ward, 'pv'\) \? 'undeclared' : listsOptional\(state\.ward, 'pv'\) \? 'unloaded' : 'none'/);
});

test('the Hyderabad pane carries the heights caveat, in the words of the prereg (item 6)', () => {
  assert.equal(HEIGHT_CAVEAT, 'Building heights mostly come from satellite data. Tall buildings can read low, which understates shading; buildings with no height data are set to 2.5 m, which can overstate it.');
  assert.match(read('src/components/ClimateEngine/v2/SolarSide.astro'), /scope\.city\.id === 'hyderabad' && <p class="foot sl-note" id="solHeightNote">\{HEIGHT_CAVEAT\}<\/p>/);
  assert.doesNotMatch(HEIGHT_CAVEAT, /checked|validated|calibrated/i);
});

test('no cost basis, no assumed rate: the box starts empty, worth is withdrawn, the CSV cells are empty, the rate is per city (item 4)', () => {
  const app = read('src/scripts/climate-engine/heat-map-app.ts');
  assert.match(app, /const TARIFF_DEFAULT: number \| null = SOLAR_BASIS\?\.tariff\.value \?\? null;/, 'no fallback to 8.00');
  assert.doesNotMatch(app, /\?\? 8\.0\b/);
  assert.match(app, /splitKey\(INITIAL_AREA\)\.city === 'kolkata' \? 'delta:hm-tariff' : `delta:hm-tariff:\$\{splitKey\(INITIAL_AREA\)\.city\}`/, 'Kolkata keeps its key, every other city its own');
  for (const id of ['bcSolRs', 'brRs']) assert.match(app, new RegExp(`worthRow\\('${id}', tariff !== null\\)`), id);
  assert.match(app, /worthRow\(`\$\{pre\}Rs`, tariff !== null\)/, 'the pane and the legend block');
  assert.match(app, /\['worth_per_yr', tariff === null \? '' : Math\.round\(pv\.kwh\[i\] \* tariff\)\]/);
  assert.match(app, /\['tariff_per_kwh', tariff === null \? '' : tariff\.toFixed\(2\)\]/);
  assert.match(app, /const RATE_SAID = SOLAR_BASIS \? 'assumed' : 'the rate you entered';/);
  const side = read('src/components/ClimateEngine/v2/SolarSide.astro');
  assert.match(side, /value=\{hasBasis \? '8\.00' : ''\}/);
  assert.match(side, /starts empty\. Enter your own rate to see what the yield would be worth; it is your rate, not one we assert\./);
  /* Hyderabad's note: rates differ by building, the roof's payback fills in the official ones; the old "no tariff is sourced" is Bengaluru's alone */
  assert.ok(side.includes("scope.city.id === 'hyderabad'\n        ? \"Rates differ by type of building, so the box above starts empty. Enter a rate to see what the whole area's yield would be worth. For one roof, open its payback: the official rates are filled in there.\"\n        : 'No local tariff"),
    "Hyderabad's tariff note is not its own, or Bengaluru lost the old one");
});

test('the card note and tier are repainted on every paint, not only when the rung changes (item 1)', () => {
  const app = read('src/scripts/climate-engine/heat-map-app.ts');
  const at = app.indexOf("setText('bcSolNote', noteFor(pv, SOL_NOTE_DEFAULT));");
  const guard = app.indexOf('if (rung !== solTierPainted) {');
  assert.ok(at > 0 && guard > 0 && at < guard, 'the note is written before, and outside, the rung\'s guard');
  assert.ok(!app.slice(guard, guard + 200).includes('bcSolNote'));
});
