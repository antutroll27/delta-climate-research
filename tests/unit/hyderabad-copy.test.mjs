// tests/unit/hyderabad-copy.test.mjs
// The height words (src/data/hyderabad-copy.ts, scope/height-provenance.ts). Every sentence comes from HEIGHTS-STATEMENT.md; the
// eleven forbidden claims of that file are pinned OUT, and the badge rule (Checked for Jubilee Hills only, Not yet checked for the
// other two: Amendment 4) is pinned IN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import {
  BADGE_SCOPE, HEIGHT_BADGE, HEIGHTS_BAND, HEIGHTS_LANDMARKS, HEIGHTS_PRIMARY, HEIGHTS_SCOPE, HEIGHTS_TOWERS, TERRAIN_NOTE, WARD_NUMBERS_NOTE,
  WAVE2_AREAS, GROUND_ABOVE_LASER_M, terrainNote, BADGED_SOURCE, HEIGHTS_AS_MEASURED, asMeasuredRow, bandRow,
  heightBadge, heightBadgeLabel, hyderabadHeightsNote, isHyderabadAreaId, terrainRow, wardsRow,
} from '../../src/data/hyderabad-copy.ts';
import {
  FILL_HEIGHT_M, H_SOURCES, measuredWhen, satelliteYear, floorsApproximate, floorsHeader, MAX_FLOORS, MAX_NAME_CHARS, NBSP, SOURCE_WORDING, rungLabel, bandWords, heightCardHtml, parseBuildingNames,
  parseHeightProvenance, showFloorsRow, shownBand, sourceOf, sourcedFloors,
} from '../../src/scripts/climate-engine/scope/height-provenance.ts';
import { caveatRows } from '../../src/scripts/climate-engine/v2/method-copy.ts';
import { heatAccuracyClaim, heightsNote } from '../../src/scripts/climate-engine/scope/accuracy-claim.ts';
import { resolve } from '../../src/scripts/climate-engine/scope/resolve.ts';
import { REGISTRY } from '../../src/scripts/climate-engine/scope/registry.ts';

const KEYS = ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit'].map((i) => `in/hyderabad/${i}`);
const WAVE2 = ['moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar', 'kokapet-neopolis', 'financial-district'];
const KEYS2 = WAVE2.map((i) => `in/hyderabad/${i}`);
const ALL_KEYS = [...KEYS, ...KEYS2];
const RUNGS = ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill'];
/** Every tooltip the card can show: each of the eight areas on each rung, with and without a band, and with no provenance at all. */
const ALL_NOTES = ALL_KEYS.flatMap((k) => [...RUNGS, null].flatMap((r) => [false, true].map((band) => hyderabadHeightsNote(k, r, band))));

test('the badge: Checked for Jubilee Hills ONLY; HITEC-Madhapur, Gachibowli-IIIT and the five of wave 2 are Not yet checked; no other word, no other city', () => {
  const N = 'Not yet checked';
  assert.deepEqual(HEIGHT_BADGE, { 'jubilee-hills': 'Checked', 'hitec-madhapur': N, 'gachibowli-iiit': N,
    'moosapet-erragadda': N, 'ameerpet-punjagutta': N, 'hussain-sagar': N, 'kokapet-neopolis': N, 'financial-district': N });
  assert.deepEqual(ALL_KEYS.map(heightBadge), ['Checked', N, N, N, N, N, N, N]);
  for (const k of ['in/kolkata/ballygunge', 'in/bengaluru/mg-road', 'nl/amsterdam/canal-ring', 'in/hyderabad/nowhere', 'us/hyderabad/jubilee-hills', '']) assert.equal(heightBadge(k), null, k);
  assert.ok(Object.values(HEIGHT_BADGE).every((b) => b === 'Checked' || b === 'Not yet checked'));
  assert.ok(!Object.values(HEIGHT_BADGE).some((b) => /Planned|validated|calibrated/i.test(b)), 'Amendment 4: never Planned, Validated or Calibrated');
  assert.deepEqual(Object.keys(HEIGHT_BADGE).sort(), Object.keys(REGISTRY.in.cities.hyderabad.areas).sort(), 'a badge for every registered area, and no more');
  assert.ok(isHyderabadAreaId('hitec-madhapur') && !isHyderabadAreaId('ballygunge'));
});

test('the statement is HEIGHTS-STATEMENT.md\'s: the numbers the file supports, in its words', () => {
  assert.match(HEIGHTS_PRIMARY, /on 127 buildings \(116 in Jubilee Hills and HITEC City-Madhapur, 11 in Gachibowli-IIIT\)/);
  assert.ok(!/Banjara/.test(HEIGHTS_PRIMARY + Object.values(HEIGHTS_SCOPE).join(' ')), 'the area is named Jubilee Hills in sentence text (D5)');
  assert.match(HEIGHTS_PRIMARY, /median difference is about 3 m, three quarters are within 5 m, and the dataset reads slightly low, by about 1 m/);
  /* HEIGHTS-STATEMENT.md Amendment 6, verbatim: the primary sentence ends at "…about 98 m."; the towers clause is dropped */
  assert.equal(HEIGHTS_PRIMARY, 'Building heights from Google Open Buildings 2.5D (2023) were checked against NASA ICESat-2 laser returns on 127 '
    + 'buildings (116 in Jubilee Hills and HITEC City-Madhapur, 11 in Gachibowli-IIIT). For buildings under about 40 m the median difference '
    + 'is about 3 m, three quarters are within 5 m, and the dataset reads slightly low, by about 1 m. The dataset cannot show heights above about 98 m.');
  assert.ok(!/published heights/.test(HEIGHTS_PRIMARY), 'Amendment 6 drops "so towers taller than that use published heights"');
  /* HEIGHTS-STATEMENT.md Amendment 1, verbatim (it supersedes the original scope sentence) */
  assert.equal(HEIGHTS_SCOPE['jubilee-hills'], 'The laser check is conclusive for Jubilee Hills (61 buildings under 40 m; 52 with ground measured without bridging over gaps).');
  assert.equal(HEIGHTS_SCOPE['hitec-madhapur'], 'For HITEC City-Madhapur there are not yet enough laser crossings once long bridged ground gaps are excluded (23 buildings under 40 m).');
  assert.equal(HEIGHTS_SCOPE['gachibowli-iiit'], 'The Gachibowli-IIIT area had too few laser crossings (9 without bridged ground, 11 in all) to be assessed.');
  assert.ok(!/consistent but|statistically powered/.test(Object.values(HEIGHTS_SCOPE).join(' ')), 'Amendment 1 drops "consistent but" for HITEC');
  /* Amendment 8, verbatim: Amendment 2's sentence (no CTBUH-only "153 m Lodha" parenthetical) without its published-heights clause */
  assert.equal(HEIGHTS_TOWERS, 'For towers, Open Buildings 2.5D under-reads and tops out near 98 m.');
  assert.ok(!/published heights/.test(HEIGHTS_TOWERS), 'Amendment 8 drops "in the model, towers above about 60-90 m take published heights where we have them"');
  assert.match(HEIGHTS_LANDMARKS, /not individually laser-verified/);
});

