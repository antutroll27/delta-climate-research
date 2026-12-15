// tests/unit/hyderabad-optional-artefacts.test.mjs
// QA M10 (request side), M5 (Solar) and M6 (Heatwave): an area requests an optional artefact only when it declares it. Hyderabad
// declares exactly 'labels' and 'provenance' per area (scope/paths.ts HYDERABAD_OPTIONAL_ARTEFACTS), never canopy, layers or pv;
// every other area declares all five, so Kolkata, Bengaluru and Amsterdam keep exactly today's requests.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import {
  HYDERABAD_OPTIONAL_ARTEFACTS, OPTIONAL_ARTEFACTS, declaresOptional, optionalUrl, paths,
} from '../../src/scripts/climate-engine/scope/paths.ts';
import { prefetchPlan, wardFiles } from '../../src/scripts/climate-engine/ward-prefetch.ts';
import { REGISTRY } from '../../src/scripts/climate-engine/scope/registry.ts';
import { NO_SOLAR_REASON } from '../../src/scripts/climate-engine/v2/sections.ts';

const HYD = ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit', 'moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar',
  'kokapet-neopolis', 'financial-district'].map((a) => `in/hyderabad/${a}`);
const FROZEN = ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/kolkata/barrackpore', 'in/bengaluru/indiranagar',
  'in/bengaluru/mg-road', 'in/bengaluru/whitefield', 'nl/amsterdam/canal-ring'];

/** The eleven URLs `paths()` would give an area, built by hand so a non-drawable area (Hyderabad on this branch) can be tested. */
const synth = (area) => {
  const d = `/heat-map/data/${area}`;
  return { ward: `${d}.json`, terrain: `${d}-terrain.json`, water: `${d}-water.json`, roads: `${d}-roads.json`,
    labels: `${d}-road-labels.geojson`, provenance: `${d}-provenance.json`, trees: `${d}-trees.json`, surface: `${d}-surface.png`,
    canopy: `${d}-canopy.png`, layers: `${d}-layers.json`, pv: `/heat-map/data/pv-${area}.json` };
};

const HYD_DECLARED = ['labels', 'provenance'];

test('the declaration: five optional artefacts; Hyderabad declares exactly labels and provenance, per area, in one constant', () => {
  assert.deepEqual([...OPTIONAL_ARTEFACTS], ['labels', 'provenance', 'canopy', 'layers', 'pv']);
  assert.deepEqual(Object.keys(HYDERABAD_OPTIONAL_ARTEFACTS).sort(), Object.keys(REGISTRY.in.cities.hyderabad.areas).sort(),
    'one list per registered Hyderabad area');
  for (const list of Object.values(HYDERABAD_OPTIONAL_ARTEFACTS)) assert.deepEqual([...list], HYD_DECLARED, 'street names and provenance only');
  for (const k of HYD) {
    for (const a of OPTIONAL_ARTEFACTS) assert.equal(declaresOptional(k, a), HYD_DECLARED.includes(a), `${k} ${a}`);
    for (const a of ['canopy', 'layers', 'pv']) assert.equal(declaresOptional(k, a), false, `${k} ${a}: not shipped`);
  }
});

test('every file Hyderabad declares exists on disk, for every area', () => {
  for (const k of HYD) {
    const p = synth(k.split('/')[2]);
    for (const a of HYDERABAD_OPTIONAL_ARTEFACTS[k.split('/')[2]]) {
      assert.ok(existsSync(`public${p[a]}`), `${k} ${a}: public${p[a]} is missing`);
    }
  }
});

