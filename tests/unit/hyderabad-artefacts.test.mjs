import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { LICENCE_BLOCK } from '../../src/scripts/standards/odbl.ts';
import { asTerrainField, terrainDrawAt, terrainLabel } from '../../src/scripts/climate-engine/terrain.ts';
import { asTreesFile } from '../../src/scripts/climate-engine/vegetation-layer.ts';
import { GROUND_ABOVE_LASER_M, TERRAIN_NOTE, terrainNote } from '../../src/data/hyderabad-copy.ts';

/* HYDERABAD, PHASE P2c-2. The exported artefacts (scripts/export-city-obos.py --city hyderabad) read by the browser's own
   narrowing functions, as amsterdam-artefacts.test.mjs does for the Canal Ring. Orientation is asserted at OFF-CENTRE,
   unpaired points against the data files, so a mirror fails here. */

const ROOT = new URL('../../', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, ROOT), 'utf8'));
const WAVE1 = ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit'];
/** Wave 2 (next-areas/wave2/WAVE2-PLAN.md): registered, shipsData false and drawable false, like wave 1. */
const WAVE2 = ['moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar', 'kokapet-neopolis', 'financial-district'];
const AREAS = [...WAVE1, ...WAVE2];
const pub = (id, s = '') => json(`public/heat-map/data/${id}${s}.json`);
const data = (id, layer) => json(`data/cities/hyderabad/${id}-${layer}.json`);

/** height-provenance.ts H_SOURCES, in its order. */
const TIERS = ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill'];

/** Copernicus WorldDEM-30 licence, Art. 6(b) and 6(c), verbatim (p4/licence/License-COPDEM-30.pdf). */
const GLO30_CREDIT = 'produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
  + 'provided under COPERNICUS by the European Union and ESA; all rights reserved';
const GLO30_LIABILITY = 'The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability '
  + 'for any use of the Copernicus WorldDEM-30.';

/** Off-centre sample points, the Amsterdam test's lattice. */
const POINTS = Array.from({ length: 400 }, (_, i) => [((i * 7919) % 2800) - 1400 + 0.37, ((i * 104729) % 2800) - 1400 + 0.61]);

test('terrain: the browser draws the GLO-30 ground the data file holds (row 0 NORTH after one flip), 1:1', () => {
  for (const id of AREAS) {
    const src = data(id, 'terrain');                                              // row 0 = SOUTH, EGM2008 metres
    const field = asTerrainField(pub(id, '-terrain'));
    assert.ok(field, `${id}: the shipped terrain did not narrow to a field`);
    assert.equal(field.exaggeration, 1);
    assert.match(terrainLabel(field), /1:1/);
    const n = src.n, size = src.sizeM, half = size / 2;
    const south = (x, y) => {
      const gx = Math.min(Math.max((x + half) / size * (n - 1), 0), n - 1);
      const gy = Math.min(Math.max((y + half) / size * (n - 1), 0), n - 1);
      const x0 = Math.trunc(gx), y0 = Math.trunc(gy), x1 = Math.min(x0 + 1, n - 1), y1 = Math.min(y0 + 1, n - 1);
      const fx = gx - x0, fy = gy - y0;
      return (src.h[y0 * n + x0] * (1 - fx) + src.h[y0 * n + x1] * fx) * (1 - fy)
        + (src.h[y1 * n + x0] * (1 - fx) + src.h[y1 * n + x1] * fx) * fy;
    };
    const worst = (flip) => Math.max(...POINTS.map(([x, y]) => Math.abs(terrainDrawAt(field, x, flip * y) - (south(x, y) - src.meanM))));
    assert.ok(worst(1) < 0.02, `${id}: web ground differs from the data file by up to ${worst(1).toFixed(3)} m`);
    assert.ok(worst(-1) > 3, `${id}: a mirrored terrain would differ by only ${worst(-1).toFixed(2)} m: the check has no teeth`);
  }
});

test('terrain: the GLO-30 modified-data credit and the liability sentence travel with the file, not the AHN4 note', () => {
  for (const id of AREAS) {
    const t = pub(id, '-terrain');
    assert.equal(t.credit, GLO30_CREDIT);
    assert.equal(t.liability, GLO30_LIABILITY);
    assert.match(t.licence, /must keep the credit and the liability sentence/);
    assert.match(t.licence, /must not suggest .* endorses/);
    assert.match(t.licenceUri, /License-COPDEM-30\.pdf$/);
    assert.match(t.note, /SURFACE model/);
    assert.ok(t.note.endsWith(` ${terrainNote(id)}`), `${id}: the note ends with the methods card's ground sentence (D8; wave 2 with its own figure)`);
    if (WAVE1.includes(id)) assert.equal(terrainNote(id), TERRAIN_NOTE, `${id}: wave 1 keeps D8 as shipped`);
    assert.equal(t.confidence, 'indicative');
    assert.doesNotMatch(JSON.stringify({ ...t, h: [] }), /AHN|Waterschapshuis|CC0/);
  }
});

