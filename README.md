# Blog do GDSH

Site em [Astro](https://astro.build). O conteúdo é Markdown, nas mesmas pastas de antes: `blog/` e `docs/`.

```bash
npm install
npm run dev      # http://localhost:4321, mostra também os rascunhos
npm run build    # gera build/, o índice de busca e confere links quebrados
npm run preview  # abre o build/
```

## Escrever um post

Crie `blog/2026-12-26-meu-post.md` (ou uma pasta com `index.md`, se tiver imagens próprias):

```md
---
slug: meu-post
title: Meu post
tags: [tech]            # as tags ficam em blog/tags.yml
image: /img/capa.png    # opcional, arquivo em src/assets/img/capa.png
draft: true             # opcional, só aparece no npm run dev
---

Este parágrafo vira o resumo na lista.

<!-- truncate -->

O resto do texto.
```

## Escrever um capítulo

Crie o arquivo em `docs/`. O número no nome define a ordem e não entra na URL:
`docs/fundamentos/computerscience/04-hardware/02-cpu.md` vira `/docs/fundamentos/computerscience/hardware/cpu`.
O `index.md` é a página da pasta, e a lista de subpáginas aparece nela sozinha.

## O que o Markdown aceita

| Recurso | Como escrever |
| --- | --- |
| Aviso | `:::tip`, `:::info Título` ou `:::danger[Título]`, fechando com `:::` |
| Marca-texto | `==[amarelo]texto==` (azul, amarelo, laranja, vermelho) |
| Fórmula | `$x^2$` ou `$$x^2$$` |
| Diagrama | bloco de código `mermaid` |
| Vídeo | `![título](https://www.youtube.com/watch?v=...)` |
| Código | ` ```python title="app.py" {2,4-6} showLineNumbers ` |
| Imagem | `![descrição](./img/foto.png)` ao lado do arquivo, ou `/img/foto.png` em `src/assets/img` |

**`.md` ou `.mdx`?** Use `.md` para tudo. Só renomeie para `.mdx` quando usar componentes:
`<Tabs>`, `<Stepper>`, `<Columns>`, `<Card>`, `<Timeline>`, `<Figure>`, `<ImageOnClick>`, `<Slides>`, `<Slide>`,
`<CpuCycle>`, `<CpuFactorial>`, `<StackTasks>`, `<StackVariables>`, `<HeapBlocks>`, `<LogicGates>`, `<MemoryMap>` e as cenas do fio (`<ConventionScene>`, `<LevelsScene>`, `<SwitchScene>`, `<VoltageScene>`).
Não precisa importar nada, e o build avisa se você esquecer de renomear.
Exemplos em `docs/fundamentos/featuresmd` (visíveis no `npm run dev`).

Slides no meio do texto, com Markdown normal e linhas em branco em volta. O exemplo completo está em
`docs/fundamentos/computerscience/01-introducao/02-computadores.mdx`:

```mdx
<Slides label="Do que tratam os slides">
<Slide title="Primeiro">

Texto do slide.

</Slide>
<Slide title="Segundo">

Mais texto.

</Slide>
</Slides>
```

## Desenhos

Coloque a imagem em `src/assets/img/art` e adicione uma linha em `src/data/desenhos.yml`.

## Onde mexer

| Quero mudar | Arquivo |
| --- | --- |
| Cores, letras e espaçamento | `src/styles/global.css` |
| Página inicial | `src/pages/index.astro` |
| Texto "Sobre o autor" | `src/pages/sobre.md` |
| Itens do menu | `src/lib/site.ts` |
| Sintaxes extras do Markdown | `src/plugins/` (depois de editar, rode `npx astro build --force`) |

O porquê do visual está em [DESIGN.md](DESIGN.md).
