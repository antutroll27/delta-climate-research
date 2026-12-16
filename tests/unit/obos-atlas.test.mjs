import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PUBLIC_AREA_KEYS } from "../../src/scripts/climate-engine/scope/registry.ts";
import { filterRoofs, solarCoordinates } from '../../src/scripts/climate-engine/v2/atlas.ts';
import { roofRows } from '../../src/scripts/climate-engine/pv-file.ts';

test('atlas respects the ranked scope, inclusive thresholds and source data', () => {
  const pv = { kwp: [500, 100, 99, 101, 150], loss: [0, .05, 0, .06, .03] };
  const scope = Object.freeze([4, 3, 2, 1]);
  assert.deepEqual(filterRoofs(pv, scope, 100, .05), [4, 1]);
  assert.deepEqual(filterRoofs(pv, scope, 200, 1), []);
});

test('unscored polygons differ from zero yield and saturated roof colours', () => {
  const pv = { kwh: [0, 700000, 50000, 500000], loss: [0, 0, .125, .3] };
  assert.deepEqual([...solarCoordinates(pv, [0, 2, 3])], [0, 0, -1, -1, .5, .5, 1, 1]);
});

const dir = 'public/heat-map/data';
for (const name of readdirSync(dir).filter(n => /^pv-.*\.json$/.test(n))) {
  test('atlas roof coordinates and filters for ' + name, () => {
    const pv = JSON.parse(readFileSync(dir + '/' + name, 'utf8'));
    const rows = roofRows(pv, [...pv.kwh.keys()]);
    const uv = solarCoordinates(pv, rows);
    assert.equal(uv.length, pv.kwh.length * 2);
    assert.ok(uv.every(v => v === -1 || (v >= 0 && v <= 1)));
    assert.equal(uv.filter(v => v === -1).length, 2 * (pv.kwh.length - rows.length));
    assert.deepEqual(filterRoofs(pv, rows, 0, 1), rows);
    if (pv.ward === 'hitec-madhapur') assert.equal(filterRoofs(pv, rows, 100, .05).length, 65);
  });
}

test('every public area ships one Atlas switch and the two map views, scoped to area routes', () => {
  for (const key of PUBLIC_AREA_KEYS) {
    const html = readFileSync(`dist/heat-map/${key}/index.html`, 'utf8');
    assert.match(html, /<main [^>]*data-atlas="on"/, key);
    assert.equal(html.match(/<button [^>]*data-atlas-switch/g)?.length, 1, key);
    if (html.includes('id="mlmap"')) {
      for (const view of ['relief', 'iso']) {
        assert.equal(html.split(`data-atlas-view="${view}"`).length, 2, key);
      }
    }
  }
  for (const page of ['brief', 'compare']) {
    assert.doesNotMatch(readFileSync(`dist/heat-map/${page}/index.html`, 'utf8'), /data-atlas-switch/);
  }
});
