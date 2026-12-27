import type { APIContext } from 'astro';
import { getPosts } from '../../lib/blog';
import { SITE } from '../../lib/site';

const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

// O site antigo publicava Atom além do RSS. Mantido para não perder quem já assina.
export async function GET({ site }: APIContext) {
  const posts = (await getPosts()).filter((post) => !post.data.draft);
  const url = (path: string) => new URL(path, site).href;
  const entries = posts.map(
    (post) => `<entry>
<title>${escape(post.data.title)}</title>
<id>${url(`/blog/${post.id}`)}</id>
<link href="${url(`/blog/${post.id}`)}"/>
<updated>${post.date.toISOString()}</updated>
<summary>${escape(post.excerpt)}</summary>
</entry>`,
  );
  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="pt-BR">
<title>${escape(`Blog do ${SITE.name}`)}</title>
<id>${url('/blog')}</id>
<link href="${url('/blog')}"/>
<link rel="self" href="${url('/blog/atom.xml')}"/>
<updated>${(posts[0]?.date ?? new Date(0)).toISOString()}</updated>
<author><name>${SITE.name}</name></author>
${entries.join('\n')}
</feed>`;
  return new Response(body, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
