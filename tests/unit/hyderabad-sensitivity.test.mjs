// tests/unit/hyderabad-sensitivity.test.mjs
// The founder-approved sensitivity rules for Hyderabad's wave 2 (6 Dec 2026; research next-areas/wave2/WAVE2-PLAN.md section 8), pinned on
// EVERYTHING the five areas ship: the committed layers, the browser exports, the ward-table rows, the Air-card placements and the copy.
//   Hussain Sagar: labels only for the lake, Tank Bund and Necklace Road; no water-quality or immersion layer; no Secretariat, anywhere.
//   Kokapet-Neopolis and the Financial District: construction land is bare ground, and a planned (unbuilt) height is never shown.
//   Moosapet, Kokapet and the Financial District: no auction or land-value content.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { wardsOfCity } from '../../src/data/cities.ts';
import * as copy from '../../src/data/hyderabad-copy.ts';
import { candidatesFor } from '../../src/lib/aqi/stations.ts';

const DATA = 'data/cities/hyderabad', PUB = 'public/heat-map/data';
const WAVE2 = ['moosapet-erragadda', 'ameerpet-punjagutta', 'hussain-sagar', 'kokapet-neopolis', 'financial-district'];
const ALL = ['jubilee-hills', 'hitec-madhapur', 'gachibowli-iiit', ...WAVE2];

/** Every file an area ships: its committed layers and its browser exports (the surface PNG is pixels, not words, and is left out). */
function shipped(id) {
  const mine = (dir) => readdirSync(dir).filter((f) => (f === `${id}.json` || f.startsWith(`${id}-`)) && /\.(geo)?json$/.test(f)).map((f) => `${dir}/${f}`);
  const files = [...mine(DATA), ...mine(PUB)];
  assert.ok(files.length >= 9, `${id}: expected its committed layers and exports, found ${files.length}`);
  return files;
}
/** All the words an area puts in front of a reader or a reuser: shipped files, its ward row, its Air-card ladder, and the copy module. */
function words(id) {
  const w = wardsOfCity('hyderabad').find((x) => x.id === id);
  const air = candidatesFor(`in/hyderabad/${id}`).map((s) => `${s.name} ${s.placement ?? ''}`);
  const text = Object.values(copy).filter((v) => typeof v === 'string' || typeof v === 'object').map((v) => JSON.stringify(v));
  return [...shipped(id).map((f) => readFileSync(f, 'utf8')), JSON.stringify(w), ...air, ...text].join('\n');
}

test('no Secretariat mention anywhere: not in any wave-2 artefact, the ward table, the Air card, the copy, or the app source', () => {
  for (const id of WAVE2) assert.ok(!/secretariat/i.test(words(id)), `${id}: mentions the Secretariat`);
  const src = ['src/data/cities.ts', 'src/data/hyderabad-copy.ts', 'src/lib/aqi/stations.ts', 'src/data/metar-stations.ts'];
  for (const f of src) assert.ok(!/secretariat/i.test(readFileSync(f, 'utf8')), f);
});

test('Hussain Sagar: no water-quality, pollution or immersion layer, annotation or field; the water layer is geometry and a class only', () => {
  const t = words('hussain-sagar');
  assert.ok(!/immersion|idol|water[- ]quality|sewage|effluent|eutroph|algal|\bFTL\b|full tank level|buffer zone/i.test(t),
    'a water-quality, immersion or FTL word in a Hussain Sagar artefact');
  const water = JSON.parse(readFileSync(`${PUB}/hussain-sagar-water.json`, 'utf8'));
  for (const p of [...water.polys, ...water.lines]) assert.deepEqual(Object.keys(p).sort(), ['k', 'p'], 'a water feature carries a class and a ring, nothing else');
  assert.ok(!existsSync(`${PUB}/hussain-sagar-water-quality.json`) && !readdirSync(PUB).some((f) => f.startsWith('hussain-sagar') && /quality|immersion/i.test(f)));
});

