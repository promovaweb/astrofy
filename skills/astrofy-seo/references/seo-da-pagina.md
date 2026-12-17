# SEO da página, consultas e HTML renderizado

Como manter o bloco `seo` da PAGESPEC e da LANDINGSPEC no Astrofy 1.0, alinhar
consultas e intenção sem concorrência interna e conferir as tags no HTML final.

## O bloco `seo` nos contratos

Em `core.schema.json`, o bloco `seo` é um objeto indexado por idioma
(`pt-BR`, `en`, `es` e demais códigos em `locales` da spec). Cada idioma exige:

| Campo | Papel | Onde fica o complemento |
| --- | --- | --- |
| `targetQueries` | Lista de `{ query, priority }` (`primary` ou `secondary`) | Texto natural nos headings e parágrafos em `astrofy-content` / `astrofy-copy` |
| `searchIntent` | `informational`, `navigational`, `commercial` ou `transactional` | Estrutura de seções da PAGESPEC ou LANDINGSPEC |
| `canonical` ou `canonicalPattern` | URL absoluta fixa (página/landing) ou padrão com `[param]`/`[...param]` (modelo de coleção). Nunca os dois juntos | Emitida como `<link rel="canonical">` única no `<head>` |
| `indexable` | `true` para páginas públicas indexáveis; `false` para exceções técnicas (404, compatibilidade) | Meta `robots` e header `X-Robots-Tag` |
| `structuredDataTypes` | Lista de tipos Schema.org esperados (ex.: `["Article", "BreadcrumbList"]`) | Regra de coleção ou bloco `structuredData` em `astrofy-structured-data` |
| `internalLinks` | Links esperados `{ route, direction: "outbound" \| "inbound", anchorHint? }` | Links reais no conteúdo e conferência no HTML gerado |

`title` e `description` nunca entram na PAGESPEC ou na LANDINGSPEC: vivem no
JSON de conteúdo do idioma (ou no frontmatter de coleções em Markdown/MDX).

## Arquitetura de consultas e intenção

Antes de criar ou reformular uma rota:

1. Separe as consultas por intenção (`informational`, `navigational`,
   `commercial`, `transactional`) observando o tipo de página que atende cada
   busca.
2. Mapeie qual rota do site responde a cada grupo de consultas. Uma consulta
   principal (`priority: "primary"`) pertence a uma única rota por idioma.
3. Compare as páginas existentes (títulos, headings, conteúdo principal e links
   internos) para localizar concorrência interna: duas rotas respondendo à mesma
   intenção dividem sinais e links.
4. Para cada grupo com sobreposição ou lacuna, escolha uma ação e registre o
   motivo em `seo.<idioma>.notes`:
   - **Revisar:** a rota já existe, mas o conteúdo, o `title` ou os headings não
     respondem à intenção.
   - **Fundir:** unir páginas rasas ou repetidas numa página completa e aplicar
     HTTP 301 (com âncora, se útil) das URLs antigas para a nova.
   - **Criar:** abrir rota nova quando a intenção não tem casa própria no site.

## Conferência no HTML renderizado

Valide o HTML gerado para rota comum, item de coleção, arquivo paginado, 404 e
ambiente de staging:

1. **Tag `canonical` única:** cada página emite exatamente uma tag
   `<link rel="canonical">` com URL absoluta, protocolo e barra final coerentes
   com `site.url` de `astrofy.toml` e com o `canonical` da spec.
2. **Paginação:** página 2 (`/blog/2/`) aponta a canônica para `/blog/2/`, não
   para `/blog/`.
3. **Subdiretório base:** se o site roda sob um prefixo de caminho (`base`),
   confira que `canonical`, links e sitemap preservam o prefixo.
4. **Centralização no layout:** corrija tags duplicadas no layout ou componente
   de `<head>` responsável, nunca adicionando uma segunda tag na página.
5. **Staging x produção:** se o ambiente de staging usa `noindex` ou
   `X-Robots-Tag: noindex`, preserve essa política no staging e confira que
   produção não a herda por engano.
6. **Canônica declarada x escolhida:** em produção, a confirmação real do que o
   buscador indexou vem da inspeção de URL na propriedade autorizada (como
   Search Console). Registre divergências entre canônica declarada e escolhida
   com a data da consulta.
