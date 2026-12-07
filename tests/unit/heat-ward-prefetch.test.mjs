import assert from 'node:assert/strict';
import test from 'node:test';
import { prefetchKeys, prefetchPlan, prefetchTargets, runPrefetch, shouldPrefetch, WARM_ALL_MAX_AREAS } from '../../src/scripts/climate-engine/ward-prefetch.ts';
import { areaKeysInCity } from '../../src/scripts/climate-engine/scope/registry.ts';
import { CITIES } from '../../src/data/cities.ts';

test('prefetch backs off for Save-Data and 2G, and runs otherwise', () => {
  assert.equal(shouldPrefetch(undefined), true);
  assert.equal(shouldPrefetch({ effectiveType: '4g' }), true);
  assert.equal(shouldPrefetch({ saveData: true, effectiveType: '4g' }), false);
  assert.equal(shouldPrefetch({ effectiveType: '2g' }), false);
  assert.equal(shouldPrefetch({ effectiveType: 'slow-2g' }), false);
});

test('the plan is the two other Bengaluru wards, each with its model', () => {
  const plan = prefetchPlan('in/bengaluru/indiranagar');
  assert.equal(plan.length, 2);
  const flat = plan.flat();
  assert.ok(flat.includes('/heat-map/data/mg-road.json'));
  assert.ok(flat.includes('/heat-map/data/whitefield-trees.json'));
  assert.ok(flat.includes('/heat-map/models/mg-road.glb'));
  assert.ok(flat.includes('/heat-map/data/whitefield-layers.json'), 'renderSources re-reads the manifest on every switch');
  assert.ok(flat.includes('/heat-map/data/mg-road-surface.png'), 'surface-raster fetches the PNG on every switch');
  assert.ok(!flat.some((url) => url.includes('indiranagar')), 'never the ward already open');
});

test('a Kolkata plan asks for no GLB, because Kolkata has none', () => {
  const flat = prefetchPlan('in/kolkata/ballygunge').flat();
  assert.ok(flat.includes('/heat-map/data/baruipur.json'));
  assert.ok(!flat.some((url) => url.endsWith('.glb')));
});

test('runPrefetch goes ward by ward, reads every body, and stops when aborted', async () => {
  const calls = [];
  let bodies = 0;
  const controller = new AbortController();
  const fakeFetch = async (url) => {
    calls.push(url);
    return { arrayBuffer: async () => { bodies += 1; if (url === 'b1') controller.abort(); return new ArrayBuffer(0); } };
  };
  await runPrefetch([['a1', 'a2'], ['b1'], ['c1']], fakeFetch, controller.signal);
  assert.deepEqual(calls, ['a1', 'a2', 'b1'], 'the ward after the abort is never started');
  assert.equal(bodies, 3);
});

/* Hyderabad final audit S4: a city with more than three areas warms its showcase and the two areas nearest the open one. */
const HYD = areaKeysInCity('in/hyderabad/jubilee-hills');
const hydCentre = (k) => CITIES.hyderabad.wards.find((w) => w.id === k.split('/')[2]) ?? null;
const SHOWCASE = 'in/hyderabad/hitec-madhapur';

test('S4: Hyderabad (eight areas from the registry) warms the showcase and the two nearest, never all seven', () => {
  assert.equal(HYD.length, 8, 'the eight registered Hyderabad areas');
  assert.ok(HYD.length > WARM_ALL_MAX_AREAS);
  const plan = (area) => prefetchTargets(HYD, `in/hyderabad/${area}`, SHOWCASE, hydCentre).map((k) => k.split('/')[2]);
  /* expected by hand from the ward-table centres (cities.ts): nearest by centre distance, showcase first */
  assert.deepEqual(plan('jubilee-hills'), ['hitec-madhapur', 'moosapet-erragadda', 'ameerpet-punjagutta']);
  assert.deepEqual(plan('financial-district'), ['hitec-madhapur', 'gachibowli-iiit', 'kokapet-neopolis']);
  assert.deepEqual(plan('hussain-sagar'), ['hitec-madhapur', 'ameerpet-punjagutta', 'moosapet-erragadda']);
  assert.deepEqual(plan('hitec-madhapur'), ['gachibowli-iiit', 'jubilee-hills'], 'on the showcase itself: only the two nearest');
  for (const key of HYD) {
    const t = prefetchTargets(HYD, key, SHOWCASE, hydCentre);
    assert.ok(!t.includes(key), 'never the open area');
    assert.equal(new Set(t).size, t.length, 'no area twice');
    assert.equal(t.length, key === SHOWCASE ? 2 : 3, key);
    if (key !== SHOWCASE) assert.equal(t[0], SHOWCASE, 'the showcase is warmed first');
  }
});

test('S4: with no showcase declared, a large city warms just the two nearest; an unknown centre ranks last', () => {
  assert.deepEqual(prefetchTargets(HYD, 'in/hyderabad/jubilee-hills', null, hydCentre).map((k) => k.split('/')[2]),
    ['moosapet-erragadda', 'hitec-madhapur'], 'nearest first');
  const noMoosapet = (k) => (k.endsWith('moosapet-erragadda') ? null : hydCentre(k));
  assert.deepEqual(prefetchTargets(HYD, 'in/hyderabad/jubilee-hills', null, noMoosapet).map((k) => k.split('/')[2]),
    ['hitec-madhapur', 'ameerpet-punjagutta']);
});

test('S4: the registry wiring reads the city\'s declared showcase (cities.ts) and stays within three', () => {
  const declared = CITIES.hyderabad.showcase;
  for (const key of HYD) {
    const keys = prefetchKeys(key);
    assert.ok(keys.length <= 3 && !keys.includes(key), key);
    if (declared !== undefined && key !== `in/hyderabad/${declared}`) assert.equal(keys[0], `in/hyderabad/${declared}`, key);
  }
});

test('S4: a city of three or fewer areas is unchanged: every sibling, in declaration order; Amsterdam\'s sheets are not siblings', () => {
  for (const key of ['in/kolkata/ballygunge', 'in/kolkata/baruipur', 'in/kolkata/barrackpore',
    'in/bengaluru/indiranagar', 'in/bengaluru/mg-road', 'in/bengaluru/whitefield', 'nl/amsterdam/canal-ring']) {
    const city = areaKeysInCity(key);
    assert.ok(city.length <= WARM_ALL_MAX_AREAS, key);
    assert.deepEqual(prefetchKeys(key), city.filter((k) => k !== key), key);
  }
  assert.deepEqual(prefetchKeys('in/kolkata/ballygunge'), ['in/kolkata/baruipur', 'in/kolkata/barrackpore']);
  assert.deepEqual(prefetchKeys('in/bengaluru/mg-road'), ['in/bengaluru/indiranagar', 'in/bengaluru/whitefield'],
    'Bengaluru\'s showcase rule does not apply below four areas');
  assert.deepEqual(prefetchKeys('nl/amsterdam/canal-ring'), [], 'the streamed sheets never reach the ward prefetch');
  /* a synthetic three-area city with a showcase and centres: still every sibling, in order */
  const three = ['x/c/a', 'x/c/b', 'x/c/d'];
  assert.deepEqual(prefetchTargets(three, 'x/c/d', 'x/c/b', () => ({ lat: 0, lon: 0 })), ['x/c/a', 'x/c/b']);
});
