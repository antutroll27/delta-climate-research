import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path) => readFile(join(ROOT, path), 'utf8');

const {
  SKY_ENVIRONMENTS,
  dayOfYearUtc,
  imageBasedLightingAllowed,
  maplibreSky,
  representativeSolarHour,
  SKY_ELEVATION_STEP_DEG,
  skyElevationStep,
  skyEnvironment,
  sunLighting,
  sunPlacement,
} = await import('../../src/scripts/climate-engine/explore/sun-lighting.ts');

const { solarAzimuthDeg, solarElevationDeg } = await import('../../src/scripts/climate-engine/sky.ts');

const KOLKATA_LAT = 22.55;
/** Late August — the doy the founder's screenshots were taken on. */
const DOY = 241;
const DEG = 180 / Math.PI;

/** Recover a bearing and a height FROM the vector, by the inverse of how it was built. */
function readBack(sun) {
  return {
    azimuthDeg: ((Math.atan2(sun.x, sun.z) * DEG) % 360 + 360) % 360,
    elevationDeg: Math.asin(Math.min(1, Math.max(-1, sun.y))) * DEG,
  };
}

/**
 * THE ONE ASSERTION THIS WHOLE TASK EXISTS FOR.
 *
 * Not "the key light moved" — thirteen guards in this repo have been caught
 * comparing a value against a copy of itself, and "it differs from (0.4, 1, 0.35)"
 * is exactly that shape of nothing. The vector is BUILT with sin/cos of the two
 * angles; it is read back here with atan2/asin and compared against `sky.ts`
 * called directly. A swapped sin/cos, a flipped sign, or an axis mix-up all
 * survive "it moved" and all die here.
 */
test('the sun vector reads back as the bearing and height sky.ts computes', () => {
  for (const hour of [7, 9, 11, 13, 15, 17]) {
    for (const doy of [15, 80, 172, 241, 355]) {
      const sun = sunPlacement(hour, doy, KOLKATA_LAT);
      const back = readBack(sun);
      const wantAz = solarAzimuthDeg(hour, doy, KOLKATA_LAT);
      const wantEl = solarElevationDeg(hour, doy, KOLKATA_LAT);
      if (wantEl <= 0) continue;                 // bearing is meaningless below the horizon
      const dAz = Math.abs(((back.azimuthDeg - wantAz + 540) % 360) - 180);
      assert.ok(dAz < 1e-6, `azimuth at ${hour}h doy ${doy}: ${back.azimuthDeg} vs ${wantAz}`);
      assert.ok(Math.abs(back.elevationDeg - wantEl) < 1e-6,
        `elevation at ${hour}h doy ${doy}: ${back.elevationDeg} vs ${wantEl}`);
      assert.ok(Math.abs(Math.hypot(sun.x, sun.y, sun.z) - 1) < 1e-9, 'must be a unit vector');
    }
  }
});

/**
 * THE FRAME IS EAST / UP / NORTH, and the reason it is asserted with named compass
 * words rather than with the same trigonometry the module uses.
 *
 * `relief-renderer.ts` maps a ward point (east, north, height) to the scene vector
 * (east, height, north). Writing (cos, ·, sin) instead of (sin, ·, cos) mirrors the
 * sun about the north-east diagonal — at Kolkata's 231° afternoon bearing that is a
 * 78° error, and a 78°-wrong sun still throws light across a city convincingly.
 */
test('scene axes are +x east, +y up, +z north', () => {
  // Kolkata, 13:00 late August: measured on the shipped console as 231 deg, 71 up.
  const afternoon = sunPlacement(13, DOY, KOLKATA_LAT);
  assert.ok(afternoon.azimuthDeg > 180 && afternoon.azimuthDeg < 270,
    `13:00 must be south-west, got ${afternoon.azimuthDeg}`);
  assert.ok(afternoon.x < 0, 'an afternoon sun is WEST of the ward, so scene x is negative');
  assert.ok(afternoon.z < 0, 'and SOUTH of it, so scene z is negative');
  assert.ok(afternoon.y > 0.9, 'and 71 deg up, so scene y is nearly one');

  // The mirror image, six hours earlier: east of the ward, so +x.
  const morning = sunPlacement(7, DOY, KOLKATA_LAT);
  assert.ok(morning.azimuthDeg > 45 && morning.azimuthDeg < 135,
    `07:00 must be east-ish, got ${morning.azimuthDeg}`);
  assert.ok(morning.x > 0, 'a morning sun is EAST of the ward, so scene x is positive');

  /* Kolkata is inside the tropics: for six weeks around the June solstice the noon
     sun stands NORTH of overhead. sky.ts is built to survive that and the frame has
     to as well, or the one season that matters most for heat lights from behind. */
  const solstice = sunPlacement(12, 172, KOLKATA_LAT);
  assert.ok(solstice.z > 0, 'midsummer noon at 22.55 N is north of overhead, so +z');
});

