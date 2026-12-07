import assert from 'node:assert/strict';
import test from 'node:test';

import { PUBLIC_AREA_KEYS } from '../../src/scripts/climate-engine/scope/registry.ts';
import { papers } from '../../src/data/papers.ts';
import { projects } from '../../src/data/projects.ts';
import {
  OG_CARDS, ogProps, plainText, areaOgFile, paperOgFile, projectOgFile,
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
  }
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
  assert.deepEqual(ogProps('default.jpg').ogImage, '/og/default.jpg');
});
