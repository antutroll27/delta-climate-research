import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { featureFilter, validateStyleMin } from '@maplibre/maplibre-gl-style-spec';

import {
  MAP_MIN_ZOOM, NATIONAL_LINES_LAYER, applyBoundaryPolicy, boundaryRole, isTextLayer, nationalLinesLayer, scrubBoundaries, textLayerFilter,
  subnationalFilter,
} from '../../src/scripts/climate-engine/basemap-boundaries.ts';

/**
 * INDIA'S OFFICIAL BOUNDARY. Criminal Law (Amendment) Act 1961 s.2(2): a map of India must conform to the Survey of India.
 * OBOS draws country lines from Natural Earth's India point-of-view layer and NEVER from OSM/OpenMapTiles de facto lines
 * (which run the LoC and LAC through India's official territory). These tests fail if any of the three defences regresses:
 *   1. a basemap style that can still draw an admin_level-2 line;
 *   2. a national-line file that puts a line across Indian territory;
 *   3. a map that can be zoomed back out to the world view.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const STYLE_FILES = ['public/heat-map/styles/obos-slate.json', 'public/heat-map/styles/obos-dusk.json', 'public/heat-map/styles/obos-petrol.json'];

/* THE INDEPENDENT JUDGE. MapLibre's own filter engine, not this module's evaluator: the style guard must not be able to
   agree with a bug in the code it is guarding. Every combination of the flags OpenMapTiles puts on an admin_level-2 line. */
const PROBES = [];
for (const disputed of [undefined, 0, 1]) for (const maritime of [undefined, 0, 1]) for (const claimed_by of [undefined, 'CN', 'IN']) {
  PROBES.push({ admin_level: 2, ...(disputed === undefined ? {} : { disputed }), ...(maritime === undefined ? {} : { maritime }), ...(claimed_by === undefined ? {} : { claimed_by }) });
}
const lineFeature = (properties) => ({ type: 2, properties, geometry: [[{ x: 100, y: 100 }, { x: 900, y: 900 }]] });

/** Layers that, as the style stands, WOULD paint an admin_level-2 `boundary` line at some zoom. */
function visibleCountryLineLayers(style) {
  const out = [];
  style.layers.forEach((layer, i) => {
    if (layer['source-layer'] !== 'boundary' || layer.layout?.visibility === 'none') return;
    const test = layer.filter === undefined ? null : featureFilter(layer.filter, `layers[${i}].filter`);
    for (const z of [0, 2, 4, 5, 6, 8, 10, 14]) {
      if ((layer.minzoom ?? 0) > z || z >= (layer.maxzoom ?? 99)) continue;
      if (PROBES.some((p) => test === null || test.filter({ zoom: z }, lineFeature(p), { z, x: 0, y: 0 }))) { out.push(`${layer.id}@z${z}`); return; }
    }
  });
  return out;
}

test('the guard has teeth: the unmodified upstream styles DO draw admin_level-2 lines', () => {
  const dark = read('data/basemap/openfreemap-dark.json');
  const positron = read('data/basemap/openfreemap-positron.json');
  assert.ok(visibleCountryLineLayers(dark).length >= 2, 'dark: boundary_country_z0-4 and boundary_country_z5-');
  assert.ok(visibleCountryLineLayers(positron).length >= 2, 'positron: boundary_2 and boundary_disputed');
});

test('style guard: after the policy, no visible layer of any style renders source-layer boundary at admin_level 2', () => {
  const styles = [
    ...STYLE_FILES.map((f) => [f, read(f)]),                                                      // as shipped: the build-time half
    ['slate through the runtime policy', scrubBoundaries(read(STYLE_FILES[0]))],
    ['dark upstream through the runtime policy', scrubBoundaries(read('data/basemap/openfreemap-dark.json'))],
    ['positron through the runtime policy', scrubBoundaries(read('data/basemap/openfreemap-positron.json'))],  // studio: loaded from OpenFreeMap at runtime
  ];
  assert.equal(STYLE_FILES.length, 3, 'slate, dusk and petrol');
  for (const [name, style] of styles) {
    assert.deepEqual(visibleCountryLineLayers(style), [], `${name} still draws an OSM country line`);
    assert.deepEqual(validateStyleMin(style).map((e) => e.message), [], `${name} is still a valid style`);
  }
});

