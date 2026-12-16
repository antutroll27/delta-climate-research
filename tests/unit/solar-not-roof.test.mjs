// tests/unit/solar-not-roof.test.mjs — the optional `not_roof` key of a rooftop-solar file: polygons in the footprint layer that are open ground
// (a club's grounds, a pitch, a pool). Absent is normal (Kolkata); present, the gate checks it, and the card, the best-roofs list, the download
// and the roof count all leave those polygons out. SYNTHETIC data only: nothing here reads a shipped file's not_roof.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { asPvFile, isNotRoof, roofRows } from '../../src/scripts/climate-engine/pv-file.ts';

const N = 12;
/** A synthetic Hyderabad-shaped file of N polygons; polygons in `zero` carry kwp = 0 and kwh = 0 (as the data agent writes a not-roof). */
function file(zero = [], extra = {}) {
  const arr = (f) => Array.from({ length: N }, (_, i) => (zero.includes(i) ? 0 : f(i)));
  return {
    ward: 'synthetic-area', kwp: arr((i) => 3 + i), kwh: arr((i) => 4000 + 100 * i),
    loss: arr(() => 0.1), loss_buildings: arr(() => 0.05), loss_trees: arr(() => 0.05), loss_raised: arr(() => 0.08), loss_strict: arr(() => 0.04),
    specific_yield: 1400, packing_factor: 0.6, basis: 'synthetic',
    totals: { capacity_mwp: 1, capacity_mwp_range: [0.9, 1.1], generation_gwh_yr: 1.5, shading_loss_gwh_yr: 0.2, mean_loss: 0.1, mean_loss_strict: 0.04, mean_loss_trees: 0.05 },
    stratum: { threshold_kwp: 3, n: 5, share_losing_5pct: 0.4 },
    tiers: { screened: true, yield_bracket_kwh_per_kwp: [1300, 1500], packing_range: [0.5, 0.7], shading_band: 'x', validated: null },
    ...extra,
  };
}
const gate = (f) => asPvFile(structuredClone(f), N, 'synthetic-area', null, 'hyderabad');
const silent = (fn) => { const w = console.warn; console.warn = () => undefined; try { return fn(); } finally { console.warn = w; } };

test('not_roof absent is normal: the file passes as it did before the key existed', () => {
  assert.notEqual(gate(file()), null);
  assert.equal(isNotRoof(gate(file()), 3), false);
});

test('not_roof present: an empty list and a valid list pass; a zero-yield polygon not listed still passes (the list is the only claim)', () => {
  assert.notEqual(gate(file([], { not_roof: [] })), null);
  assert.notEqual(gate(file([2, 7], { not_roof: [2, 7] })), null);
  assert.notEqual(gate(file([0, N - 1], { not_roof: [0, N - 1] })), null, 'the first and the last index are in range');
  assert.notEqual(gate(file([2])), null, 'a zero-yield polygon not named in not_roof is not this key\'s business');
});

test('not_roof present and wrong: the file is refused, never thrown', () => {
  const bad = {
    'a duplicate index': file([2, 7], { not_roof: [2, 2, 7] }),
    'an index past the end': file([2], { not_roof: [2, N] }),
    'a negative index': file([2], { not_roof: [-1] }),
    'a fractional index': file([2], { not_roof: [2.5] }),
    'a string index': file([2], { not_roof: ['2'] }),
    'a null index': file([2], { not_roof: [null] }),
    'NaN': file([2], { not_roof: [NaN] }),
    'not an array': file([2], { not_roof: 2 }),
    'an object': file([2], { not_roof: { 2: true } }),
    'null': file([2], { not_roof: null }),
    'an index whose kwp is not 0': file([], { not_roof: [4] }),
    'an index whose kwh is not 0 (kwp is 0)': Object.assign(file([4], { not_roof: [4] }), { kwh: file().kwh }),
    'an index whose kwp is not 0 (kwh is 0)': Object.assign(file([4], { not_roof: [4] }), { kwp: file().kwp }),
  };
  for (const [what, f] of Object.entries(bad)) assert.equal(silent(() => gate(f)), null, what);
});

test('isNotRoof and roofRows: the listed polygons are out of every row set; with no key nothing moves', () => {
  const pv = gate(file([2, 7], { not_roof: [2, 7] }));
  assert.equal(isNotRoof(pv, 2), true);
  assert.equal(isNotRoof(pv, 3), false);
  const all = [...Array(N).keys()];
  assert.deepEqual([...roofRows(pv, all)], all.filter((i) => i !== 2 && i !== 7));
  assert.deepEqual([...roofRows(pv, [1, 2, 3])], [1, 3], 'a ward subset loses only its own not-roofs');
  const plain = gate(file());
  assert.equal(roofRows(plain, all), all, 'Kolkata: the same array back, unchanged');
});

const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
const between = (a, b) => app.slice(app.indexOf(a), app.indexOf(b, app.indexOf(a)));

test('the app: every list, count and download is over real roofs, and the card prints one plain line for a not-roof', () => {
  const scope = between('function pvScope(', 'function paintSolarWard');
  assert.match(scope, /const rows = roofRows\(pv, sc\.rows\)/, 'the scope rows exclude not-roofs, for a ward and for a whole area alike');
  assert.match(scope, /n: sc\.n - \(sc\.rows\.length - rows\.length\)/, 'the roof count drops exactly the not-roofs that were in the rows');
  const pane = between('function paintSolarPane(', 'function buildCsv');
  assert.match(pane, /\[\.\.\.rows\]\.sort/, 'the best-roofs list sorts the scope rows only');
  const csv = between('function buildCsv(', 'const onCsv');
  assert.match(csv, /if \(!isNotRoof\(pv, i\)\) rows\.push/, 'the download leaves the not-roof out');
  const card = between('function paintSolarCard(', 'const onSureClick');
  assert.ok(card.indexOf('isNotRoof(pv, i)') > 0 && card.indexOf('isNotRoof(pv, i)') < card.indexOf("setHTML('bcSolKwp'"), 'the card decides before it writes any figure');
  assert.match(card, /if \(notRoof\) \{ box\.removeAttribute\('hidden'\); return; \}/);
});

test('the card markup carries the one line, hidden until a not-roof is open, and the CSS hides every figure beside it', () => {
  const astro = readFileSync('src/components/ClimateEngine/v2/BuildingCardV2.astro', 'utf8');
  assert.match(astro, /<p class="bc-sol-notroof" id="bcSolNotRoof" hidden>Not counted: this outline is open ground or water, not a roof\.<\/p>/);
  const css = readFileSync('src/styles/obos-v2/screens/building.css', 'utf8');
  assert.match(css, /\.bc-sol\[data-notroof\] > :not\(\.bc-h\):not\(\.bc-sol-notroof\)/);
  assert.match(css, /\.bc-sol\[data-notroof\] \.bc-tier/);
});

test('no map layer paints a roof from pv.kwh, so a not-roof cannot be drawn as a zero-yield roof (pinned: add a not_roof guard if one is ever added)', () => {
  const sources = ['src/scripts/climate-engine/explore/relief-renderer.ts', 'src/scripts/climate-engine/heat-map-model.ts', 'src/scripts/climate-engine/streaming/area-surfaces.ts'];
  for (const f of sources) assert.doesNotMatch(readFileSync(f, 'utf8'), /pv\.(kwh|kwp)|pvCache/, `${f} paints from the pv file`);
});
