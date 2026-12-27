import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { toString } from 'mdast-util-to-string';
import { SKIP, visit } from 'unist-util-visit';
import { resolveDocLink } from '../lib/paths.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

/* ---------- :::avisos ---------- */

const ADMONITIONS = {
  note: 'Nota',
  info: 'Informação',
  tip: 'Dica',
  success: 'Certo',
  important: 'Importante',
  security: 'Segurança',
  warning: 'Atenção',
  caution: 'Cuidado',
  danger: 'Perigo',
};

function admonitions(tree, source) {
  visit(tree, (node, index, parent) => {
    // "10:30" e afins são lidos como diretiva de texto. Devolve o que estava escrito.
    if (node.type === 'textDirective' || node.type === 'leafDirective') {
      const text = { type: 'text', value: source.slice(node.position.start.offset, node.position.end.offset) };
      parent.children[index] = node.type === 'textDirective' ? text : { type: 'paragraph', children: [text] };
      return SKIP;
    }
    if (node.type !== 'containerDirective') return;
    if (!(node.name in ADMONITIONS)) return;

    const [first] = node.children;
    const label = first?.data?.directiveLabel ? node.children.shift().children : null;
    node.data = {
      hName: 'aside',
      hProperties: { className: ['admonition', `admonition-${node.name}`] },
    };
    node.children.unshift({
      type: 'paragraph',
      data: { hProperties: { className: ['admonition-title'] } },
      children: label ?? [{ type: 'text', value: ADMONITIONS[node.name] }],
    });
  });
}

/* ---------- ==[cor]texto== ---------- */

const MARKS = {
  azul: 'azul', blue: 'azul',
  amarelo: 'amarelo', yellow: 'amarelo',
  laranja: 'laranja', orange: 'laranja',
  vermelho: 'vermelho', red: 'vermelho',
};
const MARK = new RegExp(`==\\[(${Object.keys(MARKS).join('|')})\\]([\\s\\S]+?)==`, 'gi');

function highlights(tree) {
  visit(tree, 'text', (node, index, parent) => {
    const matches = [...node.value.matchAll(MARK)];
    if (!matches.length) return;
    const parts = [];
    let end = 0;
    for (const match of matches) {
      if (match.index > end) parts.push({ type: 'text', value: node.value.slice(end, match.index) });
      parts.push({
        type: 'emphasis',
        data: { hName: 'mark', hProperties: { className: [`mark-${MARKS[match[1].toLowerCase()]}`] } },
        children: [{ type: 'text', value: match[2] }],
      });
      end = match.index + match[0].length;
    }
    if (end < node.value.length) parts.push({ type: 'text', value: node.value.slice(end) });
    parent.children.splice(index, 1, ...parts);
    return [SKIP, index + parts.length];
  });
}

/* ---------- imagens, vídeos e links ---------- */

const YOUTUBE = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/;

function media(tree, filePath) {
  visit(tree, 'image', (node) => {
    const video = YOUTUBE.exec(node.url);
    if (video) {
      node.type = 'emphasis';
      node.children = [];
      node.data = {
        hName: 'iframe',
        hProperties: {
          src: `https://www.youtube-nocookie.com/embed/${video[1]}`,
          title: node.alt || 'Vídeo do YouTube',
          loading: 'lazy',
          allowFullScreen: true,
        },
      };
      return;
    }
    // "/img/foto.png" mora em src/assets/img, para o Astro poder otimizar.
    if (node.url.startsWith('/img/')) {
      const asset = path.join(ROOT, 'src/assets', decodeURI(node.url));
      const relative = path.relative(path.dirname(filePath), asset);
      node.url = encodeURI(relative.startsWith('.') ? relative : `./${relative}`);
    }
    // GIFs viram WebP animado. Acima desta largura o arquivo cresce sem ganho visível.
    if (/\.gif$/i.test(node.url)) node.data = { hProperties: { width: 800, quality: 50 } };
  });
}

