import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../../lib/blog';
import { SITE } from '../../lib/site';

export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter((post) => !post.data.draft);
  return rss({
    title: `Blog do ${SITE.name}`,
    description: SITE.description,
    site: context.site!,
    trailingSlash: false,
    customData: '<language>pt-BR</language>',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.excerpt,
      link: `/blog/${post.id}`,
      pubDate: post.date,
      categories: post.data.tags,
    })),
  });
}
