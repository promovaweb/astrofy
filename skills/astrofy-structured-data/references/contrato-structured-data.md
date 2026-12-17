# Contrato `structured-data.schema.json`, tipos e ligações

Referência direta do contrato `structured-data.schema.json` do Astrofy 1.0, que
define dois formatos: a regra por coleção (`collectionRule`, raiz do schema) e
o bloco por página (`$defs/pageBlock`, dentro do conteúdo JSON da rota).

## Regra por coleção (`collectionRule`)

Arquivo: `src/content/structured-data/<coleção>.json`.

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `contractVersion` | sim | `"1.0.0"` |
| `collection` | sim | Nome da coleção em kebab-case, igual a `collection.name` da PAGESPEC |
| `route` | sim | Rota dinâmica igual à `route` da PAGESPEC (ex.: `"/blog/[...id]/"`) |
| `nodes` | sim | Lista não vazia de nós (`id` em kebab-case único, `type` em `schemaOrgType`, `properties`) |
| `notes` | não | Observações em Markdown |

Todo item da coleção gera automaticamente os nós da regra, preenchendo as
propriedades a partir da entrada atual.

## Bloco por página (`$defs/pageBlock`)

Fica na chave `structuredData` do JSON de conteúdo de uma página, landing ou
item de coleção em JSON:

| Campo | Obrigatório | Papel |
| --- | --- | --- |
| `nodes` | sim | Lista de nós novos ligados nesta página (pode ser vazia `[]` se só usar `disable`/`extend`) |
| `disable` | não | Lista de `id`s de nós herdados da regra da coleção que esta página desliga |
| `extend` | não | Lista de `{ node, properties }` para acrescentar ou sobrescrever propriedades num nó herdado |
| `notes` | não | Observações em Markdown |

## Os 28 tipos aceitos (`schemaOrgType`)

Apenas estes tipos passam na validação do contrato:

- **Organização e site:** `Organization`, `LocalBusiness`, `WebSite`, `WebPage`
- **Conteúdo editorial:** `Article`, `BlogPosting`, `NewsArticle`, `Person`
- **Navegação e listas:** `BreadcrumbList`, `ItemList`, `ListItem`
- **FAQ e tutoriais:** `FAQPage`, `Question`, `Answer`, `HowTo`
- **Eventos:** `Event`, `Place`, `VirtualLocation`
- **Ofertas, produtos e cursos:** `Product`, `Offer`, `AggregateOffer`,
  `Service`, `Course`, `SoftwareApplication`
- **Mídia e avaliações:** `VideoObject`, `ImageObject`, `Review`,
  `AggregateRating`

## Formas de preencher uma propriedade (`propertyValue`)

As chaves de `properties` seguem camelCase (`^[a-z][A-Za-z0-9]*$`, até 60
caracteres). Cada valor usa uma de quatro formas:

### 1. Ligação direta (`valueBinding`)

| Origem (`source`) | Campos | Quando usar |
| --- | --- | --- |
| `content` | `path` | Campo do JSON de conteúdo da rota (ex.: `hero.title`) |
| `shared` | `ref`, `path?` | Item de `src/content/shared/` pelo `id` (ex.: `autor-principal`, `path: "name"`) |
| `entry` | `field` | Frontmatter ou corpo da entrada da coleção (ex.: `data.title`, `data.pubDate`) |
| `item` | `field` | Campo do elemento atual dentro de um `listMapping` (`each`) |
| `site` | `field` | Dado do `astrofy.toml`: `name`, `url`, `logo`, `defaultLocale` ou `organization` |
| `computed` | `value` | Valor calculado no build: `canonicalUrl`, `breadcrumb`, `ogImage`, `locale` ou `publishedAt` |
| `fixed` | `value` | Valor fixo curto sem espaços (código ISO, URL de enum Schema.org, número ou booleano) |

Nunca coloque frase ou descrição em `source: "fixed"`: a regex `^\S+$` recusa
espaços justamente para garantir que todo texto venha por ligação.

### 2. Referência a outro nó do grafo (`nodeReference`)

```json
{ "nodes": ["autor"] }
```

Liga uma propriedade a um ou mais nós do mesmo grafo pelo `id`, virando
`{"@id": "..."}` no JSON-LD montado.

### 3. Nó aninhado sem id próprio (`inlineNode`)

```json
{
  "type": "Offer",
  "properties": {
    "priceCurrency": { "source": "fixed", "value": "BRL" },
    "price": { "source": "shared", "ref": "plano-pro", "path": "price.amount" }
  }
}
```

Usado para estruturas dependentes como `Offer` dentro de `Product`, `Answer`
dentro de `Question` ou `VirtualLocation` dentro de `Event`.

### 4. Lista mapeada (`listMapping`)

Percorre uma lista de `each` e gera ou uma lista de nós (`as` + `properties`)
ou uma lista de valores simples (`value`), nunca os dois juntos:

- Lista de nós (ex.: `mainEntity` de `FAQPage` gerando `Question` com
  `acceptedAnswer` do tipo `Answer`).
- Lista de valores simples (ex.: `sameAs` de `Person` extraindo `url` de cada
  rede em `social`).

## Conferências cruzadas obrigatórias

1. `collection` e `route` da regra casam com a PAGESPEC `collection-template`.
2. Os tipos efetivos gerados cobrem todos os itens de
   `seo.<idioma>.structuredDataTypes` na spec da rota.
3. Todo `ref` usado em `source: "shared"` existe em `src/content/shared/` e
   está listado em `content.sharedRefs` na spec.
4. Todo `field` em `source: "entry"` existe no schema Zod de
   `src/content.config.ts` da coleção.
5. Os `id`s em `nodes` (na regra e no bloco da página) são únicos; todo id
   citado em `nodeReference`, `disable` ou `extend` existe no grafo.
