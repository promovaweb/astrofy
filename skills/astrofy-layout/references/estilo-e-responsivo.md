# Estilo por aparelho e responsivo

A aba Estilo aceita token do tema ou valor livre em qualquer campo, como
no Elementor. O construtor avisa contraste insuficiente e texto pequeno sem
impedir a gravação; só a violação grave do axe trava o merge no portão de
qualidade.

## Forma do estilo

```json
"style": {
  "desktop": {
    "padding": { "top": { "token": "--spacing-24" }, "bottom": { "token": "--spacing-16" } },
    "background": { "token": "--color-muted" }
  },
  "mobile": {
    "padding": { "top": { "token": "--spacing-12" } }
  },
  "hover": {
    "boxShadow": { "token": "--shadow-lg" }
  }
}
```

- `desktop` é a base. `tablet` e `mobile` guardam só o que muda e viram
  media queries no build. `hover` vale em todos os aparelhos.
- Cada valor é `{ "token": "--nome" }` (variável do `@theme` do site) ou
  `{ "value": "24px" }` (uma única propriedade CSS, até 120 caracteres).
- `padding`, `margin` e `borderWidth` são por lado (`top`, `right`,
  `bottom`, `left`).
- Campos fechados: largura e altura (com mínimos e máximo de largura),
  fundo, cor, borda, raio, sombra, opacidade, família, tamanho, peso,
  altura de linha e espaçamento de letras, `gridColumn`, `aspectRatio`,
  `textAlign`, `textTransform`, `alignSelf`, `overflow`, `zIndex` e
  `order`. Fora da lista, o schema recusa.

## Token ou valor livre

1. **Token primeiro.** Cor, espaço, raio, sombra e fonte saem dos tokens
   que a `astrofy-theme` mantém (`--color-primary-600`, `--spacing-8`,
   `--radius-xl`, `--shadow-lg`). Assim o tema muda a página inteira.
2. **Valor livre quando a pessoa pede** um número exato ou quando não há
   token: `clamp(2rem, 8vw, 2.5rem)`, `40rem`, `span 3`, `16 / 9`.
3. **Valor livre repetido em três lugares vira pedido de token** para a
   `astrofy-theme`. Registre em `notes` do layout até o token existir.
4. **Cor só pelos papéis do tema** quando o site tem modo escuro: o token
   de papel (`--color-background`, `--color-card`, `--color-muted`) troca
   sozinho; um hex fixo não.
5. **Nada de CSS bruto.** Sem `;`, chaves, `url()` nem várias declarações
   num valor. Fundo com imagem é widget `image` ou prop do widget, nunca
   `background: url(...)`.

## Responsivo

O contrato guarda do desktop para baixo; o desenho pensa do celular para
cima. Planeje cada seção nas três faixas antes de gravar e confira com
capturas.

| Faixa | Largura de conferência | O que costuma mudar |
| --- | --- | --- |
| `mobile` | 390 px, e nada estoura em 320 px | uma coluna, `gap` e `padding` menores, título com `clamp()` |
| `tablet` | 820 px | duas colunas, menu recolhido |
| `desktop` | 1440 px, e o container segura 1920 px | a composição do guia |

Regras que valem em todo layout:

1. **Nenhuma rolagem horizontal da página** entre 320 e 1920 px. Tabela e
   código largos rolam dentro da própria caixa (`overflow: auto` no
   container deles), nunca a página.
2. **Nenhum conteúdo some no celular.** `hiddenOn` serve para trocar uma
   versão por outra do mesmo conteúdo (índice fixo no desktop, recolhível
   no celular) ou para tirar enfeite. Texto, preço, prova e ação continuam
   alcançáveis.
3. **A ordem no DOM é a ordem de leitura.** `order` por aparelho só para
   arranjo visual sem sentido de leitura; nunca para pôr a ação antes do
   que a explica.
4. **Grade desce de colunas, não encolhe cartões.** `columns: 3` no
   desktop, `2` no tablet, `1` no celular. Cartões não ficam mais estreitos
   que a leitura confortável.
5. **Alvo de toque de 44 por 44 px** com 8 px entre vizinhos. Botões e
   links em fila ganham `gap` próprio no `mobile`.
6. **Texto do corpo com 16 px ou mais no celular**, campos de formulário
   também, para o navegador não ampliar.
7. **Tela larga tem teto.** Conteúdo de leitura com `maxWidth` (de 40 a 48
   rem); seções `boxed` usam a largura do tema e não ganham colunas acima
   de 1440 px.
8. **Altura de tela com `svh` ou `dvh`**, nunca `vh`, em valor livre de
   `minHeight`.
9. **O ponto de quebra é do conteúdo.** Se a composição quebra entre duas
   faixas, ajuste o valor do aparelho de baixo, não acrescente faixas.

## Conferir

Com o Studio, as capturas por aparelho saem da ficha da página. Sem ele,
rode o `astro dev` do site e confira em 320, 390, 820, 1440 e 1920 px:
rolagem horizontal (`document.documentElement.scrollWidth` maior que a
janela), texto cortado, alvo pequeno, imagem distorcida e seção vazia.
Registre no relato o que não pôde ser capturado.
