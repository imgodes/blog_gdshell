# Decisões de design

## Ideia

O blog é o caderno de alguém que estuda desenhando. A identidade sai da pintura da máscara kitsune
(`panacea3.jpg`), que ocupa a página inicial. É o único elemento chamativo: o resto fica quieto para a leitura.

## Cores

| Nome | Claro | Sépia | Escuro | Uso |
| --- | --- | --- | --- | --- |
| paper | `#f2f6f7` | `#f3e9d7` | `#17222c` | fundo |
| wash | `#d8e5e9` | `#e6d8bf` | `#263846` | o azul de aquarela da pintura |
| ink | `#15222d` | `#382b1f` | `#dbe4e7` | texto |
| accent | `#b32a1b` | `#9c3018` | `#ff917b` | o vermelhão da máscara: links e item atual |

Todo texto passa de 4,5:1 de contraste nos três fundos.

## Letras

- **Literata** no texto. Já era a letra do blog, e foi desenhada para livros digitais.
- **Familjen Grotesk** em títulos e interface.
- **JetBrains Mono** só em código.

As fontes são servidas pelo próprio site, sem chamar o Google.

## Leitura

- Coluna de 34em, perto de 68 caracteres por linha. Código, tabelas e imagens podem ser mais largos.
- Negrito é só peso, link é sublinhado vermelho. Antes os dois eram coloridos e se confundiam.
- Painel "Aa" com fundo, letra e tamanho, guardado no navegador.
- "Você parou em…" na página inicial leva ao último capítulo aberto.

## Referências consultadas

Skills lidas como referência, não instaladas: `anthropics/skills@frontend-design`,
`vercel-labs/web-interface-guidelines`, `owl-listener/designer-skills@readable-measure` e
`delineas/astro-framework-agents@astro-framework`.