test('the retained-heat phase puts the sun below the horizon', () => {
  const night = sunPlacement(22, DOY, KOLKATA_LAT);
  assert.equal(night.up, false);
  assert.ok(night.elevationDeg < -20, `22:00 elevation ${night.elevationDeg}`);
  assert.ok(night.y < 0, 'below the horizon means a negative scene y');
});

/**
 * …AND THE SCENE DOES NOT GO BLACK THERE.
 *
 * Zeroing the key at night is the honest half; it is only correct if something
 * takes its place, because a console nobody can read is not a more truthful one.
 */
test('night kills the key light and raises the fill instead', () => {
  const nightEl = sunPlacement(22, DOY, KOLKATA_LAT).elevationDeg;
  const night = sunLighting(nightEl);
  const day = sunLighting(sunPlacement(13, DOY, KOLKATA_LAT).elevationDeg);

  assert.equal(night.keyFactor, 0, 'there is no sun at 22:00, so no key light');
  assert.equal(day.keyFactor, 1, 'a 71-deg sun is the full key');
  assert.ok(night.fillFactor > day.fillFactor, 'the hemisphere must take over');
  assert.ok(night.fillFactor >= 1.5 && night.fillFactor <= 1.6, `fill ${night.fillFactor}`);
  assert.ok(night.environmentIntensity > 0, 'image-based ambience survives the night');
  assert.ok(day.environmentIntensity > night.environmentIntensity, 'and is stronger by day');

  // civil twilight is neither noon nor midnight
  const dusk = sunLighting(0);
  assert.ok(dusk.keyFactor > 0 && dusk.keyFactor < 1, `horizon keyFactor ${dusk.keyFactor}`);
  assert.equal(sunLighting(-6).keyFactor, 0, 'below civil twilight the sun is gone');
  assert.ok(sunLighting(10).keyFactor === 1, 'extinction is spent by 10 deg');
});

/**
 * ONE RULE FOR WHICH HOUR THE INSTRUMENT IS DESCRIBING. This was inline in
 * `syncSunBearing`; the dial, the key light and the sky now share it, and the
 * source guard below is what keeps them sharing it.
 */
test('the representative hour is the two solved phases, or the live clock', () => {
  assert.equal(representativeSolarHour(null, 9.4, 'peak'), 13);
  assert.equal(representativeSolarHour(null, 9.4, 'night'), 22);
  assert.equal(representativeSolarHour(undefined, 9.4, 'night'), 22);
  assert.equal(representativeSolarHour(0, 9.4, 'peak'), 9.4, 'sunNow 0 is still Now, not absent');
  assert.equal(representativeSolarHour(0.83, 14.2, 'peak'), 14.2);
});

test('day of year is the calendar one, at both ends of it', () => {
  assert.equal(dayOfYearUtc(Date.UTC(2026, 0, 1, 12)), 1);
  assert.equal(dayOfYearUtc(Date.UTC(2026, 7, 29, 12)), 241);
  assert.equal(dayOfYearUtc(Date.UTC(2026, 11, 31, 12)), 365);
  assert.equal(dayOfYearUtc(Date.UTC(2024, 11, 31, 12)), 366, 'a leap year has a 366th');
});

/**
 * THE VISIBLE SKY, CHECKED AGAINST THE INSTALLED STYLE SPEC RATHER THAN THE DOCS.
 *
 * maplibre-gl's sky fragment shader reads three properties (measured on 4.7.1; the installed style spec re-checks it on every upgrade). The style spec
 * validates seven — the other four feed `terrainUniformValues` only, and this map
 * sets no terrain. This asserts both halves: the object validates, and it carries
 * nothing inert.
 */
