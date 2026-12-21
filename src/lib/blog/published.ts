/**
 * Which blog posts are published, read straight off the disk.
 *
 * astro.config.mjs (the sitemap filter) and scripts/check-publication-contract.mjs
 * run before, or outside, Astro's content layer, so `astro:content` is not available
 * to them. This file is plain, erasable TypeScript with no Astro imports so Node can
 * run it as-is.
 *
 * It fails closed: a post counts as published ONLY when its frontmatter says
 * `draft: false` explicitly. A missing key, a quoted "false", a typo or a file that
 * will not parse all mean "not published". (The build's own schema defaults a missing
 * `draft` to true, so the two agree.)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const BLOG_DIR = 'src/content/blog';

/** The frontmatter block of a Markdown file, or '' when there is none. */
export function frontmatterOf(source: string): string {
  const m = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  return m?.[1] ?? '';
}

/** True only for an explicit top-level `draft: false`. */
export function isPublishedFrontmatter(frontmatter: string): boolean {
  return /^draft:[ \t]*false[ \t]*(?:#.*)?$/m.test(frontmatter);
}

/** Slugs of the published posts under `dir` (`<dir>/<slug>/index.md`), sorted. */
export function publishedSlugsOnDisk(dir: string = BLOG_DIR): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .filter((e) => {
      const file = join(dir, e.name, 'index.md');
      return existsSync(file) && isPublishedFrontmatter(frontmatterOf(readFileSync(file, 'utf8')));
    })
    .map((e) => e.name)
    .sort();
}

/** The one visibility rule for the index, the post page and RSS: a draft is visible only under `astro dev`. */
export function isVisible(draft: boolean, dev: boolean): boolean {
  return dev || draft === false;
}
