# Padrões por coleção e bloco `structuredData` por página

Combinações comuns de nós e propriedades no Astrofy 1.0, sempre ligando os
dados às fontes reais do site sem duplicar texto.

## Padrões de regras por coleção

### Blog (`posts`)

Arquivo: `src/content/structured-data/blog.json`.
Tipos esperados na PAGESPEC: `["BlogPosting", "Person", "BreadcrumbList"]`.

- Nó `artigo` (`BlogPosting`): `headline` (`entry: data.title`), `description`
  (`entry: data.description`), `datePublished` (`entry: data.pubDate`),
  `dateModified` (`entry: data.updatedDate` ou `computed: publishedAt` quando a
  política editorial adotar), `image` (`entry: data.image`), `keywords`
  (`entry: data.tags`), `url` e `mainEntityOfPage` (`computed: canonicalUrl`),
  `inLanguage` (`computed: locale`), `author` (`nodes: ["autor"]`) e `publisher`
  (`site: organization`).
- Nó `autor` (`Person`): ligado ao item compartilhado em
  `src/content/shared/author/<id>.<idioma>.json` (`name`, `role` -> `jobTitle`,
  `profileHref` -> `url`, `avatar` -> `image`, `social` mapeado em `sameAs`).
- Nó `trilha` (`BreadcrumbList`): `itemListElement` ligado a
  `computed: breadcrumb`.

### Documentação (`docs`) e glossário (`custom`)

Arquivo: `src/content/structured-data/docs.json` (modelo validado em
[assets/regra-colecao-docs.json](../assets/regra-colecao-docs.json)).
Tipos esperados: `["Article", "BreadcrumbList"]`.

- Nó `documento` (`Article`): `headline`, `description`, `datePublished`,
  `articleSection` (`entry: data.section`), `url`, `mainEntityOfPage`,
  `inLanguage` e `publisher` (`site: organization`).
- Nó `trilha` (`BreadcrumbList`): `computed: breadcrumb`.

### Eventos (`events`)

Arquivo: `src/content/structured-data/eventos.json` (modelo validado em
[assets/regra-colecao-eventos.json](../assets/regra-colecao-eventos.json)).
Tipos esperados: `["Event", "VirtualLocation", "BreadcrumbList"]` (ou `Place`
para eventos presenciais).

- Nó `evento` (`Event`): `name` (`entry: data.title`), `description`,
  `startDate`, `endDate`, `image`, `url` (`computed: canonicalUrl`),
  `organizer` (`site: organization`), `location` (`nodes: ["local-online"]`) e
  `offers` aninhado (`Offer` com `url` ligado a `entry: data.registrationUrl`).
- Nó `local-online` (`VirtualLocation`): `url` ligado a
  `entry: data.registrationUrl`.
- Nó `trilha` (`BreadcrumbList`): `computed: breadcrumb`.

## Padrões de bloco `structuredData` por página

O bloco `structuredData` mora dentro de
`src/content/pages/<rota>.<idioma>.json` (ou `src/content/landings/...`).

### Página com FAQ compartilhado (`FAQPage` + `BreadcrumbList`)

```json
{
  "structuredData": {
    "nodes": [
      {
        "id": "faq",
        "type": "FAQPage",
        "properties": {
          "url": { "source": "computed", "value": "canonicalUrl" },
          "mainEntity": {
            "each": { "source": "shared", "ref": "faq-produto", "path": "items" },
            "as": "Question",
            "properties": {
              "name": { "source": "item", "field": "question" },
              "acceptedAnswer": {
                "type": "Answer",
                "properties": {
                  "text": { "source": "item", "field": "answer" }
                }
              }
            }
          }
        }
      },
      {
        "id": "trilha",
        "type": "BreadcrumbList",
        "properties": {
          "itemListElement": { "source": "computed", "value": "breadcrumb" }
        }
      }
    ]
  }
}
```

### Página de produto ou oferta com checkout externo (`Product` + `Offer`)

Ligue preço, moeda e URL de contratação diretamente ao item em
`src/content/shared/plan/<id>.<idioma>.json` para nunca divergir da tela:

```json
{
  "structuredData": {
    "nodes": [
      {
        "id": "oferta-principal",
        "type": "Product",
        "properties": {
          "name": { "source": "shared", "ref": "plano-pro", "path": "name" },
          "description": { "source": "shared", "ref": "plano-pro", "path": "description" },
          "url": { "source": "computed", "value": "canonicalUrl" },
          "offers": {
            "type": "Offer",
            "properties": {
              "price": { "source": "shared", "ref": "plano-pro", "path": "price.amount" },
              "priceCurrency": { "source": "shared", "ref": "plano-pro", "path": "price.currency" },
              "availability": { "source": "fixed", "value": "https://schema.org/InStock" },
              "url": { "source": "shared", "ref": "plano-pro", "path": "action.href" }
            }
          }
        }
      }
    ]
  }
}
```

### Home do site (`Organization` + `WebSite`)

- Emita `Organization` (ou `LocalBusiness` quando houver endereço físico
  confirmado) com `@id` estável derivado de `site.url` (`#organization`) e
  `WebSite` referenciando a organização em `publisher`.
- Evite repetir blocos completos de `Organization` com dados diferentes em
  páginas internas: referencie `{"source": "site", "field": "organization"}`.

## Uso de `disable` e `extend`

Num item específico de coleção (ou página que herda uma regra):

- Use `disable: ["autor"]` quando aquele item não tiver autor individual
  visível na página, evitando emitir um `Person` sem respaldo na tela.
- Use `extend` para completar um nó herdado sem reescrevê-lo inteiro (por
  exemplo, adicionar `video` apontando para um nó `VideoObject` ligado em
  `nodes` num artigo que tem vídeo incorporado).
- Ao usar `disable`, confira que `seo.<idioma>.structuredDataTypes` continua
  coerente com os tipos efetivamente emitidos.