test('the sky spec is one the installed maplibre-gl both accepts and draws', async () => {
  const spec = await import('@maplibre/maplibre-gl-style-spec');
  const value = maplibreSky(45, 0.2);
  const errors = spec.validate({ value, styleSpec: spec.v8, key: 'sky', valueSpec: spec.v8.sky, style: {} });
  assert.deepEqual(errors, [], `installed style spec rejected the sky: ${JSON.stringify(errors)}`);

  assert.deepEqual(Object.keys(value).sort(), ['horizon-color', 'sky-color', 'sky-horizon-blend']);
  for (const inert of ['fog-color', 'fog-ground-blend', 'horizon-fog-blend', 'atmosphere-blend']) {
    assert.ok(!(inert in value), `${inert} does nothing without terrain or a globe — do not set it`);
  }
});

const luma = (hex) => 0.2126 * parseInt(hex.slice(1, 3), 16)
  + 0.7152 * parseInt(hex.slice(3, 5), 16) + 0.0722 * parseInt(hex.slice(5, 7), 16);

test('the sky is coloured by the computed sun height', () => {
  const noon = maplibreSky(71, 0);
  const night = maplibreSky(-47, 0);
  assert.ok(luma(noon['sky-color']) > luma(night['sky-color']) * 2,
    'a 22:00 sky must be far darker than a 13:00 one');
  assert.ok(luma(noon['horizon-color']) > luma(noon['sky-color']),
    'the horizon is the bright end of the gradient, not the zenith');
  assert.ok(night['sky-horizon-blend'] > noon['sky-horizon-blend'],
    'a night horizon is a soft wash; a clear day one is a tighter band');

  // monotone in elevation — no band where dusk is brighter than noon
  let previous = -1;
  for (const elevation of [-40, -10, -6, 0, 6, 12, 30, 71]) {
    const l = luma(maplibreSky(elevation, 0)['sky-color']);
    assert.ok(l >= previous, `sky brightness dipped at ${elevation} deg`);
    previous = l;
  }
});

test('cloud desaturates the sky, and Clay gets a light one', () => {
  const clear = maplibreSky(71, 0);
  const overcast = maplibreSky(71, 1);
  assert.notEqual(clear['sky-color'], overcast['sky-color']);
  const chroma = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return Math.max(...c) - Math.min(...c);
  };
  assert.ok(chroma(overcast['sky-color']) < chroma(clear['sky-color']), 'cloud pulls it grey');

  const studio = maplibreSky(71, 0, 'studio');
  assert.ok(luma(studio['sky-color']) > luma(clear['sky-color']) * 2,
    'the Clay basemap is light; a violet night sky over it reads as a fault');
});

/**
 * THE SEALED PALETTE. The climate stripes' red is never sampled as an accent
 * anywhere in this project, and a sky is exactly where a dusk glow would sneak one
 * in. There is no dusk glow: the palette interpolates night to day and stops.
 */
