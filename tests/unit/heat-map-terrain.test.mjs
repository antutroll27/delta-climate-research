import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  terrainAt, terrainDrawAt, terrainLabel, asTerrainField,
  TERRAIN_N, TERRAIN_EXAGGERATION,
} from '../../src/scripts/climate-engine/terrain.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WARDS = ['ballygunge', 'barrackpore', 'baruipur'];

const fields = Object.fromEntries(await Promise.all(WARDS.map(async w => [
  w, JSON.parse(await readFile(join(ROOT, `public/heat-map/data/${w}-terrain.json`), 'utf8')),
])));

test('every ward ships a well-formed field', () => {
  for (const w of WARDS) {
    const f = asTerrainField(fields[w]);
    assert.ok(f, `${w} failed to narrow to a field`);
    /* Re-pinned 2026-10-02: Ballygunge is an 1800 m window at 165 texels (fetch-terrain
       holds the TEXEL at 1400/128 m, not the count). The 1400 m wards keep TERRAIN_N. */
    const sizeM = w === 'ballygunge' ? 1800 : 1400;
    assert.equal(f.sizeM, sizeM);
    assert.equal(f.n, Math.round(sizeM / (1400 / TERRAIN_N)));
    assert.equal(f.h.length, f.n * f.n);
    assert.ok(f.h.every(Number.isFinite), `${w} has a non-finite texel`);
  }
});

test('terrain is honest about itself in band', () => {
  // Provenance travels WITH the data, not just in the docs — the rule every
  // other served artefact in this engine follows.
  for (const w of WARDS) {
    const d = fields[w];
    assert.ok(d.source && d.licence, `${w} lost its provenance`);
    assert.equal(d.confidence, 'indicative',
      `${w} claims better than indicative — two DEMs disagree by a quarter of this signal`);
    assert.match(d.crossCheck, /Copernicus/,
      `${w} lost the cross-check that establishes the uncertainty`);
    assert.match(d.note, /NOT used by the simulation/,
      `${w} lost the statement that keeps this out of the physics`);
  }
});

test('smoothing shrank the relief, and the artefact shows both numbers', () => {
  for (const w of WARDS) {
    const d = fields[w];
    assert.ok(d.smoothSpanM <= d.rawSpanM,
      `${w}: smoothing increased the span — the filter is broken`);
    assert.ok(d.rawSpanM > 3 && d.rawSpanM < 15, `${w}: implausible raw span ${d.rawSpanM}`);
  }
});

test('the exaggeration is applied exactly once and is always disclosed', () => {
  // An unlabelled exaggeration is a lie about slope. This pins that the label
  // carries the actual multiplier, so the two can never drift apart.
  const f = asTerrainField(fields.ballygunge);
  const raw = terrainAt(f, 120, -80);
  assert.equal(terrainDrawAt(f, 120, -80), TERRAIN_EXAGGERATION * raw);
  assert.ok(terrainLabel(f).includes(`×${TERRAIN_EXAGGERATION}`),
    'the label must state the multiplier actually used');
});

test('a missing artefact leaves the map flat, not broken', () => {
  // The swallow-to-empty posture every loader in this engine takes: a failed
  // fetch must give today's flat map, never a half-displaced one.
  assert.equal(terrainDrawAt(null, 0, 0), 0);
  assert.equal(terrainLabel(null), '');
  assert.equal(asTerrainField({ h: [1, 2, 3], n: 128, sizeM: 1400 }), null);
});

test('sampling stays inside the field for every point the scene can ask about', () => {
  // Roads and water are clipped to a box slightly larger than the ward window,
  // so the sampler is asked about points beyond the field's edge every frame.
  const f = asTerrainField(fields.barrackpore);
  for (const [x, y] of [[-760, -760], [760, 760], [0, 760], [-760, 0], [0, 0]]) {
    assert.ok(Number.isFinite(terrainAt(f, x, y)), `sample at ${x},${y} was not finite`);
  }
});

test('terrain never reaches the simulation', async () => {
  // The load-bearing separation. SimLayers carries albedo/veg/built/water and
  // must not gain a terrain channel: a 3-5 m elevation range has no thermal
  // meaning at ward scale, and this field is far too uncertain to sit beside a
  // published +/-3.0 K band.
  const types = await readFile(join(ROOT, 'src/scripts/climate-engine/types.ts'), 'utf8');
  assert.ok(!/terrain/i.test(types),
    'SimLayers or its neighbours gained a terrain reference — terrain is render-only');
  const raster = await readFile(join(ROOT, 'src/scripts/climate-engine/ward-raster.ts'), 'utf8');
  assert.ok(!/terrain/i.test(raster),
    'ward-raster.ts gained terrain — the built raster must stay footprint coverage only');
  const accuracy = await readFile(join(ROOT, 'src/scripts/climate-engine/accuracy.ts'), 'utf8');
  assert.ok(!/terrain/i.test(accuracy),
    'accuracy.ts mentions terrain — no published band may depend on an indicative layer');
});

