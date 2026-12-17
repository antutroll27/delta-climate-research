import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewSky, sceneHour, sceneLight, sceneLights } from '../../src/scripts/climate-engine/explore/scene-light.ts';
import { maplibreSky, sunPlacement } from '../../src/scripts/climate-engine/explore/sun-lighting.ts';

test('lighting follows local sunrise and sunset across seasons and city latitudes', () => {
  for (const lat of [12.97, 17.42, 22.55, 52.37]) for (const doy of [1,80,172,266,355]) {
    const at = mode => sunPlacement(sceneHour(mode, 15.4, doy, lat), doy, lat);
    assert.equal(sceneHour('auto',15.4,doy,lat),15.4);
    assert.ok(!at('dawn').up && at('dawn').x > 0);
    assert.ok(at('morning').up && at('morning').x > 0);
    assert.ok(at('day').up && at('day').elevationDeg > at('morning').elevationDeg);
    assert.ok(at('evening').up && at('evening').x < 0);
    assert.ok(!at('night').up);
    assert.equal(sceneLight(at('night')).daylight,0);
    assert.ok(sceneLight(at('evening')).warmth > .8);
    for (const mode of sceneLights) {
      const {daylight,warmth} = sceneLight(at(mode));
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
