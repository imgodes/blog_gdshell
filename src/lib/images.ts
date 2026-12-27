import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('/src/assets/img/**/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  import: 'default',
});

/** Imagem de src/assets/img a partir do caminho usado nos posts, como "/img/book.png". */
export function asset(path: string): ImageMetadata {
  const image = files[`/src/assets${path}`];
  if (!image) throw new Error(`Imagem não encontrada: ${path}. Coloque o arquivo em src/assets${path}.`);
  return image;
}

/** Aceita caminho "/img/...", URL externa ou imagem importada. */
export function resolveImage(src: string | ImageMetadata): string | ImageMetadata {
  return typeof src === 'string' && src.startsWith('/img/') ? asset(src) : src;
}
