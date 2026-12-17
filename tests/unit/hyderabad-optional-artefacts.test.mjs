// tests/unit/hyderabad-optional-artefacts.test.mjs
// QA M10 (request side), M5 (Solar) and M6 (Heatwave): an area requests an optional artefact only when it declares it. Hyderabad
// declares 'labels', 'provenance' and 'pv' per area (scope/paths.ts HYDERABAD_OPTIONAL_ARTEFACTS), never canopy or layers; an area
// whose solar file failed a gate (prereg 2026-12-15) is left without 'pv'. Every other area declares all five, so Kolkata, Bengaluru
// and Amsterdam keep exactly today's requests. Tests marked NEEDS THE MERGED DATA read the pv-<area>.json files, which the data
// worktree (hyd-solar) produces; they fail until that merge, and that is their job.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import {
  HYDERABAD_OPTIONAL_ARTEFACTS, OPTIONAL_ARTEFACTS, declaresOptional, optionalUrl, paths,
} from '../../src/scripts/climate-engine/scope/paths.ts';
import { prefetchPlan, wardFiles } from '../../src/scripts/climate-engine/ward-prefetch.ts';
import { REGISTRY } from '../../src/scripts/climate-engine/scope/registry.ts';
import { NO_SOLAR_REASON } from '../../src/scripts/climate-engine/v2/sections.ts';
import { costBasisFor, paybackBasisFor } from '../../src/scripts/climate-engine/solar-cost.ts';

/** THE AREAS THAT SHIP: one explicit list a person edits for a partial release (tests/fixtures/hyderabad-shipping-areas.json). Never derived from the files on disk. */
const SHIPPING = JSON.parse(readFileSync('tests/fixtures/hyderabad-shipping-areas.json', 'utf8')).areas;
const HYD = SHIPPING.map((a) => `in/hyderabad/${a}`);
const FROZEN = ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/kolkata/barrackpore', 'in/bengaluru/indiranagar',
  'in/bengaluru/mg-road', 'in/bengaluru/whitefield', 'nl/amsterdam/canal-ring'];

/** The eleven URLs `paths()` would give an area, built by hand so a non-drawable area (Hyderabad on this branch) can be tested. */
const synth = (area) => {
  const d = `/heat-map/data/${area}`;
  return { ward: `${d}.json`, terrain: `${d}-terrain.json`, water: `${d}-water.json`, roads: `${d}-roads.json`,
    labels: `${d}-road-labels.geojson`, provenance: `${d}-provenance.json`, trees: `${d}-trees.json`, surface: `${d}-surface.png`,
    canopy: `${d}-canopy.png`, layers: `${d}-layers.json`, pv: `/heat-map/data/pv-${area}.json` };
};

const HYD_DECLARED = ['labels', 'provenance', 'pv'];

test('the declaration: five optional artefacts; Hyderabad declares labels, provenance and pv, per area, in one constant', () => {
  assert.deepEqual([...OPTIONAL_ARTEFACTS], ['labels', 'provenance', 'canopy', 'layers', 'pv']);
  assert.deepEqual(Object.keys(HYDERABAD_OPTIONAL_ARTEFACTS).sort(), Object.keys(REGISTRY.in.cities.hyderabad.areas).sort(),
    'one list per registered Hyderabad area');
  /* every area ships street names and provenance; the solar screen only for the areas on the shipping list (a partial release leaves the rest without 'pv') */
  for (const [area, list] of Object.entries(HYDERABAD_OPTIONAL_ARTEFACTS)) {
    assert.deepEqual([...list], SHIPPING.includes(area) ? HYD_DECLARED : ['labels', 'provenance'],
      `${area}: street names and provenance, plus the solar screen exactly when it is on the shipping list`);
  }
  for (const k of HYD) {
    for (const a of OPTIONAL_ARTEFACTS) assert.equal(declaresOptional(k, a), HYD_DECLARED.includes(a), `${k} ${a}`);
    for (const a of ['canopy', 'layers']) assert.equal(declaresOptional(k, a), false, `${k} ${a}: not shipped`);
  }
});

test('the shipping list and the declaration agree: exactly the listed areas declare pv, and every one is a registered area', () => {
  assert.ok(SHIPPING.length > 0 && new Set(SHIPPING).size === SHIPPING.length, 'a non-empty list without repeats');
  for (const a of SHIPPING) assert.ok(a in REGISTRY.in.cities.hyderabad.areas, `${a}: not a registered Hyderabad area`);
  const declaresPv = Object.entries(HYDERABAD_OPTIONAL_ARTEFACTS).filter(([, list]) => list.includes('pv')).map(([a]) => a);
  assert.deepEqual([...declaresPv].sort(), [...SHIPPING].sort(),
    'paths.ts (HYDERABAD_OPTIONAL_ARTEFACTS) and tests/fixtures/hyderabad-shipping-areas.json name different areas: edit both together');
});

