import assert from 'node:assert/strict';
import test from 'node:test';

import { PUBLIC_AREA_KEYS, splitKey } from '../../src/scripts/climate-engine/scope/registry.ts';
import { resolve } from '../../src/scripts/climate-engine/scope/resolve.ts';
import { areaOgAlt } from '../../src/data/og-paths.ts';
import { CITIES } from '../../src/data/cities.ts';
import { papers } from '../../src/data/papers.ts';
import { projects } from '../../src/data/projects.ts';
import {
  OG_CARDS, PAPER_HEADLINE, PROJECT_CARD, ogProps, plainText, areaOgFile, paperOgFile, projectOgFile,
} from '../../src/data/og-cards.ts';

const byFile = new Map(OG_CARDS.map((c) => [c.file, c]));

test('card file names are unique', () => {
  assert.equal(byFile.size, OG_CARDS.length);
});

test('every public area has its own card, headed by its cities.ts name', () => {
  for (const key of PUBLIC_AREA_KEYS) {
    const card = byFile.get(areaOgFile(key));
    assert.ok(card, `no card for ${key}`);
    assert.equal(card.bg.kind, 'twin');
    const { city, area } = splitKey(key);
    const rec = CITIES[city];
    assert.ok(rec, `no cities.ts record for ${city}`);
    const ward = rec.wards.find((w) => w.id === area);
    assert.ok(ward, `no ward ${area} in ${city}`);
    assert.equal(card.headline, ward.name);
    assert.equal(card.eyebrow, `${rec.name} · Urban heat twin`);
    assert.equal(card.tag, 'OBOS');
  }
});

test('the founder-approved site cards say exactly what was approved', () => {
  const approved = [
    ['home.jpg', null, 'Research-led climate intelligence', 'Navigating the systems of a changing planet'],
    ['cbam.jpg', 'CBAM', 'Carbon Border Adjustment Mechanism · for exporters', 'The rules are still being written'],
    ['cbam-calculator.jpg', 'Working now', 'Runs in your browser · no sign-up', 'CBAM Calculator'],
    ['heat-map.jpg', 'OBOS', 'Urban heat twins · four cities', 'OBOS Urban Heat Explorer'],
    ['heat-map-compare.jpg', 'OBOS', 'Compare · paired scenario brief', 'Two areas, one package'],
    ['default.jpg', 'deltaclimate.earth', 'Research-led climate intelligence', 'Between the data and the decision'],
  ];
  for (const [file, tag, eyebrow, headline] of approved) {
    const card = byFile.get(file);
    assert.ok(card, `no card ${file}`);
    assert.equal(card.tag, tag, `${file} tag`);
    assert.equal(card.eyebrow, eyebrow, `${file} eyebrow`);
    assert.equal(plainText(card.headline), headline, `${file} headline`);
  }
});

test('the headline tables hold no dead entries: keys equal the slugs exactly', () => {
  assert.deepEqual(Object.keys(PAPER_HEADLINE).sort(), papers.map((p) => p.slug).sort());
  assert.deepEqual(Object.keys(PROJECT_CARD).sort(), projects.map((p) => p.slug).sort());
});

test('paper and project headlines say exactly the title (only the bold/light split is added)', () => {
  for (const p of papers) {
    const card = byFile.get(paperOgFile(p.slug));
    assert.ok(card, `no card for paper ${p.slug}`);
    assert.equal(plainText(card.headline), p.title);
  }
  for (const p of projects) {
    const card = byFile.get(projectOgFile(p.slug));
    assert.ok(card, `no card for project ${p.slug}`);
    assert.equal(plainText(card.headline), p.title);
  }
});

test('ogProps refuses a card that does not exist', () => {
  assert.throws(() => ogProps('nope.jpg'), /no card/);
  assert.equal(ogProps('default.jpg').ogImage, '/og/default.jpg');
  assert.equal(ogProps('default.jpg').ogImageAlt, 'Between the data and the decision (Research-led climate intelligence)');
});

test('every area card alt is the one the browser rebuilds after an in-place ward switch', () => {
  /* heat-map-app.ts writes og:image:alt from areaOgAlt(scope.area.name, scope.city.name);
     the build writes it from the card. They must be the same sentence for every area. */
  for (const key of PUBLIC_AREA_KEYS) {
    const scope = resolve(key);
    assert.equal(ogProps(areaOgFile(key)).ogImageAlt, areaOgAlt(scope.area.name, scope.city.name), key);
  }
});
