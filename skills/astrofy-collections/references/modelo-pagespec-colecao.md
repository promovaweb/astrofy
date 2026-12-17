# Modelo de coleção na PAGESPEC e ligação com JSON-LD

Como descrever uma coleção na PAGESPEC (`pageType: "collection-template"`),
ligar o layout do modelo à entrada atual e alinhar o frontmatter ao contrato de
dados estruturados.

## Campos da PAGESPEC de coleção

No schema `pagespec.schema.json`, um modelo de coleção difere de uma página
comum em cinco pontos obrigatórios:

| Campo | Regra para `collection-template` | Exemplo |
| --- | --- | --- |
| `pageType` | Fixo em `"collection-template"` | `"collection-template"` |
| `route` | Rota dinâmica do Astro, com barra no início e no fim e ao menos um `[param]` ou `[...param]` | `"/blog/[...id]/"` |
| `collection` | Obrigatório: `name` (kebab-case), `kind` (`posts`, `events`, `docs`, `products`, `custom`) e `contentFormat` (`markdown`, `mdx`, `json`) | `{"name": "docs", "kind": "docs", "contentFormat": "mdx"}` |
| `content.files` e `content.layout` | Mantêm os colchetes da rota dinâmica | `"src/content/pages/docs/[...id].pt-BR.json"` |
| `seo.<idioma>` | Usa `canonicalPattern` no lugar de `canonical` | `"https://exemplo.com/docs/[...id]/"` |

Regras adicionais do contrato:

- `seo.<idioma>` não pode ter `canonical` e `canonicalPattern` ao mesmo tempo.
  Em `collection-template`, só `canonicalPattern` é aceito.
- O arquivo `src/content/pages/<rota-dinamica>.<idioma>.json` guarda apenas os
  textos fixos do modelo (rótulos de data, título de "Veja também", texto do
  CTA de rodapé, aviso de evento encerrado). O título, a descrição e o corpo de
  cada item vêm da própria entrada da coleção.
- O arquivo `src/content/pages/<rota-dinamica>.layout.json` monta a estrutura
  visual do modelo e exibe o corpo em Markdown ou MDX como widget
  (`markdown-body`), usando ligações `entry` (`{"source": "entry", "field": "body"}`,
  `{"source": "entry", "field": "data.title"}`). A montagem do layout fica com
  `astrofy-layout`.

## Seções esperadas por tipo de coleção

Declare em `expectedSections` apenas os `sectionType` semânticos necessários
para o modelo (sem listar widgets nem componentes):

- **Blog (`posts`):** `hero` (título, autor, data, capa), `article-body`
  (índice e corpo), `author` (perfil do autor), `related` (artigos relacionados)
  e `cta` (próximo passo).
- **Documentação (`docs`):** `hero` (título, categoria, resumo), `article-body`
  (navegação lateral, corpo e índice), `related` (anterior e próximo) e `cta`
  opcional.
- **Eventos (`events`):** `hero` (título, data com fuso, formato e botão de
  inscrição externa), `article-body` (descrição e programação), `cta` (inscrição
  ou arquivo `.ics`) e `faq` opcional.
- **Glossário ou changelogs (`custom`):** `hero`, `article-body` e `related`.

## Alinhamento entre frontmatter e JSON-LD

A PAGESPEC do modelo declara os tipos esperados em
`seo.<idioma>.structuredDataTypes` (por exemplo `["BlogPosting", "Person", "BreadcrumbList"]`
ou `["Event", "VirtualLocation", "BreadcrumbList"]`). A regra real de montagem
fica em `src/content/structured-data/<coleção>.json`, mantida pela skill
`astrofy-structured-data`.

Ao definir o schema Zod da coleção, garanta que cada propriedade lida por
`source: "entry"` na regra de JSON-LD exista e tenha o tipo certo no
frontmatter:

| Tipo de coleção | Campos típicos no frontmatter | Uso no JSON-LD (`source: "entry"`) |
| --- | --- | --- |
| `posts` | `title`, `description`, `pubDate`, `updatedDate`, `image`, `tags`, `author` | `headline`, `description`, `datePublished`, `dateModified`, `image`, `keywords` (autor liga a `shared`) |
| `docs` | `title`, `description`, `pubDate`, `updatedDate`, `section` | `headline`, `description`, `datePublished`, `dateModified`, `articleSection` |
| `events` | `title`, `description`, `startDate`, `endDate`, `timezone`, `mode`, `locationName`, `locationAddress`, `registrationUrl`, `image` | `name`, `description`, `startDate`, `endDate`, `location`, `offers.url`, `image` |
| `custom` (glossário / changelog) | `title`, `description`, `pubDate`, `version` ou `category` | `headline`, `description`, `datePublished` |

Cuidados práticos:

- Não preencha campos ausentes com string vazia, zero ou a data do build para
  satisfazer um exemplo. Se `updatedDate` é opcional, omita-o no frontmatter
  quando o texto não foi revisado.
- Autores, FAQs e planos reutilizados por vários itens ficam em
  `src/content/shared/` (por exemplo `src/content/shared/author/<id>.<idioma>.json`)
  e entram em `content.sharedRefs` na PAGESPEC do modelo.
- Preserve o campo `canonical` opcional no frontmatter apenas quando a política
  editorial permitir republicação com canônica externa autorizada; caso
  contrário, a canônica sai sempre do `canonicalPattern`.

## Conferência antes de encerrar

1. Valide a PAGESPEC:
   - Com o Studio: `astrofy check`.
   - Sem o Studio:
     `node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs --schemas <pasta-schemas> --contrato pagespec specs/pages/<rota-dinamica>.json`.
2. Confira que `collection.name` é igual ao nome exportado em
   `src/content.config.ts` e ao campo `collection` de
   `src/content/structured-data/<coleção>.json` (quando a regra já existir).
3. Confira que todos os tipos listados em `seo.<idioma>.structuredDataTypes`
   têm campos correspondentes no frontmatter ou na biblioteca compartilhada.
4. Teste ao menos um item sem campos opcionais (sem capa, sem `updatedDate`, sem
   tags) para garantir que o template e os metadados não quebrem.
