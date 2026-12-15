// tests/unit/hyderabad-registry.test.mjs
// Hyderabad, fourth city (phase P3a): the scope registry, the ward table, the METAR table, the credits, the wording.
// Nothing here needs a data artefact. Since the release commit every registered area is DRAWABLE and public, `shipsData: false`
// (noindex, out of the sitemap); the release assertions read the registry, so an area added later needs no edit to them.
import assert from 'node:assert/strict';
import test from 'node:test';

import { CITIES, CITY_OF, wardsOfCity } from '../../src/data/cities.ts';
import { PUBLISHED_CITIES, RENDERABLE_CITIES, RENDERABLE_WARDS, WARDS, isPublishedWard } from '../../src/data/wards.ts';
import { ALL_METAR_ICAO, METAR_STATIONS } from '../../src/data/metar-stations.ts';
import { AREA_KEYS, PUBLIC_AREA_KEYS, REGISTRY, splitKey } from '../../src/scripts/climate-engine/scope/registry.ts';
import { resolve } from '../../src/scripts/climate-engine/scope/resolve.ts';
import { heatAccuracyClaim, NOT_VALIDATED_LINE } from '../../src/scripts/climate-engine/scope/accuracy-claim.ts';
import { requireGrid } from '../../src/scripts/climate-engine/types.ts';
import { rankStations } from '../../src/lib/weather/observed.ts';

const WAVE1 = ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit'];
const WAVE2 = ['moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar', 'kokapet-neopolis', 'financial-district'];
const IDS = [...WAVE1, ...WAVE2];
const KEYS = IDS.map((i) => `in/hyderabad/${i}`);
const HYD = REGISTRY.in.cities.hyderabad;

test('the registry entry: Aw, geometry tier, Asia/Kolkata, IMD Begumpet normals exactly as the plan has them, no DC-URS, no heatwave file', () => {
  assert.equal(HYD.koppen, 'Aw');
  assert.equal(HYD.tier, 'geometry');
  assert.equal(HYD.tz, 'Asia/Kolkata');
  assert.equal(HYD.parkRadiusM, 50);
  assert.deepEqual(HYD.data, { heatwave: null, dcUrs: null });
  assert.equal(HYD.airNormals.station, 'IMD Hyderabad (Begumpet) 43128');
  assert.equal(HYD.airNormals.period, '1991–2020');
  assert.equal(HYD.airNormals.measured, true);
  assert.match(HYD.airNormals.source, /IMD, Climatological Tables of Observatories in India 1991–2020 .*pp\. 158–159/);
  assert.deepEqual([...HYD.airNormals.maxC], [29.7, 32.5, 36.1, 38.2, 39.7, 35.1, 31.5, 30.5, 31.2, 31.4, 30.2, 29.2]);
  assert.deepEqual([...HYD.airNormals.minC], [15.9, 18.3, 21.5, 24.5, 26.6, 24.4, 22.9, 22.5, 22.3, 20.9, 17.8, 15.3]);
  /* a monthly max never sits below its min, and May is the hottest month at Begumpet */
  HYD.airNormals.maxC.forEach((mx, i) => assert.ok(mx > HYD.airNormals.minC[i], `month ${i + 1}`));
  assert.equal(HYD.airNormals.maxC.indexOf(Math.max(...HYD.airNormals.maxC)), 4);
});

test('the eight areas are registered; EVERY registered area is drawable and public with shipsData false: drawn, noindex, never published', () => {
  for (const id of IDS) assert.ok(Object.hasOwn(HYD.areas, id), `${id} is registered`);
  /* The whole city ships in one release: no registered Hyderabad area is left behind a placeholder page. */
  const all = Object.keys(HYD.areas);
  for (const id of all) assert.deepEqual(HYD.areas[id], { shipsData: false, drawable: true }, id);
  for (const k of all.map((i) => `in/hyderabad/${i}`)) {
    assert.ok(AREA_KEYS.includes(k), `${k} is a registered key`);
    assert.ok(PUBLIC_AREA_KEYS.includes(k), `${k} is public since the release commit flipped drawable`);
    const s = resolve(k);
    assert.equal(s.area.hasData, true, k);
    assert.equal(s.area.publishes, false, `${k}: shipsData false keeps the page noindex and out of the sitemap`);
    assert.equal(s.city.koppen, 'Aw');
    assert.equal(s.tier, 'geometry');
    assert.equal(s.city.tz, 'Asia/Kolkata');
  }
});

