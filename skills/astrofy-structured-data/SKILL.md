---
name: astrofy-structured-data
description: Cria, mantém e valida o JSON-LD do Astrofy 1.0 por regra de coleção em src/content/structured-data/<coleção>.json e pelo bloco structuredData no conteúdo de cada página. Liga todas as propriedades ao conteúdo, ao frontmatter, à biblioteca compartilhada, ao site ou a valores calculados sem copiar texto, confere cobertura dos tipos declarados em seo.<idioma>.structuredDataTypes e garante serialização segura em script application/ld+json com @id estáveis e correspondência factual. Use ao configurar, ajustar ou auditar dados estruturados num site Astro com Astrofy.
---

# Astrofy structured data

Dona das regras de JSON-LD por coleção em
`src/content/structured-data/<coleção>.json` e do bloco `structuredData` dentro
do conteúdo JSON de cada página ou landing. Todos os textos e dados vêm por
ligação à fonte visível, nunca copiados dentro da marcação, e o resultado cobre
os tipos esperados em `seo.<idioma>.structuredDataTypes`.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Contrato `structured-data.schema.json`, tipos e ligações | [references/contrato-structured-data.md](references/contrato-structured-data.md) |
| Padrões por coleção e bloco `structuredData` por página | [references/regras-por-colecao-e-pagina.md](references/regras-por-colecao-e-pagina.md) |
| Grafo `@graph`, `@id`, serialização segura e validações | [references/serializacao-grafo-e-validacao.md](references/serializacao-grafo-e-validacao.md) |

Modelos validados em `assets/`:
[regra-colecao-docs.json](assets/regra-colecao-docs.json) e
[regra-colecao-eventos.json](assets/regra-colecao-eventos.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes de
   gravar regras ou blocos de JSON-LD. Com o Studio, valide com `astrofy check`.
   Sem ele, valide regras de coleção com
   `../astrofy/scripts/validar-contrato.mjs`.
2. **Ligação, nunca texto copiado.** Títulos, descrições, nomes, perguntas,
   respostas e preços vêm de `content`, `shared`, `entry`, `item`, `site` ou
   `computed`. `source: "fixed"` aceita apenas códigos curtos, números,
   booleanos ou URLs sem espaços (como `"BRL"` ou `"https://schema.org/InStock"`).
3. **Somente tipos do contrato.** Use apenas os 28 tipos listados em
   `schemaOrgType` de `structured-data.schema.json`. Um tipo fora da lista é
   recusado pelo schema até entrar no contrato.
4. **Cobertura exata da spec.** O conjunto efetivo de tipos montados para a
   página (regra da coleção menos `disable`, mais `nodes` do bloco
   `structuredData` e `extend`) precisa cobrir todos os tipos declarados em
   `seo.<idioma>.structuredDataTypes` na PAGESPEC ou na LANDINGSPEC.
5. **Correspondência factual com o visível.** Nunca emita autor, preço,
   avaliação, FAQ ou data que não apareça na página. Não preencha campo
   desconhecido com string vazia, zero ou data do build.
6. **`@id` estáveis e serialização segura.** Preserve `@id` estáveis para
   entidades compartilhadas (`Organization`, `Person`) sem duplicar em conflito,
   e escape `<` como `\u003c` antes de injetar JSON em
   `<script type="application/ld+json">`.

## Passos

### 1. Conferir o Studio e levantar as fontes

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml` (`site`), a
PAGESPEC ou LANDINGSPEC da rota (`seo.<idioma>.structuredDataTypes`,
`collection`, `content.sharedRefs`), o schema da coleção em
`src/content.config.ts` (quando houver) e os itens de `src/content/shared/`.

### 2. Escrever ou atualizar a regra de coleção

Para toda coleção atendida por um `collection-template`, siga
[references/contrato-structured-data.md](references/contrato-structured-data.md)
e [references/regras-por-colecao-e-pagina.md](references/regras-por-colecao-e-pagina.md):

- Crie ou atualize `src/content/structured-data/<coleção>.json`.
- Fixe `collection` igual a `collection.name` e `route` igual à `route`
  dinâmica da PAGESPEC.
- Ligue cada propriedade aos campos reais do frontmatter (`entry`), a itens
  compartilhados (`shared`), ao site (`site`) ou a valores calculados
  (`computed`), relacionando nós pelo id (`{"nodes": ["autor"]}`).

### 3. Configurar o bloco `structuredData` na página

Para páginas comuns, landings ou ajustes pontuais num item de coleção:

- Escreva o bloco `structuredData` no JSON de conteúdo da rota seguindo
  `$defs/pageBlock`: `nodes` para tipos próprios da página, `disable` para
  desligar nós herdados da coleção e `extend` para completar nós herdados.
- Cite em `content.sharedRefs` da spec todos os ids usados em `source: "shared"`.

### 4. Conferir cobertura, grafo e serialização

Siga [references/serializacao-grafo-e-validacao.md](references/serializacao-grafo-e-validacao.md):

- Valide a regra de coleção com `astrofy check` (com o Studio) ou com
  `node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs <arquivo>` (sem
  ele, usando `--contrato structured-data` fora do caminho do site).
- Confira que todos os tipos de `seo.<idioma>.structuredDataTypes` estão
  cobertos, que nenhum caminho de ligação quebra e que a serialização no Astro
  escapa `<` como `\u003c`.
- Separe na entrega: validação de contrato, sintaxe JSON no HTML, vocabulário
  Schema.org, correspondência factual com o visível e elegibilidade a resultado
  rico (quando pedida).

## Saída

O relato traz: a linha do Studio, as regras de coleção e blocos `structuredData`
gravados, o mapa de tipos cobertos frente a `seo.<idioma>.structuredDataTypes`,
as ligações usadas (`entry`, `content`, `shared`, `site`, `computed`), o
resultado da validação de contrato e da conferência de serialização/conteúdo, e
o que ficou sem conferir (como prévia de resultado rico em ferramenta externa).
