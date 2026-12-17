---
name: astrofy-collections
description: Configura, modela e mantém coleções em Markdown ou MDX no Astrofy 1.0 (blog, docs, glossário, changelogs, eventos e coleções próprias). Cobre a Content Layer do Astro, seleção única de entradas publicáveis, arquivos paginados e taxonomias, o modelo de coleção na PAGESPEC com rota dinâmica e canonicalPattern, formatação Markdown, segurança de MDX e a ligação do frontmatter com o JSON-LD da coleção. Use ao criar ou ajustar coleções editoriais, arquivos de arquivo e paginação, modelos de item ou documentação de acervo num site Astro com Astrofy.
---

# Astrofy collections

Dona das coleções editoriais e estruturadas em Markdown ou MDX no Astrofy 1.0:
blog, documentação, glossário, changelogs, eventos e coleções próprias. Páginas
e landings montadas por seções vivem em JSON; coleções de texto longo seguem em
Markdown ou MDX, com o modelo de exibição descrito por uma PAGESPEC de rota
dinâmica.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Content Layer, schema Zod e seleção publicável | [references/colecoes-e-content-layer.md](references/colecoes-e-content-layer.md) |
| Modelo de coleção na PAGESPEC e ligação com JSON-LD | [references/modelo-pagespec-colecao.md](references/modelo-pagespec-colecao.md) |
| Arquivos paginados, taxonomias, RSS e eventos | [references/arquivos-paginacao-e-taxonomias.md](references/arquivos-paginacao-e-taxonomias.md) |
| Markdown, MDX, segurança e documentação do acervo | [references/markdown-mdx-e-docs.md](references/markdown-mdx-e-docs.md) |

Modelos validados em `assets/`:
[pagespec-colecao-docs.json](assets/pagespec-colecao-docs.json) e
[pagespec-colecao-eventos.json](assets/pagespec-colecao-eventos.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes de
   gravar specs ou alterar coleções. Com o Studio, valide com `astrofy check`.
   Sem ele, valide a PAGESPEC e demais contratos com
   `../astrofy/scripts/validar-contrato.mjs`.
2. **Markdown e MDX para coleções, JSON para páginas.** Posts, docs, glossário,
   changelogs e eventos ficam em Markdown ou MDX na Content Layer do Astro. O
   JSON de conteúdo da rota dinâmica guarda apenas rótulos e textos fixos do
   modelo, nunca o corpo dos artigos.
3. **Seleção única de publicação.** Centralize o filtro de rascunho, status e
   data com fuso numa única função. Rotas individuais, arquivos paginados,
   taxonomias, sitemap, RSS e `llms-full.txt` consomem a mesma seleção.
4. **Ordenação determinística.** Ordene sempre por data (ou campo de ordem) com
   desempate estável pelo `id` da entrada antes de paginar.
5. **Frontmatter alinhado ao JSON-LD.** Os campos do schema Zod precisam
   sustentar o que `src/content/structured-data/<coleção>.json` lê via
   `source: "entry"`, sem campos inventados nem valores padrão vazios.
6. **MDX só de origem confiável.** MDX compila JSX e importa componentes. Aceite
   MDX apenas de autores ou pipeline controlado e restrinja imports aos
   componentes aprovados do projeto.
7. **Sem quebra silenciosa de URLs.** Preserve slugs, datas factuais e prefixos
   já publicados. Quando o pedido alterar rota ou prefixo, encaminhe os
   redirecionamentos para `astrofy-seo`.

## Passos

### 1. Conferir o Studio e inspecionar o projeto

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml`, `package.json`
(versão real do Astro e de `@astrojs/mdx` instalada), `src/content.config.ts` e
as specs existentes em `specs/pages/`.

### 2. Definir ou revisar a coleção na Content Layer

Siga [references/colecoes-e-content-layer.md](references/colecoes-e-content-layer.md):

- Defina o loader (`glob()` para um arquivo por entrada, `file()` para arquivo
  único de dados) e o schema Zod em `src/content.config.ts`.
- Centralize a função de seleção publicável com fuso explícito e ordenação
  determinística.
- Confirme que `render(entry)` de `astro:content` é usado na renderização do
  corpo.

### 3. Modelar a rota dinâmica na PAGESPEC

Siga [references/modelo-pagespec-colecao.md](references/modelo-pagespec-colecao.md):

- Crie ou atualize `specs/pages/<rota-dinamica>.json` com
  `pageType: "collection-template"` e o bloco `collection` (`name`, `kind`,
  `contentFormat`).
- Use `canonicalPattern` em `seo.<idioma>` e mantenha os colchetes nos caminhos
  de `content.files` e `content.layout`.
- Alinhe os campos do frontmatter com os tipos declarados em
  `seo.<idioma>.structuredDataTypes`.

### 4. Configurar arquivos paginados, taxonomias e eventos

Siga [references/arquivos-paginacao-e-taxonomias.md](references/arquivos-paginacao-e-taxonomias.md):

- Monte a listagem principal com `paginate` e `pageSize` fixo, canônica própria
  por página e estado vazio utilizável.
- Reutilize a mesma seleção nas taxonomias habilitadas (tags, categorias,
  autores) e no RSS, quando existir.
- Para coleções de eventos, trate saída automática de eventos passados da
  listagem, aviso na página do evento encerrado e geração de `.ics`.

### 5. Conferir Markdown, MDX e documentação

Siga [references/markdown-mdx-e-docs.md](references/markdown-mdx-e-docs.md):

- Rode o linter de Markdown no escopo alterado preservando frontmatter, tabelas,
  código e fragmentos de heading.
- Confira componentes MDX usados no acervo e valide ao menos uma entrada real.
- Em coleções de docs, glossário ou changelogs, valide links relativos e índice.

### 6. Validar e encaminhar

- Valide a PAGESPEC com `astrofy check` (com o Studio) ou com
  `node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs <arquivo>` (sem
  ele, usando `--contrato pagespec` fora do caminho do site).
- Rode `npx astro check` no projeto para conferir tipos de coleção e rotas.
- Encaminhe o layout do modelo para `astrofy-layout`, a regra de JSON-LD da
  coleção para `astrofy-structured-data` e redirects ou ajustes de indexação
  para `astrofy-seo`.

## Saída

O relato traz: a linha do Studio, as coleções criadas ou alteradas (loader,
formato e campos principais), a PAGESPEC do modelo (`route`, `collection`,
`canonicalPattern`), as rotas de arquivo e taxonomia cobertas, os campos
expostos para o JSON-LD, o resultado da validação (`astro check`, linter e
validador de contrato) e o que ficou sem conferir.