test('every frozen area declares all five, so its requests do not move', () => {
  for (const k of FROZEN) {
    for (const a of OPTIONAL_ARTEFACTS) assert.equal(declaresOptional(k, a), true, `${k} ${a}`);
    const p = paths(k);
    assert.ok(p !== null, k);
    for (const a of OPTIONAL_ARTEFACTS) assert.equal(optionalUrl(k, p, a), p[a], `${k} ${a}: the same URL as before`);
    assert.deepEqual(wardFiles(k, p), [p.ward, p.terrain, p.water, p.roads, p.labels, p.provenance, p.trees, p.surface, p.canopy, p.layers, p.pv],
      `${k}: the eleven prefetch URLs, in today's order`);
  }
  /* today's prefetch plan, unchanged: Kolkata's siblings with every optional file */
  const flat = prefetchPlan('in/kolkata/ballygunge').flat();
  for (const f of ['baruipur-road-labels.geojson', 'baruipur-provenance.json', 'baruipur-canopy.png', 'baruipur-layers.json', 'pv-baruipur.json']) {
    assert.ok(flat.includes(`/heat-map/data/${f}`), f);
  }
});

test('Hyderabad requests its street names and provenance, and no other optional file, in a switch or in the neighbour prefetch', () => {
  for (const k of HYD) {
    const area = k.split('/')[2];
    const p = synth(area);
    for (const a of OPTIONAL_ARTEFACTS) assert.equal(optionalUrl(k, p, a), HYD_DECLARED.includes(a) ? p[a] : null, `${k} ${a}`);
    assert.deepEqual(wardFiles(k, p), [p.ward, p.terrain, p.water, p.roads, p.labels, p.provenance, p.trees, p.surface],
      `${k}: the six the map needs plus street names and provenance, nothing else`);
    assert.ok(!wardFiles(k, p).some((u) => /canopy|layers|pv-/.test(u)), k);
  }
});

test('every fetch site of an optional file asks the declaration first', () => {
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  for (const [a, absent, url] of [['labels', 'EMPTY_LABELS', 'P.labels'], ['provenance', 'null', 'P.provenance'], ['pv', 'null as unknown', 'P.pv']]) {
    const gate = `!declaresOptional(name, '${a}') ? Promise.resolve(${absent})`;
    const at = app.indexOf(gate);
    assert.ok(at > 0, `${a}: gated`);
    assert.ok(app.indexOf(`fetch(${url},`, at) - at < 200, `${a}: the gate sits right before its fetch`);
  }
  assert.match(readFileSync('src/scripts/climate-engine/provenance.ts', 'utf8'), /optionalUrl\(key, p, 'layers'\)/);
  assert.match(readFileSync('src/scripts/climate-engine/surface-raster.ts', 'utf8'), /optionalUrl\(key, p, 'canopy'\)/);
  assert.match(readFileSync('src/scripts/climate-engine/ward-prefetch.ts', 'utf8'), /const urls = wardFiles\(sibling, p\);/);
});

test('M5: an area with no declared pv disables the Solar item with a reason and drops "payback" from the phone card', () => {
  assert.equal(NO_SOLAR_REASON, 'No rooftop-solar screen for this city yet');
  const stage = readFileSync('src/components/ClimateEngine/v2/HeatMapStageV2.astro', 'utf8');
  assert.match(stage, /unavailable=\{declaresOptional\(scope\.key, 'pv'\) \? undefined : \{ solar: NO_SOLAR_REASON \}\}/);
  const rail = readFileSync('src/components/ClimateEngine/v2/RailV2.astro', 'utf8');
  assert.match(rail, /disabled=\{off \|\| why !== undefined\} title=\{off \? `Nothing ships for \$\{areaName\}` : why \?\? label\}/);
  const card = readFileSync('src/components/ClimateEngine/v2/BuildingCardV2.astro', 'utf8');
  assert.match(card, /\{declaresOptional\(scope\.key, 'pv'\) \? 'All details and payback' : 'All details'\}/);
  for (const k of FROZEN) assert.equal(declaresOptional(k, 'pv'), true, `${k}: Solar and "payback" as before`);
  for (const k of HYD) assert.equal(declaresOptional(k, 'pv'), false, k);
});

