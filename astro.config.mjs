import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import { brokenLinks, mdxHtmlComments, pagefind } from './src/plugins/integrations.mjs';
import rehypeGdsh from './src/plugins/rehype-gdsh.mjs';
import remarkGdsh from './src/plugins/remark-gdsh.mjs';
import { codeBlocks } from './src/plugins/shiki-code.mjs';

export default defineConfig({
  site: 'https://book.gdsh.xyz',
  // A Cloudflare Pages publica esta pasta.
  outDir: './build',
  integrations: [mdx(), react(), sitemap(), brokenLinks(), pagefind()],
  redirects: {
    '/docs': '/docs/fundamentos',
    '/docs/category/a-computação': '/docs/fundamentos/computerscience',
    '/docs/category/a-computação-1': '/docs/fundamentos/computerscience',
    '/blog/archive': '/blog',
  },
  image: {
    layout: 'constrained',
    breakpoints: [640, 960, 1440],
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkDirective, remarkGdsh, remarkMath],
      rehypePlugins: [rehypeKatex, rehypeHeadingIds, rehypeGdsh],
      // Sem travessão automático, para "--flag" no texto continuar "--flag".
      smartypants: { dashes: false, backticks: false },
      remarkRehype: { footnoteLabel: 'Notas', footnoteBackLabel: 'Voltar ao texto' },
    }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: {
      themes: { light: 'github-light-default', dark: 'night-owl' },
      defaultColor: false,
      langAlias: { armasm: 'asm', objectivec: 'objective-c', 'shell-session': 'shellsession', smali: 'java' },
      transformers: [codeBlocks()],
    },
  },
  vite: { plugins: [mdxHtmlComments()] },
});