test('terrain interpolation keeps its shapes: ramp, north-south axis, clamping, exaggeration, guard', () => {
  const ok = (c, m) => assert.ok(c, `terrain: ${m}`);

  // A 4×4 ramp rising west→east: interpolation must be monotonic and exact at nodes.
  const n = 4, sizeM = 400;
  const h = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) h.push(c);
  const f = { ward: 't', h, n, sizeM, rawSpanM: 3, smoothSpanM: 3, confidence: 'indicative', exaggeration: TERRAIN_EXAGGERATION };

  ok(Math.abs(terrainAt(f, -sizeM / 2, 0) - 0) < 1e-9, 'west edge should read the first column');
  /* The east edge lands at 2.999, not 3: `n - 1.001` deliberately holds the
     sample one thousandth inside the last cell so that x0 + 1 can never index
     past the array. A millimetre of height at the frame's rim is the correct
     price for never reading out of bounds. */
  ok(Math.abs(terrainAt(f, sizeM / 2, 0) - 3) < 0.01, 'east edge should read the last column');
  const mid = terrainAt(f, 0, 0);
  ok(mid > 1.4 && mid < 1.6, `centre of a 0..3 ramp should be ~1.5, got ${mid}`);
  ok(terrainAt(f, -100, 0) < terrainAt(f, 100, 0), 'the ramp must rise eastward');

  /* THE NORTH–SOUTH AXIS. This check did not exist, and its absence is why an
     inverted row order shipped: every probe above varies by COLUMN, so a
     north–south flip was invisible to the whole self-check.

     Row 0 is the window's NORTH edge (scripts/fetch-terrain.py walks terrarium
     tiles, whose y grows southward). So a field that rises with row number rises
     SOUTHWARD, and a northward sample must read a LOWER value. */
  const hRow = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { void c; hRow.push(r); }
  const fRow = { ...f, h: hRow };
  ok(Math.abs(terrainAt(fRow, 0, sizeM / 2) - 0) < 1e-9,
    'the NORTH edge must read row 0 — if this reads 3, terrainAt is mirrored and the '
    + 'ground will draw upside-down against the buildings standing on it');
  ok(Math.abs(terrainAt(fRow, 0, -sizeM / 2) - 3) < 0.01, 'the SOUTH edge must read the last row');
  ok(terrainAt(fRow, 0, 100) < terrainAt(fRow, 0, -100),
    'this field rises southward, so a northward sample must be lower');

  // Out of window clamps rather than throwing or returning NaN.
  for (const x of [-9999, 9999]) {
    const v = terrainAt(f, x, 0);
    ok(Number.isFinite(v), `out-of-window sample at ${x} must be finite, got ${v}`);
  }

  // Exaggeration applies once, and a missing field is flat — never broken.
  ok(terrainDrawAt(f, 0, 0) === TERRAIN_EXAGGERATION * mid, 'draw height must scale exactly once');
  ok(terrainDrawAt(null, 0, 0) === 0, 'a missing field must read flat, not NaN');
  ok(terrainLabel(null) === '', 'no field, no label');
  ok(terrainLabel(f).includes(`×${TERRAIN_EXAGGERATION}`), 'the label must state the multiplier');

  // The guard: malformed artefacts are rejected, not half-loaded.
  ok(asTerrainField(null) === null, 'null is not a field');
  ok(asTerrainField({ h: [1, 2], n: 4, sizeM: 400 }) === null, 'a short h array must be rejected');
  ok(asTerrainField({ h, n, sizeM })?.n === n, 'a well-formed artefact must load');

  // The artefact's own multiplier wins; an absent or nonsense one falls back to x4.
  const flat = asTerrainField({ h, n, sizeM, exaggeration: 1 });
  ok(flat !== null && terrainDrawAt(flat, 0, 0) === mid, 'an x1 artefact must draw unexaggerated');
  ok(flat !== null && terrainLabel(flat).includes('1:1'), 'an x1 artefact must say 1:1');
  ok(asTerrainField({ h, n, sizeM, exaggeration: -2 })?.exaggeration === TERRAIN_EXAGGERATION,
    'a non-positive multiplier must fall back, not invert the ground');
});
