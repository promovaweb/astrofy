# Templates salvos

Template é um conjunto salvo de containers e widgets, de fábrica, de kit ou
do site, em `src/content/templates/<id>.json`. Resumo de
`contracts/schemas/template.schema.json`.

## Tipos

| `kind` | Para que serve | `displayConditions` | Modelo |
| --- | --- | --- | --- |
| `block` | seção pronta da gaveta do construtor | proibido | [template-bloco-cta.json](../assets/template-bloco-cta.json) |
| `header` | cabeçalho por condição de rota | obrigatório | [template-cabecalho.json](../assets/template-cabecalho.json) |
| `footer` | rodapé por condição de rota | obrigatório | [template-rodape.json](../assets/template-rodape.json) |
| `page` | moldura de páginas de uma coleção ou grupo de rotas | obrigatório | |
| `loop-card` | cartão repetido pelo widget Loop | proibido | [template-cartao-loop.json](../assets/template-cartao-loop.json) |

## Campos

| Campo | Regra |
| --- | --- |
| `id` | slug único, citado em `template.id` no layout e em `templates` das specs |
| `version` | semver; o layout pode fixar uma versão |
| `name`, `description` | nome e uso na gaveta e na lista de modelos |
| `category` | `hero`, `header`, `footer`, `pricing`, `faq`, `testimonials`, `blog`, `cta`, `features`, `cards`, `landing`, `page` ou `other` |
| `origin` | `site`, `builtin` ou `kit` com `kitId` |
| `thumbnail` | `path` e `alt` da miniatura na gaveta |
| `global` | `true`: as páginas guardam só a referência e editar muda todas |
| `tree` | árvore com as mesmas regras do layout: primeiro nível só container e template |
| `displayConditions` | `priority`, `include` e `exclude` opcional |
| `sampleContent` | `placeholder: true`, `locale` e `data` com os caminhos ligados |

## De onde vem o texto

O template não guarda texto, como o layout. Três jeitos:

1. **Biblioteca compartilhada** (`shared`), para texto igual em todas as
   páginas: menu, rodapé, chamada padrão. É o caso do cabeçalho e do
   rodapé.
2. **Conteúdo da página** (`content`), resolvido sob o `contentBase` da
   instância. É o caso de bloco cujo texto muda por página. Declare em
   `notes` qual prefixo o bloco espera.
3. **Item do Loop** (`item`), só no `loop-card`.

`sampleContent` traz o texto de exemplo que entra junto quando a pessoa
insere o bloco pela gaveta, marcado com `placeholder: true` para troca
antes da publicação. Todo caminho `content` da árvore existe em
`sampleContent.data`; a conferência cruzada acusa o que faltar.

## Condições de rota

Regras e escolha em `../../astrofy-layout/references/modelos-por-rota.md`.
Em resumo: `entire-site`, `route-prefix` (com `/*`), `collection`,
`landings` e `routes`, com exceções em `exclude` e `priority` para
desempate.

## Salvar um bloco da página como template

1. Copie o container da página para a árvore do template, mantendo ids
   (únicos dentro do template).
2. Troque as ligações `content` da página por caminhos relativos ao bloco
   (`cta.title` vira `title`) e grave na página a instância com
   `contentBase: "cta"`.
3. Escreva `sampleContent` com os mesmos caminhos.
4. Valide e rode a conferência cruzada no template e na página.

## Editar um template global

1. Liste as páginas que o referenciam: busque `"id": "<template>"` em
   `src/content/**/*.layout.json` e em outros templates.
2. Mostre a lista à pessoa antes de salvar.
3. Mudança que quebra páginas (prop removida, `contentBase` com outro
   formato) sobe a versão maior; páginas que fixaram a versão antiga
   continuam nela até a `astrofy-layout` atualizar.
4. Rode a conferência cruzada em todos os layouts da lista.

## Cartão de Loop

- `kind: "loop-card"`, ligações `item` (`data.title`, `data.image`, `url`).
- Só widgets com `capabilities.loopCard: true`.
- Raiz com `htmlTag: "article"` quando cada item é uma peça própria.
- Nível de título um abaixo do título da seção do Loop.