test('the vendored styles on disk are already scrubbed (the build-time half is not stale)', () => {
  for (const f of STYLE_FILES) {
    const style = read(f);
    assert.deepEqual(style, scrubBoundaries(style), `${f} is not a fixed point of the policy: re-run node scripts/build-map-style.mjs`);
    const country = style.layers.filter((l) => boundaryRole(l) === 'country');
    assert.ok(country.length >= 2 && country.every((l) => l.layout?.visibility === 'none'), `${f}: country-line layers hidden`);
  }
});

test('layers are found by what they draw, not by id (a renamed upstream layer is still hidden)', () => {
  const renamed = {
    version: 8, sources: { s: { type: 'vector', url: 'x' } },
    layers: [
      { id: 'xx-borders-1', type: 'line', source: 's', 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]] },
      { id: 'yy-no-filter', type: 'line', source: 's', 'source-layer': 'boundary' },
      { id: 'zz-range', type: 'line', source: 's', 'source-layer': 'boundary', filter: ['<=', ['get', 'admin_level'], 4] },
      { id: 'zz-unreadable', type: 'line', source: 's', 'source-layer': 'boundary', filter: ['in', ['get', 'admin_level'], ['literal', [2, 4]]] },
      { id: 'states', type: 'line', source: 's', 'source-layer': 'boundary', filter: ['==', ['get', 'admin_level'], 4] },
      { id: 'roads', type: 'line', source: 's', 'source-layer': 'transportation' },
    ],
  };
  const out = scrubBoundaries(renamed);
  const vis = Object.fromEntries(out.layers.map((l) => [l.id, l.layout?.visibility ?? 'visible']));
  assert.deepEqual(vis, { 'xx-borders-1': 'none', 'yy-no-filter': 'none', 'zz-range': 'none', 'zz-unreadable': 'none', states: 'visible', roads: 'visible' });
});

test('fail closed: legacy-syntax filters and unknown boundary source-layers are hidden, never read or extended', () => {
  const positron = read('data/basemap/openfreemap-positron.json');
  /* Upstream going back to legacy syntax: boundary_3 as ["all", [">=", "admin_level", 3], ...] would read as "no admin 2"
     and, wrapped in an expression `all`, make the whole style invalid (a blank studio map). */
  const legacy = structuredClone(positron);
  legacy.layers = legacy.layers.map((l) => l.id === 'boundary_3' ? { ...l, filter: ['all', ['>=', 'admin_level', 3], ['<=', 'admin_level', 6], ['!=', 'maritime', 1]] }
    : l.id === 'boundary_2' ? { ...l, filter: ['all', ['==', 'admin_level', 2], ['!=', 'maritime', 1]] }
    : l.id === 'label_state' ? { ...l, filter: ['==', 'class', 'state'] } : l);
  const out = scrubBoundaries(legacy);
  assert.deepEqual(validateStyleMin(out).map((e) => e.message), [], 'still a valid style (not blanked)');
  const vis = (id) => out.layers.find((l) => l.id === id).layout?.visibility;
  for (const id of ['boundary_2', 'boundary_3', 'label_state']) assert.equal(vis(id), 'none', `${id} (legacy filter) hidden`);
  assert.deepEqual(visibleCountryLineLayers(out), []);
  /* A renamed source-layer (Shortbread calls it `boundaries`) or a filter on admin_level in another source-layer. */
  const renamed = { version: 8, sources: { s: { type: 'vector', url: 'x' } }, layers: [
    { id: 'sb', type: 'line', source: 's', 'source-layer': 'boundaries', filter: ['==', ['get', 'admin_level'], 4] },
    { id: 'adm', type: 'line', source: 's', 'source-layer': 'admin_lines' },
    { id: 'odd', type: 'line', source: 's', 'source-layer': 'lines', filter: ['==', ['get', 'admin_level'], 2] },
    { id: 'road', type: 'line', source: 's', 'source-layer': 'transportation' },
  ] };
  const r = Object.fromEntries(scrubBoundaries(renamed).layers.map((l) => [l.id, l.layout?.visibility ?? 'visible']));
  assert.deepEqual(r, { sb: 'none', adm: 'none', odd: 'none', road: 'visible' });
});

