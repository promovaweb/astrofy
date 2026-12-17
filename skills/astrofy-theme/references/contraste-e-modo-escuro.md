# Contraste WCAG e modo claro, escuro e `system`

Todo tema do Astrofy 1.0 precisa passar no contraste nos dois modos e
alternar entre `light`, `dark` e `system` sem clarão na primeira pintura.

## Contraste mínimo obrigatório

Meça cada par tanto em `:root` (claro) quanto em `.dark` (escuro):

| Par | Mínimo WCAG | Onde aparece |
| --- | --- | --- |
| `foreground` sobre `background` | 4.5:1 | Texto principal da página |
| `card-foreground` sobre `card` | 4.5:1 | Cartões e painéis |
| `popover-foreground` sobre `popover` | 4.5:1 | Menus e diálogos |
| `muted-foreground` sobre `muted` e `background` | 4.5:1 | Legendas, metadados e notas |
| `primary-foreground` sobre `primary` | 4.5:1 | Botões principais e badges |
| `secondary-foreground` sobre `secondary` | 4.5:1 | Botões secundários |
| `destructive/success/warning/info-foreground` sobre seus fundos | 4.5:1 | Alertas e erros de formulário |
| Texto grande (`>= 18.66 px` negrito ou `>= 24 px`), ícones informativos, `input` e `ring` | 3:1 | Títulos grandes, campos e anel de foco |

Quando um par falhar: ajuste a luminosidade `L` em `oklch()` mantendo o
matiz `H` e reduzindo levemente o croma `C` se necessário, até atingir a
razão mínima sem perder a identidade da marca.

## Modo escuro derivado, nunca invertido

Ao construir `.dark`:

- Use fundos escuros confortáveis (`L` entre `0.15` e `0.21`) com leve
  matiz da marca, em vez de preto absoluto `#000000`.
- Eleve levemente a luminosidade de `card` e `popover` em relação a
  `background` (em vez de depender de sombra preta sobre fundo escuro).
- Reduza um pouco o croma de `primary` e suba a luminosidade para que links
  e botões respirem no fundo escuro sem ofuscar.
- Aumente o contraste de `border` e `input` o suficiente para delimitar
  campos e cartões sem criar linhas estridentes.

## Implementação de `light`, `dark` e `system` no Astro

1. **Preferência separada do modo resolvido:** aceite apenas `light`,
   `dark` e `system`; qualquer valor desconhecido no armazenamento volta ao
   padrão documentado (`system` ou `light`).
2. **Leitura protegida:** sempre envolva `localStorage.getItem` e
   `localStorage.setItem` em `try/catch`. Armazenamento bloqueado (navegação
   privada ou política rígida) nunca pode interromper a troca na sessão
   atual nem lançar erro no console.
3. **Sem clarão na primeira pintura (anti-FOUC):** aplique a classe `.dark`
   em `document.documentElement` num script inline curto no `<head>`,
   respeitando a política CSP do site (hash ou nonce quando houver).
4. **Acompanhar o sistema operacional:** resolva `system` com
   `window.matchMedia('(prefers-color-scheme: dark)')`. No evento `change`,
   atualize a classe apenas quando a preferência salva for `system`, e
   limpe listeners antigos se a navegação recriar o controlador.
5. **Compatibilidade com `ClientRouter` (View Transitions):** em sites Astro
   com transições de documento, reaplique a classe `.dark` no evento
   `astro:after-swap` para evitar perda do tema após navegar entre rotas.
6. **Ativos por modo:** confira que o logo no cabeçalho e no rodapé troca
   corretamente entre `brand/logo/svg/logo-for-light.svg` e
   `brand/logo/svg/logo-for-dark.svg` ao alternar o tema.

## Conferência prática

Teste os cinco cenários antes de encerrar:

1. Selecionar `dark`, recarregar a página e conferir que não há clarão e o
   logo acompanha o fundo escuro.
2. Selecionar `system`, alternar a preferência do sistema operacional e
   conferir a atualização automática.
3. Navegar entre duas páginas (quando houver `ClientRouter`) e conferir o
   estilo computado no `<html>`.
4. Repetir a troca com `localStorage` indisponível e confirmar zero erro no
   console.
5. Rodar `astrofy check` (com o Studio) ou conferência manual de contraste
   nos dois modos (sem o Studio).
