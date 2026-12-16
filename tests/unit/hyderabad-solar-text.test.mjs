// tests/unit/hyderabad-solar-text.test.mjs — Hyderabad's solar copy, checked against the REAL pv files of every shipping area
// (tests/fixtures/hyderabad-shipping-areas.json): the area-shade sentence and its strict floor, the mapped-roof count, the plain basis text,
// the height step of "How sure", the credits for the solar sources. Kolkata's strings are pinned unchanged.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { areaShadeSentence, hyderabadBasis, mappedRoofsText, strictShadeGwh } from '../../src/scripts/climate-engine/solar-copy.ts';
import { roofRows } from '../../src/scripts/climate-engine/pv-file.ts';
import { CITY_CREDITS } from '../../src/data/city-credits.ts';
import { CANOPY_IMAGE_DATES, canopyDateSentence } from '../../src/data/hyderabad-copy.ts';
import { REGISTRY } from '../../src/scripts/climate-engine/scope/registry.ts';

const AREAS = JSON.parse(readFileSync('tests/fixtures/hyderabad-shipping-areas.json', 'utf8')).areas;
const pvOf = (a) => JSON.parse(readFileSync(`public/heat-map/data/pv-${a}.json`, 'utf8'));
const realRows = (pv) => roofRows(pv, [...pv.kwp.keys()]);
/** Values worked out once, outside this code (python, from the file's own arrays): [shade GWh, % of what the roofs would make, strict GWh]. */
const KNOWN = { 'jubilee-hills': ['4.8', 7, '2.6'], 'gachibowli-iiit': ['2.1', 6, '0.9'], 'moosapet-erragadda': ['6.8', 7, '3.8'] };

test('the area-shade sentence: the file\'s GWh, its own percentage over the area\'s energy, and the strict floor summed over the counted roofs', () => {
  for (const a of AREAS) {
    const pv = pvOf(a), rows = realRows(pv);
    /* the method is the file's own: kwh / (1 - loss) * loss over the counted roofs reproduces the shipped total to rounding */
    let total = 0;
    for (const i of rows) total += pv.kwh[i] / (1 - pv.loss[i]) * pv.loss[i];
    assert.ok(Math.abs(total / 1e6 - pv.totals.shading_loss_gwh_yr) < 0.006, `${a}: the recomputed shading ${total / 1e6} against the file's ${pv.totals.shading_loss_gwh_yr}`);
    const strict = strictShadeGwh(pv, rows);
    assert.ok(strict > 0 && strict < pv.totals.shading_loss_gwh_yr, `${a}: a floor, below the headline (${strict})`);
    const s = areaShadeSentence(pv.totals, strict);
    const pct = Math.round(100 * pv.totals.shading_loss_gwh_yr / (pv.totals.generation_gwh_yr + pv.totals.shading_loss_gwh_yr));
    assert.equal(s, `Across the whole area, shade costs about ${pv.totals.shading_loss_gwh_yr.toFixed(1)} GWh a year, ${pct}% of what these roofs would make without it, or at least ${strict.toFixed(1)} GWh under a strict roof mask.`, a);
    if (KNOWN[a]) assert.equal(s, `Across the whole area, shade costs about ${KNOWN[a][0]} GWh a year, ${KNOWN[a][1]}% of what these roofs would make without it, or at least ${KNOWN[a][2]} GWh under a strict roof mask.`, `${a}: the known values`);
  }
});

test('strictShadeGwh: a roof with loss = 1 adds nothing and nothing becomes NaN or Infinity; a not-roof is in no sum', () => {
  const pv = { kwh: [1000, 0, 500], loss: [0.1, 1, 0.5], loss_strict: [0.05, 0.4, 0.25] };
  const v = strictShadeGwh(pv, [0, 1, 2]);
  assert.ok(Number.isFinite(v));
  assert.ok(Math.abs(v - (1000 / 0.9 * 0.05 + 500 / 0.5 * 0.25) / 1e6) < 1e-12);
  assert.equal(strictShadeGwh(pv, []), 0);
});

test('the sentence bolds exactly its three figures when asked', () => {
  const s = areaShadeSentence({ shading_loss_gwh_yr: 4.779, generation_gwh_yr: 61.854 }, 2.644, (f) => `<b>${f}</b>`);
  assert.deepEqual([...s.matchAll(/<b>([^<]+)<\/b>/g)].map((m) => m[1]), ['4.8 GWh', '7%', '2.6 GWh']);
});