test('sub-national lines: kept, but never disputed/claimed or inside the Himalayan windows; the scrub is idempotent', () => {
  const state = { id: 'boundary_state', type: 'line', source: 's', 'source-layer': 'boundary', filter: ['==', ['get', 'admin_level'], 4] };
  const once = subnationalFilter(state.filter);
  assert.deepEqual(subnationalFilter(once), once, 'idempotent');
  const json = JSON.stringify(once);
  for (const need of ['"disputed"', '"claimed_by"', '"within"']) assert.ok(json.includes(need), `${need} clause present`);
  const f = featureFilter(once, 'layers[0].filter');
  const tile = { z: 6, x: 0, y: 0 };
  assert.equal(f.filter({ zoom: 6 }, lineFeature({ admin_level: 4 }), tile), true, 'an ordinary state line still draws');
  assert.equal(f.filter({ zoom: 6 }, lineFeature({ admin_level: 4, disputed: 1 }), tile), false, 'disputed state line hidden');
  assert.equal(f.filter({ zoom: 6 }, lineFeature({ admin_level: 4, claimed_by: 'CN' }), tile), false, 'claimed_by state line hidden');
});

test('runtime policy on a live map: hides country layers, scrubs the rest, and applying it twice changes nothing', () => {
  const style = read('data/basemap/openfreemap-positron.json');
  const layout = new Map(); const filters = new Map(); let calls = 0;
  const map = {
    getStyle: () => ({ layers: style.layers.map((l) => ({ ...l, ...(filters.has(l.id) ? { filter: filters.get(l.id) } : {}) })) }),
    getLayoutProperty: (id, k) => layout.get(`${id}.${k}`),
    setLayoutProperty: (id, k, v) => { calls++; layout.set(`${id}.${k}`, v); },
    setFilter: (id, f) => { calls++; filters.set(id, f); },
  };
  applyBoundaryPolicy(map);
  for (const id of ['boundary_2', 'boundary_disputed']) assert.equal(layout.get(`${id}.visibility`), 'none', id);
  assert.ok(filters.has('boundary_3'), 'the sub-national layer was scrubbed');
  const first = calls; applyBoundaryPolicy(map);
  assert.equal(calls, first, 'idempotent: nothing re-set');
});

/* A point feature as MapLibre's worker sees it: tile-local coordinates at EXTENT 8192 plus the canonical tile id, which is
   what `within` needs. */
function pointAt(lon, lat, z, properties) {
  const n = 2 ** z; const fx = (lon + 180) / 360 * n;
  const fy = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n;
  const x = Math.floor(fx); const y = Math.floor(fy);
  return { canonical: { z, x, y }, feature: { type: 1, properties, geometry: [[{ x: Math.round((fx - x) * 8192), y: Math.round((fy - y) * 8192) }]] } };
}
/** The place-label layers of a style that would draw this point at camera zoom >= `fromZoom`, at tile zooms 5-12. */
function labelLayersDrawing(style, lon, lat, properties, fromZoom = MAP_MIN_ZOOM) {
  const out = new Set();
  style.layers.forEach((layer, i) => {
    if (layer.type !== 'symbol' || layer['source-layer'] !== 'place' || layer.layout?.visibility === 'none') return;
    if ((layer.maxzoom ?? 99) <= fromZoom) return;
    const f = layer.filter === undefined ? null : featureFilter(layer.filter, `layers[${i}].filter`);
    for (let z = 5; z <= 12; z++) {
      const { canonical, feature } = pointAt(lon, lat, z, properties);
      if (f === null || f.filter({ zoom: z }, feature, canonical)) out.add(layer.id);
    }
  });
  return [...out];
}
/* OSM place=state points OpenMapTiles carries inside India's official territory, as decoded from the OpenFreeMap planet
   tiles (2026-12-06), and probes for a country or province label in Aksai Chin and the Shaksgam tract. */
const HELD_ELSEWHERE_LABELS = [
  [75.0, 36.0, { class: 'state', name: 'Gilgit-Baltistan', rank: 2 }],
  [73.8, 33.84, { class: 'state', name: 'Azad Kashmir', rank: 2 }],
  [79.3, 35.0, { class: 'country', name: 'China', rank: 1, iso_a2: 'CN' }],
  [76.5, 36.0, { class: 'province', name: 'Xinjiang', rank: 2 }],
  [74.3, 35.9, { class: 'country', name: 'Pakistan', rank: 2, iso_a2: 'PK' }],
];

