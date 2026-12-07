// tests/unit/hyderabad-credits.test.mjs
// Hyderabad's credits (plan 3.4, P0-AUDIT change 9). INDIA_STACK stays byte-identical for Kolkata and Bengaluru: that is pinned by
// tests/unit/city-credits.test.mjs against tests/fixtures/credits/; this file pins what Hyderabad's OWN list says.
import assert from 'node:assert/strict';
import test from 'node:test';

import { CITY_CREDITS, CITY_CHIP_LEAD, CITY_CHIP_REQUIRED, CITY_PROVENANCE_LINE, CITY_MAP_CREDIT, CITY_CREDIT_NOTE } from '../../src/data/city-credits.ts';
import { creditListHtml, creditsPanelHtml } from '../../src/scripts/climate-engine/v2/credit-html.ts';
import { SENTINEL_CREDIT } from '../../src/scripts/climate-engine/v2/credits.ts';

const html = creditListHtml(CITY_CREDITS.hyderabad, SENTINEL_CREDIT);
const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('Hyderabad has its own list, not the India one, and says nothing false about Kolkata\'s stack', () => {
  assert.notEqual(CITY_CREDITS.hyderabad, CITY_CREDITS.kolkata);
  assert.ok(CITY_CREDITS.hyderabad.length > 0);
  assert.equal(CITY_CREDITS.kolkata, CITY_CREDITS.bengaluru, 'Kolkata and Bengaluru still share one list');
  for (const stale of ['SRTM', '3DBAG', 'AHN', 'KNMI', 'Schiphol']) assert.ok(!text.includes(stale), `Hyderabad must not carry "${stale}"`);
});

test('footprints: OSM contributors and Overture, ODbL, the release, the ODbL 4.3 notice and the modification', () => {
  assert.match(html, /Footprints © OpenStreetMap contributors, <a href="https:\/\/overturemaps\.org"[^>]*>Overture Maps Foundation<\/a>, release 2026-11-18\.0; includes Google Open Buildings and Microsoft Global ML Building Footprints\. /);
  assert.match(html, /Contains information from Overture Maps Foundation, which is made available here under the Open Database License \(ODbL\)\.<small>ODbL/);
  assert.match(html, /Modified: clipped to the study area, simplified to 0\.5 m/);
});

test('heights: Open Buildings 2.5D under ODbL (founder decision E1), the MEDIAN over each footprint, never the maximum', () => {
  assert.match(html, /Heights: <a href="https:\/\/sites\.research\.google\/gr\/open-buildings\/temporal\/"[^>]*>Google Open Buildings 2\.5D Temporal<\/a> \(2023\)<small>ODbL<\/small>/);
  assert.ok(!/Open Buildings 2\.5D Temporal<\/a> \(2023\)<small><a [^>]*>CC BY/.test(html), 'the heights chip is no longer CC BY 4.0');
  assert.match(html, /Modified: median over each footprint/);
  assert.ok(!/maxim/i.test(text), 'the maximum is not the statistic (P0-AUDIT change 9)');
});

test('published heights and floor counts are credited as what ships: cited sources, never filings (the pipeline refuses filed values)', () => {
  assert.match(text, /Published heights and sourced floor counts: developer and listing pages, news reports and reference sources \(Wikipedia, OpenStreetMap\), each linked as the source on its building card and listed per building in the area data file/);
  assert.ok(!/committed data/.test(text), 'the visitor cannot see the repository: the credit names what the card shows (AUDIT-final M5)');
  assert.ok(!/filing/i.test(text), 'no "public filings"');
});

test('UT-GLOBUS is credited as a cross-check compared during research, CC BY 4.0, never as a height source (audit NIT 3)', () => {
  assert.match(html, /Height cross-check: <a href="https:\/\/zenodo\.org\/records\/11156602"[^>]*>UT-GLOBUS<\/a>/);
  assert.ok(text.includes('Height cross-check: UT-GLOBUS (Zenodo 11156602), compared during research; never blended into a height'), text);
  assert.ok(!/flag disagreement|used to flag/.test(text), 'no flag reaches the browser, so the credit claims none');
  const entry = CITY_CREDITS.hyderabad.find((e) => e.kind === 'line' && e.parts.some((p) => typeof p === 'object' && p.text === 'UT-GLOBUS'));
  assert.ok(entry && entry.licence !== null && /CC BY 4\.0/.test(entry.licence.text), 'CC BY 4.0 kept');
  assert.equal(entry.modified, null);
});