test('every file Hyderabad declares exists on disk, for every area (NEEDS THE MERGED DATA: pv-<area>.json)', () => {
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

test('Hyderabad requests its street names, provenance and solar file, and no other optional file, in a switch or in the neighbour prefetch', () => {
  for (const k of HYD) {
    const area = k.split('/')[2];
    const p = synth(area);
    for (const a of OPTIONAL_ARTEFACTS) assert.equal(optionalUrl(k, p, a), HYD_DECLARED.includes(a) ? p[a] : null, `${k} ${a}`);
    assert.deepEqual(wardFiles(k, p), [p.ward, p.terrain, p.water, p.roads, p.labels, p.provenance, p.trees, p.surface, p.pv],
      `${k}: the six the map needs plus street names, provenance and the solar file, nothing else`);
    assert.ok(!wardFiles(k, p).some((u) => /canopy|layers/.test(u)), k);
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

test('M5: an area with no declared pv disables the Solar item with a reason; "payback" needs a declared pv AND a cost basis', () => {
  assert.equal(NO_SOLAR_REASON, 'No rooftop-solar screen for this area yet');
  const stage = readFileSync('src/components/ClimateEngine/v2/HeatMapStageV2.astro', 'utf8');
  assert.match(stage, /unavailable=\{declaresOptional\(scope\.key, 'pv'\) \? undefined : \{ solar: NO_SOLAR_REASON \}\}/);
  const rail = readFileSync('src/components/ClimateEngine/v2/RailV2.astro', 'utf8');
  assert.match(rail, /disabled=\{off \|\| why !== undefined\} title=\{off \? `Nothing ships for \$\{areaName\}` : why \?\? label\}/);
  const card = readFileSync('src/components/ClimateEngine/v2/BuildingCardV2.astro', 'utf8');
  assert.match(card, /const hasBasis = paybackBasisFor\(scope\.city\.id\) !== null;/);
  assert.match(card, /const promisesPayback = declaresOptional\(scope\.key, 'pv'\) && hasBasis;/);
  assert.match(card, /\{promisesPayback \? 'All details and payback' : 'All details'\}/);
  assert.notEqual(costBasisFor('kolkata'), null, 'Kolkata keeps its payback wording');
  assert.equal(costBasisFor('hyderabad'), null, 'Hyderabad has no default electricity rate');
  assert.equal(paybackBasisFor('hyderabad')?.city, 'hyderabad');
  for (const k of FROZEN) assert.equal(declaresOptional(k, 'pv'), true, `${k}: the Solar item as before`);
  for (const k of HYD) assert.equal(declaresOptional(k, 'pv'), true, k);
});

test('M5b: the rail\'s Solar item follows the open area on an in-place switch, and a Solar screen on an area without pv falls back to Overview', () => {
  const src = readFileSync('src/scripts/climate-engine/v2/solar-v2.ts', 'utf8');
  assert.match(src, /attributeFilter: \['data-area'\]/);
  assert.match(src, /declaresOptional\(root\.dataset\.area \?\? '', 'pv'\)/);
  assert.match(src, /item\.disabled = !ships;/);
  assert.match(src, /item\.title = ships \? sectionOf\('solar'\)\.label : NO_SOLAR_REASON;/);
  assert.match(src, /if \(!ships && root\.dataset\.section === 'solar'\) ctx\.sections\?\.go\('overview'\);/);
  assert.match(src, /bindSolarRail\(ctx\);/);
});

test('every Hyderabad area that declares pv ships a Kolkata-shaped, screened, never-checked file whose yield bracket is Hyderabad\'s (NEEDS THE MERGED DATA)', () => {
  let checked = 0;
  for (const k of HYD) {
    const area = k.split('/')[2];
    assert.ok(declaresOptional(k, 'pv'), `${k}: listed as shipping but does not declare pv`);
    const pv = JSON.parse(readFileSync(`public/heat-map/data/pv-${area}.json`, 'utf8'));
    const n = JSON.parse(readFileSync(`public/heat-map/data/${area}.json`, 'utf8')).b.length;
    assert.equal(pv.ward, area, `${k}: the file names its own area`);
    for (const a of ['kwp', 'kwh', 'loss', 'loss_buildings', 'loss_trees', 'loss_raised', 'loss_strict']) assert.equal(pv[a].length, n, `${k} ${a}: one value per building`);
    assert.equal(pv.tiers.screened, true, k);
    assert.equal(pv.tiers.validated, null, `${k}: nothing on screen may call a Hyderabad figure checked`);
    assert.deepEqual(pv.tiers.yield_bracket_kwh_per_kwp, [1355, 1640], k);
    assert.deepEqual(pv.tiers.packing_range, [0.28, 0.4], k);
    if (pv.flat_ground_note_pp !== undefined) {
      assert.ok(Number.isFinite(pv.flat_ground_note_pp) && Math.abs(pv.flat_ground_note_pp) > 1, `${k}: the flat-ground note exists only past 1.0 pp`);
    }
    checked += 1;
  }
  assert.ok(checked > 0, 'at least one Hyderabad area declares pv');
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
