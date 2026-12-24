import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import { PUBLIC_AREA_KEYS } from '../../src/scripts/climate-engine/scope/registry.ts';
import { areaPath } from '../../src/scripts/climate-engine/scope/paths.ts';
import { areaOgFile, blogOgFile, paperOgFile, projectOgFile } from '../../src/data/og-cards.ts';
import { papers } from '../../src/data/papers.ts';
import { projects } from '../../src/data/projects.ts';
import { publishedSlugsOnDisk } from '../../src/lib/blog/published.ts';

/* What the BUILD emits, so it needs dist/ (npm run verify builds first). */
const MAX_BYTES = 300 * 1024;

function jpegSize(buf) {
  assert.equal(buf.readUInt16BE(0), 0xffd8, 'not a JPEG');
  for (let i = 2; i < buf.length;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error('JPEG has no frame header');
}

function htmlPages() {
  if (!existsSync('dist')) throw new Error('No build output: run `npm run build` first.');
  return readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => join('dist', f));
}
const meta = (html, attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]+)"`))?.[1];

test('every page with a preview names a real 1200×630 JPEG of at most 300 KB, the same for og and twitter', () => {
  const checked = new Set();
  for (const page of htmlPages()) {
    const html = readFileSync(page, 'utf8');
    const og = meta(html, 'property', 'og:image');
    if (!og) {
      // Astro's own redirect stubs (e.g. /cbam-calculator) carry no tags.
      assert.ok(html.includes('http-equiv="refresh"'), `${page} has no og:image`);
      assert.notEqual(page, join('dist', 'heat-map', 'index.html'), '/heat-map must carry the four-city card');
      continue;
    }
    assert.equal(meta(html, 'name', 'twitter:image'), og, `${page}: twitter:image differs from og:image`);
    assert.ok(og.startsWith('https://deltaclimate.earth/og/'), `${page}: og:image is not a site /og/ card`);
    const file = join('dist', new URL(og).pathname);
    if (checked.has(file)) continue;
    assert.ok(existsSync(file), `${page} points at missing ${file}`);
    assert.ok(statSync(file).size <= MAX_BYTES, `${file} is over 300 KB`);
    assert.deepEqual(jpegSize(readFileSync(file)), { w: 1200, h: 630 }, `${file} is not 1200×630`);
    checked.add(file);
  }
});

test('every public area page shows its own card, not the default', () => {
  for (const key of PUBLIC_AREA_KEYS) {
    const html = readFileSync(join('dist', areaPath(key), 'index.html'), 'utf8');
    assert.ok(meta(html, 'property', 'og:image')?.endsWith(`/og/${areaOgFile(key)}`), `${key} does not show its own card`);
  }
  for (const [page, file] of [['heat-map', 'heat-map.jpg'], ['heat-map/compare', 'heat-map-compare.jpg'], ['heat-map/brief', 'heat-map-compare.jpg']]) {
    const html = readFileSync(join('dist', page, 'index.html'), 'utf8');
    assert.ok(meta(html, 'property', 'og:image')?.endsWith(`/og/${file}`), `/${page} shows the wrong card`);
  }
});

test('every page with its own card, and /team on the default, shows the card pinned here', () => {
  const pinned = [
    ['', 'home.jpg'],
    ['cbam', 'cbam.jpg'],
    ['cbam/cbam-calculator', 'cbam-calculator.jpg'],
    ['white-papers', 'white-papers.jpg'],
    ...papers.map((p) => [`white-papers/${p.slug}`, paperOgFile(p.slug)]),
    ['projects', 'projects.jpg'],
    ...projects.map((p) => [`projects/${p.slug}`, projectOgFile(p.slug)]),
    ['team', 'default.jpg'],
  ];
  for (const [page, file] of pinned) {
    const html = readFileSync(join('dist', page, 'index.html'), 'utf8');
    assert.equal(meta(html, 'property', 'og:image'), `https://deltaclimate.earth/og/${file}`, `/${page} shows the wrong card`);
  }
});

test('every published post shows its own card, or blog.jpg when it has none', () => {
  for (const slug of publishedSlugsOnDisk()) {
    const html = readFileSync(join('dist', 'blog', slug, 'index.html'), 'utf8');
    assert.equal(meta(html, 'property', 'og:image'), `https://deltaclimate.earth/og/${blogOgFile(slug)}`, `/blog/${slug} shows the wrong card`);
  }
});
