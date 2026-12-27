import { getCollection, type CollectionEntry } from 'astro:content';
import { parseSegment } from './paths.mjs';

export interface DocNode {
  label: string;
  href: string;
  order: number;
  /** Nome do arquivo ou pasta, usado para desempatar a ordem. */
  file: string;
  description?: string;
  entry?: CollectionEntry<'docs'>;
  children: DocNode[];
}

interface CategoryFile {
  label?: string;
  position?: number;
  link?: { description?: string };
}

const categories = import.meta.glob<CategoryFile>('/docs/**/_category_.json', { eager: true, import: 'default' });

const contentHeading = (entry: CollectionEntry<'docs'>) =>
  /^(?:\s*import .*\n|\s*\n)*#\s+(.+)/.exec(entry.body ?? '')?.[1].trim();

async function buildTree(): Promise<DocNode> {
  const entries = await getCollection('docs', ({ data }) => import.meta.env.DEV || !data.draft);
  const root: DocNode = { label: 'Docs', href: '/docs', order: 0, file: 'docs', children: [] };

  const folder = (segments: string[]) => {
    let node = root;
    segments.forEach((segment, i) => {
      let child = node.children.find((item) => item.file === segment);
      if (!child) {
        const { order, name } = parseSegment(segment);
        const category = categories[`/docs/${segments.slice(0, i + 1).join('/')}/_category_.json`];
        child = {
          label: category?.label ?? '',
          href: `${node.href}/${name}`,
          order: category?.position ?? order,
          file: segment,
          description: category?.link?.description,
          children: [],
        };
        node.children.push(child);
      }
      node = child;
    });
    return node;
  };

  for (const entry of entries) {
    const segments = entry.filePath!.replace(/^docs\//, '').replace(/\.mdx?$/, '').split('/');
    const file = segments.pop()!;
    const parent = folder(segments);
    const { order, name } = parseSegment(file);
    const label = entry.data.sidebar_label ?? entry.data.title ?? contentHeading(entry) ?? name;
    if (/^(index|readme)$/i.test(file)) {
      parent.entry = entry;
      parent.label ||= label;
      const category = categories[`/docs/${segments.join('/')}/_category_.json`];
      parent.order = category?.position ?? entry.data.sidebar_position ?? parent.order;
    } else {
      parent.children.push({
        label,
        href: `/docs/${entry.id}`,
        order: entry.data.sidebar_position ?? order,
        file,
        entry,
        children: [],
      });
    }
  }

  const finish = (node: DocNode) => {
    node.label ||= parseSegment(node.file).name;
    node.children.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file, 'pt', { numeric: true }));
    node.children.forEach(finish);
  };
  finish(root);
  return root;
}

let cached: Promise<DocNode> | undefined;

export function getDocsTree() {
  if (import.meta.env.DEV) return buildTree();
  return (cached ??= buildTree());
}

/** Página e todas as filhas, na ordem de leitura. */
export const flatten = (node: DocNode): DocNode[] => [node, ...node.children.flatMap(flatten)];

export function findTrail(root: DocNode, href: string): DocNode[] {
  if (root.href === href) return [root];
  for (const child of root.children) {
    const trail = findTrail(child, href);
    if (trail.length) return [root, ...trail];
  }
  return [];
}

export async function getSection(name: string) {
  const root = await getDocsTree();
  const section = root.children.find((node) => node.href === `/docs/${name}`);
  if (!section) throw new Error(`Seção docs/${name} não encontrada`);
  return section;
}