test('buildings: hs / hb / heightTiers satisfy the provenance contract, row for row with the data file', async () => {
  const hp = 'src/scripts/climate-engine/scope/height-provenance.ts';
  // the front end's own parser, once the fe branch is merged; until then the same contract, written out below
  const parse = existsSync(new URL(hp, ROOT)) ? (await import(`../../${hp}`)).parseHeightProvenance : null;
  for (const id of AREAS) {
    const d = pub(id), src = data(id, 'buildings');
    assert.equal(d.count, d.b.length);
    assert.deepEqual(d.heightTiers, TIERS);
    assert.equal(d.hs.length, d.count);
    assert.equal(d.hb.length, d.count);
    assert.equal(src.b.length, d.count, `${id}: a row was dropped, so hs no longer lines up with the data file`);
    const counts = Object.fromEntries(TIERS.map((t) => [t, 0]));
    d.b.forEach((row, i) => {
      const s = src.b[i], tier = TIERS[d.hs[i]];
      assert.equal(tier, s.hSource, `${id} row ${i}`);
      assert.equal(row[0], Math.round(s.h * 100) / 100);
      counts[tier] += 1;
      const band = d.hb[i];
      if (tier === 'ob25d') {
        assert.ok(Array.isArray(band) && band.length === 2 && band[0] >= 0 && band[0] <= band[1], `${id} row ${i}: band ${band}`);
        assert.ok(row[0] <= 40, `${id} row ${i}: a band on a ${row[0]} m building, above the 40 m the band is valid to`);
        assert.deepEqual(band, s.hb.map((v) => Math.round(v * 10) / 10));
      } else {
        assert.equal(band, null, `${id} row ${i}: a ${tier} row carries a band`);
      }
    });
    assert.deepEqual(d.heightTierCounts, counts);
    assert.deepEqual(d.heightTierCounts, src.heightTiers);
    if (parse) assert.ok(parse(d, d.b.length), `${id}: height-provenance.ts refused the file`);
  }
});

/* AUDIT-final M5: the card says a published or floor-count height has a cited source, so the file carries it. SPARSE, keyed by row
   index; only published/floors rows; https only; every such row has one; and the file has no key at all when no row cites. */
test('buildings: hRefs carries each published / floors row\'s citation URLs, and nothing else', async () => {
  const { parseHeightProvenance: parse } = await import('../../src/scripts/climate-engine/scope/height-provenance.ts');
  let cited = 0;
  for (const id of AREAS) {
    const d = pub(id), src = data(id, 'buildings');
    const want = {};
    src.b.forEach((s, i) => {
      if (s.hSource === 'published' || s.hSource === 'floors') {
        assert.ok(s.hRef?.url, `${id} row ${i}: a ${s.hSource} row with no citation in the data file`);
        want[String(i)] = s.hRef.url.split(';').map((u) => u.trim()).filter(Boolean);
      } else {
        assert.equal(s.hRef, undefined, `${id} row ${i}: a ${s.hSource} row carries a citation`);
      }
    });
    if (Object.keys(want).length === 0) { assert.ok(!('hRefs' in d), `${id}: an empty hRefs is written`); continue; }
    assert.deepEqual(d.hRefs, want, id);
    for (const [k, urls] of Object.entries(d.hRefs)) {
      const i = Number(k);
      assert.ok(Number.isInteger(i) && i >= 0 && i < d.count, `${id}: key ${k}`);
      assert.ok(['published', 'floors'].includes(TIERS[d.hs[i]]), `${id} row ${k}: ${TIERS[d.hs[i]]}`);
      for (const u of urls) assert.equal(new URL(u).protocol, 'https:', u);
      cited += 1;
    }
    assert.equal(parse(d, d.b.length).refs.size, Object.keys(want).length, `${id}: the browser reads every citation`);
  }
  /* wave 1: one floor-count row, HITEC-Madhapur's TCS Deccan Park; wave 2: Moosapet 4 (Rainbow Vistas Phase 1), Ameerpet 1, Kokapet 0,
     Financial District 3. The history: Galaxy left on its CTBUH-only completion date (E5); the completion gate (Amendment 5) took My Home
     Twitza, The Skyview, Tarkshya, Regalia, Ameerpet's two HMDA complexes, Vamsiram SD and Sattva Knowledge Capital to the Open Buildings
     median. The Fable final audit then took (M1) Q-City (an OpenStreetMap floor count) and T-Hub 2.0 (an EC Form-1 count: a permit, never
     as-built); (S1) Sohini Tech Park and Rainbow Vistas Phase 2's nine blocks (a built status recorded before the completion the row
     itself calls proposed / expected); (S2) Sattva Knowledge Park Tower 1 ("completed in 2023", no month by June); and moved Amazon from
     an unopened 86 m to the owner page's 3 + 12 floors (60 m). HITEC 3 -> 1, Moosapet 13 -> 4, Financial District 5 -> 3. The Fable
     re-check (S-1) then left every floors height below its own satellite median on that median: Amazon 60 -> 71.5 m, BSR Tech Park
     Block 1 80 -> 85.5 m, Continental Hospitals 81 -> 84.0 m, Rainbow Vistas Phase 1 A Block 49.5 -> 50.5 m. Financial District 3 -> 0,
     Moosapet 4 -> 3. A change here is a data change to look at. */
  assert.equal(cited, 1 + 4, 'cited rows: 1 in wave 1, 4 in wave 2');
});

