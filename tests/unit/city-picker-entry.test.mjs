/* Hyderabad final audit NIT 1: the city picker opens a large city on its showcase; small cities are unchanged. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { cityPickerKey, pickerEntryKey } from '../../src/scripts/climate-engine/shell/new-city.ts';
import { AREA_KEYS, PUBLIC_AREA_KEYS, areaKeysInCity } from '../../src/scripts/climate-engine/scope/registry.ts';
import { SMALL_CITY_MAX_AREAS } from '../../src/data/cities.ts';

const HYD = areaKeysInCity('in/hyderabad/jubilee-hills');

test('Hyderabad (eight areas, all public at release) opens on HITEC-Madhapur, not the first registry area', () => {
  assert.equal(HYD[0], 'in/hyderabad/jubilee-hills', 'the registry still declares Jubilee Hills first');
  assert.ok(HYD.length > SMALL_CITY_MAX_AREAS);
  assert.equal(pickerEntryKey(HYD, 'in/hyderabad/hitec-madhapur'), 'in/hyderabad/hitec-madhapur');
  assert.equal(pickerEntryKey(HYD, null), 'in/hyderabad/jubilee-hills', 'no showcase: the first area');
  assert.equal(pickerEntryKey(HYD.filter((k) => !k.endsWith('hitec-madhapur')), 'in/hyderabad/hitec-madhapur'),
    'in/hyderabad/jubilee-hills', 'a showcase that is not public is never offered');
  assert.equal(pickerEntryKey([], null), null);
});

test('the registry wiring: with every Hyderabad area public, the option opens the showcase cities.ts declares', async () => {
  const { CITIES } = await import('../../src/data/cities.ts');
  const allPublic = [...PUBLIC_AREA_KEYS, ...AREA_KEYS.filter((k) => k.startsWith('in/hyderabad/') && !PUBLIC_AREA_KEYS.includes(k))];
  const sc = CITIES.hyderabad.showcase;
  assert.equal(cityPickerKey('in/hyderabad/financial-district', allPublic), sc === undefined ? 'in/hyderabad/jubilee-hills' : `in/hyderabad/${sc}`);
});

test('Kolkata, Bengaluru and Amsterdam (three areas or fewer) keep the first area: their picker output is unchanged', () => {
  assert.equal(cityPickerKey('in/kolkata/baruipur', PUBLIC_AREA_KEYS), 'in/kolkata/ballygunge');
  assert.equal(cityPickerKey('in/bengaluru/whitefield', PUBLIC_AREA_KEYS), 'in/bengaluru/indiranagar',
    'Bengaluru declares mg-road as showcase, but three areas keep the first: Kolkata pages do not change');
  assert.equal(cityPickerKey('nl/amsterdam/canal-ring', PUBLIC_AREA_KEYS), 'nl/amsterdam/canal-ring');
  const three = ['x/c/a', 'x/c/b', 'x/c/d'];
  assert.equal(pickerEntryKey(three, 'x/c/b'), 'x/c/a');
});
