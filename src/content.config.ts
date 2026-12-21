import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { team, memberSlug } from './data/team.ts';
import { TOPIC_KEYS } from './lib/blog/topics.ts';
import { publishedSlugsOnDisk } from './lib/blog/published.ts';

// The author is a team member's `first-last` slug, taken from team.ts so there is no second list.
const AUTHORS = team.map(memberSlug) as [string, ...string[]];

/**
 * One folder per post: src/content/blog/<slug>/index.md, images beside it.
 * The id is the folder name, so the post lives at /blog/<slug>/.
 * `draft` defaults to TRUE: a post goes live only when someone writes `draft: false`.
 */
// A build loads ONLY posts that say `draft: false` (same fail-closed rule as the sitemap). Loading a
// draft at all would copy its cover and body images into dist/_astro even though no page links them,
// so drafts are skipped here, not just filtered later. `astro dev` loads everything.
const PATTERN = import.meta.env.DEV ? '*/index.md' : publishedSlugsOnDisk().map((slug) => `${slug}/index.md`);

const blog = defineCollection({
  loader: glob({ pattern: PATTERN, base: './src/content/blog', generateId: ({ entry }) => entry.split('/')[0]! }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().max(70),
        description: z.string().min(80).max(160),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        author: z.enum(AUTHORS),
        topic: z.enum(TOPIC_KEYS),
        cover: image().optional(),
        coverAlt: z.string().min(1).optional(),
        coverCredit: z.string().optional(),
        draft: z.boolean().default(true),
      })
      .refine((d) => !d.cover || d.coverAlt, { message: 'coverAlt is required when cover is set', path: ['coverAlt'] }),
});

export const collections = { blog };
