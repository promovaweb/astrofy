# Componente que vira widget

Roteiro para ler um componente `.astro` (ou React) e escrever o registro
dele. O componente pode precisar de ajuste para caber no construtor: a
regra é o registro descrever o que o componente faz de verdade.

## 1. Ler

- `interface Props` no frontmatter, valores padrão e como `Astro.props` é
  lido;
- slots (`<slot />`, slots nomeados, `Astro.slots.has`);
- variantes (uniões de literais, mapas de classes, `cva`);
- atributos encaminhados (`...rest`), ids internos, `aria-*`;
- scripts e estado no navegador;
- pelo menos dois consumidores reais, para saber quais props são usadas e
  com que valores.

## 2. Classificar cada prop

| A prop recebe | Vai para | Tipo |
| --- | --- | --- |
| frase que a pessoa lê | Conteúdo | `short-text` ou `rich-text` |
| destino de link | Conteúdo | `link` |
| imagem | Conteúdo | `media` com `requireAlt: true` (o alt chega no objeto ou numa prop `short-text` à parte) |
| lista de itens | Conteúdo | `list` com `itemType` |
| plano, autor, depoimento | Conteúdo | `object` (item compartilhado) |
| data | Conteúdo | `date` |
| variante, tom, tamanho, ícone | Estilo | `keyword` com `options` |
| mostrar ou esconder parte | Estilo | `boolean` |
| colunas, nível de título, limite | Estilo | `number` com mínimo, máximo e passo |
| classe CSS livre, estilo inline | nenhuma | o estilo do nó é a aba Estilo do layout; tire a prop |
| callback, função | nenhuma | componente estático não recebe função; vire ilha ou tire |

Nome da prop em camelCase, igual ao do componente.

## 3. Ajustar o componente quando preciso

- **String livre que é variante** vira união de literais, e o registro
  lista as opções. Valor padrão existente fica igual, para não mudar
  consumidores.
- **Texto fixo dentro do componente** (botão "Saiba mais", legenda) vira
  prop da aba Conteúdo, com o texto atual como valor nos consumidores.
- **Slot de corpo** vira prop `rich-text` ou `list` quando o conteúdo é
  dado; vira `acceptsChildren: true` quando o construtor precisa soltar
  widgets dentro.
- **Link e botão**: `a` para navegar, `button` para ação local, com tipo
  explícito. Variante que troca um pelo outro mantém nome acessível e
  teclado.
- **Ids internos** (rótulo, região controlada) aceitam id do consumidor ou
  geram um único por instância. Duas instâncias na mesma página não podem
  repetir id nem dividir listener.
- **Spread de atributos** não sobrescreve `class`, `href`, `type` nem
  `aria-*` que o componente controla; `class` compõe com `class:list`.
- **Parte interativa** pequena (abrir, contar, alternar) vira ilha React
  separada ([ilhas-react.md](ilhas-react.md)) ou script do próprio
  componente; o resto segue estático.

## 4. Estados que o componente cobre

O registro mostra no catálogo os estados que existem; o componente precisa
tê-los antes.

| Estado | Como aparece |
| --- | --- |
| padrão | forma de repouso |
| hover | um sinal só (um passo de cor ou elevação de 1 a 2 px), só se é interativo |
| foco | anel visível na hora, sem animação |
| ativo | pressão curta ou cor mais forte |
| desativado | atributo nativo, cursor e motivo quando não é óbvio; nunca só opacidade |
| carregando | indicador sem mudar o tamanho |
| vazio | o que aparece aqui e a ação para começar |
| erro | o que falhou, em linguagem simples, e como tentar de novo |

Estado nunca é só cor: tem ícone, texto ou traço junto. A borda não muda de
largura entre estados.

## 5. Conferir o componente

- texto longo, prop opcional ausente, lista vazia e imagem ausente;
- 390 px de largura e dentro de coluna estreita no desktop (use consulta de
  contêiner quando o widget vai em colunas de largura variável);
- alvo de toque de 44 px no celular;
- teclado: Tab, Enter, Espaço e Escape quando há painel;
- modo escuro pelos papéis do tema;
- `astro check` sem erro de tipo depois do ajuste.

## 6. Registrar

Escreva o `<Componente>.widget.json` com o modelo
[price-card.widget.json](../assets/price-card.widget.json): `origin.source:
"site"`, `component.runtime: "astro"`, capacidades, props por aba e
exemplos ([exemplos-e-catalogo.md](exemplos-e-catalogo.md)).