test('Hussain Sagar: no labels but the lake, Tank Bund and Necklace Road; no feature in any layer carries a name', () => {
  /* the area's own title (the buildings file's `name`) is the card heading, not a map label */
  const ALLOWED = new Set(['Hussain Sagar', 'Tank Bund', 'Necklace Road', 'Hussain Sagar–Necklace Road', 'Tank Bund Road', 'Lower Tank Bund Road',
    'Upper Tank Bund Road']);
  for (const f of shipped('hussain-sagar')) {
    const named = [];
    const walk = (v, key) => {
      if (Array.isArray(v)) { v.forEach((x) => walk(x, key)); return; }
      if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) walk(x, k); return; }
      if (typeof v === 'string' && /^(label|labels|title|poi|names?)$/i.test(key ?? '') && v !== 'hussain-sagar') named.push(v);
    };
    walk(JSON.parse(readFileSync(f, 'utf8')));
    for (const n of named) assert.ok(ALLOWED.has(n), `${f}: labels "${n}", which is not the lake, Tank Bund or Necklace Road`);
  }
  for (const f of ['hussain-sagar-roads.json', 'hussain-sagar-trees.json']) {
    const d = JSON.parse(readFileSync(`${PUB}/${f}`, 'utf8'));
    const rows = d.ways ?? d.trees;
    assert.ok(rows.every((r) => Array.isArray(r) || !Object.keys(r).some((k) => /name|label|title/i.test(k))), `${f}: a feature carries a name`);
  }
  /* no building card carries a name there (_src_obheights.CARD_NAMES_OFF): no bNames on the export, no names in the cards file */
  assert.ok(!('bNames' in JSON.parse(readFileSync(`${PUB}/hussain-sagar.json`, 'utf8'))), 'a Hussain Sagar building card is named');
  assert.deepEqual(JSON.parse(readFileSync(`${DATA}/hussain-sagar-cards.json`, 'utf8')).names, {}, 'the cards file names a Hussain Sagar building');
  /* the road labels (fetch-road-labels.py HYD_LABEL_ALLOW) name Tank Bund and Necklace Road only */
  const labels = JSON.parse(readFileSync(`${PUB}/hussain-sagar-road-labels.geojson`, 'utf8'));
  assert.ok(labels.features.length > 0, 'Tank Bund and Necklace Road are labelled');
  for (const f of labels.features) assert.match(f.properties.name, /^((Lower |Upper )?Tank Bund Road|Necklace Road)$/, f.properties.name);
  /* no statue or POI: the Buddha statue footprint is dropped from the buildings layer (not a building, and not a label) */
  assert.ok(!/buddha|statue|gibraltar/i.test(words('hussain-sagar')), 'a statue or POI name in a Hussain Sagar artefact');
});

/* Founder rule A1/B1: construction land is drawn as bare ground, and an unbuilt tower is never extruded to its planned height. The planned
   figures below are the wave-2 tables' under-construction / proposed rows (all `do_not_use`): none may appear as a shipped height. */
const PLANNED_M = [235, 171, 148.5, 173.2, 178.2, 184.8, 151.8, 161.7, 181.5, 165, 132, 194.7, 204, 201.3, 146.8];
test('Kokapet and the Financial District: construction land is bare ground; no planned height is shown, and no building is taller than a built one', () => {
  for (const id of ['kokapet-neopolis', 'financial-district']) {
    const ctx = JSON.parse(readFileSync(`${DATA}/${id}-context.json`, 'utf8'));
    assert.ok(!ctx.green.some((g) => /construction|brownfield|greenfield|plot/i.test(g.cls)), `${id}: construction land is drawn green`);
    const b = JSON.parse(readFileSync(`${DATA}/${id}-buildings.json`, 'utf8'));
    const hs = b.b.map((r) => r.h);
    for (const p of PLANNED_M) assert.ok(!hs.includes(p), `${id}: ships the planned height ${p} m`);
    /* a ceiling, not the tallest: since the completion gate and the Fable audits no tower takes a published or floors height above
       49.5 m here (Rainbow Vistas Phase 1, 15 x 3.3 m); the satellite rung tops out near 98 m (tallest shipped 96.0 m; Fable re-check NIT 4) */
    assert.ok(Math.max(...hs) <= 100, `${id}: max ${Math.max(...hs)} m is above any built tower in the square`);
    /* the founder's Amendment 5 methods line is the one permitted mention: it says part-built 2023 structures show the height they had reached */
    const pub = readFileSync(`${PUB}/${id}.json`, 'utf8').replace(copy.HEIGHTS_AS_MEASURED, '');
    assert.ok(!/under construction|proposed|planned height|launching/i.test(pub), `${id}: the export speaks of unbuilt towers`);
  }
});

