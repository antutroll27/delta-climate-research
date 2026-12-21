import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getVisiblePosts } from '../lib/blog/posts.ts';

/** Published posts only (drafts never reach a build). Valid, with zero items, before the first post. */
export async function GET(context: APIContext) {
  const posts = await getVisiblePosts();
  return rss({
    title: 'Delta Climate Research — Field Notes',
    description: 'Field notes from Delta Climate Research on urban heat, blue carbon and embodied carbon.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
    })),
  });
}