test('none of HEIGHTS-STATEMENT.md\'s eleven forbidden claims, in any visible height or provenance string', () => {
  const all = [HEIGHTS_PRIMARY, HEIGHTS_TOWERS, HEIGHTS_LANDMARKS, ...Object.values(HEIGHTS_SCOPE), ...ALL_NOTES,
    ...Object.values(SOURCE_WORDING).flatMap((w) => [w.label, w.detail])].join('\n');
  assert.ok(!/over-?reads?/i.test(all), '1: "Open Buildings over-reads" (an artefact of the max statistic)');
  assert.ok(!/20-30 m|20.30 m/.test(all), '1: the 20-30 m');
  assert.ok(!/hill|slope|terrain/i.test(all.replace(/Jubilee Hills/g, '')), '2: no terrain explanation for the low bias');
  assert.ok(!/typically within 3-5 m|within 3-5 m/.test(all), '3: the conflated "3-5 m" line');
  assert.ok(!/each building (was|is) checked|every building/i.test(all), '4: no per-building precision');
  assert.ok(!/decimet/i.test(all), '9: no decimetre precision');
  assert.ok(!/validated|calibrated/i.test(all), 'a badge or a note never says Validated or Calibrated');
  assert.ok(!/CTBUH/.test(all), '11: no CTBUH figures');
  assert.ok(!/Lodha|153 m/.test(all), 'Amendment 2: the CTBUH-only Lodha 153 m figure never returns (E5)');
  assert.ok(!/UT-GLOBUS/.test(all), 'no UT-GLOBUS comparison on the card (6)');
  for (const [name, h] of [['Vasavi', 92], ['Centaurus', 90]]) assert.ok(!all.includes(`${name}`) || !all.includes(`${h} m`), `8: ${name}`);
  assert.ok(!/HITEC.*validated|validated.*HITEC/i.test(all), '5: never "validated" for HITEC');
});

test('the tooltip: the badge first, then the statement, THIS area\'s scope clause and the towers sentence; null off Hyderabad', () => {
  const [b, h, g] = KEYS.map((k) => hyderabadHeightsNote(k, 'ob25d', false));
  assert.ok(b.startsWith(`Heights: Checked. ${BADGE_SCOPE} Building heights from Google Open Buildings 2.5D (2023) were checked against NASA ICESat-2`));
  assert.ok(h.startsWith(`Heights: Not yet checked. ${BADGE_SCOPE} `));
  assert.ok(g.startsWith(`Heights: Not yet checked. ${BADGE_SCOPE} `));
  /* Amendment 4: the label is the AREA's check against the laser, never this building's */
  assert.equal(BADGE_SCOPE, 'The check is of this area\'s heights against the laser, never of the individual building.', 'Amendment 4a, exactly');
  assert.ok(b.includes('conclusive') && !b.includes('too few laser crossings'));
  assert.ok(h.includes('not yet enough laser crossings') && !h.includes('conclusive'));
  assert.ok(g.includes('too few laser crossings') && !g.includes('conclusive'));
  for (const n of [b, h, g]) assert.ok(n.endsWith(HEIGHTS_TOWERS));
  /* off the badged rung the tooltip is the same area-level statement WITHOUT the badge: it never sits under a label that is not there */
  for (const k of ALL_KEYS) for (const r of [...RUNGS.filter((x) => x !== 'ob25d'), null]) {
    const n = hyderabadHeightsNote(k, r, false);
    assert.equal(n, hyderabadHeightsNote(k, 'ob25d', false).replace(/^Heights: (Checked|Not yet checked)\. /, '').replace(`${BADGE_SCOPE} `, ''), `${k} ${r}`);
    assert.equal(hyderabadHeightsNote(k, r, true), n, `${k} ${r}: no band sentence off the ob25d rung, whatever the flag`);
    assert.ok(n.startsWith('Building heights from Google Open Buildings 2.5D (2023)') && !/^Heights:/.test(n), `${k} ${r}`);
  }
  for (const r of [...RUNGS, null]) for (const band of [false, true]) assert.equal(hyderabadHeightsNote('in/kolkata/ballygunge', r, band), null);
  /* Kolkata's own tooltip is untouched and no other city gains one */
  assert.equal(heightsNote('hyderabad'), null);
  assert.match(heightsNote('kolkata'), /ICESat-2/);
});

test('Amendment 3: the band sentence, verbatim, follows the badge in the tooltip only where the card shows a band', () => {
  assert.equal(HEIGHTS_BAND, '8 in 10 similar buildings fall in this range — from checking satellite heights against NASA laser measurements and published floor counts, buildings under 40 m.');
  for (const k of ALL_KEYS) {
    const withBand = hyderabadHeightsNote(k, 'ob25d', true);
    const without = hyderabadHeightsNote(k, 'ob25d', false);
    assert.ok(withBand.startsWith(`Heights: ${HEIGHT_BADGE[k.split('/')[2]]}. ${BADGE_SCOPE} 8 in 10 similar buildings fall in this range — `), k);
    assert.equal(withBand.replace(`${HEIGHTS_BAND} `, ''), without, `${k}: the band sentence is the only difference`);
    assert.ok(!without.includes('8 in 10'), `${k}: no band, no sentence`);
  }
  assert.ok(!ALL_NOTES.some((n) => n !== null && /80 % range|pooled comparison/.test(n)), 'the old parenthetical is gone');
});