test('the label guard has teeth: unmodified Slate draws "Gilgit-Baltistan" and "Azad Kashmir" at the zoom floor', () => {
  const upstream = read('data/basemap/openfreemap-dark.json');
  for (const [lon, lat, p] of HELD_ELSEWHERE_LABELS.slice(0, 2)) {
    assert.deepEqual(labelLayersDrawing(upstream, lon, lat, p), ['place_state'], `${p.name} drawn by upstream dark at z>=9`);
  }
});

test('label guard: no country, state or province label inside India held by Pakistan or China, in any style; Indian ones stay', () => {
  const styles = [
    ...STYLE_FILES.map((f) => [f, read(f)]),
    ['dark upstream through the runtime policy', scrubBoundaries(read('data/basemap/openfreemap-dark.json'))],
    ['positron through the runtime policy', scrubBoundaries(read('data/basemap/openfreemap-positron.json'))],
  ];
  for (const [name, style] of styles) {
    for (const [lon, lat, p] of HELD_ELSEWHERE_LABELS) {
      assert.deepEqual(labelLayersDrawing(style, lon, lat, p, 0), [], `${name}: "${p.name}" (${p.class}) is drawn at ${lon},${lat}`);
    }
    // the same points as a town name still draw (only sovereignty-bearing classes are withheld)
    assert.ok(labelLayersDrawing(style, 74.31, 35.92, { class: 'town', name: 'Gilgit', rank: 10 }, 0).length > 0, `${name}: the town Gilgit is still named`);
    for (const [lon, lat, nm] of [[77.66, 33.95, 'Ladakh'], [75.16, 33.66, 'Jammu and Kashmir'], [94.59, 28.09, 'Arunachal Pradesh']]) {
      assert.ok(labelLayersDrawing(style, lon, lat, { class: 'state', name: nm, rank: 2 }, 0).length > 0, `${name}: the Indian state label ${nm} is gone`);
    }
  }
});

test('text rule: every vector text layer carries it, the sovereign clause only where a place layer can draw one; idempotent, live', () => {
  const city = textLayerFilter(['==', ['get', 'class'], 'city'], 'place');
  assert.ok(!JSON.stringify(city).includes('"province"') && JSON.stringify(city).includes('"within"'), 'a city-only layer: text clause only');
  assert.ok(JSON.stringify(textLayerFilter(['all', ['==', ['get', 'class'], 'country'], ['>=', ['get', 'rank'], 3]], 'place')).includes('"province"'));
  assert.ok(JSON.stringify(textLayerFilter(undefined, 'place')).includes('"province"'), 'no filter: every class');
  assert.ok(!JSON.stringify(textLayerFilter(undefined, 'water_name')).includes('"province"'), 'water names: text clause only');
  for (const sl of ['water_name', 'waterway', 'transportation_name', 'poi', 'mountain_peak', 'aerodrome_label']) {
    assert.equal(isTextLayer({ id: sl, type: 'symbol', 'source-layer': sl }), true, sl);
  }
  assert.equal(isTextLayer({ id: 'ours', type: 'symbol', source: 'geojson-thing' }), false, 'our own GeoJSON symbol layers are not touched');
  const once = textLayerFilter(['==', ['get', 'class'], 'state'], 'place');
  assert.deepEqual(textLayerFilter(once, 'place'), once, 'idempotent');
  const style = read('data/basemap/openfreemap-dark.json'); const filters = new Map();
  const map = {
    getStyle: () => ({ layers: style.layers.map((l) => ({ ...l, ...(filters.has(l.id) ? { filter: filters.get(l.id) } : {}) })) }),
    getLayoutProperty: () => undefined, setLayoutProperty: () => {}, setFilter: (id, f) => filters.set(id, f),
  };
  applyBoundaryPolicy(map);
  assert.ok(filters.has('place_state') && JSON.stringify(filters.get('place_state')).includes('"province"'), 'place_state scrubbed on style.load');
  assert.ok(filters.has('water_name') && filters.has('highway_name_other'), 'water and road names scrubbed on style.load');
  const n = filters.size; applyBoundaryPolicy(map);
  assert.equal(filters.size, n);
  assert.deepEqual(filters.get('place_state'), textLayerFilter(filters.get('place_state'), 'place'), 'idempotent on a live map');
});

