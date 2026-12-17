# Aba Movimento

Todo container e widget pode ter um bloco `motion` com entrada, hover,
rolagem, loop e contador. A saída é CSS e um script pequeno compartilhado.
Cada tipo de movimento usa um preset da casa ou do tema (`preset`) ou um
efeito com valores próprios (`effect`), nunca os dois.

## Tipos

| Bloco | Efeitos | Campos extras |
| --- | --- | --- |
| `entrance` | `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `zoom-in`, `zoom-out`, `reveal` | `staggerMs` para escalonar os filhos do container |
| `hover` | `lift`, `grow`, `shrink`, `glow`, `tilt` | |
| `scroll` | `parallax`, `sticky`, `fade-on-scroll`, `scale-on-scroll` | `speed` (-1 a 1) no parallax, `offset` no sticky |
| `loop` | `marquee`, `pulse`, `float`, `spin` | `direction`, `pauseOnHover`, `pauseControl: true` obrigatório |
| `counter` | `count-up` | anima até o número do conteúdo |

Todos aceitam `durationMs`, `delayMs` e `easing` (`linear`, `ease`,
`ease-in`, `ease-out`, `ease-in-out` ou `cubic-bezier(...)`).

`reducedMotion` é obrigatório em todo bloco:

- `static`: com `prefers-reduced-motion`, o nó aparece parado no estado
  final, com o conteúdo visível;
- `reduced`: só transições curtas de opacidade.

Loops param nos dois casos.

## Regras

1. **Toda tela de rolagem tem algo em movimento**: entrada da seção,
   hover vivo, faixa, contador. O `check` avisa a tela parada. A intenção
   de movimento da spec (`design.motion.level`) diz a intensidade.
2. **Todo movimento tem função**: o que entrou, o que respondeu, o que
   mudou, para onde olhar. Sem resposta, não entra.
3. **Uma entrada por elemento, uma vez.** Prefira a entrada no container
   com `staggerMs` (80 a 120 ms) a uma entrada em cada filho. Não empilhe
   subida, escala e desfoque no mesmo nó.
4. **Durações pelo papel**: 150 ms para hover e pressão, 250 ms para abrir
   e fechar, 400 a 500 ms para entrada, até 800 ms para visual grande.
   Entrada com curva de saída (`ease-out` ou um `cubic-bezier`
   desacelerando).
5. **Hover só em elemento interativo**, um sinal por elemento (elevação de
   1 a 2 px ou um passo de cor). Foco nunca anima: o anel aparece na hora.
6. **Loop tem freio.** `pauseControl: true` sempre; `pauseOnHover: true`
   em faixas de logos e etiquetas. Faixa lenta: ciclo de 30 s ou mais.
   Carrossel que troca sozinho é loop e segue a mesma regra.
7. **Contador mostra o valor final** com movimento reduzido e quando o
   script não roda.
8. **Conteúdo visível sem JavaScript.** O preset de entrada parte do
   estado visível ou esconde só quando o script marca a página; nunca
   deixe texto com opacidade zero no HTML.
9. **Nada pisca mais de três vezes por segundo.**
10. **Primeira dobra entra rápido**: o hero aparece em até 500 ms, sem
    atraso longo antes do título.

## Por tipo de seção

| Seção | Movimento usual |
| --- | --- |
| hero | entrada escalonada do texto, visual com `fade-left` ou `zoom-in` curto |
| grade de cartões, planos | entrada do container com `staggerMs`, `lift` no hover dos cartões clicáveis |
| faixa de logos ou etiquetas | `loop.marquee` com pausa, `reducedMotion: "static"` |
| números | `counter.count-up` |
| índice lateral | `scroll.sticky` com `offset` |
| FAQ, texto longo | `fade` simples na seção |
| chamada final | `fade-up`, `lift` no botão |

## Versão reduzida na prática

| Movimento | Com movimento reduzido |
| --- | --- |
| entrada e escalonado | tudo aparece junto, no estado final |
| deslocamento, escala, rotação | removidos |
| faixa rolante | parada no primeiro quadro ou rolável à mão |
| contador | valor final |
| parallax e efeitos de rolagem | desligados |
| sticky | mantido (não é animação) |
