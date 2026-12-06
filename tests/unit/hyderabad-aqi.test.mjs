// tests/unit/hyderabad-aqi.test.mjs
// Hyderabad's three areas on the Air card (phase P3a): station ids from the LIVE CPCB feed of 4 Dec 2026 20:00 IST (fixture
// cpcb-feed-2026-12-04T2000IST.xml.gz, the whole 579-station feed, as fetched), never from a press list. Every distance and
// direction is DERIVED here from the feed and the area centres in src/data/cities.ts, and compared with what the registry says.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { allWards } from '../../src/data/cities.ts';
import { cityAqi, cityFor } from '../../src/lib/aqi/city.ts';
import { parseFeed, pickServed } from '../../src/lib/aqi/cpcb-feed.ts';
import { TRACKED } from '../../src/lib/aqi/hourly-history.ts';
import { candidatesFor, FALLBACKS, isAirArea, isAirCity, isCpcbAirCity, MAX_SERVE_M, stationFor, stationPayload } from '../../src/lib/aqi/stations.ts';

const FEED = parseFeed(gunzipSync(readFileSync(new URL('../fixtures/aqi/cpcb-feed-2026-12-04T2000IST.xml.gz', import.meta.url))).toString('utf8'));
const IDS = ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit', 'moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar',
  'kokapet-neopolis', 'financial-district'];
