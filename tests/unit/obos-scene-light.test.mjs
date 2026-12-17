import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { previewSky, sceneHour, sceneLight, sceneLights, sunEdgeHours } from '../../src/scripts/climate-engine/explore/scene-light.ts';
import { solarDayHours } from '../../src/scripts/climate-engine/sky.ts';
import { maplibreSky, sunPlacement } from '../../src/scripts/climate-engine/explore/sun-lighting.ts';

test('lighting follows local sunrise and sunset across seasons and city latitudes', () => {
  for (const lat of [12.97, 17.42, 22.55, 52.37]) for (const doy of [1,80,172,266,355]) {
    const at = mode => sunPlacement(sceneHour(mode, 15.4, doy, lat), doy, lat);
    const lit = mode => sceneLight(at(mode), sunEdgeHours(sceneHour(mode, 15.4, doy, lat), doy, lat));
    assert.equal(sceneHour('auto',15.4,doy,lat),15.4);
    assert.ok(!at('dawn').up && at('dawn').x > 0);
    assert.ok(at('morning').up && at('morning').x > 0);
    assert.ok(at('day').up && at('day').elevationDeg > at('morning').elevationDeg);
    assert.ok(at('evening').up && at('evening').x < 0);
    assert.ok(!at('night').up);
    assert.equal(lit('night').daylight,0);
    assert.ok(lit('evening').warmth > .8);
    for (const mode of sceneLights) {
      const {daylight,warmth} = lit(mode);
      assert.ok(daylight >= 0 && daylight <= 1 && warmth >= 0 && warmth <= 1);
    }
  }
});

test('preview skies preserve automatic lighting and keep dawn and dusk distinct', () => {
  const sky = maplibreSky(25, .4);
  assert.equal(previewSky('auto',sky),sky);
  assert.notEqual(previewSky('dawn',sky)['horizon-color'], previewSky('evening',sky)['horizon-color']);
  assert.equal(sceneHour('morning',14,172,89),14);
});

const read = path => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');
const functionBody = (source, name) => {
  const at = source.indexOf(`function ${name}(`);
  assert.ok(at > 0, `${name} exists`);
  let depth = 0, i = source.indexOf('{', source.indexOf(')', at));
  for (const start = i; i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`${name} never closes`);
};

/** Temperatures must not move with a lighting preset: no preset hour may reach the heat model. */
test('no lighting preset hour reaches the heat model', async () => {
  const app = await read('src/scripts/climate-engine/heat-map-app.ts');
  // 1. The preset hour is produced in one place and only the scene sun consumes it.
  assert.equal((app.match(/\bsceneHour\(/g) ?? []).length, 1, 'sceneHour is called once');
  assert.ok(functionBody(app, 'sceneSun').includes('sceneHour('), 'and that call is inside sceneSun');
  // 2. Everything that feeds the solver, the scenario clock or a printed reading is blind to presets.
  for (const name of ['scenarioClock', 'wardSolarHour', 'thermalSun', 'thermalHour', 'refreshNowSun', 'syncSunBearing']) {
    assert.doesNotMatch(functionBody(app, name), /sceneMode|sceneSun|sceneHour|sceneSelect|previewLight/, `${name} must not read the lighting preset`);
  }
  // 3. The preset state is read only by the light, water and sky code and by its own control.
  const readers = ['syncSky', 'sceneSun', 'selectLight'];
  for (const name of readers) assert.match(functionBody(app, name), /scene(Mode|Hour)/, `${name} is an allowed reader`);
  const outside = readers.reduce((text, name) => text.replace(functionBody(app, name), ''), app);
  const hits = [...outside.matchAll(/\bsceneMode\b/g)].map(m => outside.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' '));
  for (const hit of hits) assert.match(hit, /let sceneMode|sceneMode === 'auto' \? ''|sceneMode !== 'auto'|Select\.value = sceneMode|sceneMode: SceneLight|scene.*Mode = mode/, `unexpected sceneMode reader: ${hit}`);
  // 4. The solver files cannot import the preset module, and the module reaches only the sky maths.
  for (const path of ['heat-map-model.ts', 'sim-ts.ts', 'types.ts', 'sim-worker.ts']) {
    assert.doesNotMatch(await read(`src/scripts/climate-engine/${path}`), /scene-light/, `${path} is on the solver path`);
  }
  const module = await read('src/scripts/climate-engine/explore/scene-light.ts');
  const imports = [...module.matchAll(/^\s*import[^;]*?from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['../sky.ts', './sun-lighting.ts']);
});

/** Warmth and window light follow the day's own sunrise and sunset, not the sun's absolute height. */
test('midday is neutral and lit-window free in every city and season; sunset is warm; night is dark', () => {
  const cities = { Amsterdam: 52.37, Kolkata: 22.55, Hyderabad: 17.42, Bengaluru: 12.97 };
  for (const [name, lat] of Object.entries(cities)) for (const [label, doy] of [['21 Dec', 355], ['21 Jun', 172], ['equinox', 80]]) {
    const where = `${name} ${label}`;
    const light = hour => sceneLight(sunPlacement(hour, doy, lat), sunEdgeHours(hour, doy, lat));
    const { sunrise, sunset } = solarDayHours(doy, lat);
    for (const hour of [12, 13]) {
      const noon = light(hour);
      assert.equal(noon.warmth, 0, `${where} at ${hour}h must be neutral`);
      assert.equal(noon.daylight, 1, `${where} at ${hour}h: no window glow in daylight`);
    }
    const dusk = light(sunset - 1);
    assert.ok(dusk.warmth > 0.5, `${where} an hour before sunset is warm (${dusk.warmth})`);
    assert.equal(dusk.daylight, 1, `${where} an hour before sunset has no window glow`);
    assert.ok(light(sunset - 0.55).warmth > 0.8, `${where} the Evening preset is golden`);
    for (const hour of [22.5, 0, 2]) assert.equal(light(hour).daylight, 0, `${where} at ${hour}h is night`);
    assert.ok(light(sunrise + 0.5).warmth > 0.5, `${where} just after sunrise is warm`);
    assert.equal(sceneLight(sunPlacement(13, doy, lat), sunEdgeHours(13, doy, lat)).daylight, 1);
  }
  // the old rule read the sun's height: Amsterdam's December noon is only ~14 degrees up
  assert.ok(sunPlacement(12, 355, 52.37).elevationDeg < 16);
});

test('the water and roof fixes are in the shaders as specified', async () => {
  const renderer = await read('src/scripts/climate-engine/explore/relief-renderer.ts');
  // neutral roofs are exactly the live .88 whenever the scene is in daylight
  assert.match(renderer, /uAtlas>3\.5\?mix\(\.46,\.88,uSceneLight\.x\)/);
  // golden light never reddens a heat or solar colour: the lamps take lampWarmth, zero while roofs carry a reading
  assert.match(renderer, /const lampWarmth = this\.visual\.atlas === undefined \|\| this\.visual\.atlas === 'neutral' \? warmth : 0;/);
  assert.doesNotMatch(renderer, /key\.color\.setRGB\([^;]*[^p]warmth/);
  // cloud transmission follows each weather reading, not only the sun
  assert.match(renderer, /this\.transmission\.value = this\.clouds\.sunFactor\(this\.visual\.live\)/);
  const water = await read('src/scripts/climate-engine/water-layer.ts');
  assert.match(water, /Number\.isFinite\(windSpeed\) \? windSpeed : 3/);
  assert.match(water, /Number\.isFinite\(windHeading\) \? windHeading : 0/);
});