test('mappedRoofsText: the count, and the outlines left out with the right plural', () => {
  assert.equal(mappedRoofsText(8421, 0), '8,421 mapped roofs');
  assert.equal(mappedRoofsText(8421, 1), '8,421 mapped roofs (1 outline is left out because it is not a roof)');
  assert.equal(mappedRoofsText(3, 2), '3 mapped roofs (2 outlines are left out because they are not roofs)');
  for (const a of AREAS) {
    const pv = pvOf(a), left = pv.not_roof?.length ?? 0;
    const text = mappedRoofsText(realRows(pv).length, left);
    assert.ok(text.startsWith(`${(pv.kwp.length - left).toLocaleString('en-US')} mapped roofs`), a);
    assert.equal(text.includes('left out'), left > 0, `${a}: the parenthesis only when something is left out`);
  }
});

test('the plain basis: no internal term, every fact of the shipped basis text in plain words, and the file\'s own numbers', () => {
  for (const a of AREAS) {
    const pv = pvOf(a), t = hyderabadBasis(pv, a);
    for (const bad of [/A1/, /\bMAE\b/, /shading record/i, /\bCHM\b/, /packing factor/i, /\bkWh\/kWp\/yr\b/]) assert.doesNotMatch(t, bad, `${a}: ${bad}`);
    /* what the file says, which this text re-says in plain words: if the file moves, this fails and the text is reconsidered */
    assert.match(pv.basis, /NASA POWER irradiance/);
    assert.match(pv.basis, /Mumbai packing factor/);
    assert.match(pv.basis, /crowns 70% opaque/);
    assert.match(pv.basis, /3 m MAE/);
    assert.match(pv.basis, /0\.5 m grid/);
    assert.match(pv.basis, /Global Solar Atlas alone/);
    assert.match(pv.basis, /flat ground/);
    assert.doesNotMatch(t, /Shading comes from the Meta/, `${a}: not all shade is the canopy map's`);
    assert.match(pv.basis, /no site uncertainty model/);
    const [lo, hi] = pv.tiers.yield_bracket_kwh_per_kwp;
    assert.match(pv.basis, new RegExp(`${lo}-${hi} kWh/kWp/yr`));
    for (const must of ['NASA POWER', 'Mumbai', 'Shade from trees comes from the Meta and World Resources Institute canopy-height map (0.5 m grid); shade from buildings comes from the mapped building heights.', '70% opaque', '3 m', '0.5 m grid', 'Global Solar Atlas alone', 'flat ground', 'no model of site-level uncertainty', `${Math.round(pv.packing_factor * 100)}%`, `${lo.toLocaleString('en-US')} to ${hi.toLocaleString('en-US')} kWh per kWp`]) assert.ok(t.includes(must), `${a}: ${must}`);
  }
});

const app = readFileSync('src/scripts/climate-engine/heat-map-app.ts', 'utf8');
test('the app: Hyderabad prints the new copy, Kolkata\'s sentences are the strings they always were', () => {
  assert.match(app, /const hydSolar = \(\): boolean => splitKey\(state\.ward\)\.city === 'hyderabad';/);
  assert.ok(app.includes("`Shading costs ${t.shading_loss_gwh_yr.toFixed(1)} GWh a year. On the average roof it takes `"), 'Kolkata legend sentence unchanged');
  assert.ok(app.includes("`Across the ${NOUN} that is <b>${t.shading_loss_gwh_yr.toFixed(1)} GWh</b> a year.`"), 'Kolkata pane sentence unchanged');
  assert.ok(app.includes('<b>${n.toLocaleString()}</b> real roofs'), 'Kolkata roof count unchanged');
  assert.match(app, /setText\('brBasis', hydSolar\(\) \? hyderabadBasis\(pv, areaOf\(state\.ward\)\) : pv\.basis\)/);
  assert.match(app, /\(hydSolar\(\) \? hyderabadBasis\(pv, areaOf\(state\.ward\)\) : pv\.basis\)\.replace/);
});

test('the height step of "How sure": the checked sentence for a Checked-badge roof, the original text otherwise', () => {
  assert.match(app, /SURE_HEIGHT_CHECKED = 'Building heights were checked against laser returns for the area as a whole, not for this roof\. A survey or a drone pass would check this roof\. '/);
  assert.match(app, /getAttribute\('data-heights-badge'\) === 'Checked' \? SURE_HEIGHT_CHECKED : SURE_HEIGHT_DEFAULT/);
  const astro = readFileSync('src/components/ClimateEngine/v2/BuildingCardV2.astro', 'utf8');
  assert.ok(astro.includes('<li data-limit="height">Building height unverified for this roof. A survey or a drone pass fixes it. <button'), 'the markup (Kolkata) is untouched');
});