/* The areas whose nearest monitor stands inside the 3 km window around the centre. */
const INSIDE = new Set(['gachibowli-iiit', 'moosapet-erragadda', 'kokapet-neopolis']);
const havM = (a, b, c, d) => { const R = 6_371_008.8, r = Math.PI / 180, x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const P16 = ['north', 'north-north-east', 'north-east', 'east-north-east', 'east', 'east-south-east', 'south-east', 'south-south-east',
  'south', 'south-south-west', 'south-west', 'west-south-west', 'west', 'west-north-west', 'north-west', 'north-north-west'];
const bearing = (a, b, c, d) => { const r = Math.PI / 180, y = Math.sin((d - b) * r) * Math.cos(c * r), x = Math.cos(a * r) * Math.sin(c * r) - Math.sin(a * r) * Math.cos(c * r) * Math.cos((d - b) * r); return (Math.atan2(y, x) / r + 360) % 360; };
const hyd = FEED.filter((s) => s.state === 'Telangana' && s.city === 'Hyderabad');
const centre = (id) => allWards().find((w) => w.id === id);

test('the live feed holds CPCB\'s 14 Hyderabad stations under Telangana / Hyderabad, all TSPCB', () => {
  assert.equal(hyd.length, 14);
  assert.ok(hyd.every((s) => s.name.endsWith(', Hyderabad - TSPCB')));
});

test('each area is mapped to the nearest station in the feed, at the haversine distance; Gachibowli, Moosapet and Kokapet have one inside the 3 km window', () => {
  const expect = { 'jubilee-hills': ['Sanathnagar, Hyderabad - TSPCB', 3793], 'hitec-madhapur': ['Central University, Hyderabad - TSPCB', 4905],
    'gachibowli-iiit': ['Central University, Hyderabad - TSPCB', 1571], 'moosapet-erragadda': ['Sanathnagar, Hyderabad - TSPCB', 1354],
    'ameerpet-punjagutta': ['Somajiguda, Hyderabad - TSPCB', 2352], 'hussain-sagar': ['Somajiguda, Hyderabad - TSPCB', 2012],
    'kokapet-neopolis': ['Kokapet, Hyderabad - TSPCB', 215], 'financial-district': ['Kokapet, Hyderabad - TSPCB', 3203] };
  for (const id of IDS) {
    const w = centre(id), key = `in/hyderabad/${id}`;
    const nearest = [...hyd].sort((a, b) => havM(w.lat, w.lon, a.lat, a.lon) - havM(w.lat, w.lon, b.lat, b.lon))[0];
    const st = stationFor(key);
    assert.equal(st.cpcb_name, nearest.name, `${id}: registry disagrees with the feed's nearest station`);
    assert.deepEqual([st.cpcb_name, st.distance_m], expect[id]);
    assert.equal(st.distance_m, Math.round(havM(w.lat, w.lon, nearest.lat, nearest.lon)));
    assert.ok(havM(st.lat, st.lon, nearest.lat, nearest.lon) <= 1, `${id}: registry position is not the feed's`);
    assert.equal(st.owner, 'Telangana State Pollution Control Board');
    assert.equal(st.sensors, null, 'no verified OpenAQ ids for Hyderabad');
    assert.ok(st.id.startsWith('cpcb:') && st.id.endsWith('-hyderabad'));
    const inside = INSIDE.has(id);
    assert.equal(st.inside, inside ? 'window_3km' : 'outside_window');
    if (inside) assert.equal(st.placement, null); else assert.match(st.placement, /^(in|at) .+ of /);
    assert.equal(stationPayload(st).inside, inside ? 'window_3km' : 'outside_window');
  }
});

test('the gates open for Hyderabad', () => {
  for (const id of IDS) { assert.ok(isAirArea(`in/hyderabad/${id}`)); assert.ok(isAirCity(`in/hyderabad/${id}`)); assert.ok(isCpcbAirCity(`in/hyderabad/${id}`)); }
  assert.equal(isAirArea('in/hyderabad/nowhere'), false);
  assert.equal(isAirCity('in/hyderabad-x/y'), false, 'a prefix match is by whole segment');
});

/* THE LADDER, DERIVED: after the nearest monitor, every other Hyderabad station in the feed within 20 km (MAX_SERVE_M), nearest first, each at its
   own haversine distance, and with a placement whose direction is the bearing's 16-point name. Kokapet is on it though it published no AQI at
   20:00: it did on 5 Oct, and the API skips a silent rung. */
test('each area\'s ladder is every Hyderabad station in the feed within 20 km, nearest first, at its true distance and direction, none past the cap', () => {
  const short = { 'jubilee-hills': 'Jubilee Hills', 'hitec-madhapur': 'HITEC Madhapur', 'gachibowli-iiit': 'Gachibowli', 'moosapet-erragadda': 'Moosapet',
    'ameerpet-punjagutta': 'Ameerpet', 'hussain-sagar': 'Hussain Sagar', 'kokapet-neopolis': 'Kokapet–Neopolis', 'financial-district': 'the Financial District' };
  const lengths = {};
  for (const id of IDS) {
    const w = centre(id), key = `in/hyderabad/${id}`, ladder = candidatesFor(key);
    assert.equal(ladder[0], stationFor(key));
    const near = hyd.filter((f) => havM(w.lat, w.lon, f.lat, f.lon) <= MAX_SERVE_M);
    assert.deepEqual(ladder.map((s) => s.cpcb_name).sort(), near.map((f) => f.name).sort(), `${id}: the ladder is not every Hyderabad station within 20 km`);
    lengths[id] = ladder.length;
    for (const [i, st] of ladder.entries()) {
      const f = hyd.find((x) => x.name === st.cpcb_name);
      assert.ok(havM(st.lat, st.lon, f.lat, f.lon) <= 1, `${id}/${st.name}: not the feed's position`);
      assert.equal(st.distance_m, Math.round(havM(w.lat, w.lon, f.lat, f.lon)), `${id}/${st.name}: distance`);
      assert.ok(st.distance_m <= MAX_SERVE_M);
      if (i > 0) assert.ok(st.distance_m >= ladder[i - 1].distance_m, `${id}: rung ${i} is nearer than rung ${i - 1}`);
      if (st.inside === 'window_3km') continue; // Gachibowli's own monitor: no placement, checked above
      assert.equal(st.inside, 'outside_window');
      assert.equal(st.sensors, null);
      assert.ok(st.id.startsWith('cpcb:'));
      const bear = P16[Math.round(bearing(w.lat, w.lon, f.lat, f.lon) / 22.5) % 16];
      assert.ok(st.placement.endsWith(`, ${bear} of ${short[id]}`), `${id}/${st.name}: placement "${st.placement}" should end ", ${bear} of ${short[id]}"`);
    }
  }
  assert.deepEqual(lengths, { 'jubilee-hills': 12, 'hitec-madhapur': 11, 'gachibowli-iiit': 11, 'moosapet-erragadda': 12, 'ameerpet-punjagutta': 11,
    'hussain-sagar': 10, 'kokapet-neopolis': 9, 'financial-district': 10 });
  assert.deepEqual(Object.keys(FALLBACKS).filter((k) => k.startsWith('in/hyderabad/')).sort(), IDS.map((i) => `in/hyderabad/${i}`).sort());
});

test('past the 20 km cap there is no rung: IITH Kandi is on no ladder, and ECIL Kapra (20.4 km) is not on HITEC-Madhapur\'s', () => {
  const all = new Set(IDS.flatMap((id) => candidatesFor(`in/hyderabad/${id}`).map((s) => s.cpcb_name)));
  assert.ok(!all.has('IITH Kandi, Hyderabad - TSPCB'));
  assert.equal(all.size, 13, 'thirteen of the fourteen stations are on some ladder; IITH Kandi is on none');
  assert.ok(!candidatesFor('in/hyderabad/hitec-madhapur').some((s) => s.cpcb_name.startsWith('ECIL')));
});

test('the hourly record tracks every Hyderabad rung, each once', () => {
  assert.equal(new Set(TRACKED).size, TRACKED.length);
  for (const id of IDS) for (const s of candidatesFor(`in/hyderabad/${id}`)) assert.ok(TRACKED.includes(s.cpcb_name), `${s.cpcb_name} is not recorded`);
});

/* BY HAND, from the fixture's <City id="Hyderabad"> block at 20:00 IST: ICRISAT 41, Nacharam 84, Kompally 67, IITH Kandi 64, Bollaram 55, Zoo Park 54,
   New Malakpet 55, ECIL Kapra 72, Somajiguda 64, Pashamylaram 37, Sanathnagar 52, Central University 69, Ramachandrapuram 66; Kokapet published no AQI.
   Sum 780 over 13 stations = 60, Satisfactory (51-100). */
test('cityAqi: Hyderabad is 60 Satisfactory over 13 of its 14 stations (hand-computed)', () => {
  const ref = cityFor('in/hyderabad/hitec-madhapur');
  assert.deepEqual(ref, { name: 'Hyderabad', cpcb_state: 'Telangana', cpcb_city: 'Hyderabad' });
  const c = cityAqi(FEED, ref);
  assert.deepEqual({ aqi: c.aqi, category: c.category, stations: c.stations }, { aqi: 60, category: 'satisfactory', stations: 13 });
  assert.ok(!c.members.some((m) => m.name.startsWith('Kokapet')));
});

test('with Kokapet silent, Gachibowli is served by its own Central University (AQI 69, CO), not a fallback; Jubilee Hills by Sanathnagar', () => {
  const g = pickServed(FEED, candidatesFor('in/hyderabad/gachibowli-iiit'));
  assert.deepEqual({ n: g.st.name, fallback: g.fallback, aqi: g.f.aqi, dom: g.f.dominant }, { n: 'Central University, Hyderabad', fallback: false, aqi: 69, dom: 'co' });
  const b = pickServed(FEED, candidatesFor('in/hyderabad/jubilee-hills'));
  assert.deepEqual({ n: b.st.name, fallback: b.fallback, aqi: b.f.aqi }, { n: 'Sanathnagar, Hyderabad', fallback: false, aqi: 52 });
});

test('a silent nearest station falls to the next rung: with Sanathnagar and Somajiguda removed, Jubilee Hills is served by Central University, labelled fallback', () => {
  const feed = FEED.filter((s) => !/^(Sanathnagar|Somajiguda|Kokapet)/.test(s.name));
  const b = pickServed(feed, candidatesFor('in/hyderabad/jubilee-hills'));
  assert.deepEqual({ n: b.st.name, fallback: b.fallback }, { n: 'Central University, Hyderabad', fallback: true });
});

/* FOUNDER DECISION 9: the Financial District's nearest monitor is Kokapet, 3.2 km from its centre and outside its window, in the square to the
   south. It is shown, labelled the NEIGHBOURING station with its true distance, never as the district's own air. */
test('the Financial District shows Kokapet as the neighbouring station, at 3.2 km, outside its window', () => {
  const st = stationFor('in/hyderabad/financial-district');
  assert.deepEqual({ n: st.cpcb_name, d: st.distance_m, inside: st.inside }, { n: 'Kokapet, Hyderabad - TSPCB', d: 3203, inside: 'outside_window' });
  assert.equal(st.placement, 'at the neighbouring Kokapet station, south of the Financial District');
  const p = stationPayload(st);
  assert.equal(p.inside, 'outside_window');
  assert.match(p.placement, /neighbouring/);
  assert.equal(stationFor('in/hyderabad/kokapet-neopolis').cpcb_name, st.cpcb_name, 'the same monitor, which stands inside Kokapet-Neopolis');
});