test('Hyderabad inherits India\'s pathway and INR costs, and says it was tested and has not passed (founder wording 2026-12-16), in all eight areas, with no figure and no band', () => {
  const s = resolve(KEYS[0]);
  assert.equal(s.country.id, 'in');
  assert.equal(s.pathway.source.length > 0, true);
  const FULL = 'Tested against satellite readings in three Hyderabad areas, October–May 2023–2026. It has not passed our accuracy check yet, so treat the colours as a model, not a measurement.';
  for (const key of KEYS) {
    const sc = resolve(key);
    const claim = heatAccuracyClaim(sc.tier, sc.city.id);
    assert.equal(sc.tier, 'geometry', `${key}: no tier change`);
    assert.equal(claim.kind, 'none', `${key}: no band`);
    assert.equal(claim.line, 'Heat accuracy: tested in Hyderabad, not yet passing', key);
    assert.equal(claim.detail, FULL, key);
    assert.equal(claim.caveat, FULL, key);
    assert.notEqual(claim.line, NOT_VALIDATED_LINE);
    for (const t of [claim.line, claim.detail, claim.caveat]) assert.ok(!/validated|calibrated|checked|±|\d\.\d/i.test(t.replace('2023–2026', '')), `${key}: no badge word and no figure: ${t}`);
  }
  /* every other city keeps its own claim */
  assert.equal(heatAccuracyClaim('geometry', 'bengaluru').line, NOT_VALIDATED_LINE);
  assert.equal(heatAccuracyClaim('geometry', 'amsterdam').line, NOT_VALIDATED_LINE);
});

test('the ward table: eight records, 2.8 km, the plan\'s centres, the audited body strings, neutral swatches, the release since and showcase', () => {
  const w = wardsOfCity('hyderabad');
  assert.deepEqual(w.map((x) => x.id), IDS);
  assert.deepEqual(w.map((x) => [x.lat, x.lon]), [[17.4300, 78.4100], [17.4435, 78.3772], [17.4480, 78.3420],
    [17.4570, 78.4205], [17.4360, 78.4475], [17.4250, 78.4745], [17.3920, 78.3380], [17.4220, 78.3440]]);
  assert.deepEqual(w.map((x) => x.body), [
    'Hyderabad · 2016 GHMC ward 95 (Jubilee Hills)',
    'Hyderabad · 2016 GHMC ward 104 (Kondapur)',
    'Hyderabad · 2016 GHMC wards 105–106 (Gachibowli, Serilingampally)',
    /* wave 2: founder-approved, exactly */
    'Hyderabad · 2016 GHMC wards 117, 101 (Moosapet, Erragadda) and 9 others',
    'Hyderabad · 2016 GHMC wards 98, 97 (Ameerpet, Somajiguda) and 9 others',
    'Hyderabad · 2016 GHMC ward 91 (Khairatabad) and 5 others',
    'Hyderabad · Gandipet mandal, Rangareddy · outside the 2016 GHMC limit',
    'Hyderabad · 2016 GHMC ward 105 (Gachibowli) · south edge in Gandipet mandal, Rangareddy',
  ]);
  /* wave 2's display names, founder-approved, exactly (the <em> is the card's typographic split only) */
  assert.deepEqual(w.slice(3).map((x) => x.name.replace(/<\/?em>/g, '')),
    ['Moosapet–Erragadda', 'Ameerpet–Punjagutta', 'Hussain Sagar–Necklace Road', 'Kokapet–Neopolis', 'Financial District–Nanakramguda']);
  for (const x of w) {
    assert.equal(x.footprintM, 2800);
    assert.ok(requireGrid(x.footprintM).n > 0, `${x.id}: an admitted grid pair`);
    assert.match(x.swatch, /gradient/);
    assert.equal(x.frameLat, undefined, 'the frame\'s standard parallel is the area\'s own latitude');
    assert.ok(!/20(26|25) /.test(x.body) && !/corporation|Cyberabad|Malkajgiri/i.test(x.body), `${x.id}: the body names no 2026 corporation or ward`);
  }
  const c = CITIES.hyderabad;
  assert.equal(c.country, 'India');
  assert.match(c.since ?? '', /^\d{4}-\d{2}-\d{2}$/, 'the release commit dates the arrival');
  assert.equal(c.since, '2026-12-07');
  assert.equal(c.showcase, 'hitec-madhapur', 'founder decision D6: the announcement opens HITEC-Madhapur');
  assert.ok(Object.keys(HYD.areas).includes(c.showcase), 'the showcase is a registered, drawable area');
  assert.equal(c.cellMeters.toFixed(2), CITIES.bengaluru.cellMeters.toFixed(2), 'same 2800 / 384 resolution as Bengaluru');
  assert.equal(new Set(RENDERABLE_WARDS.map((x) => x.swatch)).size, RENDERABLE_WARDS.length, 'no swatch is shared with another ward');
  for (const id of IDS) assert.equal(CITY_OF[id], 'hyderabad');
});