/* QA M3: the card's Landmark and Floors rows. SPARSE, keyed by exported row index, written only when non-empty. bNames: normalised text
   with no markup, from the cards file. hFloors: positive integers on floors rows ONLY, and floors x a use-based storey height (residential
   3.3, office/IT 4.0, hospital/hotel 4.5 m: _src_obheights.STOREY_M) is the row's h. */
test('buildings: bNames and hFloors are sparse, in range, and agree with the data file', () => {
  const STOREYS = [3.3, 4.0, 4.5];
  for (const id of AREAS) {
    const d = pub(id), src = data(id, 'buildings'), cards = data(id, 'cards');
    assert.equal(src.b.length, d.count);
    const wantNames = {}, wantFloors = {};
    src.b.forEach((s, i) => {
      if (s.src_id in cards.names) wantNames[String(i)] = cards.names[s.src_id];
      if (s.src_id in cards.floors) wantFloors[String(i)] = cards.floors[s.src_id];
    });
    for (const [field, want] of [['bNames', wantNames], ['hFloors', wantFloors]]) {
      if (Object.keys(want).length === 0) assert.ok(!(field in d), `${id}: an empty ${field} is written`);
      else assert.deepEqual(d[field], want, `${id} ${field}`);
    }
    for (const [k, name] of Object.entries(d.bNames ?? {})) {
      const i = Number(k);
      assert.ok(Number.isInteger(i) && i >= 0 && i < d.count && String(i) === k, `${id}: bNames key ${k}`);
      assert.ok(typeof name === 'string' && name.length > 0 && name === name.trim().replace(/\s+/g, ' ') && !/[<>]/.test(name), `${id} row ${k}: ${name}`);
    }
    src.b.forEach((s, i) => {
      const fl = d.hFloors?.[String(i)];
      if (s.hSource !== 'floors') { assert.equal(fl, undefined, `${id} row ${i}: a ${s.hSource} row carries hFloors`); return; }
      assert.ok(Number.isInteger(fl) && fl > 0, `${id} row ${i}: a floors row without a positive integer floor count (${fl})`);
      assert.ok(STOREYS.some((st) => Math.abs(Math.round(fl * st * 100) / 100 - d.b[i][0]) < 0.005), `${id} row ${i}: ${fl} floors x no storey gives ${d.b[i][0]} m`);
    });
  }
});

/* QA M10: Kolkata's footprint provenance shape, row-indexed against b, for /attribution's per-ward footprint table. */
test('provenance: one source per exported building, from the cards file, in Kolkata\'s shape', () => {
  const kol = pub('ballygunge', '-provenance');
  for (const id of AREAS) {
    const p = pub(id, '-provenance'), d = pub(id), cards = data(id, 'cards');
    assert.deepEqual(Object.keys(p).sort(), Object.keys(kol).sort());
    assert.equal(p.ward, id);
    assert.equal(p.count, d.count);
    assert.equal(p.src.length, d.count);
    assert.equal(p.confidence.length, d.count);
    assert.equal(p.unknown, 0);
    assert.deepEqual(p.datasets, kol.datasets);
    assert.deepEqual(p.src, cards.src);
    assert.deepEqual(p.confidence, cards.confidence);
    const keys = new Set(Object.values(p.datasets).map((v) => v.key));
    const counts = {};
    for (const k of p.src) { assert.ok(keys.has(k), `${id}: ${k}`); counts[k] = (counts[k] ?? 0) + 1; }
    assert.deepEqual(p.counts, counts);
    for (const c of p.confidence) assert.ok(c === -1 || (c >= 0 && c <= 1), `${id}: confidence ${c}`);
  }
});