test('M6: Heatwave is disabled, with its reason, for Hyderabad (no heatwave artefact); Kolkata\'s button is untouched', () => {
  const src = readFileSync('src/components/ClimateEngine/shell/InterventionPane.astro', 'utf8');
  assert.match(src, /const HEATWAVE_OFF = 'No heatwave scenario for this city yet';/);
  assert.match(src, /const heatwaveOff = scope\.city\.id === 'hyderabad' && cityPaths\(scope\.key\)\.heatwave === null;/);
  assert.match(src, /<button data-p="heatwave" disabled title=\{HEATWAVE_OFF\}>Heatwave<\/button>/, 'the title is the tooltip and, the name being the text, the accessible description');
  assert.match(src, /: <button data-p="heatwave">Heatwave<\/button>\}/, 'every other city: the button exactly as before');
  assert.equal(REGISTRY.in.cities.hyderabad.data.heatwave, null);
  assert.notEqual(REGISTRY.in.cities.kolkata.data.heatwave, null);
});

test('M1/M7: the Compare intro is Kolkata\'s for Kolkata, and for a Hyderabad pair drops Ballygunge and says why its 13:00 differs', async () => {
  const { compareIntro, FORCING_SENTENCE, KMC_SENTENCE } = await import('../../src/scripts/climate-engine/v2/compare-v2.ts');
  const src = readFileSync('src/components/ClimateEngine/compare/PairedBenchV2.astro', 'utf8');
  const intro = /<p class="body-s">(One intervention package[^<]+)<\/p>/.exec(src)[1];
  const phone = /<p class="body-s cmp-phone-note">([^<]+)<\/p>/.exec(src)[1];
  for (const para of [intro, phone]) {
    assert.ok(para.includes(KMC_SENTENCE), 'the static page still carries the Kolkata sentence (byte-identical for Kolkata)');
    for (const k of ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/bengaluru/mg-road', 'nl/amsterdam/canal-ring', '']) {
      assert.equal(compareIntro(para, k), para, `${k}: unchanged`);
    }
    for (const k of HYD) {
      const h = compareIntro(para, k);
      assert.ok(!/Ballygunge|KMC/.test(h), k);
      assert.ok(h.includes(`one pinned forcing record. ${FORCING_SENTENCE}`), k);
      assert.ok(h.includes('They are not an area ranking.') && h.includes('each area’s response'), `${k}: the rest is kept, in area words`);
    }
  }
  assert.ok(!/\d\s*°C/.test(FORCING_SENTENCE), 'no number that could drift from the reference record');
  assert.match(readFileSync('src/scripts/climate-engine/v2/shell-v2.ts', 'utf8'), /bindCompareLinks\(ctx\); bindCompareIntro\(ctx\);/);
});

test('M1: the Δ disclosure cites Kolkata\'s UHI for Kolkata only; Hyderabad\'s cites no figure', () => {
  const card = readFileSync('src/components/ClimateEngine/v2/TempCard.astro', 'utf8');
  const hy = /const NO_UHI_DELTA = "([^"]+)";/.exec(card)[1];
  assert.ok(!/Kolkata|0\.85|1\.5 °C/.test(hy), hy);
  assert.match(hy, /no published figure for this city is shown here/);
});

test('M11: /attribution says "check", never "validation", for ECOSTRESS and ICESat-2 (shared copy, founder #102)', () => {
  const rec = readFileSync('src/scripts/standards/ward-record.ts', 'utf8');
  assert.match(rec, /\{ layer: 'thermal check', +dataset: 'ECOSTRESS L2T LSTE v002' \}/);
  assert.match(rec, /\{ layer: 'height check', +dataset: 'ICESat-2' \}/);
  assert.ok(!/(thermal|height) validation/.test(rec + readFileSync('src/pages/attribution.astro', 'utf8')), 'no "validation" row, note or credit');
});