test('ground: Copernicus GLO-30 with the licence\'s own modified-data wording, verbatim, and one #terrLab slot', () => {
  assert.ok(text.includes('produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
    + 'provided under COPERNICUS by the European Union and ESA; all rights reserved'));
  assert.match(html, /Ground: produced using Copernicus WorldDEM-30/);
  assert.equal((html.match(/id="terrLab"/g) ?? []).length, 1);
  assert.match(html, /a surface model \(roofs and canopy included\)/);
});

test('canopy, Sentinel, airport observations, normals and the regulator are all credited', () => {
  assert.match(html, /Canopy height: Meta and World Resources Institute, CHMv2 \(2026\); source imagery © 2016 Vantor<small><a [^>]*>CC BY 4\.0/);
  /* CC BY 4.0 s.3(a)(1)(B): the trees drawn are an adaptation of the grid, and the line says so (AUDIT-final M4) */
  assert.match(html, /Vantor<small>.*Modified: tree positions and crowns placed from the 10 m canopy-height grid, clipped to the study area/);
  assert.match(html, /Copernicus Sentinel/);
  assert.match(text, /Airport observations \(METAR\), Begumpet and Rajiv Gandhi airports: India Meteorological Department, relayed by the NOAA Aviation Weather Center/);
  assert.match(text, /Air-temperature normals: India Meteorological Department, Climatological Tables of Observatories in India 1991–2020 \(National Data Centre, Pune\), Hyderabad \(Begumpet\) 43128, pp\. 158–159/);
  assert.match(html, /Air quality: Source: CPCB \(stations operated by TGPCB\)\. Published under the Government Open Data License – India\.<small><a href="https:\/\/data\.gov\.in\/government-open-data-license-india"[^>]*>GODL-India/);
  assert.match(html, /Live weather © Met Norway/);
  assert.match(html, /Basemap ©/);
  assert.match(html, /OpenStreetMap contributors via .*Overture Maps.*<small>ODbL/);
});

test('national boundaries: Natural Earth India point of view, right under the basemap line, as in every other city', () => {
  assert.equal(CITY_CREDITS.hyderabad[0], CITY_CREDITS.kolkata[0], 'the basemap line comes first');
  assert.equal(CITY_CREDITS.hyderabad[1], CITY_CREDITS.kolkata[1], 'the Natural Earth line is the same object, second, as in INDIA_STACK');
  assert.equal(CITY_CREDITS.hyderabad[1], CITY_CREDITS.amsterdam[1]);
  assert.match(html, /<li>National boundaries: Made with <a href="https:\/\/www\.naturalearthdata\.com\/"[^>]*>Natural Earth<\/a>, India point of view<small><a href="https:\/\/www\.naturalearthdata\.com\/about\/terms-of-use\/"[^>]*>Public domain<\/a><\/small><\/li>\s*<li>Footprints/);
});

test('the chip lead, the phone credit and the provenance line', () => {
  assert.equal(CITY_CHIP_LEAD.hyderabad, '© OpenStreetMap · OpenMapTiles · OpenFreeMap · Overture · Google Open Buildings · Copernicus · ');
  assert.equal(CITY_CHIP_REQUIRED.hyderabad, '© Overture · Google OB · OSM · Natural Earth');
  assert.ok(!/Google heights$/.test(CITY_PROVENANCE_LINE.hyderabad), 'a tower\'s height is published, not Google\'s');
  assert.match(CITY_PROVENANCE_LINE.hyderabad, /^Live basemap, real footprints & satellite heights/);
  /* the rows Kolkata and Bengaluru had are untouched */
  assert.equal(CITY_CHIP_LEAD.kolkata, '© OpenStreetMap · OpenMapTiles · OpenFreeMap · Overture · ');
  assert.equal(CITY_CHIP_LEAD.bengaluru, CITY_CHIP_LEAD.kolkata);
  assert.equal(CITY_PROVENANCE_LINE.kolkata, 'Live basemap, real footprints & Google heights');
  assert.equal(CITY_PROVENANCE_LINE.bengaluru, CITY_PROVENANCE_LINE.kolkata);
  assert.equal(CITY_CHIP_REQUIRED.kolkata, 'Natural Earth'); // PR #104
  assert.equal(CITY_CHIP_REQUIRED.bengaluru, 'Natural Earth');
  assert.equal(CITY_MAP_CREDIT.hyderabad, null);
  assert.equal(CITY_CREDIT_NOTE.hyderabad, null);
});

test('the credits panel renders for a Hyderabad area without throwing', () => {
  const panel = creditsPanelHtml('hyderabad', SENTINEL_CREDIT);
  assert.equal(typeof panel, 'string');
  assert.match(panel, /Copernicus WorldDEM-30/);
});