test('the phone peek keeps the solar heading for Hyderabad only', () => {
  const css = readFileSync('src/styles/obos-v2/phone.css', 'utf8');
  /* an id in the selector: the hiding rule's :is() list carries #bcSolLoss, so a rule without one loses on specificity (measured, 390 px) */
  assert.match(css, /\[data-phone\]\[data-area\^="in\/hyderabad\/"\] #bcard\[data-peek="1"\] #bcSol > \.bc-h \{ display: flex;/);
  assert.match(css, /\.bc-sol > \.bc-h, #bcSolLoss small\) \{ display: none; \}/, 'every other city\'s peek still hides it');
});

test('Hyderabad\'s credits name NASA POWER and the Global Solar Atlas (CC BY 4.0), and say the canopy map also shades roofs; Kolkata\'s list has none of them', () => {
  const text = (entries) => entries.filter((e) => e.kind === 'line').map((e) => e.parts.map((p) => (typeof p === 'string' ? p : p.text)).join('')).join('\n');
  const hyd = text(CITY_CREDITS.hyderabad);
  assert.match(hyd, /National Aeronautics and Space Administration \(NASA\) Langley Research Center's Prediction Of Worldwide Energy Resources \(POWER\) project funded through the NASA Earth Science Division/);
  assert.match(hyd, /Global Solar Atlas 2\.0, a free, web-based application developed and operated by Solargis s\.r\.o\. on behalf of the World Bank Group, utilizing Solargis data, with funding provided by the Energy Sector Management Assistance Program \(ESMAP\)/);
  const gsa = CITY_CREDITS.hyderabad.find((e) => e.kind === 'line' && e.parts.some((p) => typeof p !== 'string' && p.text === 'Global Solar Atlas 2.0'));
  assert.equal(gsa.licence.text, 'CC BY 4.0');
  assert.ok(gsa.modified && gsa.modified.length > 0, 'CC BY asks for a statement of changes');
  const canopy = CITY_CREDITS.hyderabad.find((e) => e.kind === 'line' && e.parts.some((p) => typeof p === 'string' && p.startsWith('Canopy height:')));
  assert.match(canopy.modified, /The rooftop-solar screen also uses this canopy map, at 0\.5 m, to work out the tree shading on roofs\./);
  assert.doesNotMatch(canopy.modified, /10 m[^.]*roofs/, 'the 10 m grid places trees; it does not shade roofs');
  assert.doesNotMatch(text(CITY_CREDITS.kolkata), /NASA|Global Solar Atlas|tree shading on roofs/);
  assert.ok(!CITY_CREDITS.kolkata.some((e) => e.kind === 'line' && /tree shading on roofs/.test(e.modified ?? '')));
});

test('every one of the eight Hyderabad areas has a canopy-image date, and the sentence says it (card note, brief and download)', () => {
  const registered = Object.keys(REGISTRY.in.cities.hyderabad.areas).sort();
  assert.equal(registered.length, 8);
  assert.deepEqual(Object.keys(CANOPY_IMAGE_DATES).sort(), registered, 'one date per registered area');
  const want = { 'hitec-madhapur': 'June 2019', 'gachibowli-iiit': 'June 2019', 'financial-district': 'June 2019', 'kokapet-neopolis': 'June 2019',
    'ameerpet-punjagutta': 'February 2020', 'hussain-sagar': 'February 2020', 'jubilee-hills': 'June 2019 and February 2020', 'moosapet-erragadda': 'June 2019 and February 2020' };
  for (const a of registered) {
    assert.equal(CANOPY_IMAGE_DATES[a], want[a], a);
    assert.equal(canopyDateSentence(a), `Trees are as seen in satellite images from ${want[a]}; trees cut or planted since are not counted.`);
  }
  assert.equal(canopyDateSentence('ballygunge'), null);
  const pv = pvOf(AREAS[0]);
  assert.ok(hyderabadBasis(pv, AREAS[0]).includes(canopyDateSentence(AREAS[0])), 'the basis text carries it');
  assert.ok(!hyderabadBasis(pv, 'ballygunge').includes('Trees are as seen'), 'an unknown area prints no date');
  assert.match(app, /canopyDateSentence\(areaOf\(state\.ward\)\)/, 'the card note carries it for Hyderabad only (hydSolar guard)');
  assert.match(app, /hydSolar\(\) \? canopyDateSentence/);
});
