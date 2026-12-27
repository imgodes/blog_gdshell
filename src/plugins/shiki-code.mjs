// Blocos de código: título, botão de copiar, linhas destacadas e numeração.
// Aceita as sintaxes do Docusaurus (title="x" {1,3-5} showLineNumbers) e do Obsidian (title:x info:1,3).

function parseLines(list) {
  return list.split(',').flatMap((part) => {
    const [start, end = start] = part.split('-').map(Number);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });
}

export function parseMeta(meta = '') {
  const title = /\btitle[=:](?:"([^"]*)"|'([^']*)'|(\S+))/.exec(meta);
  const lines = /\{([\d,\s-]+)\}/.exec(meta)?.[1] ?? /\binfo:([\d,-]+)/.exec(meta)?.[1];
  const numbers = /\bshowLineNumbers(?:=(\d+))?/.exec(meta);
  return {
    title: title && (title[1] ?? title[2] ?? title[3]),
    lines: lines ? parseLines(lines) : [],
    firstNumber: numbers ? Number(numbers[1] ?? 1) : null,
  };
}

const MAGIC_COMMENT = /^\s*(?:\/\/|#|--|<!--|\/\*)\s*highlight-(next-line|start|end)\s*(?:-->|\*\/)?\s*$/;

function extractMagicComments(code) {
  const kept = [];
  const highlighted = [];
  let next = false;
  let inside = false;
  for (const line of code.split('\n')) {
    const command = MAGIC_COMMENT.exec(line)?.[1];
    if (command) {
      if (command === 'next-line') next = true;
      else inside = command === 'start';
      continue;
    }
    kept.push(line);
    if (next || inside) highlighted.push(kept.length);
    next = false;
  }
  return { code: kept.join('\n'), highlighted };
}

const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

export function codeBlocks() {
  return {
    name: 'gdsh:code-blocks',
    preprocess(code) {
      const { code: clean, highlighted } = extractMagicComments(code);
      const meta = parseMeta(this.options.meta?.__raw);
      this.meta.gdsh = { ...meta, lines: new Set([...meta.lines, ...highlighted]) };
      return clean;
    },
    line(node, number) {
      if (this.meta.gdsh.lines.has(number)) this.addClassToHast(node, 'highlighted');
    },
    pre(node) {
      node.properties.tabindex = '0';
    },
    root(root) {
      const { title, firstNumber } = this.meta.gdsh;
      const pre = root.children[0];
      if (firstNumber !== null) {
        pre.properties.dataNumbers = '';
        pre.properties.style = `${pre.properties.style ?? ''};--first-line:${firstNumber - 1}`;
      }
      root.children = [
        element('figure', { class: 'code' }, [
          ...(title ? [element('figcaption', {}, [text(title)])] : []),
          pre,
          element('button', { type: 'button', class: 'code-copy', dataCopy: '' }, [text('Copiar')]),
        ]),
      ];
    },
  };
}
