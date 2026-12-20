import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { selectPhase } from '../../src/scripts/climate-engine/phase-select.ts';
import {
  shiftAirPreservingVapour, wetBulbC, skyTemperatureC, dewpointC,
  solarElevationFactor, solarAzimuthDeg, solarElevationDeg, solarDayHours,
} from '../../src/scripts/climate-engine/sky.ts';
import { currentParams } from '../../src/scripts/climate-engine/heat-map-model.ts';
import { resolve } from '../../src/scripts/climate-engine/scope/resolve.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const P99 = 38.4;
const LIVE = { tAir: 30, rh: 96, wind: 3, cloud: 20, feels: 40 };
/* The scope constants the physics now takes as a parameter — read from the shipped
   registry, not re-typed here, so a drifted registry fails these tests too. */
const CLIMATE = resolve('in/kolkata/ballygunge').climate;

test('an unrecognised button changes nothing — the blind cast is gone', () => {
  // The handler used to do `p as 'peak' | 'night'` on a raw dataset string, so a
  // typo'd or renamed data-p flowed straight into the physics with no error.
  for (const bad of ['retained', '', 'Peak', 'undefined', 'now ']) {
    assert.equal(selectPhase(bad, P99), null, `"${bad}" must select nothing`);
  }
});

/** Source with comments removed, so a tripwire greps CODE and not prose. */
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

test('no cast survives in the app, and the phase union stays binary', async () => {
  const app = await readFile(join(ROOT, 'src/scripts/climate-engine/heat-map-app.ts'), 'utf8');
  // Comments are stripped first: the handler's comment deliberately NAMES the
  // cast it replaced, and a tripwire that fires on its own explanation would be
  // deleted rather than heeded.
  assert.ok(!/as\s*'peak'\s*\|\s*'night'/.test(stripComments(app)),
    'a phase cast reappeared in heat-map-app.ts — route it through selectPhase instead');

  // Widening `phase` to a third value would mean edits at FIVE consumers to say
  // one thing: the ACCURACY lookup, bandLabel, the DC-URS day/night split, the
  // Compare deep-link, and the phase label. Heatwave deliberately rides peak.
  const model = await readFile(join(ROOT, 'src/scripts/climate-engine/heat-map-model.ts'), 'utf8');
  assert.match(model, /phase: 'peak' \| 'night'/,
    'ScenarioState.phase widened — heatwave is a forcing override, not a phase');
  const accuracy = await readFile(join(ROOT, 'src/scripts/climate-engine/accuracy.ts'), 'utf8');
  assert.match(accuracy, /Record<'peak' \| 'night'/,
    'ACCURACY widened — a new phase needs its own measured band, not a borrowed one');
});

test('live mode and a forced temperature are never both on', () => {
  for (const id of ['now', 'peak', 'night', 'heatwave']) {
    const sel = selectPhase(id, P99);
    assert.ok(sel, id);
    assert.ok(!(sel.sunNow !== null && sel.heatTairC !== null),
      `${id} claims to be "now" AND to force a temperature that is not now`);
    assert.ok(sel.phase === 'peak' || sel.phase === 'night', `${id} widened the union`);
  }
});

test('heatwave is inert when its data failed to load', () => {
  assert.equal(selectPhase('heatwave', null), null);
  assert.deepEqual(selectPhase('peak', null), { phase: 'peak', sunNow: null, heatTairC: null });
});

test('the override moves the air and nothing else', () => {
  const iv = { trees: 0, roof: 0, parks: 0, facades: 0 };
  const plain = currentParams({ live: LIVE, phase: 'peak', path: '2025', climate: CLIMATE, iv });
  const heat = currentParams({ live: LIVE, phase: 'peak', path: '2025', climate: CLIMATE, iv, heatTairC: P99 });
  assert.equal(heat.tAir, P99);
  assert.equal(heat.sun, plain.sun, 'sun changed');
  assert.equal(heat.wind, plain.wind, 'wind changed');
  assert.equal(heat.Q, plain.Q, 'anthropogenic heat changed');
  assert.equal(heat.store, plain.store, 'storage changed');
});

test('the warming pathway composes on top of the override', () => {
  // If the override replaced the whole expression instead of the observation,
  // #segPath would silently do nothing whenever heatwave was on.
  const iv = { trees: 0, roof: 0, parks: 0, facades: 0 };
  const hot = currentParams({ live: LIVE, phase: 'peak', path: 'ssp585', climate: CLIMATE, iv, heatTairC: P99 });
  assert.equal(hot.tAir, P99 + CLIMATE.pathDelta.ssp585);
});

