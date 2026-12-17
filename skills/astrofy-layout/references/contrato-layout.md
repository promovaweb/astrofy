# Contrato do layout

Resumo de `contracts/schemas/layout.schema.json`. O schema é a fonte: em
caso de diferença, vale ele.

## Onde fica e quem lê

| Rota | Conteúdo por idioma | Layout |
| --- | --- | --- |
| `/` | `src/content/pages/index.<idioma>.json` | `src/content/pages/index.layout.json` |
| `/precos/` | `src/content/pages/precos.<idioma>.json` | `src/content/pages/precos.layout.json` |
| `/blog/[...id]/` (modelo de coleção) | `src/content/pages/blog/[...id].<idioma>.json` | `src/content/pages/blog/[...id].layout.json` |
| `/aula-aberta/` (landing) | `src/content/landings/aula-aberta.<idioma>.json` | `src/content/landings/aula-aberta.layout.json` |

O caminho exato é o de `content.layout` da spec. O componente
`<AstrofyLayout>` do starter lê o layout e o conteúdo e monta a página no
build, em HTML estático. O CSS de cada estilo livre é gerado no build, numa
classe com hash por página; nada de CSS fica no JSON.

## Raiz

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `$schema` | não | endereço do schema, para o editor |
| `contractVersion` | sim | `1.0.0` |
| `kind` | sim | `page` (PAGESPEC) ou `landing` (LANDINGSPEC), igual ao da spec |
| `route` | sim | a mesma `route` da spec; landing nunca tem rota dinâmica |
| `tree` | sim | nós em ordem de exibição; no primeiro nível só container e template |
| `notes` | não | Markdown para quem edita: origem, escolhas, pendências |

## Campos comuns aos nós

| Campo | Uso |
| --- | --- |
| `id` | id estável, único no arquivo, `^[a-z0-9][a-z0-9-]{1,47}$`; nomeie pelo papel (`planos-grade`, `hero-titulo`), não pela posição |
| `name` | nome no navegador em árvore do construtor; não é texto da página |
| `htmlId` | âncora HTML para links como `#planos` (aba Avançado) |
| `hiddenOn` | aparelhos onde o nó some: `desktop`, `tablet`, `mobile` |
| `style` | estilo por aparelho ([estilo-e-responsivo.md](estilo-e-responsivo.md)) |
| `motion` | aba Movimento ([movimento.md](movimento.md)) |
| `notes` | Markdown curto sobre o nó |

## Container

Caixa de layout aninhável. Campos próprios: `sectionType`, `layout` e
`children`.

| `layout.kind` | Comportamento | Campos por aparelho aceitos |
| --- | --- | --- |
| `row` | flex em linha | `wrap`, `gap`, `columnGap`, `rowGap`, `justify`, `align` |
| `column` | flex em coluna | os mesmos do `row` |
| `flex` | direção livre | os de `row` mais `direction` |
| `grid` | grade | os de `row` mais `columns` (1 a 12), `rows` (1 a 24), `autoFlow` |

- `layout.desktop` é obrigatório; `tablet` e `mobile` só com o que muda.
- `columns`, `rows` e `autoFlow` só no `grid`; `direction` nunca em `row`
  nem `column`.
- `contentWidth`: `boxed` limita à largura do tema, `full` ocupa a tela.
  Faixa colorida de ponta a ponta com conteúdo contido: container `full`
  por fora, `boxed` por dentro.
- `htmlTag`: `section` para seção, `header`, `footer`, `nav`, `aside`,
  `article` e `main` quando o papel é esse, `div` para agrupamento sem
  sentido próprio. Uma página tem um só `main`: confira no layout de base
  do site se ele já o abre antes de usar `main` num container.
- `sectionType`: tipo semântico em kebab-case (`hero`, `pricing`, `faq`,
  `testimonials`, `cta`, `author`, `related` ou tipo próprio do site). É o
  que liga o container às `expectedSections` da PAGESPEC e o que o SEO lê.
  Só o container que representa a seção inteira leva o tipo.

## Widget

Elemento ligado a um componente pelo registro.

| Campo | Regra |
| --- | --- |
| `widget` | `{ "id", "version" }` do registro; a versão é a do schema de props com que o nó foi gravado |
| `props` | props da aba Estilo do registro: booleano, número ou palavra-chave minúscula (até 64 caracteres) |
| `bindings` | props da aba Conteúdo, por ligação ([ligacoes.md](ligacoes.md)) |
| `loop`, `form`, `video` | bloco próprio, obrigatório nos widgets `loop`, `form` e `video` e proibido nos demais |

Prop desconhecida do registro, valor fora das opções e ligação numa prop da
aba Estilo são erros da conferência cruzada.

## Instância de template

```json
{
  "nodeType": "template",
  "id": "chamada-final-bloco",
  "template": { "id": "template-bloco-cta" },
  "contentBase": "cta"
}
```

A página guarda só a referência; editar o template muda todas as páginas
que o usam. `template.version` fixa uma versão; ausente, vale a atual.
`contentBase` é o prefixo no conteúdo da rota onde as ligações `content` do
template se resolvem: com `cta`, a ligação `title` do template lê
`cta.title` da página. Template que lê só da biblioteca compartilhada
dispensa `contentBase`.

Desligar o vínculo numa página troca a instância por uma cópia local em
containers e widgets, com ids novos. Faça isso só a pedido, e diga na
entrega que a página deixou de acompanhar o template.

## Recusas do schema que mais aparecem

- texto, link ou caminho em `props`;
- `css` ou propriedade desconhecida em `style`;
- valor livre com `;`, `{`, `}`, `<`, `>`, `:` ou `url(`;
- widget no primeiro nível da árvore;
- nó sem `id` ou widget sem `version`;
- `columns` em container que não é `grid`;
- instância de template com `children`;
- aparelho fora de `desktop`, `tablet`, `mobile` e `hover` no estilo.
