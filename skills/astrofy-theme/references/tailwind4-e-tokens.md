# Tailwind 4, `@theme` e ligação com `{ token }` no layout

No Astrofy 1.0, o tema do site é um arquivo CSS compatível com o Tailwind 4
(`@theme` e `@theme inline`). Ele atende ao mesmo tempo as classes
utilitárias dos componentes Astro/React e os tokens citados pelo construtor
em `<rota>.layout.json`.

## Anatomia do arquivo de tema

```css
@custom-variant dark (&:where(.dark, .dark *));

:root {
  /* Papéis semânticos e escalas em OKLCH para o modo claro */
}

.dark {
  /* Papéis semânticos e escalas em OKLCH derivados para o modo escuro */
}

@theme inline {
  /* Ponte para utilitários do Tailwind que mudam em tempo de execução com .dark */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-600: var(--primary-600);
  --font-sans: var(--theme-font-sans);
  --font-heading: var(--theme-font-heading);
  --radius-lg: var(--radius);
}

@theme {
  /* Tokens independentes de modo: escala fluida, espaçamento, sombras, breakpoints, curvas */
  --text-display: clamp(2.5rem, 1.6rem + 3.6vw, 4.25rem);
  --spacing-section: clamp(3.5rem, 2.5rem + 4vw, 6.5rem);
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
}
```

- `:root` e `.dark` concentram os valores de cor (em `oklch()`).
- `@theme inline` expõe variáveis que trocam ao alternar `.dark` no
  elemento `<html>`, sem recompilar o CSS.
- `@theme` expõe valores fixos que valem para os dois modos.
- `@custom-variant dark` garante que a variante `dark:` siga a classe
  `.dark` aplicada pelo seletor de tema.

## Como `<rota>.layout.json` cita tokens

No contrato `layout.schema.json`, todo campo de estilo (`styleProps`) aceita
um `styleValue`:

- **Referência por token:** `{ "token": "--color-primary-600" }`. O valor
  precisa seguir o padrão `^--[a-z][a-z0-9]*(?:-[a-z0-9]+)*$` e existir no
  `@theme` do site.
- **Valor livre:** `{ "value": "24px" }`. Permitido pelo construtor sem
  travar (tokens aparecem como sugestão); valores livres não aceitam `;`,
  `{`, `}` nem `url()`.

| Grupo de campos no layout | Exemplos de tokens esperados no `@theme` |
| --- | --- |
| `background`, `color`, `borderColor` | `--color-background`, `--color-surface`, `--color-card`, `--color-foreground`, `--color-muted-foreground`, `--color-primary`, `--color-primary-50` a `--color-primary-950`, `--color-border` |
| `fontFamily`, `fontSize` | `--font-heading`, `--font-sans`, `--font-mono`, `--text-display`, `--text-headline`, `--text-title`, `--text-lead`, `--text-base` |
| `padding`, `margin`, `width`, `maxWidth` | `--spacing-2` a `--spacing-24`, `--spacing-gutter`, `--spacing-section`, `--container-max` |
| `borderRadius` | `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-2xl`, `--radius-full` |
| `boxShadow` | `--shadow-card`, `--shadow-elevated`, `--shadow-overlay` |

## Papéis semânticos essenciais

| Papel | Uso | Par de contraste |
| --- | --- | --- |
| `background` | fundo principal da página | `foreground` |
| `card` | cartão e painel | `card-foreground` |
| `popover` | menu, diálogo, tooltip | `popover-foreground` |
| `muted` | faixa alternada e bloco secundário | `muted-foreground` (também sobre `background`) |
| `primary` | ação principal, link, foco, item ativo | `primary-foreground` |
| `secondary` | ação secundária preenchida | `secondary-foreground` |
| `accent` | destaque suave e realce de hover | `accent-foreground` |
| `destructive`, `success`, `warning`, `info` | estados de interface e formulário | `*-foreground`, `*-soft` |
| `border`, `input`, `ring` | divisores, borda de campo e anel de foco | `>= 3:1` em `input` e `ring` |

## Ligação no projeto Astro

1. **Plugin Vite em `astro.config.mjs`:**

   ```js
   import tailwindcss from "@tailwindcss/vite";

   export default defineConfig({
     vite: { plugins: [tailwindcss()] },
   });
   ```

2. **Entrada CSS única (`src/styles/global.css`):**

   ```css
   @import "tailwindcss";
   @import "@fontsource-variable/inter";
   @import "@fontsource-variable/space-grotesk";
   @import "./theme.css";
   ```

3. **Detecção estática de classes:** nunca monte nomes de classe por
   concatenação dinâmica (`bg-${cor}-600`). Use classes explícitas ou
   variáveis CSS.
4. **Conferência no build:** confirme que uma classe semântica como
   `bg-background` ou `bg-primary` aparece no CSS emitido e resolve para o
   valor de `:root` e `.dark`. Em monorepos, restrinja `@source` ao
   diretório necessário.

## Erros comuns

| Sintoma | Causa | Correção |
| --- | --- | --- |
| Utilitário `bg-primary` não emitido | Faltou `--color-primary: var(--primary)` em `@theme inline` | Declare o mapeamento em `@theme inline` |
| Loop de variável em fonte | `--font-sans: var(--font-sans)` | Guarde o valor em `--theme-font-sans` e aponte `--font-sans: var(--theme-font-sans)` |
| Modo escuro não muda cores | Faltou `@custom-variant dark` ou `.dark` não está em `<html>` | Declare a variante e aplique `.dark` em `document.documentElement` |
| Token citado no layout não resolve | Nome divergente do `@theme` | Alinhe o nome exato do token em `@theme` ou atualize o layout |