/** Every vector text layer of a style that would draw this feature (point or line) at camera zoom >= 9, tile zooms 5-12. */
function textLayersDrawing(style, coords, properties) {
  const out = new Set();
  style.layers.forEach((layer, i) => {
    if (layer.type !== 'symbol' || typeof layer['source-layer'] !== 'string' || layer.layout?.visibility === 'none') return;
    if ((layer.maxzoom ?? 99) <= MAP_MIN_ZOOM) return;
    const f = layer.filter === undefined ? null : featureFilter(layer.filter, `layers[${i}].filter`);
    for (let z = 5; z <= 12; z++) {
      const pts = coords.map(([lon, lat]) => pointAt(lon, lat, z, properties));
      if (pts.some((p) => JSON.stringify(p.canonical) !== JSON.stringify(pts[0].canonical))) continue;   // one tile only
      const feature = { type: coords.length > 1 ? 2 : 1, properties, geometry: [pts.map((p) => p.feature.geometry[0][0])] };
      if (f === null || f.filter({ zoom: z }, feature, pts[0].canonical)) out.add(`${layer['source-layer']}:${layer.id}`);
    }
  });
  return [...out];
}

test('Aksai Chin: no text at all (water, waterway, road names); PoK/GB: no sovereignty-bearing names, local names stay', () => {
  const styles = [
    ...STYLE_FILES.map((f) => [f, read(f)]),
    ['dark upstream through the runtime policy', scrubBoundaries(read('data/basemap/openfreemap-dark.json'))],
    ['positron through the runtime policy', scrubBoundaries(read('data/basemap/openfreemap-positron.json'))],
  ];
  const aksaiLine = [[79.20, 35.20], [79.26, 35.24], [79.30, 35.26]];     // "Aksai Chin River" in Chinese, a short reach
  for (const [name, style] of styles) {
    for (const [sl, props] of [['water_name', { class: 'lake', name: '阿克赛钦湖', 'name:latin': 'Aksai Chin Lake' }],
      ['waterway', { class: 'river', name: '阿克赛钦河' }], ['transportation_name', { class: 'secondary', name: '天神公路' }]]) {
      const drawn = textLayersDrawing(style, aksaiLine, props).filter((d) => d.startsWith(sl + ':'));
      assert.deepEqual(drawn, [], `${name}: a ${sl} line label in Aksai Chin`);
      assert.deepEqual(textLayersDrawing(style, [[79.25, 35.25]], props).filter((d) => d.startsWith(sl + ':')), [], `${name}: a ${sl} point label in Aksai Chin`);
    }
    // a sovereignty-bearing village name in PoK is withheld; an ordinary one is kept; the same name in India proper is kept
    assert.deepEqual(textLayersDrawing(style, [[73.9, 34.3]], { class: 'village', name: 'Rangla Azad Jammu Kashmir', rank: 10 }), [], `${name}: "Azad Jammu Kashmir" village in PoK`);
    assert.deepEqual(textLayersDrawing(style, [[73.9, 34.3]], { class: 'village', name: 'Ratta', name_en: 'Ratta, Azad Kashmir', rank: 10 }), [], `${name}: name_en "... Azad Kashmir"`);
    assert.ok(textLayersDrawing(style, [[73.9, 34.3]], { class: 'village', name: 'Leepa', rank: 10 }).length > 0, `${name}: an ordinary PoK village name is kept`);
    assert.ok(textLayersDrawing(style, [[77.2, 28.6]], { class: 'village', name: 'Azadpur', rank: 10 }).length > 0, `${name}: Azadpur in Delhi is kept`);
    // Ladakh's own text west of the wide window is kept
    assert.ok(textLayersDrawing(style, [[77.58, 34.16]], { class: 'town', name: 'Leh', rank: 10 }).length > 0, `${name}: Leh is kept`);
  }
});

