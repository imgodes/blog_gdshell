import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'> & { date: Date; excerpt: string };

const FILE_DATE = /(\d{4}-\d{2}-\d{2})-/;

function withoutMarkdown(source: string) {
  return source
    .replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^:::+[\s\S]*?^:::+\s*$/gm, '')
    .replace(/^```[\s\S]*?^```\s*$/gm, '')
    .replace(/^(import .*|#+ .*|---)$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`>]/g, '')
    .trim();
}

// Resumo: o texto antes do <!-- truncate -->. Se não houver nada ali, o primeiro parágrafo.
function excerptOf(body: string) {
  const [before, after = ''] = body.split(/<!--\s*truncate\s*-->|\{\/\*\s*truncate\s*\*\/\}/);
  const text = after ? withoutMarkdown(before) : '';
  return text || (withoutMarkdown(after || before).split(/\n\s*\n/)[0] ?? '');
}

export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return entries
    .map((entry) => {
      const fileDate = FILE_DATE.exec(entry.filePath ?? '')?.[1];
      const date = entry.data.date ?? (fileDate && new Date(fileDate));
      if (!date) throw new Error(`${entry.filePath}: falta a data no nome do arquivo ou no campo "date"`);
      return { ...entry, date, excerpt: entry.data.description ?? excerptOf(entry.body ?? '') };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export async function getTags() {
  const [tags, posts] = await Promise.all([getCollection('tags'), getPosts()]);
  return tags
    .map((tag) => ({
      id: tag.id,
      ...tag.data,
      href: `/blog/tags${tag.data.permalink}`,
      posts: posts.filter((post) => post.data.tags.includes(tag.id)),
    }))
    .filter((tag) => tag.posts.length > 0);
}

// A data é um dia, não um instante. Sem UTC ela apareceria um dia antes no Brasil.
const formatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (date: Date) => formatter.format(date);
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