function relativeLinks(tree, filePath) {
  const docPath = path.relative(path.join(ROOT, 'docs'), filePath);
  if (docPath.startsWith('..')) return;
  visit(tree, ['link', 'definition'], (node) => {
    if (/^\.\.?\//.test(node.url) && !/\.(png|jpe?g|gif|svg|webp|pdf|zip)$/i.test(node.url)) {
      node.url = resolveDocLink(docPath, node.url);
    }
  });
}

/* ---------- compatibilidade com o Docusaurus ---------- */

const isDocusaurusImport = (statement) =>
  statement.type === 'ImportDeclaration' && /^@(theme|site)\//.test(statement.source.value);

// Os componentes já estão disponíveis em todo .mdx, então imports "@theme/..." são ignorados.
function dropDocusaurusImports(tree) {
  visit(tree, 'mdxjsEsm', (node, index, parent) => {
    const program = node.data?.estree;
    if (!program?.body.some(isDocusaurusImport)) return;
    program.body = program.body.filter((statement) => !isDocusaurusImport(statement));
    if (program.body.length) return;
    parent.children.splice(index, 1);
    return [SKIP, index];
  });
}

const COMPONENT = /<(Tabs|TabItem|Stepper|Step|Columns?|Card\w*|Timeline\w*|Figure|ImageOnClick|Cpu\w+)\b/;

function rejectComponentsInMd(tree, file, filePath) {
  if (!filePath.endsWith('.md')) return;
  visit(tree, 'html', (node) => {
    const match = COMPONENT.exec(node.value);
    if (match) {
      file.fail(`<${match[1]}> só funciona em arquivos .mdx. Renomeie ${path.basename(filePath)} para .mdx.`, node);
    }
  });
}

/* ---------- títulos ---------- */

// O "# Título" no começo do arquivo vira o título da página. Se houver outros "#" no meio do
// texto, a hierarquia toda desce um nível para a página ter um único h1.
function headings(tree, frontmatter) {
  const first = tree.children.findIndex((node) => node.type !== 'mdxjsEsm' && node.type !== 'yaml');
  if (tree.children[first]?.type === 'heading' && tree.children[first].depth === 1) {
    frontmatter.heading = toString(tree.children[first]);
    tree.children.splice(first, 1);
  }
  const all = [];
  visit(tree, 'heading', (node) => void all.push(node));
  if (all.some((node) => node.depth === 1)) {
    for (const node of all) node.depth = Math.min(node.depth + 1, 6);
  }
}

function readingTime(tree, frontmatter) {
  let words = 0;
  visit(tree, ['text', 'inlineCode', 'code'], (node) => {
    words += node.value.split(/\s+/).filter(Boolean).length;
  });
  frontmatter.minutes = Math.max(1, Math.round(words / 200));
}

// ":::info Título" vira ":::info[Título]", a forma que o remark-directive entende.
const FENCES = /(^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\2[ \t]*$)/m;
const BARE_TITLE = /^([ \t]*:::+)([a-z]+)[ \t]+([^\s[{].*?)[ \t]*$/gm;

function bracketTitles(source) {
  return source
    .split(FENCES)
    .filter((_, i) => i % 3 !== 2)
    .map((part, i) => (i % 2 ? part : part.replace(BARE_TITLE, '$1$2[$3]')))
    .join('');
}

export default function remarkGdsh() {
  const parse = this.parser;
  this.parser = (document, file) => {
    file.value = bracketTitles(document);
    return parse(file.value, file);
  };
  return (tree, file) => {
    const filePath = file.path;
    const frontmatter = file.data.astro.frontmatter;
    rejectComponentsInMd(tree, file, filePath);
    dropDocusaurusImports(tree);
    headings(tree, frontmatter);
    readingTime(tree, frontmatter);
    admonitions(tree, String(file));
    highlights(tree);
    media(tree, filePath);
    relativeLinks(tree, filePath);
  };
}
