import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Shape, Vector2 } from 'three';
import { roofParts, roofRegistry, steppedRoof } from '../../src/scripts/climate-engine/explore/roof-parts.ts';

for (const [area, count] of Object.entries({
  'hitec-madhapur': 4, 'financial-district': 2, 'hussain-sagar': 2, ballygunge: 1,
})) {
  test(area + ' keeps estimated tiers opt-in, aligned and selectable', () => {
    const rows = JSON.parse(readFileSync('public/heat-map/data/' + area + '.json', 'utf8')).b;
    const before = JSON.stringify(rows);
    assert.equal(roofParts(area, rows, false).size, 0);
    const parts = roofParts(area, rows, true);
    assert.equal(parts.size, count);
    const registry = roofRegistry(rows, parts);
    for (const [i, profile] of parts) {
      const stale = rows.slice();
      stale[i] = rows[i].slice();
      stale[i][1] += 0.1;
      assert.equal(roofParts(area, stale, true).has(i), false);
      const points = [];
      for (let j = 1; j < rows[i].length; j += 2) points.push(new Vector2(rows[i][j], -rows[i][j + 1]));
      const volumes = steppedRoof(new Shape(points), profile);
      const picks = registry.filter(r => r.idx === i);
      assert.equal(picks.length, profile.cores.length + 1);
      assert.ok(picks.every(r => r.stepped === true), 'every part of a stepped roof is marked, so the card can tell the podium from the building');
      assert.equal(volumes.length, picks.length);
      for (const [k, { mesh, top }] of volumes.entries()) {
        mesh.computeBoundingBox();
        assert.ok(mesh.attributes.position.count > 0);
        assert.ok(Math.abs(mesh.boundingBox.min.z - (picks[k].bottom ?? 0)) < 0.001);
        assert.ok(Math.abs(mesh.boundingBox.max.z - top) < 0.001);
        assert.equal(top, picks[k].h);
        mesh.dispose();
      }
    }
    assert.ok(registry.filter(r => !parts.has(r.idx)).every(r => r.stepped === undefined), 'a building without a profile is never marked');
    assert.equal(JSON.stringify(rows), before);
  });
}