test('the heatwave atmosphere is one that can actually exist', () => {
  // 35 °C wet-bulb is the limit of human thermoregulation and has never been
  // recorded. Holding RELATIVE humidity while adding 8 K produces 37.9 °C on a
  // muggy Kolkata day — the model would then faithfully simulate an impossible
  // world. Preserving vapour pressure is what keeps the scenario severe but real.
  for (const [t, rh] of [[30, 96], [32.5, 76], [31.4, 60], [28, 88], [35, 40]]) {
    const shifted = shiftAirPreservingVapour(t, rh, P99);
    assert.ok(shifted < rh, `warming ${t}→${P99} should lower RH, got ${shifted.toFixed(0)}%`);
    const wb = wetBulbC(P99, shifted);
    assert.ok(wb < 35, `wet-bulb ${wb.toFixed(1)} °C at ${t}/${rh} — past survivability`);
  }
  assert.ok(wetBulbC(P99, 96) > 35, 'the RH-preserving alternative should be demonstrably impossible');
});

test('the served percentile artefact is sourced and ordered', async () => {
  const d = JSON.parse(await readFile(
    join(ROOT, 'public/heat-map/data/heatwave-percentiles.json'), 'utf8'));
  assert.ok(d.source && d.licence, 'provenance travels with the data, not just the UI');
  assert.equal(d.method, 'linear', 'percentile method must be recorded — it moves p99');
  const t = d.tmaxC;
  assert.ok(t.p50 < t.p95 && t.p95 < t.p99 && t.p99 <= t.max, 'percentiles out of order');
  assert.ok(t.p99 > 35 && t.p99 < 45, `p99 ${t.p99} °C is not a plausible Kolkata heatwave`);
  assert.ok(d.rows.usable / d.rows.total > 0.99, 'too much of the record was discarded');
});

test('phase selection keeps the invariants the UI depends on', () => {
  const ok = (c, m) => assert.ok(c, `phase-select: ${m}`);

  for (const id of ['now', 'peak', 'night', 'heatwave']) {
    const sel = selectPhase(id, P99);
    ok(sel !== null, `${id} should select something`);
    ok(sel.phase === 'peak' || sel.phase === 'night', `${id} widened the phase union`);
    /* Live mode and a forced air temperature are different questions; answering
       both at once would show "now" over a temperature that is not now. */
    ok(!(sel.sunNow !== null && sel.heatTairC !== null), `${id} set both sunNow and heatTairC`);
  }
  ok(selectPhase('heatwave', P99).phase === 'peak', 'heatwave must ride peak physics');
  ok(selectPhase('heatwave', null) === null, 'heatwave without data must be inert');
  for (const bad of ['retained', '', 'Peak', 'undefined']) {
    ok(selectPhase(bad, P99) === null, `unknown id ${bad} should change nothing`);
  }
});

