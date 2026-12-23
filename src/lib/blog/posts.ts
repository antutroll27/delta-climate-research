/**
 * The ONE place that decides which blog posts are visible. The index, the post page
 * and the RSS feed all call getVisiblePosts(), so they cannot disagree.
 * Drafts are visible in `astro dev` only; a build never contains one.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { team, memberSlug } from '../../data/team.ts';
import { TOPICS } from './topics.ts';
import { isVisible } from './published.ts';

export type Post = CollectionEntry<'blog'>;

/** Visible posts, newest first. */
export async function getVisiblePosts(): Promise<Post[]> {
  const all = await getCollection('blog', ({ data }) => isVisible(data.draft, import.meta.env.DEV));
  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** The team member behind a post's `author` slug. The schema guarantees it exists. */
export function authorOf(post: Post) {
  const member = team.find((m) => memberSlug(m) === post.data.author);
  if (!member) throw new Error(`blog: no team member "${post.data.author}"`);
  return member;
}

/** The display label of a post's topic. */
export const topicLabel = (post: Post): string => TOPICS[post.data.topic];

/** Whole minutes at 220 words a minute, never less than 1. */
export function readingMinutes(markdown: string): number {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (d: Date): string => DATE.format(d);
export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);
