# Loop, modelo de coleção, corpo em Markdown e vídeo

Tudo aqui é resolvido no build, sem JavaScript no cliente.

## Widget Loop

Consulta uma Content Collection e repete um cartão para cada item.

```json
{
  "nodeType": "widget",
  "id": "artigos-loop",
  "widget": { "id": "loop", "version": "1.0.0" },
  "props": { "display": "grid", "columns": 3 },
  "loop": {
    "source": {
      "collection": "blog",
      "filter": [{ "field": "data.status", "operator": "eq", "value": "published" }],
      "sort": [{ "field": "data.pubDate", "direction": "desc" }],
      "limit": 6
    },
    "card": { "template": { "id": "template-cartao-artigo" } },
    "empty": { "source": "content", "path": "articles.empty" }
  }
}
```

| Campo de `source` | Uso |
| --- | --- |
| `collection` | nome da coleção, como em `src/content.config.ts` |
| `filter` | condições combinadas por E: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `contains`, `exists` (sem `value`); `in` e `nin` pedem lista |
| `sort` | chaves em ordem de prioridade, `asc` ou `desc` |
| `limit`, `offset` | quantidade (1 a 100) e itens pulados |
| `pagination.pageSize` | páginas estáticas geradas no build |
| `relatedBy`, `excludeCurrent` | relacionados num modelo de coleção: mesmo valor no campo (como `data.tags`) e sem a entrada atual |

O cartão é um template salvo de `kind: "loop-card"` (preferido, para reusar
em várias páginas) ou um container desenhado ali mesmo em `card.root`.
Dentro do cartão, as props ligam `item`: `{ "source": "item", "field":
"data.title" }`. Todo widget do cartão precisa de `capabilities.loopCard:
true` no registro.

Regras:

1. Filtre o que não deve aparecer (rascunho, item futuro) na própria
   consulta; não conte com o cartão para esconder.
2. Ordenação determinística: com datas iguais, acrescente uma segunda chave
   (`id`).
3. `empty` sempre ligado ao conteúdo quando a consulta pode vir vazia.
4. Carrossel (`display: "carousel"` ou `"slider"`) que troca sozinho é
   movimento contínuo: pausa no hover e no foco e botão de pausa
   ([movimento.md](movimento.md)). Prefira troca só por ação.
5. O nível do título do cartão segue a seção: seção com `h2` pede cartão
   com `h3`.

## Modelo de coleção

Layout de rota dinâmica (`/blog/[...id]/`, `pageType:
"collection-template"` na PAGESPEC) monta a página de cada entrada. As
props ligam `entry`: `data.title`, `data.pubDate`, `data.image`, `body`,
`headings`. Texto fixo do modelo (rótulo do índice, "Artigos
relacionados") continua em `content`, no conteúdo do próprio modelo por
idioma.

- O corpo em Markdown ou MDX entra pelo widget `markdown-body` com
  `{ "source": "entry", "field": "body" }`.
- Relacionados: Loop da mesma coleção com `relatedBy` e `excludeCurrent`.
- Bloco que só aparece para algumas entradas (campo opcional do
  frontmatter) fica registrado em `notes` do container até o registro de
  widgets oferecer a condição; não duplique o modelo para isso.

## Vídeo

Só incorporação do YouTube ou do Vimeo, com capa leve que carrega o player
no clique. Upload, conversão e vídeo hospedado no próprio site ficam fora
da 1.0.

```json
"video": {
  "provider": "youtube",
  "videoFrom": { "source": "entry", "field": "data.youtube_url" },
  "structuredData": true
}
```

- `videoId` fixo ou `videoFrom` ligado, nunca os dois e nunca nenhum.
- `startSeconds` para começar num ponto.
- `structuredData: true` grava o `VideoObject` no JSON-LD da página;
  `astrofy-structured-data` confere título, descrição e miniatura.
- O título acessível do player vem do conteúdo (`bindings.title`).
- Arquivo de vídeo pedido pela pessoa: explique que a 1.0 só incorpora e
  sugira publicar no YouTube ou no Vimeo.