test('sky temperature, dewpoint and solar geometry hold their invariants', () => {
  const ok = (c, m) => assert.ok(c, `sky: ${m}`);
  // sky is always colder than air, never warmer
  for (const [t, r] of [[28, 80], [32, 60], [20, 40], [35, 95]]) {
    ok(skyTemperatureC(t, r) < t, `T_sky >= T_air at ${t}/${r}`);
  }
  // humidity raises it — the whole point of the change
  ok(skyTemperatureC(28, 80) > skyTemperatureC(28, 30), 'humidity did not raise T_sky');
  // cloud raises it toward air temperature
  ok(skyTemperatureC(28, 80, 1) > skyTemperatureC(28, 80, 0), 'cloud did not raise T_sky');
  // Kolkata night conditions land 19–21 °C, not the old 11
  const night = skyTemperatureC(28, 80);
  ok(night > 19 && night < 21, `T_sky at 28/80 = ${night.toFixed(1)}, expected 19–21`);
  // dewpoint sanity: 28 °C at 80 % RH is ~24.2 °C
  const dp = dewpointC(28, 80);
  ok(dp > 23.5 && dp < 25, `dewpoint at 28/80 = ${dp.toFixed(1)}, expected ~24.2`);
  ok(dewpointC(28, 100) > 27.9, 'dewpoint at saturation should equal air temperature');

  /* Heatwave forcing: today's air mass, warmed — and never an impossible one.
     The envelope spans the muggiest live reading the wards produce (96 % RH) to
     a dry pre-monsoon afternoon, all taken to the 74-year p99 of 38.4 °C. */
  const HEAT_P99 = 38.4;
  for (const [t, r] of [[30, 96], [32.5, 76], [31.4, 60], [28, 88], [35, 40]]) {
    const shifted = shiftAirPreservingVapour(t, r, HEAT_P99);
    ok(shifted < r, `warming ${t}→${HEAT_P99} should LOWER relative humidity, got ${shifted.toFixed(0)}%`);
    const wb = wetBulbC(HEAT_P99, shifted);
    ok(wb < 35, `heatwave wet-bulb ${wb.toFixed(1)} at ${t}/${r} — past human survivability`);
  }
  // …and holding the ratio instead is exactly what breaks it, which is why we do not.
  ok(wetBulbC(HEAT_P99, 96) > 35, 'the RH-preserving alternative should be demonstrably impossible');
  // vapour is conserved: shifting to the same temperature changes nothing
  ok(Math.abs(shiftAirPreservingVapour(31, 70, 31) - 70) < 1e-9, 'no-op shift must be exact');

  // solar geometry: sun is down at night, near-overhead at Kolkata midsummer noon
  ok(solarElevationFactor(1, 180) === 0, 'sun should be below horizon at 01:00');
  // --- solar azimuth -------------------------------------------------------
  const near = (a, b, tol, m) =>
    ok(Math.abs(((a - b + 540) % 360) - 180) <= tol, `${m} (got ${a.toFixed(1)}, want ~${b})`);
  // Winter noon at Kolkata: declination is negative, well south of the latitude,
  // so the sun is due south.
  near(solarAzimuthDeg(12, 355), 180, 1.5, 'winter noon should be due south');
  // June solstice noon: declination 23.4 N EXCEEDS lat 22.55, so the sun stands
  // north of overhead. This is the case a hemisphere shortcut gets wrong.
  near(solarAzimuthDeg(12, 172), 0, 3, 'tropical summer noon should be north of overhead');
  // Morning is east of the meridian, afternoon west — the sign of the hour angle.
  ok(solarAzimuthDeg(8, 80) < 180, 'morning sun should be in the eastern half');
  ok(solarAzimuthDeg(16, 80) > 180, 'afternoon sun should be in the western half');
  // Symmetry about solar noon: equal hours either side mirror across the meridian.
  near(solarAzimuthDeg(9, 200) + solarAzimuthDeg(15, 200), 360, 0.5,
    'azimuths either side of noon should mirror');
  ok(solarAzimuthDeg(6, 80) >= 0 && solarAzimuthDeg(18, 80) <= 360, 'azimuth out of range');
  // --- elevation in degrees, and the day's endpoints ------------------------
  ok(Math.abs(solarElevationDeg(12, 355) - 44.0) < 2.0, 'Kolkata winter noon elevation ~44 deg');
  ok(solarElevationDeg(2, 180) < 0, 'sun should be below the horizon at 02:00');
  const jun = solarDayHours(172), dec = solarDayHours(355);
  ok(jun !== null && dec !== null, 'Kolkata has no polar day or night');
  if (jun && dec) {
    const len = (d) => d.sunset - d.sunrise;
    ok(len(jun) > 13.0, `June day should exceed 13 h, got ${len(jun).toFixed(2)}`);
    ok(len(dec) < 11.2, `December day should be under 11.2 h, got ${len(dec).toFixed(2)}`);
    ok(len(jun) > len(dec), 'June day must be longer than December');
    ok(Math.abs((jun.sunrise + jun.sunset) / 2 - 12) < 1e-9, 'noon must bisect the day');
  }
  const eq = solarDayHours(80);
  ok(eq !== null && Math.abs((eq.sunset - eq.sunrise) - 12) < 0.15, 'equinox day should be ~12 h');
  // A latitude that DOES go polar must say so rather than inventing a sunrise.
  ok(solarDayHours(172, 80) === null, 'polar day must return null, not a fake crossing');


  ok(solarElevationFactor(23, 180) === 0, 'sun should be below horizon at 23:00');
  const noonJun = solarElevationFactor(12, 172);       // solstice; lat 22.55 ~= tropic
  ok(noonJun > 0.99, `midsummer noon factor ${noonJun.toFixed(3)}, expected ~1`);
  // equinox 07:00 -> cos(22.55°)·cos(−75°) ≈ 0.239, i.e. a quarter of overhead sun
  const dawn = solarElevationFactor(7, 80);
  ok(dawn > 0.20 && dawn < 0.28, `equinox 07:00 factor ${dawn.toFixed(3)}, expected ~0.24`);
  ok(solarElevationFactor(12, 355) > solarElevationFactor(7, 355), 'noon must exceed morning');
});