test('Amendment 5: the measured-in-2023 sentence, verbatim, in the methods card for Hyderabad areas only', () => {
  assert.equal(HEIGHTS_AS_MEASURED, 'Heights are as measured in 2023; buildings under construction then are shown at the height they had reached.');
  for (const id of ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit']) assert.deepEqual(asMeasuredRow(id), { k: 'Height date', v: HEIGHTS_AS_MEASURED }, id);
  for (const id of ['ballygunge', 'mg-road', 'canal-ring', '']) assert.equal(asMeasuredRow(id), null, id);
  /* the same words end every Hyderabad buildings file's heightNote (scripts/_src_obheights.py) and the exported heightsNote */
  for (const a of ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit']) {
    const note = JSON.parse(readFileSync(`data/cities/hyderabad/${a}-buildings.json`, 'utf8')).heightNote;
    assert.ok(typeof note === 'string' && note.endsWith(`${HEIGHTS_LANDMARKS} ${HEIGHTS_AS_MEASURED}`), `${a}: heightNote ends with Amendment 5`);
    assert.equal(JSON.parse(readFileSync(`public/heat-map/data/${a}.json`, 'utf8')).heightsNote, note, `${a}: exported as written`);
  }
});

test('D8: the ground sentence, verbatim', () => {
  assert.equal(TERRAIN_NOTE, 'Ground height comes from a 30 m satellite surface model that includes roofs and trees; here it sits about 1–3 m above laser-measured ground.');
});

test('the methods card carries one wards sentence, for Hyderabad areas only', () => {
  assert.equal(WARD_NUMBERS_NOTE, 'Our areas are 2.8 km study squares, not official wards. The 300 wards gazetted on 25 December 2025 were divided among three corporations by G.O.Ms.No.55 of 11 February 2026: GHMC (150), Cyberabad (76) and Malkajgiri (74). We have found no published boundary file for the new wards, so we do not say which corporation an area belongs to.');
  /* it states the city-wide split and assigns no area to a corporation: no area name and no "belongs"/"falls in"/"inside" claim beside a corporation */
  assert.ok(!/Jubilee|Madhapur|Gachibowli|Moosapet|Ameerpet|Hussain|Kokapet|Financial|Banjara/.test(WARD_NUMBERS_NOTE), 'names no area');
  assert.ok(!/belongs to (GHMC|Cyberabad|Malkajgiri)|falls (in|within) (GHMC|Cyberabad|Malkajgiri)|inside (GHMC|Cyberabad|Malkajgiri)/i.test(WARD_NUMBERS_NOTE), 'assigns no area to a corporation');
  for (const id of ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit']) assert.deepEqual(wardsRow(id), { k: 'Wards', v: WARD_NUMBERS_NOTE }, id);
  for (const id of ['ballygunge', 'mg-road', 'canal-ring', '']) assert.equal(wardsRow(id), null, id);
  for (const id of ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit']) {
    assert.deepEqual(bandRow(id), { k: 'Height range', v: HEIGHTS_BAND }, id);
    assert.deepEqual(terrainRow(id), { k: 'Ground', v: TERRAIN_NOTE.replace('1–3 m', `1–3${NBSP}m`) }, id);
    assert.equal(terrainRow(id).v.replace(NBSP, ' '), TERRAIN_NOTE, 'layout only: the words are D8\'s');
  }
  for (const id of ['ballygunge', 'mg-road', 'canal-ring', '']) { assert.equal(bandRow(id), null, id); assert.equal(terrainRow(id), null, id); }
  /* never a caveat row: the caveat fold is band-only, so a row there would be invisible for Hyderabad (and doubled if it ever got a band) */
  for (const id of ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit', 'ballygunge', 'mg-road', 'canal-ring', undefined]) {
    assert.ok(!caveatRows(id).some((r) => r.k === 'Wards' || r.k === 'Height range' || r.k === 'Height date' || r.k === 'Ground'), String(id));
  }
});

/* Pins the decision HeatCards.astro makes for a Hyderabad scope (wardsRow on the scope's area id) and the template condition it renders
   under (outside the band-only folds), without building a page; tests/e2e/heat-map-hyderabad.spec.ts reads the rows on the built ones. */
test('HeatCards prints the band, ground and wards rows for a Hyderabad scope whatever its claim, and outside the band-only folds', () => {
  for (const k of KEYS) {
    const s = resolve(k);
    assert.equal(heatAccuracyClaim(s.tier, s.city.id).kind, 'none', `${k}: no band, so the caveat fold does not render`);
    assert.deepEqual(wardsRow(s.area.id), { k: 'Wards', v: WARD_NUMBERS_NOTE }, k);
    assert.deepEqual(bandRow(s.area.id), { k: 'Height range', v: HEIGHTS_BAND }, k);
    assert.deepEqual(terrainRow(s.area.id), { k: 'Ground', v: TERRAIN_NOTE.replace('1–3 m', `1–3${NBSP}m`) }, k);
    assert.deepEqual(asMeasuredRow(s.area.id), { k: 'Height date', v: HEIGHTS_AS_MEASURED }, k);
  }
  for (const k of ['in/kolkata/ballygunge', 'in/bengaluru/mg-road', 'nl/amsterdam/canal-ring']) {
    const id = resolve(k).area.id;
    assert.deepEqual([bandRow(id), asMeasuredRow(id), terrainRow(id), wardsRow(id)], [null, null, null, null], k);
  }
  const src = readFileSync('src/components/ClimateEngine/v2/HeatCards.astro', 'utf8');
  assert.match(src, /const notes = \[bandRow\(scope\.area\.id\), asMeasuredRow\(scope\.area\.id\), terrainRow\(scope\.area\.id\), wardsRow\(scope\.area\.id\)\]\.filter\(\(r\) => r !== null\);/);
  const render = src.indexOf('{notes.length > 0 && <ul class="method" data-hyderabad-notes>{notes.map((r) => <li data-note={r.k}><span class="micro">{r.k}</span><span class="foot">{r.v}</span></li>)}</ul>}');
  assert.ok(render > 0, 'the row is rendered with the method-list markup');
  const bandOpen = src.indexOf("{claim.kind === 'band' ?");
  const bandClose = src.indexOf('</details>)}', bandOpen);
  assert.ok(bandOpen > 0 && bandClose > bandOpen, 'the band conditional is where it was');
  assert.ok(render > bandClose, 'the wards row must sit after (outside) the band conditional');
  assert.equal((src.match(/data-hyderabad-notes/g) ?? []).length, 1, 'printed once');
  assert.equal((src.match(/bandRow\(|asMeasuredRow\(|terrainRow\(|wardsRow\(/g) ?? []).length, 4, 'each row asked for once');
});

/* WAVE 2: five areas, all "Not yet checked" (the lead's Amendment 4); their scope sentences are HEIGHTS-STATEMENT Amendment 4's, verbatim; the ground sentence states each
   area's own figure from frame-guard.json; the methods sentence explains 2016 wards against the unpublished 2025-26 boundaries. */
test('wave 2: Not yet checked badges, the wave-2 scope sentences verbatim, own ground figure, 2016-wards methods sentence', () => {
  assert.deepEqual([...WAVE2_AREAS], WAVE2);
  assert.deepEqual(KEYS2.map(heightBadge), WAVE2.map(() => 'Not yet checked'));
  assert.deepEqual(Object.fromEntries(WAVE2.map((i) => [i, HEIGHTS_SCOPE[i]])), {
    'moosapet-erragadda': 'The Moosapet–Erragadda area had too few laser crossings (3 buildings under 40 m without bridged ground) to be assessed.',
    'ameerpet-punjagutta': 'For Ameerpet–Punjagutta there are not yet enough laser crossings once long bridged ground gaps are excluded (22 buildings under 40 m).',
    'hussain-sagar': 'The Hussain Sagar–Necklace Road area had too few laser crossings (5 buildings under 40 m without bridged ground) to be assessed.',
    'kokapet-neopolis': 'For Kokapet–Neopolis there are not yet enough laser crossings to assess (19 buildings under 40 m without bridged ground).',
    'financial-district': 'For Financial District–Nanakramguda there are not yet enough laser crossings to assess (22 buildings under 40 m without bridged ground).',
  });
  /* the research file lives outside the repo: checked where it exists (the lead's machine), skipped in CI */
  const STATEMENT = '/Volumes/OBOSLab/research/new-cities/hyderabad/HEIGHTS-STATEMENT.md';
  if (existsSync(STATEMENT)) {
    const statement = readFileSync(STATEMENT, 'utf8');
    for (const id of WAVE2) assert.ok(statement.includes(HEIGHTS_SCOPE[id]), `${id}: the scope sentence is not HEIGHTS-STATEMENT text`);
  }
  for (const k of KEYS2) {
    const n = hyderabadHeightsNote(k, 'ob25d', false);
    assert.ok(n.startsWith(`Heights: Not yet checked. ${BADGE_SCOPE} `) && n.includes(HEIGHTS_SCOPE[k.split('/')[2]]) && n.endsWith(HEIGHTS_TOWERS), k);
    assert.ok(!/conclusive/.test(n), `${k}: never "conclusive"`);
  }
  assert.deepEqual({ ...GROUND_ABOVE_LASER_M }, { 'moosapet-erragadda': '1.5', 'ameerpet-punjagutta': '4.5', 'hussain-sagar': '3', 'kokapet-neopolis': '0.5', 'financial-district': '0.5' });
  for (const id of WAVE2) {
    assert.equal(terrainNote(id), `Ground height comes from a 30 m satellite surface model that includes roofs and trees; here it sits about ${GROUND_ABOVE_LASER_M[id]} m above laser-measured ground.`);
    assert.deepEqual(terrainRow(id), { k: 'Ground', v: terrainNote(id).replace(` ${GROUND_ABOVE_LASER_M[id]} m`, ` ${GROUND_ABOVE_LASER_M[id]}\u00a0m`) }, `${id}: figure and unit never wrap apart`);
    assert.deepEqual(bandRow(id), { k: 'Height range', v: HEIGHTS_BAND }, id);
    assert.deepEqual(wardsRow(id), { k: 'Wards', v: WARD_NUMBERS_NOTE }, id);
  }
  for (const id of ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit']) assert.equal(terrainNote(id), TERRAIN_NOTE, `${id}: wave 1 keeps D8 as shipped`);
});

/* ── provenance arrays and the card ───────────────────────────────────────────────────────────────────────────────────── */
/* `source` as the Hyderabad area files write it: the satellite rungs' "as measured in" year is read from here (N3) */
const HYD_SOURCE = 'Footprints: Overture Maps buildings 2026-11-18.0 (OpenStreetMap contributors, ODbL 1.0). Heights: published values and '
  + 'floor counts from the landmark tables, otherwise the Google Open Buildings 2.5D Temporal (2023) median over each footprint';
const FILE = {
  source: HYD_SOURCE,
  heightTiers: ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill'],
  hs: [0, 1, 2, 3, 4],
  hb: [null, null, [9.2, 26.8], null, null],
};

test('the five sources are exactly the ladder\'s rungs, each with its own honest wording', () => {
  assert.deepEqual([...H_SOURCES], ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill']);
  assert.deepEqual(Object.keys(SOURCE_WORDING).sort(), [...H_SOURCES].sort());
  assert.match(SOURCE_WORDING['ob25d-unverified'].detail, /satellite data above the range of the laser comparison \(about 40 m\)/);
  assert.match(SOURCE_WORDING['ob25d-unverified'].detail, /about 98 m/);
  assert.match(SOURCE_WORDING.fill.detail, /not a measurement/);
  assert.match(SOURCE_WORDING.published.detail, /not laser-checked/);
  assert.ok(!/fil(ed|ing)/i.test(SOURCE_WORDING.published.detail), 'the pipeline refuses filed (permitted) heights: the card never says filed (claim 8)');
  assert.match(SOURCE_WORDING.floors.detail, /not laser-checked/);
  assert.match(SOURCE_WORDING['ob25d'].detail, /median over the footprint/);
  assert.equal(new Set(Object.values(SOURCE_WORDING).map((w) => w.label)).size, 5, 'five labels, so a reader can tell the rungs apart');
});

/* Every string height-provenance.ts can put on a card: each rung's line, with and without a band, in every area. The band is one
   POOLED laser comparison and two areas are Planned (HEIGHTS-STATEMENT forbidden claim 5), so neither the band nor a rung line may
   say checked, validated or calibrated; the only form allowed is the negation "not laser-checked". */
function emittedProvenanceStrings() {
  const out = Object.values(SOURCE_WORDING).flatMap((w) => [w.label, w.detail]);
  const tiers = [...H_SOURCES];
  for (const hb of [null, [0, 0], [9.2, 26.8], [33.4, 47.1]]) {
    const p = parseHeightProvenance({ heightTiers: tiers, hs: tiers.map((_, i) => i), hb: tiers.map(() => hb) }, tiers.length);
    for (let i = 0; i < tiers.length; i++) for (const h of [2.5, 18, 39.9, 97.5, 153]) out.push(heightCardHtml(p, i, h));
  }
  return out;
}

test('the band and the rung lines never say checked, validated or calibrated (forbidden claim 5), only "not laser-checked"', () => {
  const all = emittedProvenanceStrings();
  assert.ok(all.some((x) => new RegExp(`likely \\d+–\\d+${NBSP}m</small>$`).test(x)), 'the band is emitted, as "likely X–Y m" and nothing more (Amendment 3)');
  assert.ok(all.some((x) => new RegExp(`up to \\d+${NBSP}m</small>$`).test(x)), 'or as "up to Y m" when its lower end is the fill height (rule L2)');
  assert.ok(!all.some((x) => /80 %|pooled|range from/.test(x)), 'the old parenthetical is gone: its meaning is the tooltip\'s and the methods card\'s sentence');
  for (const x of all) {
    const rest = x.replace(/not laser-checked/g, '');
    assert.ok(!/checked|validated|calibrated|verified for|accurate/i.test(rest), x);
    assert.ok(!/over-?reads?|decimet|CTBUH|each building (was|is) checked|every building/i.test(x), x);
  }
});

test('the card: the number, one small line, a band only on a satellite estimate that has one', () => {
  const p = parseHeightProvenance(FILE, 5);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => sourceOf(p, i)), FILE.heightTiers);
  assert.equal(heightCardHtml(p, 0, 153.0), `<span class="bc-hv">153.0${NBSP}m</span><small>Published height · a published figure with a cited source, not laser-checked</small>`);
  assert.ok(heightCardHtml(p, 1, 22.4).startsWith(`<span class="bc-hv">22.4${NBSP}m</span><small>From floor count · `));
  assert.equal(heightCardHtml(p, 2, 18.0), `<span class="bc-hv">18.0${NBSP}m</span><small>Satellite estimate, as measured in 2023 · Open Buildings 2.5D, median over the footprint · likely 9–27${NBSP}m</small>`);
  assert.ok(heightCardHtml(p, 3, 97.5).startsWith(`<span class="bc-hv">97.5${NBSP}m</span><small>Unverified height, as measured in 2023 · from satellite data above the range of the laser comparison`));
  assert.ok(!/ m</.test(heightCardHtml(p, 2, 18.0)), 'no breakable space before a unit (QA M2)');
  assert.ok(!/likely/.test(heightCardHtml(p, 3, 97.5)), 'an unverified height shows no band');
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => shownBand(p, i)), [null, null, [9.2, 26.8], null, null], 'the band is shown on ob25d only');
  const everyRungBand = parseHeightProvenance({ ...FILE, hb: FILE.hs.map(() => [9.2, 26.8]) }, 5);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => shownBand(everyRungBand, i)), [null, null, [9.2, 26.8], null, null], 'a band on another rung is never shown');
  assert.ok(heightCardHtml(p, 4, 2.5).startsWith(`<span class="bc-hv">2.5${NBSP}m</span><small>No height data · 2.5 m fill value, not a measurement`));
  assert.equal(heightCardHtml(p, 9, 5), null, 'an index the arrays do not cover prints nothing of its own');
});

/* Amendment 8 drift guard: the pipeline (scripts/_src_obheights.py) writes the towers sentence into every area's heightNote and the
   front end prints HEIGHTS_TOWERS in the tooltip; the two are one sentence, so they may never differ again. */
test('the towers sentence inside every Hyderabad heightNote (data and served file) is exactly HEIGHTS_TOWERS', () => {
  const read = (rel) => JSON.parse(readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8'));
  for (const k of ALL_KEYS) {
    const id = k.split('/')[2];
    for (const [where, note] of [[`data/cities/hyderabad/${id}-buildings.json heightNote`, read(`data/cities/hyderabad/${id}-buildings.json`).heightNote],
      [`public/heat-map/data/${id}.json heightsNote`, read(`public/heat-map/data/${id}.json`).heightsNote]]) {
      assert.equal(typeof note, 'string', where);
      const towers = note.match(/For towers,[^]*?\.(?=\s|$)/g);
      assert.deepEqual(towers, [HEIGHTS_TOWERS], `${where}: one towers sentence, equal to HEIGHTS_TOWERS`);
      assert.ok(!note.includes('take published heights'), `${where}: Amendment 8's dropped clause is back`);
    }
  }
});

/* Fable FE re-check N3: the phrase is tied to the file's own height source, not to the file's shape. */
test('N3: "as measured in" takes its year from the file\'s source; no year, or another city\'s height source, prints no phrase', () => {
  const card = (file) => heightCardHtml(parseHeightProvenance(file, 5), 2, 18.0).replace(/^.*<small>/, '');
  assert.ok(card(FILE).startsWith('Satellite estimate, as measured in 2023 · '), 'Hyderabad unchanged');
  const { source: _drop, ...noSource } = FILE;
  const AMSTERDAM = '3D BAG (tudelft3d + 3DGI), v20250903, BAG footprints; heights from the AHN point clouds (AHN5 © Het Waterschapshuis, '
    + 'CC BY 4.0; AHN4 and AHN3, CC0), CC BY 4.0';
  for (const f of [noSource, { ...FILE, source: AMSTERDAM }, { ...FILE, source: 'Google Open Buildings 2.5D Temporal median' },
    { ...FILE, source: 'GSI DEM5A (2019) minus DEM, by footprint' }, { ...FILE, source: 42 }]) {
    assert.equal(parseHeightProvenance(f, 5).measuredYear, null, String(f.source));
    assert.ok(card(f).startsWith('Satellite estimate · '), String(f.source));
    assert.ok(heightCardHtml(parseHeightProvenance(f, 5), 3, 97.5).includes('<small>Unverified height · '), String(f.source));
  }
  assert.equal(satelliteYear('Google Open Buildings 2.5D Temporal (2024) median'), 2024, 'a later release prints its own year');
  /* the shipped files: every Hyderabad area file names 2023; Amsterdam's area file names no Open Buildings year */
  const pub = (id) => JSON.parse(readFileSync(new URL(`../../public/heat-map/data/${id}.json`, import.meta.url), 'utf8'));
  for (const k of ALL_KEYS) assert.equal(satelliteYear(pub(k.split('/')[2]).source), 2023, k);
  assert.equal(satelliteYear(pub('canal-ring').source), null);
});

test('Amendment 7: the two satellite rungs say "as measured in 2023"; the other rungs do not', () => {
  const p = parseHeightProvenance(FILE, 5);
  const small = (i, h) => heightCardHtml(p, i, h).replace(/^.*<small>/, '');
  assert.ok(small(2, 18.0).startsWith('Satellite estimate, as measured in 2023 · '));
  assert.ok(small(3, 97.5).startsWith('Unverified height, as measured in 2023 · '));
  assert.equal(measuredWhen(2023), 'as measured in 2023');
  assert.equal(p.measuredYear, 2023);
  for (const i of [0, 1, 4]) assert.ok(!/2023/.test(small(i, 10)), `rung ${FILE.heightTiers[i]} carries no date`);
  assert.deepEqual(H_SOURCES.map((s) => rungLabel(s, 2023)), ['Published height', 'From floor count', 'Satellite estimate, as measured in 2023',
    'Unverified height, as measured in 2023', 'No height data']);
  assert.equal(parseHeightProvenance({ b: [] }, 0), null, 'a file with no hs (Kolkata, Bengaluru, Amsterdam) has no provenance, so no card line changes');
});

test('hRefs: a published / floors row links its source(s) in a new tab; absent means no link; a malformed block THROWS', () => {
  const refs = { 0: ['https://example.org/a?x=1&y="2"'], 1: ['https://example.org/b', 'https://example.org/c'] };
  assert.throws(() => parseHeightProvenance({ ...FILE, hRefs: refs }, 5), /https URLs/, 'a quote in a URL is refused, not escaped and shipped');
  const p = parseHeightProvenance({ ...FILE, hRefs: { 0: ['https://example.org/a?x=1&y=2'], 1: ['https://example.org/b', 'https://example.org/c'] } }, 5);
  assert.equal(heightCardHtml(p, 0, 100.0), `<span class="bc-hv">100.0${NBSP}m</span><small>Published height · a published figure with a cited source, not laser-checked`
    + ' · <a href="https://example.org/a?x=1&amp;y=2" target="_blank" rel="noopener noreferrer">source</a></small>');
  assert.equal(heightCardHtml(p, 1, 40.0), `<span class="bc-hv">40.0${NBSP}m</span><small>From floor count · floors times a storey height for its use, not laser-checked`
    + ' · <a href="https://example.org/b" target="_blank" rel="noopener noreferrer">source</a>'
    + ' · <a href="https://example.org/c" target="_blank" rel="noopener noreferrer">source 2</a></small>');
  for (const i of [2, 3, 4]) assert.ok(!heightCardHtml(p, i, 10).includes('<a '), `rung ${i}: no link`);
  /* absent: today's card, byte for byte */
  const bare = parseHeightProvenance(FILE, 5);
  assert.equal(bare.refs.size, 0);
  assert.equal(heightCardHtml(bare, 0, 153.0), `<span class="bc-hv">153.0${NBSP}m</span><small>Published height · a published figure with a cited source, not laser-checked</small>`);
  const bad = (hRefs, re) => assert.throws(() => parseHeightProvenance({ ...FILE, hRefs }, 5), re, JSON.stringify(hRefs));
  bad([], /must be an object/);
  bad(null, /must be an object/);
  bad({ 5: ['https://example.org'] }, /not a row index/);
  bad({ '01': ['https://example.org'] }, /not a row index/);
  bad({ '-1': ['https://example.org'] }, /not a row index/);
  bad({ 2: ['https://example.org'] }, /a ob25d row; only published and floors/);
  bad({ 4: ['https://example.org'] }, /a fill row/);
  bad({ 3: ['https://example.org'] }, /a ob25d-unverified row/);
  bad({ 0: [] }, /https URLs/);
  bad({ 0: 'https://example.org' }, /https URLs/);
  bad({ 0: ['http://example.org'] }, /https URLs/);
  bad({ 0: ['javascript:alert(1)'] }, /https URLs/);
  bad({ 0: ['https://example.org/a b'] }, /https URLs/);
});

test('absent arrays mean today\'s behaviour: null, for every other city\'s file; a malformed block THROWS, never half-reads', () => {
  assert.equal(parseHeightProvenance({ center: [0, 0], sizeM: 2800, b: [] }, 0), null);
  const bad = (patch, re) => assert.throws(() => parseHeightProvenance({ ...FILE, ...patch }, 5), re);
  bad({ hs: [0, 1, 2] }, /hs has 3 entries for 5 buildings/);
  bad({ hs: [0, 1, 2, 3, 9] }, /not an index into heightTiers/);
  bad({ hs: [0, 1, 2, 3, 1.5] }, /not an index/);
  bad({ hb: [null] }, /hb has 1 entries for 5 buildings/);
  bad({ hb: [null, null, [30, 10], null, null] }, /neither null nor \[lo, hi\]/);
  bad({ hb: [null, null, [-1, 10], null, null] }, /neither null nor/);
  bad({ heightTiers: ['published', 'laser'] }, /heightTiers must be/);
  bad({ heightTiers: ['published', 'published', 'floors', 'fill', 'ob25d'] }, /repeats a key/);
  bad({ heightTiers: undefined }, /heightTiers must be/);
  assert.throws(() => parseHeightProvenance({ hs: [0] }, 1), /heightTiers/);
});

test('the heat-map app wires the card to the arrays and the tooltip to the area, and leaves Kolkata\'s start-up rule alone', () => {
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  assert.match(app, /parseHeightProvenance\(d, d\.b\.length\)/);
  assert.match(app, /heightCardHtml\(heightProv, b\.idx, b\.h\)/);
  assert.match(app, /const hRung = heightProv \? sourceOf\(heightProv, b\.idx\) : null;/);
  assert.match(app, /hyderabadHeightsNote\(state\.ward, hRung, heightProv \? shownBand\(heightProv, b\.idx\) !== null : false\)/, 'the tooltip\'s band sentence follows the card\'s band');
  assert.match(app, /heightsNote\(resolve\(state\.ward\)\.city\.id\)/, 'the per-city rule is still asked');
  assert.match(app, /provHtml \?\? \(b\.fill/, 'a file with no provenance falls through to the fill-value wording it always had');
});

/* AUDIT-final B2: the label speaks for the laser check's population only. Every area x every rung, pinned. */
const BADGE_MATRIX = {
  'in/hyderabad/jubilee-hills': { published: null, floors: null, 'ob25d': 'Checked', 'ob25d-unverified': null, fill: null },
  'in/hyderabad/hitec-madhapur': { published: null, floors: null, 'ob25d': 'Not yet checked', 'ob25d-unverified': null, fill: null },
  'in/hyderabad/gachibowli-iiit': { published: null, floors: null, 'ob25d': 'Not yet checked', 'ob25d-unverified': null, fill: null },
};

test('the visible height badge: on the ob25d rung only (Checked in Jubilee Hills, Not yet checked elsewhere); never on fill, unverified, published or floors', () => {
  assert.equal(BADGED_SOURCE, 'ob25d');
  assert.deepEqual(Object.keys(BADGE_MATRIX), KEYS);
  for (const [k, row] of Object.entries(BADGE_MATRIX)) {
    assert.deepEqual(Object.keys(row), RUNGS, 'every rung of the ladder');
    for (const r of RUNGS) {
      const got = heightBadgeLabel(k, r);
      const want = row[r];
      assert.deepEqual(got, want === null ? null : { text: want, name: `Area heights: ${want}` }, `${k} × ${r}`);
      if (got !== null) assert.ok(!/validated|calibrated/i.test(`${got.text} ${got.name}`), `${k} × ${r}`);
    }
    assert.equal(heightBadgeLabel(k, null), null, `${k}: no provenance, no label`);
  }
  for (const k of ['in/kolkata/ballygunge', 'in/bengaluru/mg-road', 'nl/amsterdam/canal-ring', 'in/hyderabad/nowhere', '']) {
    for (const r of [...RUNGS, null]) assert.equal(heightBadgeLabel(k, r), null, `${k} × ${r}`);
  }
  /* the app prints it in #bcH after the number, before the provenance line, only inside the Hyderabad branch, with its name */
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  const branch = app.slice(app.indexOf('if (hyHeightsNote !== null) {'), app.indexOf("} else if (hCell?.hasAttribute('data-heights-badge'))"));
  assert.ok(branch.length > 0, 'the Hyderabad branch is where it was');
  assert.match(branch, /const badgeLabel = heightBadgeLabel\(state\.ward, hRung\);/);
  assert.match(branch, /hCell\?\.setAttribute\('data-heights-badge', badgeLabel\?\.text \?\? ''\);/, 'the printed word, or none');
  assert.match(branch, /tag\.className = 'bc-hbadge';/);
  assert.match(branch, /tag\.setAttribute\('aria-label', badgeLabel\.name\);/);
  assert.match(branch, /tag\.textContent = badgeLabel\.text;/);
  assert.match(branch, /hCell\.insertBefore\(tag, hCell\.querySelector\('small'\)\);/);
  assert.equal((app.match(/bc-hbadge/g) ?? []).length, 1, 'created in one place only');
  assert.ok(app.indexOf("setHTML('bcH'") < app.indexOf('const badgeLabel'), 'set after the cell is rewritten, so another area never keeps it');
  assert.ok(app.includes("hCell?.setAttribute('title', hyHeightsNote);"), 'the tooltip stays');
  /* editorial, not a chip: the card's label type, no box of any kind, and never hidden behind hover */
  const css = readFileSync('src/styles/obos-v2/screens/building.css', 'utf8');
  const rules = css.split('\n').filter((l) => l.includes('bc-hbadge'));
  assert.equal(rules.length, 1, 'one rule');
  assert.match(rules[0], /font: 600 10px\/1\.35 var\(--sans\); letter-spacing: 0\.06em; text-transform: uppercase; color: var\(--ink-2\);/);
  assert.match(rules[0], /white-space: nowrap;/, 'the label never wraps (phone, 390 px): it moves to its own line as a unit');
  assert.match(rules[0], /display: inline-block;/, 'an atomic inline: the value and the badge are adjacent spans with no space, so without it the line has nowhere to break and the badge runs over the next column');
  assert.ok(!/border|radius|background|box-shadow|outline|::?before|::?after|:hover|display: none|visibility|opacity/.test(rules[0]), rules[0]);
  assert.ok(!/bc-hbadge/.test(readFileSync('src/styles/obos-v2/phone.css', 'utf8')), 'nothing hides it on a phone');
});

test('the Floors row: on a provenance file, shown ONLY on a floors row that exports its count, printing that count (QA M3)', () => {
  const p = parseHeightProvenance(FILE, 5);
  for (let i = 0; i < 5; i++) assert.equal(showFloorsRow(p, i), false, `rung ${FILE.heightTiers[i]}: no hFloors, no row (h / 3.2 is not a counted number)`);
  assert.equal(Math.max(1, Math.round(40 / 3.2)), 13, 'the number the row would have printed for T-Hub 2.0 (10 floors sourced)');
  const counted = parseHeightProvenance({ ...FILE, hFloors: { 1: 10 } }, 5);
  assert.equal(sourcedFloors(counted, 1), 10);
  assert.equal(showFloorsRow(counted, 1), true, 'the floors rung with its exported count');
  for (const i of [0, 2, 3, 4]) assert.equal(showFloorsRow(counted, i), false, `rung ${FILE.heightTiers[i]}`);
  assert.equal(showFloorsRow(null, 0), true, 'no provenance (Kolkata, Bengaluru, Amsterdam): the row is as it always was');
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  assert.match(app, /floorsRow\.hidden = !showFloorsRow\(heightProv, b\.idx\);/);
  assert.match(app, /setText\('bcF', counted !== null \? String\(counted\) : b\.fill \? '—' : String\(Math\.max\(1, Math\.round\(b\.h \/ 3\.2\)\)\)\);/,
    'the exported count where there is one; the no-provenance value is unchanged');
});

test('the Floors header: "Floors" for a sourced count, "Floors ≈" for the estimate; cities without hFloors stay "Floors ≈"', () => {
  assert.equal(floorsHeader(true), 'Floors');
  assert.equal(floorsHeader(false), 'Floors ≈');
  const none = parseHeightProvenance(FILE, 5);
  for (let i = 0; i < 5; i++) assert.equal(floorsHeader(sourcedFloors(none, i) !== null), 'Floors ≈', 'no hFloors: estimate header');
  const counted = parseHeightProvenance({ ...FILE, hFloors: { 1: 10 } }, 5);
  assert.equal(floorsHeader(sourcedFloors(counted, 1) !== null), 'Floors');
  assert.equal(floorsHeader(sourcedFloors(counted, 0) !== null), 'Floors ≈');
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  assert.match(app, /floorsLabel\.textContent = floorsHeader\(counted !== null && !\(heightProv !== null && floorsApproximate\(heightProv, b\.idx\)\)\);/);
  assert.match(readFileSync('src/components/ClimateEngine/v2/BuildingCardV2.astro', 'utf8'), /<dt>Floors ≈<\/dt>/, 'static default unchanged');
});

test('hFloors: absent means an empty map; present-but-malformed THROWS, in hRefs\' strict style', () => {
  assert.equal(parseHeightProvenance(FILE, 5).floors.size, 0);
  const ok = parseHeightProvenance({ ...FILE, hFloors: { 1: 22 } }, 5);
  assert.deepEqual([...ok.floors], [[1, 22]]);
  const bad = (hFloors, re) => assert.throws(() => parseHeightProvenance({ ...FILE, hFloors }, 5), re, JSON.stringify(hFloors));
  bad([], /hFloors must be an object/);
  bad(null, /hFloors must be an object/);
  bad({ 5: 3 }, /not a row index/);
  bad({ '01': 3 }, /not a row index/);
  bad({ '1.0': 3 }, /not a row index/);
  for (const i of [0, 2, 3, 4]) bad({ [i]: 3 }, /only floors rows carry a floor count/);
  bad({ 1: 0 }, /integer from 1 to 200/);
  bad({ 1: 2.5 }, /integer from 1 to 200/);
  bad({ 1: '22' }, /integer from 1 to 200/);
  bad({ 1: MAX_FLOORS + 1 }, /integer from 1 to 200/);
  bad({ 1: null }, /integer from 1 to 200/);
});

test('hFloorsApprox (audit NIT 8): a project-wide count keeps its number under "Floors ≈"; absent is today; malformed THROWS', () => {
  const two = { ...FILE, heightTiers: ['published', 'floors', 'ob25d', 'ob25d-unverified', 'fill'], hs: [1, 1, 2, 3, 4] };
  const base = { ...two, hFloors: { 0: 15, 1: 20 } };
  const today = parseHeightProvenance(base, 5);
  assert.equal(today.floorsApprox.size, 0, 'absent: no row is approximate');
  assert.deepEqual([0, 1].map((i) => floorsHeader(sourcedFloors(today, i) !== null && !floorsApproximate(today, i))), ['Floors', 'Floors']);
  const p = parseHeightProvenance({ ...base, hFloorsApprox: ['1'] }, 5);
  assert.deepEqual([...p.floorsApprox], [1]);
  assert.equal(sourcedFloors(p, 1), 20, 'the count itself is unchanged');
  assert.equal(floorsApproximate(p, 0), false);
  assert.equal(floorsApproximate(p, 1), true);
  assert.equal(floorsHeader(sourcedFloors(p, 1) !== null && !floorsApproximate(p, 1)), 'Floors ≈');
  assert.equal(floorsHeader(sourcedFloors(p, 0) !== null && !floorsApproximate(p, 0)), 'Floors');
  assert.equal(showFloorsRow(p, 1), true, 'the row still shows, with its count');
  assert.equal(parseHeightProvenance({ ...base, hFloorsApprox: [] }, 5).floorsApprox.size, 0);
  const bad = (hFloorsApprox, re, file = base) => assert.throws(() => parseHeightProvenance({ ...file, hFloorsApprox }, 5), re, JSON.stringify(hFloorsApprox));
  bad({ 1: true }, /must be a list/);
  bad('1', /must be a list/);
  bad(null, /must be a list/);
  bad([1], /not a row index/, base);
  bad(['01'], /not a row index/);
  bad(['1.0'], /not a row index/);
  bad(['-1'], /not a row index/);
  bad(['5'], /not a row index/);
  bad(['2'], /has no hFloors count/); // an ob25d row
  bad(['1'], /has no hFloors count/, two);
  bad(['1', '1'], /repeats row 1/);
});

test('bNames: a sparse name per row, independent of the ladder; absent means an empty map; malformed THROWS', () => {
  assert.equal(parseBuildingNames({ b: [] }, 0).size, 0, 'every city today: no names, "#825" as before');
  const names = parseBuildingNames({ bNames: { 0: 'My Home Twitza', 4: 'T-hub 2.0' } }, 5);
  assert.deepEqual([...names], [[0, 'My Home Twitza'], [4, 'T-hub 2.0']]);
  assert.equal(parseBuildingNames({ bNames: { 2: 'x'.repeat(MAX_NAME_CHARS) } }, 5).get(2).length, MAX_NAME_CHARS);
  const bad = (bNames, re) => assert.throws(() => parseBuildingNames({ bNames }, 5), re, JSON.stringify(bNames));
  bad([], /bNames must be an object/);
  bad(null, /bNames must be an object/);
  bad('Twitza', /bNames must be an object/);
  bad({ 5: 'A' }, /not a row index/);
  bad({ '-1': 'A' }, /not a row index/);
  bad({ '007': 'A' }, /not a row index/);
  for (const v of ['', ' Twitza', 'Twitza ', 'x'.repeat(MAX_NAME_CHARS + 1), 'a\nb', '<b>Twitza</b>', 7, null, ['Twitza']]) {
    bad({ 0: v }, /not a trimmed name/);
  }
  const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
  assert.match(app, /buildingNames = parseBuildingNames\(d, d\.b\.length\)/);
  assert.match(app, /setText\('bcId', bName \?\? `#\$\{b\.idx\}`\);/, 'the name in the title row, else "#825" exactly as before');
});

test('rule L2 (heights-PREREG Amendment A): "up to Y m" when the band\'s lower end is at or below the fill height; else "likely X–Y m"', () => {
  assert.equal(FILL_HEIGHT_M, 2.5);
  assert.equal(bandWords([0, 8.6]), `up to 9${NBSP}m`);
  assert.equal(bandWords([2.5, 12.2]), `up to 12${NBSP}m`, 'at the fill height exactly');
  assert.equal(bandWords([2.6, 12.2]), `likely 3–12${NBSP}m`, 'just above it');
  assert.equal(bandWords([16.8, 30.1]), `likely 17–30${NBSP}m`);
  const p = parseHeightProvenance({ ...FILE, hb: [null, null, [0, 8.6], null, null] }, 5);
  assert.equal(heightCardHtml(p, 2, 1.5), `<span class="bc-hv">1.5${NBSP}m</span><small>Satellite estimate, as measured in 2023 · Open Buildings 2.5D, median over the footprint · up to 9${NBSP}m</small>`);
  assert.deepEqual(shownBand(p, 2), [0, 8.6], 'display only: the numbers are unchanged');
  assert.ok(!/likely 0–/.test(heightCardHtml(p, 2, 1.5)));
});
