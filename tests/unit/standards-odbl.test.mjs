import assert from 'node:assert/strict';
import test from 'node:test';
import { readDist } from './_dist.mjs';
import { readFileSync } from 'node:fs';

import { WARDS } from '../../src/data/wards.ts';
import { LICENCE_BLOCK, ODBL_ID, ODBL_NOTICE, ODBL_URI, odblNotice } from '../../src/scripts/standards/odbl.ts';
import { buildCityJSON } from '../../src/scripts/standards/cityjson.ts';
import { wardCollection } from '../../src/scripts/standards/geojson.ts';
import { wardEntity } from '../../src/scripts/standards/ngsi-ld.ts';

test('the §4.3 notice is the exact sentence the licence prescribes', () => {
  // ODbL 4.3: "Contains information from DATABASE NAME, which is made available
  // here under the Open Database License (ODbL)." Wording is prescribed, so it
  // is generated rather than retyped — and pinned here.
  assert.equal(
    odblNotice('EXAMPLE DB'),
    'Contains information from EXAMPLE DB, which is made available here under the Open Database License (ODbL).',
  );
  assert.match(ODBL_NOTICE, /^Contains information from .+, which is made available here under the Open Database License \(ODbL\)\.$/);
  assert.equal(ODBL_ID, 'ODbL-1.0');
  assert.match(ODBL_URI, /^https:\/\/opendatacommons\.org\/licenses\/odbl\/1-0\/$/);
});

test('we adopt the STRICTER reading — Derivative Database, not Produced Work', () => {
  // the whole point: share-alike is honoured rather than argued about
  assert.match(LICENCE_BLOCK.treatedAs, /Derivative Database/);
  assert.match(LICENCE_BLOCK.shareAlike, /ODbL-1\.0/);
  assert.match(LICENCE_BLOCK.access, /machine-readable/i);          // §4.6
  assert.match(LICENCE_BLOCK.restrictions, /^none/);                 // §4.7
  assert.ok(LICENCE_BLOCK.upstream.some((u) => /OpenStreetMap contributors/.test(u)), '§4.2 upstream notices');
  assert.match(LICENCE_BLOCK.disclaimer, /not legal advice/i, 'must not read as legal advice');
});

test('EVERY export carrying building geometry ships the licence', () => {
  const w = WARDS[0];

  const cj = buildCityJSON(w);
  assert.equal(cj['+delta_lineage'].licence.licence, ODBL_ID, 'CityJSON');

  const geo = wardCollection(WARDS);
  assert.equal(geo.licence.licence, ODBL_ID, 'GeoJSON FeatureCollection');

  const e = wardEntity(w);
  assert.equal(e.dataLicence.value, ODBL_NOTICE, 'NGSI-LD entity');

  const tileset = JSON.parse(readFileSync(`public/3d-tiles/${w.id}/tileset.json`, 'utf8'));
  // WHOLE OBJECT, not three fields. Comparing notice + licenceUri +
  // upstream.length let the tileset ship without `shareAlike` or `access` — the
  // §4.4 and §4.6 statements — for as long as it did, because a hand-retyped
  // Python copy silently dropped them and the test never looked.
  assert.deepEqual(tileset.extras.licence, LICENCE_BLOCK, '3D Tiles licence must equal odbl.ts exactly');

  // and the GLB must carry the same block, not a summary of it
  const glb = readFileSync(`public/3d-tiles/${w.id}/content.glb`);
  const jsonLen = glb.readUInt32LE(12);
  const gltf = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
  assert.ok(gltf.asset.copyright?.includes('Open Database License'), 'GLB asset.copyright carries the notice');
  assert.deepEqual(gltf.asset.extras.licence, LICENCE_BLOCK, 'GLB licence must equal odbl.ts exactly');
});

test('the licence endpoint says what it does NOT cover, not just what it does', () => {
  const doc = readDist('/api/licence.json');
  assert.equal(doc.licence, ODBL_ID);
  assert.ok(doc.appliesTo.length >= 4);
  const AREA_FILES = '/heat-map/data/{area}.json for the Kolkata, Bengaluru and Hyderabad areas (Overture building footprints)';
  assert.ok(doc.appliesTo.includes(AREA_FILES), 'the heat-map area file carries the building rows (Hyderabad final audit NIT 4)');
  // scoped to the Overture-footprint cities (Fable FE re-check N2): Amsterdam's area files are 3D BAG + AHN, CC BY 4.0, not ODbL
  assert.ok(!doc.appliesTo.some((p) => p.startsWith('/heat-map/data/') && p !== AREA_FILES), 'no unscoped heat-map area entry');
  assert.ok(!/amsterdam|canal/i.test(JSON.stringify(doc.appliesTo)), 'the ODbL block never claims an Amsterdam area file');
  // over-claiming coverage would be its own kind of dishonesty: the indicators
  // and the ward record are not ODbL-derived, and the doc must say so
  const excluded = doc.notAppliesTo.map((x) => x.path);
  assert.ok(excluded.includes('/api/indicators.json'), 'indicators are not ODbL-derived');
  for (const x of doc.notAppliesTo) assert.ok(x.note.length > 25, `${x.path}: needs a reason`);
});