test('no sky colour is a warm accent at any hour', () => {
  /* BOTH LOOKS AND BOTH SKIES OF CLOUD. This loop used to call the three-argument
     form only, which was the classic sky — so when the editorial look's paper sky
     arrived behind a fourth argument, its paper-warm horizon (#ebe9e3, red above
     blue) passed a test that never asked for it. The default IS the shipped look,
     so the bare call now draws the paper sky, and `classic` is asked for by name. */
  let checked = 0;
  for (const classic of [false, true]) {
    for (const cloud of [0, 1]) {
      for (const elevation of [-47, -20, -6, -2, 0, 3, 8, 20, 45, 71]) {
        for (const environment of ['dark', 'studio']) {
          for (const key of ['sky-color', 'horizon-color']) {
            const hex = maplibreSky(elevation, cloud, environment, classic)[key];
            const [r, , b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
            assert.ok(b >= r, `${classic ? 'classic' : 'editorial'} ${environment} ${key} at ${elevation} deg, cloud ${cloud}, is warm: ${hex}`);
            checked += 1;
          }
        }
      }
    }
  }
  assert.equal(checked, 160, 'the sweep shrank, so it is no longer checking every sky');
  // The two looks' Clay skies must actually differ, or `classic` is not being honoured.
  assert.notEqual(maplibreSky(71, 0, 'studio', false)['horizon-color'], maplibreSky(71, 0, 'studio', true)['horizon-color']);
});

test('the day dome is the one with no sun in it', () => {
  assert.ok(SKY_ENVIRONMENTS.day.peakOverMean < 5,
    'the day dome must have no baked sun disc to fight — measured max/mean');
  assert.ok(SKY_ENVIRONMENTS.night.peakOverMean < 60,
    'and the night dome no moon: the clear-night alternatives measured 141 to 2876');
  assert.equal(skyEnvironment(71).slug, SKY_ENVIRONMENTS.day.slug);
  assert.equal(skyEnvironment(-47).slug, SKY_ENVIRONMENTS.night.slug);
  assert.equal(skyEnvironment(-6.1).slug, SKY_ENVIRONMENTS.night.slug, 'civil twilight is the switch');
  assert.equal(skyEnvironment(-5.9).slug, SKY_ENVIRONMENTS.day.slug);
  for (const dome of [SKY_ENVIRONMENTS.day, SKY_ENVIRONMENTS.night]) {
    assert.match(dome.url, /^\/heat-map\/sky\/[a-z0-9_]+_1k\.hdr$/);
    assert.ok(dome.url.includes(dome.slug), 'the url must name the slug the provenance records');
  }
});

test('the vendored domes are in the repo, not on someone else’s CDN', async () => {
  const source = await read('src/scripts/climate-engine/explore/sun-lighting.ts');
  assert.doesNotMatch(source, /polyhaven\.(com|org)\/[^\s"']*\.hdr/,
    'a third-party CDN in the render path is a dependency we do not control');
  const { access } = await import('node:fs/promises');
  for (const dome of [SKY_ENVIRONMENTS.day, SKY_ENVIRONMENTS.night]) {
    await access(join(ROOT, 'public', dome.url.replace(/^\//, '')));
  }
});

test('image-based ambience is the top tier only, and never a requirement', () => {
  assert.equal(imageBasedLightingAllowed('full'), true);
  assert.equal(imageBasedLightingAllowed('balanced'), false, 'a coarse pointer lands here');
  assert.equal(imageBasedLightingAllowed('low'), false);
});

/**
 * THE TIER IS READ LATE, AND THE VALUE FORM WAS A MEASURED BUG.
 *
 * `runtimeTier` starts at 'balanced' and is promoted to 'full' inside
 * `initSimHost`, which runs from `resetSim` once the ward has loaded. The relief
 * renderer is built much earlier, straight off `capsReady`. Handed the VALUE, it
 * captured 'balanced' for the life of the session and never fetched a dome at all
 * — measured with a request listener: zero `.hdr` requests across a full boot and
 * a phase switch, on a machine that classifies as tier 2.
 *
 * A source-shape guard, because the alternative needs a WebGL context. It names
 * the exact regression: someone "simplifying" the thunk back to a value.
 */
test('the renderer reads the device tier late, not at construction', async () => {
  const contract = await read('src/scripts/climate-engine/explore/relief-contract.ts');
  assert.match(contract, /deviceTier:\s*\(\)\s*=>\s*ExploreDeviceTier/,
    'the option must be a thunk — caps resolve AFTER the renderer is built');
  const app = await read('src/scripts/climate-engine/heat-map-app.ts');
  assert.match(app, /deviceTier:\s*\(\)\s*=>\s*runtimeTier/,
    'passing runtimeTier by value freezes it at its pre-caps default of "balanced"');
  const relief = await read('src/scripts/climate-engine/explore/relief-renderer.ts');
  assert.match(relief, /imageBasedLightingAllowed\(this\.options\.deviceTier\(\)\)/,
    'and the renderer must CALL it, at the moment it wants to know');
});

/**
 * THE SKY STANDS STILL BETWEEN FRAMES (2026-10-13).
 *
 * `syncSky` runs on every MapLibre `render`, and its guard compares the produced
 * spec with the last one applied. In "Now" the elevation comes off the clock in
 * milliseconds and `sky-horizon-blend` is a float of it, so between -8° and +12°
 * no two frames ever produced the same spec: `setSky` ran on every render, asked
 * for the next one, and the map never idled through any dawn or dusk.
 *
 * The first test walks the page's own pipeline — clock -> solar hour -> placement
 * -> stepped height -> spec — across five seconds of a Kolkata dawn at 60 frames
 * a second. It is run both ways on purpose: unstepped it must produce a new spec
 * on every frame, or the test would pass against the bug it is named for.
 */
const KOLKATA_LON = 88.3659;
/** heat-map-app's `wardSolarHour`, restated: local SOLAR time from a UTC instant. */
const solarHourAt = (ms) => ((((ms / 3_600_000) % 24) + KOLKATA_LON / 15) % 24 + 24) % 24;
const elevationAt = (ms) =>
  sunPlacement(solarHourAt(ms), dayOfYearUtc(ms), KOLKATA_LAT).elevationDeg;

test('five seconds of dawn ask for at most two skies, not three hundred', () => {
  const dawn = Date.UTC(2026, 9, 12, 0, 30);            // 06:00 IST, sun ~2.7° up
  const at = elevationAt(dawn);
  assert.ok(at > -8 && at < 12, `the instant must sit on the twilight ramp; elevation was ${at}`);

  const stepped = new Set(), raw = new Set();
  let frames = 0;
  for (let ms = dawn; ms < dawn + 5000; ms += 1000 / 60) {
    frames++;
    const elevation = elevationAt(ms);
    stepped.add(JSON.stringify(maplibreSky(skyElevationStep(elevation), 0.2)));
    raw.add(JSON.stringify(maplibreSky(elevation, 0.2)));
  }
  assert.equal(raw.size, frames, 'unstepped, every frame is a new spec — that is the defect');
  assert.ok(stepped.size <= 2, `stepped, ${stepped.size} specs in ${frames} frames; the guard cannot hold`);
});

test('one millisecond never moves the sky, anywhere on the ramp', () => {
  let changes = 0, instants = 0;
  // the whole of an October dawn, sampled every 7 s, each compared with 1 ms later
  for (let ms = Date.UTC(2026, 9, 11, 23, 40); ms < Date.UTC(2026, 9, 12, 1, 15); ms += 7000) {
    instants++;
    const a = JSON.stringify(maplibreSky(skyElevationStep(elevationAt(ms)), 0));
    const b = JSON.stringify(maplibreSky(skyElevationStep(elevationAt(ms + 1)), 0));
    if (a !== b) changes++;
  }
  // a step boundary can fall inside a sampled millisecond; a loop is every one of them
  assert.ok(changes <= 1, `${changes} of ${instants} millisecond steps changed the sky`);
});

/**
 * …AND THE STEP IS TOO SMALL TO SEE. The numbers quoted beside
 * `SKY_ELEVATION_STEP_DEG`, re-measured here so the comment cannot outlive them:
 * across the ramp, in every palette and at every cloud cover, one step moves no
 * 8-bit channel by more than one level. A coarser constant fails this before it
 * reaches a screen.
 */
test('one step of sky is at most one 8-bit level, in every palette', () => {
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const perDegree = Math.round(1 / SKY_ELEVATION_STEP_DEG);
  let worstChannel = 0, worstBlend = 0;
  for (const [environment, classic] of [['dark', false], ['studio', false], ['studio', true]]) {
    for (const cloud of [0, 0.2, 0.5, 1]) {
      let previous = null;
      for (let k = -9 * perDegree; k <= 13 * perDegree; k++) {
        const sky = maplibreSky(skyElevationStep(k / perDegree), cloud, environment, classic);
        if (previous) {
          const now = [...channels(sky['sky-color']), ...channels(sky['horizon-color'])];
          const was = [...channels(previous['sky-color']), ...channels(previous['horizon-color'])];
          for (let i = 0; i < 6; i++) worstChannel = Math.max(worstChannel, Math.abs(now[i] - was[i]));
          worstBlend = Math.max(worstBlend,
            Math.abs(sky['sky-horizon-blend'] - previous['sky-horizon-blend']));
        }
        previous = sky;
      }
    }
  }
  assert.ok(worstChannel <= 1, `a step moved a colour channel by ${worstChannel}/255`);
  assert.ok(worstBlend < 0.003, `a step moved the horizon blend by ${worstBlend}`);
});

test('the stepped height is the nearest step, and noon and night are untouched', () => {
  assert.equal(skyElevationStep(2.6549), 2.7);
  assert.equal(skyElevationStep(-4.214), -4.2);
  assert.equal(skyElevationStep(0.04), 0);
  assert.ok(Math.abs(skyElevationStep(71.337) - 71.337) <= SKY_ELEVATION_STEP_DEG / 2 + 1e-12);
  // off the ramp the sky was already constant; stepping must not have moved it
  assert.deepEqual(maplibreSky(skyElevationStep(71.337), 0.2), maplibreSky(71.337, 0.2));
  assert.deepEqual(maplibreSky(skyElevationStep(-47.21), 0.2), maplibreSky(-47.21, 0.2));
});

/** The wiring: the page's `syncSky` must ask for the sky THROUGH the step. */
test('heat-map-app asks for the sky at the stepped height', async () => {
  const app = await read('src/scripts/climate-engine/heat-map-app.ts');
  assert.match(app, /maplibreSky\(\s*skyElevationStep\(sceneSun\(\)\.placement\.elevationDeg\),/,
    'an unstepped elevation here is a new spec every frame, and setSky on every render');
  const calls = app.match(/\bmaplibreSky\(/g) ?? [];
  assert.equal(calls.length, 1, `maplibreSky is called ${calls.length} times; each one needs the step`);
});

/**
 * ONE COMPUTATION FEEDS THE DIAL, THE LIGHT AND THE SKY.
 *
 * This is the defect the task was opened for, stated structurally: the console
 * reported the sun's bearing on its compass and lit the city from a constant. A
 * second `sunPlacement(` call in this file would be a second answer to one
 * question, which is how the first one drifted.
 */
test('heat-map-app computes the sun exactly once', async () => {
  const app = await read('src/scripts/climate-engine/heat-map-app.ts');
  const calls = app.match(/\bsunPlacement\(/g) ?? [];
  assert.equal(calls.length, 1, `sunPlacement is called ${calls.length} times; the dial, the key light and the sky must share one`);
  assert.match(app, /representativeSolarHour/, 'and the hour rule is the shared one, not a re-typed ternary');
  assert.doesNotMatch(app, /phase === 'night' \? 22 : 13/, 'the inline copy of the hour rule must be gone');
});

/**
 * TWO NAMED SUNS, ONE CALL SITE. A lighting preset changes the 3-D light, water and
 * sky and nothing that is printed: the compass dot and the Sun card read the thermal
 * sun (the real one in Now, the phase's sun otherwise, exactly as before presets
 * existed); the key light and the sky read the scene sun. The scene and the read-outs
 * differ only through a preset, and the preset is explicit in the code.
 */
test('read-outs take the thermal sun and the scene takes the scene sun', async () => {
  const app = await read('src/scripts/climate-engine/heat-map-app.ts');
  assert.doesNotMatch(app, /\bcurrentSun\b/, 'the unnamed shared sun is gone: say which sun you mean');
  const body = (name) => {
    const at = app.indexOf(`function ${name}(`);
    assert.ok(at > 0, `${name} exists`);
    let depth = 0, i = app.indexOf('{', app.indexOf(')', at));
    for (const start = i; i < app.length; i++) {
      if (app[i] === '{') depth++;
      if (app[i] === '}' && --depth === 0) return app.slice(start, i + 1);
    }
    throw new Error(`${name} never closes`);
  };
  assert.match(body('syncSunBearing'), /thermalSun\(\)/, 'the compass dot and the Sun card line read the real sun');
  assert.doesNotMatch(body('syncSunBearing'), /sceneSun|sceneMode|sceneHour/);
  assert.doesNotMatch(body('writeSunLine'), /sceneSun|sceneHour/, 'the printed sun line never reads a preset hour');
  assert.match(body('syncSky'), /sceneSun\(\)/, 'the visible sky follows the scene light');
  assert.match(app, /const lit = sceneSun\(\);[\s\S]{0,4000}sun: lit\.placement/, 'the 3-D key light follows the scene light');
  assert.match(body('sceneSun'), /sceneMode === 'auto'\) return thermalSun\(\)/, 'Auto IS the thermal sun, not a copy of it');
});

/**
 * THE HONESTY CONSTRAINT, MADE STRUCTURAL.
 *
 * The physics is 2-D. `sun` and `kRad` are ward-wide scalars and there is no shade
 * term, so a better sky cannot move the temperature field. This proves it the only
 * way that stays true after the next refactor: the solver cannot reach the sky.
 */
test('nothing in the solver can see the lighting', async () => {
  for (const path of [
    'src/scripts/climate-engine/heat-map-model.ts',
    'src/scripts/climate-engine/sim-ts.ts',
    'src/scripts/climate-engine/types.ts',
    'src/scripts/climate-engine/sim-worker.ts',
  ]) {
    const source = await read(path);
    assert.doesNotMatch(source, /sun-lighting|relief-renderer/,
      `${path} is on the solver path and must not import the renderer's lighting`);
  }
  /* IMPORTS ONLY. The docblock names `heat-map-model.ts` on purpose — it points the
     next reader at the solver so they stop looking here for one — so a bare
     substring match would fail on its own prose and prove nothing about the graph. */
  const lighting = await read('src/scripts/climate-engine/explore/sun-lighting.ts');
  const imports = [...lighting.matchAll(/^\s*import[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ['../sky', './runtime-budget'],
    'the lighting must reach neither the physics nor three.js — heat-map-app imports it statically');
  assert.match(lighting, /NONE OF THIS IS PHYSICS/,
    'the docblock must say so, where the next reader will be');
});
