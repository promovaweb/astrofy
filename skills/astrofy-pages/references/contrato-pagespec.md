# Contrato da PAGESPEC

Referência operacional de `contracts/schemas/pagespec.schema.json` e
`contracts/schemas/core.schema.json`. A PAGESPEC mora em
`specs/pages/<rota>.json` e fecha a raiz com `unevaluatedProperties: false`.

## Convenção de caminhos pela rota

| Rota | PAGESPEC | Conteúdo por idioma | Layout |
| --- | --- | --- | --- |
| `/` | `specs/pages/index.json` | `src/content/pages/index.<idioma>.json` | `src/content/pages/index.layout.json` |
| `/precos/` | `specs/pages/precos.json` | `src/content/pages/precos.<idioma>.json` | `src/content/pages/precos.layout.json` |
| `/empresa/sobre/` | `specs/pages/empresa/sobre.json` | `src/content/pages/empresa/sobre.<idioma>.json` | `src/content/pages/empresa/sobre.layout.json` |
| `/blog/[...id]/` | `specs/pages/blog/[...id].json` | `src/content/pages/blog/[...id].<idioma>.json` | `src/content/pages/blog/[...id].layout.json` |

A rota começa e termina com barra (`/`) e usa minúsculas, números e hífens.
Em `collection-template`, a rota é dinâmica (com `[param]` ou `[...param]`)
e os arquivos de conteúdo e layout mantêm os colchetes.

## Campos da raiz

| Campo | Obrigatório | Formato e regra |
| --- | --- | --- |
| `$schema` | não | URI ou caminho do schema |
| `contractVersion` | sim | Sempre `"1.0.0"` |
| `kind` | sim | Sempre `"page"` |
| `route` | sim | Rota comum (`standard` e `portal-home`) ou dinâmica (`collection-template`) |
| `defaultLocale` | sim | BCP 47 curto (`pt-BR`, `en`); precisa constar em `locales` |
| `locales` | sim | Lista única de idiomas da página |
| `pageType` | sim | `standard`, `portal-home` ou `collection-template` |
| `collection` | condicional | Obrigatório em `collection-template`; proibido nos demais |
| `templates` | sim | `headerId`, `footerId` (obrigatórios), `pageTemplateId` e `notes` (opcionais) |
| `expectedSections` | sim | Lista de seções semânticas (`sectionType`, `required`, `purpose`, `notes`) |
| `migration` | sim | `status` (`native`, `pending`, `in-progress`, `migrated`), `legacySource`, `taskId`, `notes` |
| `content` | sim | `files` (mapa por idioma), `layout`, `sharedRefs` (opcional), `notes` |
| `design` | sim | Só intenção: `rules`, `mood`, `motion`, `references`, `approved`, `notes` |
| `seo` | sim | Mapa por idioma com `targetQueries`, `searchIntent`, `canonical` ou `canonicalPattern`, `indexable`, `structuredDataTypes`, `internalLinks` |
| `publication` | sim | `status` (`draft`, `review`, `approved`, `published`), `publishAt`, `publishedAt`, `notes` |
| `history` | sim | `createdAt`, `updatedAt`, `lastTaskId`, `migratedAt`, `lastCaptures`, `notes` |
| `notes` | não | Observações livres em Markdown |

## Regras condicionais do schema

1. **`pageType: "collection-template"`:**
   - `route` precisa ter ao menos um segmento `[param]` ou `[...param]`;
   - `collection` é obrigatório (`name` em kebab-case, `kind` em `posts`,
     `events`, `docs`, `products` ou `custom`, `contentFormat` em `markdown`,
     `mdx` ou `json`);
   - cada idioma em `seo` usa `canonicalPattern` (e nunca `canonical`).
2. **`pageType: "standard"` ou `"portal-home"`:**
   - `route` não pode ter colchetes;
   - `collection` é proibido;
   - `content.files` e `content.layout` não podem ter colchetes;
   - cada idioma em `seo` usa `canonical` (e nunca `canonicalPattern`).
3. **`migration`:**
   - `status: "native"` proíbe `legacySource`;
   - `pending`, `in-progress` e `migrated` exigem `legacySource`.
4. **`publication`:**
   - `status: "published"` exige `publishedAt`;
   - `draft` e `review` proíbem `publishedAt`.
5. **`design.references`:** cada referência exige `label` e pelo menos `url`
   ou `path`.

## Vocabulário base de `expectedSections`

Cada item de `expectedSections` informa o `sectionType` em kebab-case do
container esperado no layout, sem citar widget nem componente:

`hero`, `features`, `pricing`, `faq`, `testimonials`, `cta`, `content`,
`comparison`, `stats`, `author`, `related`, `portal-grid`,
`collection-list`, `article-body`, `form`, `video`, `logos`, além de tipos
próprios do site em `src/content/sections/`.

- `required: true`: o `astrofy check` acusa falta de container com esse
  `sectionType` no layout.
- `required: false`: seção opcional.
- `purpose`: papel editorial ou comercial da seção nesta rota.

## O que nunca entra na PAGESPEC

- `title` e `description`: ficam em `src/content/pages/<rota>.<idioma>.json`.
- Copy final ou texto de seção: ficam nos arquivos de conteúdo ou em
  `src/content/shared/`.
- Mapa seção para widget ou componente: fica em `<rota>.layout.json`.
- Regras de JSON-LD por coleção ou payload de JSON-LD: ficam no conteúdo; a
  PAGESPEC guarda apenas a lista `seo.<idioma>.structuredDataTypes`.
- Séries de métricas e logs: ficam no D1 do site.

## Conferências cruzadas sem o Studio

1. `defaultLocale` consta em `locales` e bate com `astrofy.toml`.
2. As chaves de `content.files` e de `seo` são exatamente os idiomas de
   `locales`.
3. Os caminhos em `content.files` e `content.layout` correspondem à `route`
   e começam com `src/content/pages/`.
4. Cada id em `design.rules` existe no `DESIGN.md` do site.
5. `history.updatedAt` não é anterior a `history.createdAt`.
6. Cada `canonical` ou `canonicalPattern` usa o domínio de `site.url` no
   `astrofy.toml`.