test('the Microsoft licence subtlety is stated, not flattened', () => {
  // CDLA-Permissive-2.0 direct from Microsoft, but ODbL when redistributed
  // inside Overture — and Kolkata comes via Overture, so ODbL governs
  const ms = LICENCE_BLOCK.upstream.find((u) => /Microsoft/.test(u));
  assert.ok(ms, 'Microsoft must appear in the upstream notices');
  assert.match(ms, /CDLA-Permissive-2\.0/);
  assert.match(ms, /redistributed under ODbL/i);
});

test('every layer states BOTH the governing and the source licence', async () => {
  const { allWardRecords } = await import('../../src/scripts/standards/ward-record.ts');
  for (const r of allWardRecords()) {
    for (const l of r.provenance.layers) {
      assert.ok(l.sourceLicence, `${l.layer}/${l.dataset}: no source licence`);
      assert.ok(l.governingLicence, `${l.layer}/${l.dataset}: no governing licence`);
      // when they differ the delivery path MUST be named, or the difference is
      // unexplained and reads as a contradiction
      // A divergence must be EXPLAINED — either by how the data reached us, or by
      // an election where the source offered a choice. Unexplained, it reads as a
      // contradiction rather than a decision.
      if (l.governingLicence !== l.sourceLicence) {
        assert.ok(l.via || l.elected,
          `${l.layer}/${l.dataset}: licences differ with neither a delivery path nor an election`);
      }
    }
  }
});

test('footprints are governed by ODbL whatever their source licence says', async () => {
  const { allWardRecords } = await import('../../src/scripts/standards/ward-record.ts');
  for (const r of allWardRecords()) {
    const fp = r.provenance.layers.filter((l) => l.layer === 'building footprints');
    assert.ok(fp.length >= 3, 'three footprint sources per ward');
    for (const l of fp) {
      // THE BUG THIS FIXES: the table showed Microsoft's CDLA-Permissive-2.0,
      // which carries no share-alike, for footprints that arrive inside the
      // Overture buildings theme and are therefore ODbL to anyone reusing them.
      assert.equal(l.governingLicence, 'ODbL-1.0', `${l.dataset} footprints must be governed by ODbL`);
      assert.match(l.via, /Overture/);
    }
    const ms = fp.find((l) => /Microsoft/.test(l.dataset));
    assert.equal(ms.sourceLicence, 'CDLA-Permissive-2.0', 'the source licence is still reported accurately');
  }
});

test('heights are taken direct, but we elect ODbL from the dual licence, so ODbL governs them', async () => {
  const { allWardRecords } = await import('../../src/scripts/standards/ward-record.ts');
  for (const r of allWardRecords()) {
    const h = r.provenance.layers.find((l) => l.layer === 'building heights');
    // the same publisher supplies our footprints AND our heights by different
    // routes; keying licence by dataset alone forced one answer onto both
    assert.equal(h.dataset, 'Google Open Buildings');
    // Google is DUAL-licensed; heights are taken direct and we elect ODbL (founder, 6 Dec 2026)
    assert.equal(h.governingLicence, 'ODbL-1.0');
    assert.match(h.sourceLicence, /CC-BY-4\.0 OR ODbL-1\.0/, 'the dual licence must be stated at source');
    assert.ok(!h.via, 'taken direct, so no delivery path to name');
    assert.ok(h.elected, 'a choice was made from the dual licence — say so');
  }
});

test('the settled ODbL position replaced the stale "question is open" note', async () => {
  const { LICENCES } = await import('../../src/scripts/standards/ward-record.ts');
  const osm = LICENCES['OpenStreetMap'].note;
  assert.ok(!/question for streamed geometry is open/i.test(osm), 'the note must not still call it open');
  assert.match(osm, /SETTLED|stricter/i);
});