test('Aksai Chin: no settlement label at all (Chinese-script village names); PoK/GB town and village names stay', () => {
  for (const [name, style] of [['slate', read(STYLE_FILES[0])], ['positron', scrubBoundaries(read('data/basemap/openfreemap-positron.json'))]]) {
    for (const cls of ['village', 'town', 'city']) {
      assert.deepEqual(labelLayersDrawing(style, 79.2, 35.3, { class: cls, name: '昆玉村', rank: 10 }, 0), [], `${name}: ${cls} label in Aksai Chin`);
      assert.ok(labelLayersDrawing(style, 75.63, 35.3, { class: cls, name: 'Skardu', rank: 10 }, 0).length > 0, `${name}: ${cls} label in Baltistan kept`);
    }
  }
});

test('our national lines are drawn in the same subdued style the old country lines used, in both themes', () => {
  const dark = nationalLinesLayer('dark'); const studio = nationalLinesLayer('studio');
  assert.equal(dark.id, NATIONAL_LINES_LAYER);
  for (const l of [dark, studio]) assert.ok(l.maxzoom !== undefined && l.maxzoom <= 12, 'NE 1:10m is not drawn past z12');
  assert.equal(dark.paint['line-color'], 'hsl(0,0%,23%)');
  assert.equal(studio.paint['line-color'], 'hsl(0,0%,70%)');
  const slate = read(STYLE_FILES[0]).layers.find((l) => l.id === 'boundary_country_z5-');
  assert.equal(dark.paint['line-color'], slate.paint['line-color'], 'matches the hidden Slate layer it replaces');
  assert.deepEqual(dark.paint['line-width'], slate.paint['line-width']);
  const positron = read('data/basemap/openfreemap-positron.json').layers.find((l) => l.id === 'boundary_2');
  assert.equal(studio.paint['line-color'], positron.paint['line-color']);
});

test('map guard: the area map sets minZoom, no lower than 9, and every setStyle goes through the boundary policy', () => {
  assert.ok(MAP_MIN_ZOOM >= 9, `MAP_MIN_ZOOM is ${MAP_MIN_ZOOM}; below 9 the frame reaches the national-border world view`);
  const app = readFileSync(join(ROOT, 'src/scripts/climate-engine/heat-map-app.ts'), 'utf8');
  const ctor = app.slice(app.indexOf('new maplibregl.Map({'), app.indexOf('new maplibregl.Map({') + 3000);
  assert.match(ctor, /\bminZoom:\s*MAP_MIN_ZOOM\b/, 'the Map constructor sets minZoom: MAP_MIN_ZOOM');
  assert.equal([...app.matchAll(/new maplibregl\.Map\(/g)].length, 1, 'one MapLibre map; a second needs its own minZoom and this test');
  const setStyles = [...app.matchAll(/\bmap\.setStyle\((?!\.\.\.)[^;`]*;/g)].map((m) => m[0]);
  assert.ok(setStyles.length >= 1);
  for (const s of setStyles) assert.match(s, /withBoundaryPolicy\(/, `setStyle without the boundary policy: ${s}`);
  const onStyleLoad = app.slice(app.indexOf('const onStyleLoad = () => {'));
  assert.ok(onStyleLoad.indexOf('applyBoundaryPolicy(map)') > 0 && onStyleLoad.indexOf('applyBoundaryPolicy(map)') < onStyleLoad.indexOf('STYLE_ADDITIONS'),
    'applyBoundaryPolicy runs first on every style.load');
  assert.ok(!/\bminZoom:\s*0\b/.test(app) && !/\.setMinZoom\(/.test(app), 'nothing lowers the floor again');
});

test('data guard: the India-POV land-boundary file holds no line inside the India polygon, and the Survey-of-India points are inside it', () => {
  const run = (arg) => spawnSync('python3', [join(ROOT, 'scripts/build-india-pov-boundaries.py'), arg], { encoding: 'utf8' });
  const probe = spawnSync('python3', ['-c', 'import shapely, pyproj'], { encoding: 'utf8' });
  if (probe.error || probe.status !== 0) {
    assert.fail('python3 with shapely and pyproj (scripts/requirements.txt) is required for the India-boundary data guard');
  }
  for (const arg of ['--check', '--self-test']) {
    const r = run(arg);
    assert.equal(r.status, 0, `${arg} failed:\n${r.stdout}\n${r.stderr}`);
  }
});