test('the registry and the ward table name the same eight areas, in both directions', () => {
  assert.deepEqual(wardsOfCity('hyderabad').map((x) => x.id).sort(), Object.keys(HYD.areas).sort());
  for (const k of AREA_KEYS.filter((x) => splitKey(x).city === 'hyderabad')) assert.ok(KEYS.includes(k));
});

/* THE VEG PLACEHOLDER. cities.ts holds NaN until the Sentinel-2 FVC for the three areas is measured (another agent is producing it)
   and filled at merge. THIS TEST FAILS UNTIL THEN, ON PURPOSE: it is the deliberate red of phase P3a. When surface-meta.json carries the three rows it
   also holds `veg` equal to the measurement to three places, which is the Amsterdam rule (tests/unit/amsterdam-artefacts.test.mjs). */
test('veg is MEASURED, not a placeholder: each Hyderabad area\'s veg is a fraction in (0, 1) equal to surface-meta fvc_mean to three places', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const meta = existsSync('public/heat-map/data/surface-meta.json') ? JSON.parse(readFileSync('public/heat-map/data/surface-meta.json', 'utf8')).wards : {};
  for (const x of wardsOfCity('hyderabad')) {
    assert.ok(Number.isFinite(x.veg) && x.veg > 0 && x.veg < 1,
      `${x.id}: veg is ${x.veg}: still the placeholder. Fill it from the measured Sentinel-2 FVC (surface-meta.json fvc_mean) at merge; never type a guess.`);
    assert.ok(meta[x.id], `${x.id}: no surface-meta.json row to hold veg against`);
    assert.equal(x.veg, Math.round(meta[x.id].fvc_mean * 1000) / 1000, `${x.id}: veg is not the measured mean to three places`);
  }
});

test('wards.ts: Hyderabad is RENDERABLE (nameable) and not PUBLISHED, the split Bengaluru has', () => {
  assert.ok(RENDERABLE_CITIES.includes('hyderabad'));
  assert.ok(!PUBLISHED_CITIES.includes('hyderabad'));
  for (const id of IDS) {
    assert.ok(RENDERABLE_WARDS.some((x) => x.id === id), `${id} is renderable`);
    assert.ok(!isPublishedWard(id), `${id} has no provenance, STAC item or tileset, so it must not be published`);
    assert.ok(!WARDS.some((x) => x.id === id));
  }
});

test('METAR: Begumpet and Rajiv Gandhi, the nearer per area (Begumpet for all eight), both on the API allow-list', () => {
  assert.deepEqual(METAR_STATIONS.hyderabad, [
    { icao: 'VOHY', name: 'Begumpet airport', lat: 17.453, lon: 78.468 },
    { icao: 'VOHS', name: 'Rajiv Gandhi airport', lat: 17.233, lon: 78.429 },
  ]);
  assert.ok(ALL_METAR_ICAO.includes('VOHY') && ALL_METAR_ICAO.includes('VOHS'));
  assert.deepEqual([...ALL_METAR_ICAO], [...ALL_METAR_ICAO].sort());
  const want = { 'jubilee-hills': [6.7, 22.0], 'hitec-madhapur': [9.7, 24.0], 'gachibowli-iiit': [13.4, 25.6],
    'moosapet-erragadda': [5.1, 24.9], 'ameerpet-punjagutta': [2.9, 22.7], 'hussain-sagar': [3.2, 21.9], 'kokapet-neopolis': [15.4, 20.1],
    'financial-district': [13.6, 22.9] };
  for (const x of wardsOfCity('hyderabad')) {
    const r = rankStations('hyderabad', x.lat, x.lon);
    assert.deepEqual(r.map((s) => s.icao), ['VOHY', 'VOHS'], x.id);
    assert.deepEqual(r.map((s) => Math.round(s.km * 10) / 10), want[x.id], x.id);
  }
  for (const c of ['kolkata', 'bengaluru', 'amsterdam']) assert.ok(!METAR_STATIONS[c].some((s) => s.icao.startsWith('VOH')), c);
});
