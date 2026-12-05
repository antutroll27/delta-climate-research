// Bengaluru's `veg` in cities.ts is the measured Sentinel-2 FVC of the exported surface raster
// (surface-meta.json `fvc_mean`), to three places — the same rule Amsterdam holds in
// amsterdam-artefacts.test.mjs. The three rows once all carried 0.344, a Kolkata end-member value.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wardsOfCity } from '../../src/data/cities.ts';

const meta = JSON.parse(readFileSync('public/heat-map/data/surface-meta.json', 'utf8')).wards;

test('Bengaluru wards: veg is the measured fvc_mean to three places, per ward', () => {
  const wards = wardsOfCity('bengaluru');
  assert.deepEqual(wards.map((w) => w.id), ['indiranagar', 'mg-road', 'whitefield']);
  for (const w of wards) {
    const row = meta[w.id];
    assert.equal(row.level, 'measured', `${w.id} surface is measured`);
    assert.equal(typeof row.fvc_mean, 'number', `${w.id} has an fvc_mean`);
    assert.equal(w.veg, Math.round(row.fvc_mean * 1000) / 1000, `${w.id}: veg is its own fvc_mean to three places`);
  }
});

test('Bengaluru wards: veg is no longer one shared value', () => {
  const vegs = wardsOfCity('bengaluru').map((w) => w.veg);
  assert.equal(new Set(vegs).size, vegs.length, `veg values ${vegs.join(' / ')} must differ per ward`);
  assert.ok(!vegs.includes(0.344), '0.344 is Kolkata\'s end-member mean, not a Bengaluru ward measurement');
});
