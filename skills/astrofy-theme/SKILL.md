---
name: astrofy-theme
description: Cria, gera e mantém o tema Tailwind 4 (@theme e @theme inline) de um site Astro no Astrofy 1.0, com escalas 50 a 950 e papéis semânticos em OKLCH, presets prontos, geração pela marca a partir de brand/, importação de temas Tailwind ou shadcn, tokens citados em { token } pelo layout JSON, fontes locais (LGPD), contraste WCAG conferido e modo claro, escuro e system sem clarão na primeira pintura. Use para criar, ajustar, importar ou auditar o tema visual, cores, tipografia, raios, sombras, breakpoints ou modo escuro de um site Astro com Astrofy.
---

# Astrofy theme

Cuida do arquivo de tema Tailwind 4 (`@theme` e `@theme inline`) que todos
os componentes e o `<rota>.layout.json` consomem. Mudar a marca ou ajustar
o contraste acontece aqui, sem espalhar cores literais pelos componentes.

## Leitura prévia

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Estrutura do CSS Tailwind 4, `@theme`, `@theme inline` e `{ token }` no layout | [references/tailwind4-e-tokens.md](references/tailwind4-e-tokens.md) |
| Presets de partida, geração pela marca, roda de cores OKLCH e importação | [references/presets-e-geracao.md](references/presets-e-geracao.md) |
| Tipografia local (LGPD), escala, espaçamento, raios, sombras e breakpoints | [references/tipografia-forma-e-espaco.md](references/tipografia-forma-e-espaco.md) |
| Contraste WCAG e implementação de `light`, `dark` e `system` no Astro | [references/contraste-e-modo-escuro.md](references/contraste-e-modo-escuro.md) |

Modelo em `assets/`: [tema-inicial.css](assets/tema-inicial.css), um tema
Tailwind 4 completo com `:root`, `.dark`, `@custom-variant dark`,
`@theme inline` e `@theme`, compatível com os tokens `{ token }` do
`layout.schema.json`.

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Com o Studio, o editor visual de tema da área Marca grava o
   `@theme` e atualiza o `DESIGN.md` com conferência de contraste em tempo
   real. Sem ele, edite o CSS diretamente e valide contraste e build.
2. **Tailwind 4 CSS-first com `@tailwindcss/vite`.** Mantenha uma única
   importação `@import "tailwindcss";` no CSS de entrada do Astro e ligue
   os tokens por `@theme inline` e `@theme`. Preserve Tailwind 3 apenas
   quando um projeto legado ainda não pediu migração.
3. **Nomes de token compatíveis com `{ token }` do layout.** Todo token
   exposto para o construtor e para `<rota>.layout.json` segue o padrão
   `^--[a-z][a-z0-9]*(?:-[a-z0-9]+)*$` (ex.: `--color-primary`,
   `--color-primary-600`, `--spacing-8`, `--radius-lg`).
4. **OKLCH e neutros com matiz.** Escreva valores de cor em `oklch()`.
   Superfícies neutras levam leve matiz da cor base (evitando cinza puro,
   preto absoluto ou branco puro quando não pedidos pela marca).
5. **Papéis semânticos e escalas 50 a 950.** Forneça os papéis semânticos
   (`background`, `foreground`, `card`, `muted`, `primary`, `secondary`,
   `accent`, `border`, `input`, `ring`, `destructive`, `success`, `warning`,
   `info` e seus `*-foreground`) e as escalas numéricas 50 a 950 da cor
   primária e dos neutros para o construtor e o layout.
6. **Contraste medido nos dois modos.** Todo par texto/fundo atinge ao
   menos 4.5:1 (3:1 para texto grande, ícones, bordas de campo e anel de
   foco) tanto em `:root` quanto em `.dark`.
7. **Modo escuro derivado, não invertido.** `:root` e `.dark` têm valores
   próprios para cada papel. A implementação suporta `light`, `dark` e
   `system` sem clarão na primeira pintura e sem falhar quando
   `localStorage` estiver indisponível.
8. **Fontes servidas pelo próprio site (LGPD).** Use `@fontsource-variable/*`,
   `@fontsource/*` ou arquivos locais em `brand/fontes/`. Nunca carregue
   Google Fonts por `<link>` externo que exponha visitantes.
9. **Tema existente é mapeado, não destruído.** Em site existente com
   tokens próprios, leia e mapeie os papéis existentes via `@theme inline`
   em vez de substituir a identidade sem pedido.
10. **Sincronizar com `DESIGN.md`.** Toda mudança de cor base, harmonia,
    família tipográfica, raio base ou contraste atualiza o `DESIGN.md` na
    mesma entrega (em conjunto com a `astrofy-design`).

## Passos

### 1. Conferir o Studio e ler o tema atual

Siga `../astrofy/references/studio.md`. Leia `astro.config.*`, o CSS global
de entrada, `brand/identidade.md`, `brand/logo/`, `brand/fontes/` e
`DESIGN.md`. Identifique a versão do Tailwind instalada em `package.json` e
os arquivos de estilo ativos.

### 2. Escolher o ponto de partida

Com [references/presets-e-geracao.md](references/presets-e-geracao.md):

- **A partir da marca (`brand/`):** use a cor base, a harmonia e a
  tipografia registradas em `brand/identidade.md` para gerar escalas e
  papéis em OKLCH.
- **Preset de partida:** quando ainda não há marca definida, ofereça três
  presets descritos (uma pergunta, recomendada primeiro, resposta livre) e
  grave o escolhido.
- **Importação:** se a pessoa trouxe um tema Tailwind ou shadcn existente,
  importe e normalize os papéis para o formato `@theme inline`.

### 3. Gravar o CSS do tema e ligar no Astro

Use [references/tailwind4-e-tokens.md](references/tailwind4-e-tokens.md) e
[assets/tema-inicial.css](assets/tema-inicial.css): defina `@custom-variant
dark`, `:root`, `.dark`, `@theme inline` e `@theme` (tipografia, escala,
espaçamentos, raios, sombras, breakpoints e movimento).

### 4. Configurar fontes locais e forma

Siga [references/tipografia-forma-e-espaco.md](references/tipografia-forma-e-espaco.md):
instale ou importe as fontes locais, configure fallbacks, escala fluida e
tokens de espaçamento, raios e sombras.

### 5. Implementar e testar claro, escuro e contraste

Siga [references/contraste-e-modo-escuro.md](references/contraste-e-modo-escuro.md):
confira o contraste de cada par nos dois modos, verifique o script inicial
no `<head>` (respeitando CSP e `ClientRouter`), teste `light`, `dark`,
`system` e a troca de logo por modo.

### 6. Conferir e atualizar `DESIGN.md`

Confira que as classes utilitárias semânticas (`bg-background`,
`text-foreground`, `bg-primary`) e os tokens `{ token }` citados em
`src/content/**.layout.json` existem no `@theme`. Atualize `DESIGN.md` e,
com o Studio presente, rode `astrofy check`.

## Saída

O relato traz: a linha do Studio, o caminho do arquivo de tema e do CSS de
entrada, a origem da paleta (marca, preset ou importação), cor base e
harmonia, famílias tipográficas locais e licenças, resumo dos pares de
contraste conferidos nos dois modos, estado da implementação de
`light`/`dark`/`system`, atualizações feitas no `DESIGN.md` e a lista "Sem
conferir" quando o Studio faltou.
