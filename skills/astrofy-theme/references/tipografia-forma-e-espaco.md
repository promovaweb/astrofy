# Tipografia local, forma, espaçamento e breakpoints

Este guia cobre tudo no `@theme` além da paleta de cores: fontes locais em
conformidade com a LGPD, escala tipográfica, espaçamentos, raios, sombras,
breakpoints e fundos de seção.

## Fontes locais (LGPD)

Nunca carregue Google Fonts por `<link href="https://fonts.googleapis.com/...">`.
Sirva sempre os arquivos pelo próprio site:

1. **Via `@fontsource` (preferido):** instale a versão variável quando
   disponível (`@fontsource-variable/inter`,
   `@fontsource-variable/space-grotesk`,
   `@fontsource-variable/jetbrains-mono`) e importe uma única vez no CSS de
   entrada global.
2. **Via `brand/fontes/`:** para fontes licenciadas fora do npm, declare
   `@font-face` apontando para os `.woff2` servidos do próprio site, com
   `font-display: swap` e `unicode-range` quando aplicável.
3. **Limite de famílias:** no máximo duas famílias de interface
   (`--theme-font-heading` e `--theme-font-sans`), mais `--theme-font-mono`
   para código e números técnicos.
4. **Fallbacks coerentes:** sempre inclua fallback de sistema compatível
   com a largura da fonte para reduzir salto de layout durante o
   carregamento.
5. **Teste de idioma:** confira acentuação completa do português
   (`á, ã, ç, é, ê, í, ó, ô, õ, ú`), negrito, itálico e números.

## Escala tipográfica fluida

Declare tokens reutilizáveis no `@theme` para que títulos respondam ao
tamanho da tela sem saltos bruscos:

| Token | Papel | Faixa sugerida |
| --- | --- | --- |
| `--text-display` | Título principal do hero | `clamp(2.25rem, 1.5rem + 3vw, 4rem)` |
| `--text-headline` | Título de seção (`h2`) | `clamp(1.75rem, 1.35rem + 1.6vw, 2.75rem)` |
| `--text-title` | Subtítulo ou cartão (`h3`) | `clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)` |
| `--text-lead` | Parágrafo de abertura | `clamp(1.0625rem, 1rem + 0.3vw, 1.25rem)` |
| `--text-base` | Texto corrido | `1rem` (nunca menor que 16 px no corpo) |
| `--text-figure` | Números de destaque e preços | `clamp(2rem, 1.5rem + 2vw, 3.25rem)` com `tabular-nums` |

## Espaçamento, container e breakpoints

- **Container e ritmo:** `--container-max` (padrão `75rem` / 1200 px ou
  `80rem` / 1280 px), `--spacing-gutter` (`clamp(1rem, 3vw, 2rem)`) e
  `--spacing-section` (`clamp(3.5rem, 2.5rem + 4vw, 6.5rem)`).
- **Escala de espaçamento:** preserve a escala base do Tailwind (`0.25rem`
  por unidade) para que `--spacing-4`, `--spacing-6`, `--spacing-8`,
  `--spacing-12` e `--spacing-16` funcionem tanto em utilitários quanto em
  `{ token }` no layout.
- **Breakpoints:** alinhe ao Tailwind 4 (`sm: 40rem`, `md: 48rem`,
  `lg: 64rem`, `xl: 80rem`, `2xl: 96rem`) e aos aparelhos de revisão
  (`mobile`, `tablet`, `desktop`). Só declare breakpoint extra no `@theme`
  quando o site tiver motivo concreto registrado no `DESIGN.md`.

## Raios, bordas e sombras

- Defina um raio base (`--radius`, ex.: `0.75rem`) e derive a escala no
  `@theme inline`:
  - `--radius-sm: calc(var(--radius) - 4px);`
  - `--radius-md: calc(var(--radius) - 2px);`
  - `--radius-lg: var(--radius);`
  - `--radius-xl: calc(var(--radius) + 4px);`
  - `--radius-2xl: calc(var(--radius) + 8px);`
- **Sombras contidas:** cartões repousam por borda e contraste de
  superfície (`--shadow-card: none` ou sombra muito sutil); reserve
  `--shadow-overlay` para menus, diálogos e popovers.

## Fundos de seção

- Alterne `--color-background` e `--color-muted` para criar ritmo entre
  seções vizinhas sem poluição visual.
- Qualquer padrão gráfico de fundo atrás de texto precisa de máscara ou
  opacidade reduzida para manter o contraste de 4.5:1 do texto sobre ele.
  Padrões puramente decorativos de alto contraste não ficam atrás de texto
  corrido.
