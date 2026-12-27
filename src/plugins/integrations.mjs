import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Permite <!-- comentários --> (como o truncate) em .mdx, igual ao Docusaurus. */
export function mdxHtmlComments() {
  return {
    name: 'gdsh:mdx-html-comments',
    enforce: 'pre',
    transform: {
      filter: { id: /\.mdx$/ },
      handler(code) {
        const parts = code.split(/(^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\2[ \t]*$)/m);
        // split com dois grupos: [texto, bloco, cerca, texto, bloco, cerca, ...]
        const out = parts.map((part, i) => {
          if (i % 3 === 2) return '';
          return i % 3 === 1 ? part : part.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}');
        });
        return { code: out.join(''), map: null };
      },
    },
  };
}

/** Gera o índice de busca depois do build e serve o último índice durante o dev. */
export function pagefind() {
  let outDir;
  return {
    name: 'gdsh:pagefind',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = fileURLToPath(config.outDir);
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use('/pagefind', async (req, res, next) => {
          const file = path.join(outDir, 'pagefind', path.normalize(req.url.split('?')[0]));
          if (!existsSync(file)) return next();
          res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
          res.end(await readFile(file));
        });
      },
      'astro:build:done': async ({ logger }) => {
        const { createIndex, close } = await import('pagefind');
        const { index, errors } = await createIndex({ forceLanguage: 'pt' });
        if (!index) throw new Error(errors.join('\n'));
        const { page_count } = await index.addDirectory({ path: outDir });
        await index.writeFiles({ outputPath: path.join(outDir, 'pagefind') });
        await close();
        logger.info(`${page_count} páginas no índice de busca`);
      },
    },
  };
}

/** Falha o build se algum link interno ou âncora não existir. */
export function brokenLinks() {
  return {
    name: 'gdsh:broken-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith('.html'));
        const pages = new Map();
        await Promise.all(
          files.map(async (file) => {
            const html = await readFile(path.join(root, file), 'utf8');
            const url = '/' + file.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
            pages.set(url, {
              ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])),
              links: [...html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)].map((match) => match[1].replaceAll('&amp;', '&')),
            });
          }),
        );
        const broken = [];
        for (const [from, { links }] of pages) {
          for (const link of new Set(links)) {
            const url = new URL(link, `https://site.local${from}/`);
            if (url.origin !== 'https://site.local') continue;
            const target = decodeURI(url.pathname).replace(/\/$/, '') || '/';
            const page = pages.get(target);
            const hash = decodeURIComponent(url.hash.slice(1));
            if (!page && !existsSync(path.join(root, target))) broken.push(`${from} → ${link}`);
            else if (page && hash && !page.ids.has(hash)) broken.push(`${from} → ${link} (âncora não existe)`);
          }
        }
        if (broken.length) throw new Error(`Links quebrados:\n  ${broken.join('\n  ')}`);
        logger.info(`links internos conferidos em ${pages.size} páginas`);
      },
    },
  };
}
