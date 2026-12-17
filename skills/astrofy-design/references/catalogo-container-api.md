# Catálogo de widgets pela Container API

No Astrofy 1.0, o catálogo próprio de componentes substitui o Storybook. O
Astrofy Studio renderiza cada widget registrado (`<Componente>.widget.json`)
usando a **Container API do Astro**, a partir do array `examples` do
contrato `widget.schema.json`. Cada entrada de `examples` é uma story do
widget, incluindo ilhas React.

## O que o contrato `widget.schema.json` exige

Todo widget precisa de ao menos um item em `examples` (o `astrofy check`
acusa widget sem exemplo). Cada exemplo declara:

| Campo | Função no catálogo |
| --- | --- |
| `id` | Identificador estável em `kebab-case` |
| `name` | Nome exibido na lista do catálogo |
| `variant` | Variante visual demonstrada (quando o widget possui variantes) |
| `state` | Estado visual: `default`, `hover`, `focus`, `active`, `loading`, `empty`, `error` ou `disabled` |
| `device` | Aparelho de referência: `desktop`, `tablet` ou `mobile` |
| `props` | Valores das props da aba Estilo usados na demonstração |
| `content` | Valores realistas das props da aba Conteúdo usados pela Container API |
| `notes` | Observação curta sobre o que conferir naquele exemplo |

## Roteiro de revisão de um widget no catálogo

Antes de aprovar um widget ou liberar uma página que o utiliza, confira:

1. **Cobertura de exemplos:** o widget tem exemplos para o estado `default`
   e para os estados reais que ele exibe na página (`empty`, `error`,
   `loading`, `disabled`, `focus`, quando aplicável)?
2. **Variantes cobertas:** cada variante declarada em `props.style` aparece
   ao menos uma vez em `examples`?
3. **Conteúdo realista:** os valores em `content` têm tamanho próximo ao
   texto real do site (incluindo um caso com título mais longo), e toda
   mídia inclui `alt` descritivo?
4. **Aparelhos:** o widget foi inspecionado em `mobile` e `desktop`, sem
   estouro horizontal, quebra desajeitada ou alvo de toque menor que
   44 x 44 px?
5. **Dois modos:** o widget mantém contraste e separação de superfícies no
   modo claro e no modo escuro?
6. **Ilhas React:** quando `component.runtime` é `react-island`, o estado
   inicial renderizado no servidor casa com o estado hidratado sem salto de
   layout?
7. **Sem texto fixo no componente:** todo rótulo visível vem de `content`
   (nunca preso no código do componente), permitindo tradução sem alterar
   layout.

## Fluxo com e sem o Studio

- **Com o Studio:** abra o catálogo de componentes no painel, selecione os
  exemplos do widget e conduza a aprovação item a item com a pessoa
  (aprovar, pedir revisão ou reprovar com comentário). Pedir revisão abre
  tarefa para a `astrofy-widgets` ou `astrofy-theme`.
- **Sem o Studio:** valide o arquivo `<Componente>.widget.json` com
  `../astrofy/scripts/validar-contrato.mjs --contrato widget`, confira a
  cobertura da tabela acima pela leitura do registro e do componente, e
  anote em "Sem conferir" no relato que a renderização no catálogo pela
  Container API não rodou.