test('Moosapet, Kokapet and the Financial District: no auction or land-value content', () => {
  const BANNED = /auction|land[- ]value|land price|price per|per (sq\.? ?(ft|yd|m)|square (foot|feet|yard|metre)|acre)|crore|lakh|₹|\bINR\b|rate card|guideline value|real estate/i;
  for (const id of ['moosapet-erragadda', 'kokapet-neopolis', 'financial-district']) {
    const t = words(id);
    const m = t.match(BANNED);
    assert.equal(m, null, `${id}: auction or land-value content ("${m?.[0]}")`);
  }
});

/* Fable final audit M3 and M4 (main session's calls, 7 Dec 2026). Building names and road labels are names, never research notes ("(outside
   buffer)"), and no card names a seat or office of government, the police, or a security, military or custodial site. Only names and labels
   are scanned: an area's body line (Kokapet's "outside the 2016 GHMC limit") is prose, not a name. */
const NOTE_WORDS = /\b(?:buffer|outside|note)\b/i;
/* Mirrors CARD_NAME_BANNED in scripts/_src_obheights.py, as widened by the Fable final round S-1 (15 Dec 2026). */
const OFFICE_WORDS = new RegExp(String.raw`secretariat|chief minister|cm['’]s|raj bhavan|governor|inspector general|commissioner of police|police|dgp|`
  + String.raw`security|intelligence|army|military|cantonment|jail|prison|\bsainik\b|`
  + String.raw`\bmlas?\b|\bjudges?\b|\bjudicial\b|\btribunals?\b|\b(?:high|supreme|district|civil|sessions|family|magistrate|law)\s+courts?\b|`
  + String.raw`\bdrdo\b|\bcisf\b|\bcrpf\b|\bbsf\b|\bitbp\b|\bnaval\b|\bnavy\b|\bair[\s\-]*force\b|\bdefen[cs]e\b|\bordnance\b|`
  + String.raw`\bcollector(?:ate)?s?\b|\bministers?\b|\bministry\b|\bofficers?['’]?s?\s+(?:quarters|colony|residen\w*)|`
  + String.raw`(?:state|government|govt\.?|vip)[\s\-]+guest[\s\-]*house|circuit\s+house`, 'i');
