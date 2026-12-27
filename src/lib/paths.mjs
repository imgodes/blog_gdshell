// Regras de URL, iguais às do site antigo: "04-hardware/02-cpu.md" vira "hardware/cpu".
const PREFIX = /^(\d+)\s*[-_.]+\s*([^-_.\s].*)$/;
const DATE_OR_VERSION = /^\d+[-_.]\d+/;

/** Separa o número de ordem do nome: "04-hardware" → { order: 4, name: "hardware" } */
export function parseSegment(segment) {
  const match = DATE_OR_VERSION.test(segment) ? null : PREFIX.exec(segment);
  return match ? { order: Number(match[1]), name: match[2] } : { order: Infinity, name: segment };
}

const withoutExtension = (path) => path.replace(/\.mdx?$/, '');
const isIndex = (segment) => /^(index|readme)$/i.test(segment);

/** Caminho de um arquivo dentro de docs/ para o id usado na URL. */
export function docId(path) {
  const segments = withoutExtension(path).split('/');
  if (isIndex(segments.at(-1))) segments.pop();
  return segments.map((segment) => parseSegment(segment).name).join('/');
}

/** Resolve "./outro" ou "../pasta/arquivo.md" escrito dentro de um doc para a URL final. */
export function resolveDocLink(docPath, href) {
  const [, target, suffix] = /^([^?#]*)(.*)$/.exec(href);
  const resolved = new URL(target, `file:///${docPath}`).pathname.slice(1);
  return `/docs/${docId(decodeURI(resolved).replace(/\/$/, ''))}${suffix}`;
}