/* QA M10: street names. lon/lat GeoJSON from the same Overture segments as -roads.json; check-city-frame.py G10 proves each label vertex sits
   on a drawn road and that a flipped copy does not. Here: the contract, and the mirror test at off-centre vertices. */
test('road labels: major classes, named, inside the square, and on the drawn roads (a mirror is not)', () => {
  const MAJOR = new Set(['primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'trunk', 'trunk_link', 'motorway', 'motorway_link']);
  for (const id of AREAS) {
    const lab = json(`public/heat-map/data/${id}-road-labels.geojson`), roads = pub(id, '-roads'), d = pub(id);
    assert.equal(lab.type, 'FeatureCollection');
    assert.equal(lab.count, lab.features.length);
    assert.deepEqual(lab.licence, LICENCE_BLOCK);
    assert.deepEqual(lab.names, [...new Set(lab.features.map((f) => f.properties.name))].sort());
    const [lat0, lon0] = d.center;
    const east = 111_320 * Math.cos((lat0 * Math.PI) / 180), north = 110_540;
    const segs = roads.ways.flatMap((w) => w.p.slice(0, -2).filter((_, k) => k % 2 === 0).map((_, j) => w.p.slice(2 * j, 2 * j + 4)));
    const dist = (x, y) => Math.min(...segs.map(([ax, ay, bx, by]) => {
      const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
      const t = L > 0 ? Math.min(Math.max(((x - ax) * vx + (y - ay) * vy) / L, 0), 1) : 0;
      return Math.hypot(x - ax - t * vx, y - ay - t * vy);
    }));
    const pts = [];
    for (const f of lab.features) {
      assert.ok(MAJOR.has(f.properties.cls), `${id}: ${f.properties.cls}`);
      assert.ok(f.properties.name && f.properties.name === f.properties.name.trim() && !/[<>]/.test(f.properties.name));
      for (const [lon, lat] of f.geometry.coordinates) {
        const x = (lon - lon0) * east, y = (lat - lat0) * north;
        if (Math.abs(x) < 1300 && Math.abs(y) < 1300 && Math.abs(y) > 200) pts.push([x, y]);
      }
    }
    const sample = pts.filter((_, i) => i % Math.max(1, Math.floor(pts.length / 60)) === 0);
    assert.ok(sample.length >= 10, `${id}: ${sample.length} off-centre label vertices`);
    const median = (a) => a.sort((p, q) => p - q)[a.length >> 1];
    const on = median(sample.map(([x, y]) => dist(x, y))), mirrored = median(sample.map(([x, y]) => dist(x, -y)));
    assert.ok(on < 1, `${id}: label vertices sit ${on.toFixed(2)} m from the drawn roads`);
    assert.ok(mirrored > 5, `${id}: a mirrored label set is only ${mirrored.toFixed(2)} m off: the check has no teeth`);
  }
});

test('buildings: rows are [h, x, z, ...] with z = NORTH: each ring sits on its own lon/lat, and the mirror is hundreds of metres off', () => {
  for (const id of AREAS) {
    const d = pub(id), src = data(id, 'buildings');
    const [lat0, lon0] = d.center;
    const east = 111_320 * Math.cos((lat0 * Math.PI) / 180), north = 110_540;   // _city.m_per_deg
    const errs = [], mirrored = [];
    d.b.forEach((row, i) => {
      const xs = row.filter((_, k) => k > 0 && k % 2 === 1), zs = row.filter((_, k) => k > 0 && k % 2 === 0);
      const cx = xs.reduce((a, v) => a + v, 0) / xs.length, cz = zs.reduce((a, v) => a + v, 0) / zs.length;
      const ll = src.b[i].lonlat;
      const ring = ll.length > 1 && ll[0][0] === ll.at(-1)[0] && ll[0][1] === ll.at(-1)[1] ? ll.slice(0, -1) : ll;
      const lx = (ring.reduce((a, p) => a + p[0], 0) / ring.length - lon0) * east;
      const ly = (ring.reduce((a, p) => a + p[1], 0) / ring.length - lat0) * north;
      errs.push(Math.hypot(cx - lx, cz - ly));
      mirrored.push(Math.hypot(cx - lx, -cz - ly));
    });
    const median = (a) => a.sort((p, q) => p - q)[a.length >> 1];
    assert.ok(median(errs) < 0.1, `${id}: median ring-to-lonlat error ${median(errs).toFixed(3)} m`);
    assert.ok(median(mirrored) > 100, `${id}: a mirrored frame is only ${median(mirrored).toFixed(1)} m off: the check has no teeth`);
  }
});

test('licence: the Overture-derived files carry the ODbL LICENCE_BLOCK exactly, and the others do not claim it', () => {
  for (const id of AREAS) {
    for (const s of ['', '-roads', '-water']) assert.deepEqual(pub(id, s).licence, LICENCE_BLOCK, `${id}${s}`);
    assert.equal(pub(id, '-trees').licence, undefined, 'the canopy is Meta/WRI CC BY 4.0, not an Overture derivative');
    assert.equal(typeof pub(id, '-terrain').licence, 'string', 'the terrain carries the Copernicus terms, not the ODbL block');
  }
});

test('trees, roads and water narrow in the north-up frame', () => {
  for (const id of AREAS) {
    const raw = pub(id, '-trees');
    assert.deepEqual(raw.speciesNames, ['neem', 'gulmohar', 'palm'], 'Koppen Aw: the tropical draw');
    const t = asTreesFile(raw);
    assert.ok(t && t.trees.length > 1000, `${id}: trees did not narrow`);
    assert.equal(t.sizeM, 2800);
    assert.ok(t.trees.every((p) => Math.abs(p.x) <= 1401 && Math.abs(p.y) <= 1401));
    const r = pub(id, '-roads'), w = pub(id, '-water');
    assert.equal(r.count, r.ways.length);
    assert.ok(r.ways.every((x) => x.w === 1 || x.w === 2));
    assert.equal(w.count, w.polys.length);
    assert.equal(w.fieldM, 2800);
  }
});

/* The level is the measured Sentinel-2 FVC (no DC-URS scalar for Hyderabad), by the repo's own rule (export-surface-rasters.py,
   _sentinel.search: lowest-cloud scene per month over BOTH tiles 44QKE and 43QHV, at most 100 STAC items per year).
   Two independent numbers hold it:
   - S2_FVC_REPRO: research/new-cities/hyderabad/s2-fvc's own reader (bit-for-bit parity with _sentinel.scene_arrays_box) applied
     to the scene list the repo's search returns. Same scenes, other code: must agree to rounding.
   - S2_FVC_CROSS_CHECK: that study's headline values. It restricted the rule to tile 44QKE and paged past the 100-item cap, so its
     scene set differs: 13 of the 30 are shared, 16 of the repo's come from 43QHV, and one (S2B_44QKE_20210707) is what the 2021 page,
     cut at 100 of 139 items, happens to return. Measured gap +0.002 to +0.005. */
const S2_FVC_REPRO = { 'jubilee-hills': 0.3516, 'hitec-madhapur': 0.1904, 'gachibowli-iiit': 0.4204 };
const S2_FVC_CROSS_CHECK = { 'jubilee-hills': 0.347, 'hitec-madhapur': 0.189, 'gachibowli-iiit': 0.418 };

test('surface: three measured rows on 280 x 280 grids, no sun floor, agreeing with the independent FVC reader', () => {
  const wards = json('public/heat-map/data/surface-meta.json').wards;
  for (const id of WAVE1) {
    const m = wards[id];
    assert.ok(m, `${id}: no surface-meta.json row`);
    assert.equal(m.level, 'measured');
    assert.equal(m.grid, 280);
    assert.equal(m.footprint_m, 2800);
    assert.equal(m.sunElevationFloorDeg, undefined, 'Hyderabad (17 N) selects scenes without a sun floor');
    assert.ok(m.fvc_mean > 0 && m.fvc_mean < 1 && m.albedo_mean > 0 && m.albedo_mean < 0.5);
    assert.ok(Math.abs(m.fvc_mean - S2_FVC_REPRO[id]) <= 0.0002, `${id}: fvc_mean ${m.fvc_mean} against the same scenes read independently, ${S2_FVC_REPRO[id]}`);
    assert.ok(Math.abs(m.fvc_mean - S2_FVC_CROSS_CHECK[id]) <= 0.006, `${id}: fvc_mean ${m.fvc_mean} against the 44QKE-only study, ${S2_FVC_CROSS_CHECK[id]}`);
    assert.ok(existsSync(new URL(`public/heat-map/data/${id}-surface.png`, ROOT)));
  }
});

/* Wave 2: the same exporter and reader (30 scenes each, Hussain Sagar 29). No independent reader has been run on these squares yet,
   so the rows are pinned as measured (6 Dec 2026); `veg` in the registry is round(fvc_mean, 3). */
const WAVE2_FVC = { 'moosapet-erragadda': 0.1757, 'ameerpet-punjagutta': 0.2643, 'hussain-sagar': 0.2035, 'kokapet-neopolis': 0.2230,
  'financial-district': 0.2869 };

test('surface: five wave-2 measured rows on 280 x 280 grids, no sun floor, as measured', () => {
  const wards = json('public/heat-map/data/surface-meta.json').wards;
  for (const id of WAVE2) {
    const m = wards[id];
    assert.ok(m, `${id}: no surface-meta.json row`);
    assert.equal(m.level, 'measured');
    assert.equal(m.grid, 280);
    assert.equal(m.footprint_m, 2800);
    assert.equal(m.sunElevationFloorDeg, undefined);
    assert.equal(m.fvc_mean, WAVE2_FVC[id]);
    assert.ok(m.albedo_mean > 0 && m.albedo_mean < 0.5 && m.veg_std > 0.05, `${id}: a flat or implausible surface`);
    assert.ok(existsSync(new URL(`public/heat-map/data/${id}-surface.png`, ROOT)));
  }
});

test('wave 2: the Buddha statue on Gibraltar Rock is not a building, and no unbuilt tower is extruded to a planned height', () => {
  const hs = data('hussain-sagar', 'buildings');
  assert.ok(!hs.b.some((r) => r.src_id.startsWith('e4ca15a1-153a-425a-a3b9-31276d99b48a')), 'the statue footprint must not be extruded');
  const planned = { 'kokapet-neopolis': ['7d89e65d'], 'financial-district': ['15420350'] };    // SAS Crown 235 m, ICICI Towers 112 m (heights/REPORT.md)
  for (const [id, ids] of Object.entries(planned)) {
    for (const r of data(id, 'buildings').b.filter((x) => ids.some((p) => x.src_id.startsWith(p)))) {
      assert.ok(!['published', 'floors'].includes(r.hSource), `${id} ${r.src_id}: an unbuilt tower took a ${r.hSource} height`);
    }
  }
  for (const id of WAVE2) {
    for (const r of data(id, 'buildings').b) {
      if (r.hRef) assert.doesNotMatch(r.hRef.url, /skyscrapercenter\.com|ctbuh\.org|List_of_tallest/i, `${id} ${r.src_id}: an E5 source shipped`);
    }
  }
});

/* The ground sentence's X for each wave-2 area is frame-guard.json `groundAboveLaserM` (check-city-frame.py --measure: the median of the GLO-30
   mesh above the ICESat-2 ground line at the area's samples), to the nearest 0.5 m, halves up, at least 0.5 m. The card (hyderabad-copy.ts) and
   the exported note (export-city-obos.py) both say it; this holds both to the measurement. */
test('the ground figure is frame-guard.json\'s measured offset, rounded to 0.5 m, in the copy and in every wave-2 terrain note', () => {
  const fg = json('data/cities/hyderabad/frame-guard.json').groundAboveLaserM;
  assert.deepEqual(Object.keys(fg).sort(), [...AREAS].sort(), 'an offset for each of the eight squares');
  for (const id of WAVE2) {
    const x = fg[id];
    assert.ok(x > 0, `${id}: the surface model sits above the laser ground`);
    const half = Math.max(0.5, Math.floor(x * 2 + 0.5) / 2);
    assert.equal(GROUND_ABOVE_LASER_M[id], String(half), `${id}: copy says ${GROUND_ABOVE_LASER_M[id]}, frame-guard.json measures ${x} m`);
    assert.ok(pub(id, '-terrain').note.includes(`here it sits about ${half} m above laser-measured ground.`), id);
  }
});

/* A card title that names nothing ("Building 11", "B Block", "Tower 3", "Wing A", "Block-C") is no title: scripts/_src_obheights.py card_name drops it. */
test('buildings: no card name is only a generic part of a building', () => {
  const generic = /^(?:(?:Building|Block|Tower|Wing|Phase)[\s-]*(?:\d{1,3}[A-Za-z]?|[A-Za-z]|[IVXivx]{2,4})|(?:\d{1,3}[A-Za-z]?|[A-Za-z]|[IVXivx]{2,4})[\s-]*(?:Building|Block|Tower|Wing|Phase))$/i;
  let named = 0;
  for (const id of AREAS) for (const n of Object.values(pub(id).bNames ?? {})) { named += 1; assert.ok(!generic.test(n), `${id}: ${n}`); }
  assert.ok(named > 200, `${named} named rows`);    // 243 since the privacy allow-list (M4, 7 Dec 2026); 815 before
});

/* Fable final audit M1: a "source" link must hold the number the card shows. Every hRefs-backed row has a recorded quote (its table row's
   `quote`, or anchor-overrides.json) in the cards file, and the quote states the shipped number: the floor count (in digits, in words to
   twenty, or as stated parts that sum to it: Amazon's 3 amenity + 12 office floors), or the published height in metres or in feet. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
  'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
/* Fable re-check S-2: a number counts only beside its floor or height word ("18 floors", "20-floor", "15-storeyed", "three floors", "G+9" = 10),
   and a published height only with roof / height / tall / high in the three words before it or tall / high right after. Mirrors states /
   states_height in scripts/_src_obheights.py. */
const FLOOR = String.raw`(?:floors?|stor(?:e)?y(?:s|ed)?|stories|storied)\b`;
const states = (text, n) => {
  const num = String.raw`(?<![\d.])${n}(?![\d]|\.\d)` + (n < WORDS.length ? String.raw`|\b${WORDS[n]}` : '');
  return new RegExp(String.raw`(?:${num})[\s\-]*${FLOOR}`, 'i').test(text) || (n > 1 && new RegExp(String.raw`\bG\s*\+\s*${n - 1}(?![\d])`).test(text));
};
/* A hyphenated number ("86-metre") states a height only when tall / high follows it, optionally after a parenthetical feet figure that agrees
   within a foot; a spaced number also counts after roof / height / tall / high. */
const statesHeight = (text, h) => [...text.matchAll(/(?<![\d.])(\d+(?:\.\d+)?)([\s-]*)(m\b|metres?|meters?|ft\b|feet|foot)/g)].some((m) => {
  const v = m[3].startsWith('m') ? Number(m[1]) : Math.round(Number(m[1]) * 0.3048 * 10) / 10;
  if (Math.abs(v - h) >= 0.05) return false;
  let rest = text.slice(m.index + m[0].length);
  const paren = /^\s*\(\s*(\d+(?:\.\d+)?)[\s-]*(?:feet|ft|foot)\s*\)/i.exec(rest);
  if (paren) {
    if (Math.abs(Number(paren[1]) * 0.3048 - h) > 0.3048) return false;
    rest = rest.slice(paren[0].length);
  }
  return /^-?\s*(?:tall|high)\b(?!-\w)/i.test(rest)
    || (!m[2].includes('-') && /\b(?:roof|height|tall|high)\w*\W+(?:\w+\W+){0,3}$/i.test(text.slice(0, m.index)));
});
test('buildings: the quote check refuses a number the quote does not say of the building (Fable re-check S-2)', () => {
  const tcs = 'The centre has been set up in 11 acres (45,000 m2) of land, with a built-up area around 320,000 sq ft (9 floors).';
  const cont = 'With 585 beds and more than 50 specialties, the healthcare institution is spread across 18 floors (1.4 million sq. ft)';
  const hmrl = 'station has massive heights with the platform level of corridor I being at 92 ft height and the roof level at 112 ft';
  const rv = 'Phase I - Rainbow Vistas, a 15-storeyed township, is already constructed and is just 4 kms away from Hi-Tec City';
  assert.ok(!states(tcs, 11) && !states(cont, 50) && !statesHeight(hmrl, 28.0) && !states(rv, 4), "Fable's four wrong numbers");
  assert.ok(states(tcs, 9) && states(cont, 18) && statesHeight(hmrl, 34.1) && states(rv, 15) && states('The 20-floor building', 20) && states('G+9', 10));
  for (const t of ['a high-rise with an 86-metre-wide podium', 'next to the tall tower beside the 86-metre podium', 'its height dwarfs the 86-metre road',
    'roof garden with an 86-metre running track', '86-metre (900-feet) tall', 'the roof of the 86 metre (900 feet) tower']) assert.ok(!statesHeight(t, 86), t);
  for (const t of ['at the gleaming new 86-metre (282-feet) tall office building', 'an 86-metre tall tower', 'an 86-metre-tall tower', '86 metres high',
    'a height of 86 m']) assert.ok(statesHeight(t, 86), t);
  assert.ok(!statesHeight('86 m from the gate', 86));
});
test('buildings: every cited height has a recorded quote that states the number it ships', () => {
  let quoted = 0;
  const completion = json('data/cities/hyderabad/anchor-overrides.json').completionQuotes;
  for (const id of AREAS) {
    const d = pub(id), src = data(id, 'buildings'), cards = data(id, 'cards');
    for (const k of Object.keys(d.hRefs ?? {})) {
      const s = src.b[Number(k)];
      const q = cards.quotes[s.src_id];
      assert.ok(q && typeof q.text === 'string' && q.text.length > 0, `${id} row ${k}: a cited ${s.hSource} row with no recorded quote`);
      if (s.hSource === 'floors') {
        const fl = d.hFloors[k];
        const ok = q.parts.length > 0 ? q.parts.reduce((x, y) => x + y, 0) === fl && q.parts.every((p) => states(q.text, p)) : states(q.text, fl);
        assert.ok(ok, `${id} row ${k}: the quote does not state ${fl} floors: ${q.text}`);
      } else {
        const h = d.b[Number(k)][0];
        assert.ok(statesHeight(q.text, h), `${id} row ${k}: the quote does not state ${h} m: ${q.text}`);
      }
      /* Fable re-check S-4: and a dated completion quote, by June 2023, in anchor-overrides.json */
      const c = completion.find((e) => e.overtureIds.some((o) => s.src_id.startsWith(o)));
      assert.ok(c && c.url.startsWith('https://') && c.quote.trim() && /^\d{4}(-\d{2}(-\d{2})?)?$/.test(c.date), `${id} row ${k}: no completion quote`);
      assert.ok(c.date < '2023-07' && c.date !== '2023', `${id} row ${k}: completion dated ${c.date}, after June 2023`);
      quoted += 1;
    }
    for (const sid of Object.keys(cards.quotes)) assert.ok(src.b.some((s) => s.src_id === sid && ['published', 'floors'].includes(s.hSource)), `${id}: a quote on ${sid}, not a cited row`);
  }
  assert.equal(quoted, 5);
  /* Fable re-check S-1: a floors height below the footprint's own satellite median yields to it (all four ship the satellite reading) */
  for (const [area, oid, h] of [['financial-district', '8ff53e1e-674b-4e7b-a7a7-2cf27132a41e', 71.5], ['financial-district', 'd70abb9f-e589-442a-9d78-7d76da1d563a', 85.5],
    ['financial-district', '5db6133a-1c33-48f4-bda9-4a93d59fe66e', 84.0], ['moosapet-erragadda', '7c0e327e-57d3-4957-926f-9cb90e7909d6', 50.5]]) {
    const rows = data(area, 'buildings').b.filter((r) => r.src_id.startsWith(oid));
    assert.ok(rows.length > 0 && rows.every((r) => r.hSource === 'ob25d-unverified' && r.h === h), `${oid} ships ${rows.map((r) => `${r.hSource} ${r.h}`)}`);
  }
});

/* Fable final audit NIT 8: a floor count that is project-wide (one figure for several blocks) or a range midpoint is marked, so the card
   says "Floors ≈". `hFloorsApprox` is a sparse array of exported row-index strings, only on floors rows that carry hFloors, flagged by the
   table's own note (never by name), and absent when empty. */
test('buildings: hFloorsApprox marks approximate floor counts, on floors rows only', () => {
  const approx = {};
  for (const id of AREAS) {
    const d = pub(id), src = data(id, 'buildings'), cards = data(id, 'cards');
    const want = src.b.map((s, i) => (cards.floorsApprox.includes(s.src_id) ? String(i) : null)).filter((x) => x !== null);
    if (want.length === 0) { assert.ok(!('hFloorsApprox' in d), `${id}: an empty hFloorsApprox is written`); continue; }
    assert.deepEqual(d.hFloorsApprox, want, id);
    assert.equal(new Set(d.hFloorsApprox).size, d.hFloorsApprox.length, `${id}: a repeated row`);
    for (const k of d.hFloorsApprox) {
      const i = Number(k);
      assert.ok(typeof k === 'string' && Number.isInteger(i) && i >= 0 && i < d.count && String(i) === k, `${id}: hFloorsApprox key ${k}`);
      assert.equal(TIERS[d.hs[i]], 'floors', `${id} row ${k}: hFloorsApprox on a ${TIERS[d.hs[i]]} row`);
      assert.ok(Number.isInteger(d.hFloors?.[k]), `${id} row ${k}: hFloorsApprox without hFloors`);
    }
    approx[id] = d.hFloorsApprox.length;
  }
  /* Rainbow Vistas Phase 1: "a 15-storeyed township", one count for blocks B-D (A takes its satellite median since the Fable re-check S-1) */
  assert.deepEqual(approx, { 'moosapet-erragadda': 3 });
});

/* Fable final audit NIT 2: the served trees file carries CHMv2's modification statement and its imagery notice, as the credits panel does. */
test('trees: the CHMv2 credit carries the modification statement and the Vantor imagery notice', () => {
  for (const id of AREAS) {
    const src = pub(id, '-trees').source;
    assert.match(src, /CC BY 4\.0/, id);
    assert.ok(src.includes('modified: tree positions and crowns placed from the 10 m canopy-height grid, clipped to the study area'), id);
    assert.ok(src.endsWith('source imagery © 2016 Vantor'), id);
  }
  assert.ok(!json('public/heat-map/data/ballygunge-trees.json').source.includes('Vantor'), 'another city carries the Hyderabad credit');
});