test('names: the widened sensitivity pattern blocks each S-1 word and keeps ordinary public names', () => {
  for (const x of ['MLA Quarters', 'Judges Quarters', 'High Court of Telangana', 'DRDO Guest House', 'CISF Unit', 'CRPF Camp', 'Naval Dockyard',
    'Indian Air Force Station', 'Air-Force Club', "Collector's Office", "Minister's Quarters", 'Officers Colony', 'State Guest-House', 'State Guest House', 'Circuit House'])
    assert.ok(OFFICE_WORDS.test(x), `${x} must be blocked`);
  for (const x of ['Food court', 'Administer Solutions', 'Navya Hospital', 'Tech Mahindra Guest House', 'Inorbit Mall Cyberabad', 'Apollo Hospitals',
    'Ratnadeep Supermarket', 'Narayana Junior College', 'TV5 Office'])
    assert.ok(!OFFICE_WORDS.test(x), `${x} must stay`);
});
test('names and labels: no research note and no government, police, security, military or custodial site, in any of the eight areas', () => {
  let n = 0;
  for (const id of ALL) {
    const names = [...Object.values(JSON.parse(readFileSync(`${PUB}/${id}.json`, 'utf8')).bNames ?? {}),
      ...Object.values(JSON.parse(readFileSync(`${DATA}/${id}-cards.json`, 'utf8')).names)];
    const labels = JSON.parse(readFileSync(`${PUB}/${id}-road-labels.geojson`, 'utf8')).features.map((f) => f.properties.name);
    for (const x of [...names, ...labels]) { n += 1; assert.ok(!NOTE_WORDS.test(x), `${id}: "${x}" carries a note word`); }
    for (const x of names) assert.ok(!OFFICE_WORDS.test(x), `${id}: the card name "${x}" names a government, police, security or custodial site`);
    assert.ok(!names.some((x) => /\(/.test(x) && /outside|buffer|cybercity/i.test(x)), `${id}: a table parenthetical reached a card`);
  }
  assert.ok(n > 900, `${n} names and labels scanned`);
  /* the scan is of names: Kokapet's body line, which does say "outside", is not one of them */
  const kokapet = wardsOfCity('hyderabad').find((w) => w.id === 'kokapet-neopolis');
  assert.ok(/outside/i.test(JSON.stringify(kokapet)), 'Kokapet\'s body line still says "outside the 2016 GHMC limit"');
});

/* M4, main session's call 7 Dec 2026: privacy wins over name coverage. Off an anchored landmark a card is named only on a building Overture
   calls public-facing (scripts/_src_obheights.py PUBLIC_CLASSES / PUBLIC_SUBTYPES); never on a home class, a home word or a withheld id. The
   audit's two private names and two home names are unnamed everywhere. */
test('names: the private and home names the audit found are not shown, and every withheld id is unnamed', () => {
  /* every private, personal or state-run name of the two Fable audits (Fable re-check M-1) */
  const GONE = ['geethika kanumili', 'Nandamuri', 'madhavis residence', 'vellanki subba Rao', 'Himakar.V', 'CHATINYA BANKRU',
    'Dubbaka Krishna Moorthy Residency', '7-1-222', 'Satyanarayana Nilayam 14-20-130', 'prabhakar building', "Vaishnavi's Ananda Nilayam",
    "Charmi's Ganesh Nilayam", "Riddhi's Nest", "Abhi's NG", 'Telangana State Guesthouse', 'Sainik Welfare housing', 'Amma Nilayam',
    'Villa No. 1', 'Gvr building', 'karthikeya mens PG', 'Singhania Mansion'].map((n) => new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')).concat([/^villa\s*(?:no\.?\s*)?\d+$/i]);
  const HOME = /\bnil[a]?y[a]?m\b|\bnivas(?:am)?\b|\bkut(?:ee|i)r\b|\bresiden(?:ce|cy)\b|\bvillas?\b|['’]s\s+house\b/i;
  const withheld = JSON.parse(readFileSync(`${DATA}/name-withheld-ids.json`, 'utf8')).ids;
  assert.ok(withheld.length > 0 && withheld.every((w) => w.overtureId && w.reason));
  for (const id of ['b7bd9e70-350b-4308-a75a-65928fdf4553', 'ff17dca0-b8e7-4341-a07d-55ff687f3460', 'aac03eb3-4b33-44a2-869f-05a8a4446493'])
    assert.ok(withheld.some((w) => w.overtureId === id), `${id} (S-2 / unsure names) is withheld`);
  for (const id of ALL) {
    const cards = JSON.parse(readFileSync(`${DATA}/${id}-cards.json`, 'utf8'));
    const pubNames = Object.values(JSON.parse(readFileSync(`${PUB}/${id}.json`, 'utf8')).bNames ?? {});
    for (const n of [...Object.values(cards.names), ...pubNames]) for (const g of GONE) assert.ok(!g.test(n), `${id}: "${n}" is shown`);
    const quoted = new Set(Object.keys(cards.quotes));
    for (const [sid, n] of Object.entries(cards.names)) {
      if (!quoted.has(sid)) assert.ok(!HOME.test(n), `${id}: the home name "${n}" is shown off an anchored landmark`);
      assert.ok(!withheld.some((w) => sid.startsWith(w.overtureId)), `${id}: withheld id ${sid} is named "${n}"`);
    }
  }
});

/* Fable live-page walkthrough, 15 Dec 2026: the display corrections (data/cities/hyderabad/name-display-fixes.json) reach every card and road label,
   and no old text is left in any shipped file. Source data (Overture) is never altered: the fixes are applied at build time. */
test('names: every display fix is applied on its card or road label, and no corrected text is left', () => {
  const fixes = JSON.parse(readFileSync(`${DATA}/name-display-fixes.json`, 'utf8'));
  assert.ok(fixes.buildings.length >= 15 && fixes.roads.length === 3);
  for (const f of fixes.buildings) {
    assert.ok(f.overtureId && f.why && f.old && f.new && f.old !== f.new, JSON.stringify(f));
    const cards = JSON.parse(readFileSync(`${DATA}/${f.area}-cards.json`, 'utf8')).names;
    const pub = Object.values(JSON.parse(readFileSync(`${PUB}/${f.area}.json`, 'utf8')).bNames);
    assert.equal(cards[f.overtureId], f.new, `${f.area}: ${f.old} is not shown as ${f.new}`);
    assert.ok(pub.includes(f.new), `${f.area}: the export lacks ${f.new}`);
    assert.ok(!Object.values(cards).includes(f.old) || f.old === f.new, `${f.area}: "${f.old}" still ships`);
  }
  for (const r of fixes.roads) {
    assert.ok(r.overtureIds.length > 0 && r.why && r.confirmedBy && r.old !== r.new);
    const names = JSON.parse(readFileSync(`${PUB}/${r.area}-road-labels.geojson`, 'utf8')).names;
    assert.ok(names.includes(r.new) && !names.includes(r.old), `${r.area}: road label ${r.old} -> ${r.new}`);
  }
  /* the three typos and the two address-like or lower-case names are gone everywhere */
  for (const id of ALL) {
    const shown = [...Object.values(JSON.parse(readFileSync(`${PUB}/${id}.json`, 'utf8')).bNames ?? {}),
      ...JSON.parse(readFileSync(`${PUB}/${id}-road-labels.geojson`, 'utf8')).names];
    for (const bad of ['Roasd No. 5', 'Vittal Roa Nagar', 'Golden Mile Extention Road', 'Hotel Halycon Jubilee', 'Reliance Commnications', 'Theory Cafe & Desert Bar',
      'Himalaya Book World, SR Nagar, Ameerpet, Hyderabad', 'mohammedia masjid', 'poornima hospital']) assert.ok(!shown.includes(bad), `${id}: ${bad}`);
  }
});

/* Fable re-check NIT 3: a name that names nothing is no card title: two characters or fewer, a block / tower code ("T1", "SB 1"), a door
   number or a name ending in one, "Villa No. N", or one generic word. Mirrors CARD_NAME_EMPTY in scripts/_src_obheights.py. */
test('names: no card is titled with a name that names nothing', () => {
  const EMPTY = new RegExp(String.raw`^.{0,2}$|^[A-Za-z]{1,3}[\s\-]?\d{1,3}[A-Za-z]?$|(?:^|\s)\d+(?:[-/]\d+)+[A-Za-z]?$|^villa\s*(?:no\.?\s*)?\d+$|`
    + String.raw`^(?:hospital|studio|gurudwara|gurdwara|temple|building|school|church|mosque|masjid|mandir|office|shop|store|hostel|canteen|cafe|`
    + String.raw`restaurant|clinic|bank|garage|warehouse|godown|parking|house|home|block|tower|mall|market|hall|library|creche|gym|apartments?|complex|`
    + String.raw`pharmacy|bakery|hotel|college|factory|workshop)s?$`, 'i');
  for (const t of ['B', 'T1', 'SB 1', 'Sar2', '7-1-222', 'Satyanarayana Nilayam 14-20-130', 'hospital', 'studio', 'gurudwara', 'building', 'Villa No. 27'])
    assert.ok(EMPTY.test(t), t);
  for (const t of ['ADP', 'Q-City', 'T-Hub 2.0', 'Wave Rock Tower 2.3', 'Ganesh Temple']) assert.ok(!EMPTY.test(t), t);
  for (const id of ALL) {
    const names = Object.values(JSON.parse(readFileSync(`${PUB}/${id}.json`, 'utf8')).bNames ?? {});
    for (const n of names) assert.ok(!EMPTY.test(n.trim()), `${id}: "${n}" names nothing`);
  }
});

/* HEIGHTS-STATEMENT Amendment 8: no tower ships a published height, so the towers sentence is shortened in every area's note. */
test('heights note: the towers sentence is Amendment 8\'s, in every data file and export', () => {
  const TOWERS = 'For towers, Open Buildings 2.5D under-reads and tops out near 98 m.';
  for (const id of ALL) {
    const note = JSON.parse(readFileSync(`${DATA}/${id}-buildings.json`, 'utf8')).heightNote;
    assert.ok(note.includes(` ${TOWERS} `), `${id}: the Amendment 8 towers sentence is missing`);
    assert.ok(!/take published heights|60-90 m/.test(note), `${id}: the dropped clause is still in the note`);
    assert.equal(JSON.parse(readFileSync(`${PUB}/${id}.json`, 'utf8')).heightsNote, note, `${id}: exported as written`);
  }
});
