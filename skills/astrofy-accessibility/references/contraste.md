# Contraste

A medição dos pares do tema e a correção pela luminosidade em `oklch()`
estão em `../../astrofy-theme/references/contraste-e-modo-escuro.md`. Aqui
fica o que conferir na página montada, onde o estilo livre do layout pode
fugir dos tokens.

## Limites

| Elemento | Mínimo AA | No portão |
| --- | --- | --- |
| texto até 24 px (ou até 18,66 px em negrito) | 4.5:1 | abaixo de 3:1 é grave; entre 3:1 e 4.5:1 é aviso |
| texto grande | 3:1 | abaixo de 3:1 é grave |
| ícone com função, sem texto ao lado | 3:1 | aviso |
| borda que delimita um campo | 3:1 | aviso |
| anel de foco contra o entorno | 3:1 | aviso, conferido à mão |
| texto desativado, decoração, logo | sem exigência | |

## Onde o contraste foge no Astrofy

1. **Valor livre no `style`.** O layout aceita `{"value": "#9ca3af"}` em
   `color` e `background` (item 168). Todo par com valor livre é medido à
   mão, nos dois modos: o valor livre não acompanha o modo escuro como o
   token acompanha. Prefira o token; quando o valor livre for necessário,
   registre a razão medida em `notes` do nó.
2. **Estilo por aparelho.** Um `mobile` que troca só o `background` pode
   quebrar o par que o `desktop` acertou. Meça cada aparelho que muda cor.
3. **`hover`.** O estado de hover também precisa de 4.5:1.
4. **Texto sobre imagem ou gradiente.** O axe não mede. Ponha película entre
   texto e imagem e meça no ponto mais claro e no mais escuro da imagem, em
   cada recorte por aparelho.
5. **Opacidade.** `opacity` menor que 1 no texto ou no fundo muda o par;
   meça a cor resultante.
6. **Superfície translúcida.** Cabeçalho com desfoque sobre conteúdo variado
   precisa de fundo opaco o bastante para o menu manter 4.5:1.

## Medir

- Pares do tema: o procedimento da `astrofy-theme`.
- Página renderizada: `scripts/axe-paginas.mjs` nos dois modos, que devolve
  a razão de cada texto reprovado.
- Par avulso: a fórmula de luminância relativa da WCAG,
  `(L1 + 0.05) / (L2 + 0.05)`, com qualquer verificador que a aplique, ou as
  ferramentas de desenvolvedor do navegador no seletor de cor.

## Nada só por cor

| Informação | Além da cor |
| --- | --- |
| link no texto | sublinhado |
| erro no campo | ícone, mensagem e `aria-invalid` |
| item atual do menu | marcador ou peso, e `aria-current="page"` |
| plano incluído ou não | ícone com nome acessível ("Incluído", "Não incluído") |
| selo de estado | palavra no selo |

Teste rápido: em tons de cinza a página ainda diz tudo?

## Modos do sistema

- `forced-colors: active` (alto contraste do Windows): fundos e sombras
  somem. Estado indicado só por fundo precisa de borda ou ícone.
- Modo escuro: bordas e texto secundário costumam sumir; meça de novo.
