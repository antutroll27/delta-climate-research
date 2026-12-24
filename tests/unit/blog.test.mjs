import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { frontmatterOf, isPublishedFrontmatter, isVisible, publishedSlugsOnDisk } from '../../src/lib/blog/published.ts';
import { TOPICS, TOPIC_KEYS } from '../../src/lib/blog/topics.ts';
import { team, memberSlug } from '../../src/data/team.ts';
import { OG_CARDS, blogOgFile, plainText } from '../../src/data/og-cards.ts';

function withPosts(files, fn) {
  const dir = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'blog-test-'));
  try {
    for (const [slug, body] of Object.entries(files)) {
      mkdirSync(join(dir, slug), { recursive: true });
      writeFileSync(join(dir, slug, 'index.md'), body);
    }
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('an empty or missing folder has no published posts', () => {
  withPosts({}, (dir) => assert.deepEqual(publishedSlugsOnDisk(dir), []));
  assert.deepEqual(publishedSlugsOnDisk('/definitely/not/here'), []);
});

test('only an explicit `draft: false` publishes (fails closed)', () => {
  withPosts({
    missing: '---\ntitle: a\n---\nbody',
    explicit: '---\ntitle: b\ndraft: false\n---\nbody',
    drafted: '---\ntitle: c\ndraft: true\n---\nbody',
    quoted: '---\ntitle: d\ndraft: "false"\n---\nbody',
    nested: '---\ntitle: e\nmeta:\n  draft: false\n---\nbody',
    body_only: '---\ntitle: f\n---\ndraft: false\n',
    nofm: 'draft: false\n',
    crlf: '---\r\ntitle: g\r\ndraft: false\r\n---\r\nbody',
    commented: '---\ndraft: false # live\n---\n',
  }, (dir) => assert.deepEqual(publishedSlugsOnDisk(dir), ['commented', 'crlf', 'explicit']));
});

test('a folder without index.md is ignored', () => {
  withPosts({}, (dir) => {
    mkdirSync(join(dir, 'empty'));
    writeFileSync(join(dir, 'loose.md'), '---\ndraft: false\n---\n');
    assert.deepEqual(publishedSlugsOnDisk(dir), []);
  });
});

test('frontmatterOf and isPublishedFrontmatter agree on the edges', () => {
  assert.equal(frontmatterOf('no frontmatter'), '');
  assert.equal(isPublishedFrontmatter(''), false);
  assert.equal(isPublishedFrontmatter('draft: false'), true);
  assert.equal(isPublishedFrontmatter('draft: true'), false);
});

test('visibility: drafts show under dev only, published posts always', () => {
  assert.equal(isVisible(true, false), false);
  assert.equal(isVisible(true, true), true);
  assert.equal(isVisible(false, false), true);
  assert.equal(isVisible(false, true), true);
});

test('authors derive from the team roster, one slug each', () => {
  const slugs = team.map(memberSlug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(slugs.includes('roshni-rakshit'));
  assert.ok(slugs.every((s) => /^[a-z]+-[a-z]+$/.test(s)));
});

test('the topic list is the seven agreed, each with a label', () => {
  assert.deepEqual(Object.values(TOPICS), ['Urban heat', 'Blue carbon', 'Embodied carbon', 'Climate risk', 'Policy', 'Geospatial', 'Field notes']);
  assert.deepEqual(TOPIC_KEYS, Object.keys(TOPICS));
});

test('blog link card: blog.jpg exists, a post falls back to it unless it has its own card', () => {
  assert.ok(OG_CARDS.some((c) => c.file === 'blog.jpg'));
  assert.equal(blogOgFile('some-post'), 'blog.jpg');
});

test('a post\'s own link card belongs to a post on disk and carries its title', () => {
  for (const card of OG_CARDS) {
    const slug = card.file.match(/^blog-(.+)\.jpg$/)?.[1];
    if (!slug) continue;
    const post = new URL(`../../src/content/blog/${slug}/index.md`, import.meta.url);
    const title = frontmatterOf(readFileSync(post, 'utf8')).match(/^title:\s*(["']?)(.*)\1\s*$/m)?.[2];
    assert.equal(plainText(card.headline), title, `${card.file}: the headline is not the post's title`);
  }
});

test('the three cities on the index strip are real public area pages', async () => {
  const { areaPath } = await import('../../src/scripts/climate-engine/scope/paths.ts');
  assert.equal(areaPath('in/kolkata/ballygunge'), '/heat-map/in/kolkata/ballygunge/');
  assert.equal(areaPath('in/bengaluru/mg-road'), '/heat-map/in/bengaluru/mg-road/');
  assert.equal(areaPath('nl/amsterdam/canal-ring'), '/heat-map/nl/amsterdam/canal-ring/');
});
