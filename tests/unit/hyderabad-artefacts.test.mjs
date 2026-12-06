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
  /* wave 1: the six floor-count rows of HITEC-Madhapur; wave 2: Moosapet 13 (Rainbow Vistas), Ameerpet 3, Kokapet 7 (Tarkshya, Regalia),
     Financial District 9. A change here is a data change to look at. */
  assert.equal(cited, 6 + 32, 'cited rows: 6 in wave 1, 32 in wave 2');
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
