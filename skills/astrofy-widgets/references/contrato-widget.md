# Contrato do registro de widget

Resumo de `contracts/schemas/widget.schema.json`. O schema é a fonte.

## Onde fica

`<Componente>.widget.json` ao lado do componente:

```text
src/components/widgets/PriceCard.astro
src/components/widgets/PriceCard.widget.json
src/components/widgets/Countdown.tsx
src/components/widgets/Countdown.widget.json
```

Widgets de fábrica e de kit vêm em pacote (`@escopo/pacote/Heading.astro`)
com o registro ao lado no próprio pacote.

## Campos

| Campo | Regra |
| --- | --- |
| `contractVersion` | `1.0.0` |
| `id` | slug único no registro, o mesmo de `widget.id` no layout |
| `version` | semver do schema de props, comparado com `widget.version` do layout |
| `name` | nome na gaveta do construtor e no catálogo (até 80 caracteres) |
| `description` | papel do widget na página (até 300 caracteres) |
| `icon` | nome do ícone em kebab-case |
| `category` | `layout`, `typography`, `media`, `navigation`, `marketing`, `data`, `form`, `content`, `social` ou `other` |
| `origin` | `{ "source": "site" }`, `{ "source": "builtin" }` ou `{ "source": "kit", "kitId": "..." }` |
| `component` | `path` do `.astro`, `.tsx` ou `.jsx` (de `src/` ou pacote), `runtime`, `hydration` na ilha, `exportName` sem export default |
| `capabilities` | `acceptsChildren`, `loopCard`, `special`, `interactiveIsland` |
| `suggestedSectionType` | tipo de seção sugerido quando o widget é um bloco inteiro |
| `props` | `content` e `style` |
| `examples` | um ou mais exemplos para o catálogo |
| `notes` | Markdown curto |

## Capacidades

| Campo | `true` quando |
| --- | --- |
| `acceptsChildren` | o widget recebe nós filhos no construtor (um slot de composição) |
| `loopCard` | o widget pode ir dentro de um cartão de Loop, lendo `item` |
| `interactiveIsland` | o widget carrega JavaScript no cliente; obrigatório em `react-island` |
| `special` | `none` nos widgets comuns; `loop`, `form` e `video` só nos widgets com esses ids |

## Aba Conteúdo

`props.content.<nome>`: o que chega por ligação no layout.

| `type` | Valor esperado | Observação |
| --- | --- | --- |
| `short-text` | frase curta | título, rótulo, legenda |
| `rich-text` | texto com Markdown simples | parágrafo, nota |
| `link` | `href` | rota interna, âncora ou URL |
| `media` | objeto de imagem com `alt` | `requireAlt: true` obrigatório |
| `list` | lista | `itemType` diz o tipo dos itens |
| `object` | objeto | item da biblioteca compartilhada, como plano ou autor |
| `date` | data ISO 8601 | |
| `number` | número | leitura, contagem |

Cada prop tem `label`, `required` e, quando ajuda, `help` e `default`.

## Aba Estilo

`props.style.<nome>`: gravado direto em `props` no layout.

| `type` | Campos | Uso |
| --- | --- | --- |
| `boolean` | `default` | mostrar ou esconder parte |
| `number` | `default`, `minimum`, `maximum`, `step` | colunas, nível do título, limite de itens |
| `keyword` | `options` (obrigatório), `default` dentro das opções | variante, tamanho, tom, ícone |

Texto livre nunca entra na aba Estilo: o schema recusa `type: "string"` e
opção com espaço.

## Recusas que mais aparecem

- `examples` vazio ou ausente;
- `keyword` sem `options`, ou opção com espaço ou maiúscula;
- `media` sem `requireAlt`;
- `kit` sem `kitId`, ou `kitId` com outra origem;
- `react-island` sem `hydration`, ou `hydration` em `astro`;
- `special: "loop"` num widget que não tem `id: "loop"`;
- campo desconhecido na raiz, como `css`.
