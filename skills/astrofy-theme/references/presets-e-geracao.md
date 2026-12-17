# Presets, geração pela marca e importação de temas

Um site no Astrofy 1.0 pode nascer de três caminhos: gerado a partir de
`brand/`, iniciado com um preset pronto ou importado de um tema Tailwind
ou shadcn existente.

## 1. Geração pela marca (`brand/`)

Quando `brand/identidade.md` e `brand/logo/` existem:

1. Leia a cor base (`oklch` ou `hex`), a origem dela, o esquema de harmonia
   e as famílias tipográficas registradas em `brand/identidade.md`.
2. Converta a cor base para `oklch(L C H)`. O matiz `H` (0 a 360) orienta
   a escala primária e o leve tingimento dos neutros.
3. Escolha a relação de harmonia na roda de cores (tabela abaixo).
4. Monte a escala numérica `50` a `950` da cor primária variando a
   luminosidade `L` (de ~0.97 em `50` até ~0.22 em `950`) e reduzindo o
   croma `C` nos extremos para evitar cores estouradas fora da gama sRGB.
5. Derive os neutros com o mesmo matiz `H` e croma baixo (`0.004` a
   `0.018`), garantindo harmonia entre superfícies, texto e bordas.
6. Mapeie os papéis semânticos (`background`, `foreground`, `card`,
   `primary`, `secondary`, `accent`, `muted`, `border`, `input`, `ring` e
   estados) em `:root` e `.dark`, medindo cada par de contraste.
7. Registre a cor base, a harmonia e os pares conferidos em `DESIGN.md`.

| Harmonia | Ângulo a partir de `H` | Quando usar |
| --- | --- | --- |
| Monocromática | `H` (varia `L` e `C`) | Sites editoriais, sóbrios ou técnicos |
| Análoga | `H ± 30°` | Transições suaves, marcas calmas |
| Complementar | `H + 180°` | Destaque forte em chamadas comerciais |
| Split-complementar | `H + 150°` e `H + 210°` | Contraste vivo com menos tensão que a complementar pura |
| Tríade | `H + 120°` e `H + 240°` | Portais com múltiplas categorias visuais |

## 2. Presets de partida

Quando o site ainda não tem `brand/identidade.md` definido, apresente três
presets descritos numa pergunta (a recomendada primeiro, com resposta livre)
para destravar o projeto:

| Preset | Personalidade | Cor base e neutros | Tipografia sugerida |
| --- | --- | --- | --- |
| **Editorial técnico** (recomendado para sites institucionais e SaaS) | Preciso, calmo, legível | Azul-marinho profundo (`H ~ 245°`) com neutros frios sutis e acento ciano | Space Grotesk + Inter + JetBrains Mono |
| **Comercial vivo** (recomendado para produto e conversão) | Direto, energético, contrastado | Verde-petróleo ou esmeralda (`H ~ 170°`) com superfícies limpas e ação de alto contraste | Plus Jakarta Sans + Inter + JetBrains Mono |
| **Minimalista quente** (recomendado para consultorias e portfólios) | Próximo, sóbrio, arejado | Terracota ou âmbar contido (`H ~ 45°`) com neutros quentes e foco editorial | Fraunces ou Newsreader + Inter + JetBrains Mono |

Depois da escolha, grave o tema e encaminhe para a `astrofy-brand` quando a
pessoa quiser formalizar a marca em `brand/`.

## 3. Importar tema Tailwind ou shadcn existente

Quando a pessoa cola um tema Tailwind/shadcn ou o site já possui CSS de
tokens:

1. **Preserve a identidade atual:** não substitua cores ou fontes sem
   pedido explícito.
2. **Mapeie para `@theme inline`:** converta variáveis existentes (inclusive
   valores `hsl()` ou `hex` de projetos shadcn antigos) para `oklch()` ou
   mantenha o formato original mapeando os papéis faltantes (`success`,
   `warning`, `info`, escalas `50`–`950` e tokens de layout).
3. **Verifique ciclos e sobreposições:** confirme que não há alias circular
   nem duas folhas definindo `:root` conflitantes.
4. **Conferência de contraste:** meça todos os pares importados nos modos
   claro e escuro e sinalize o que precisa de ajuste antes de editar.

## 4. Exportar `@theme`

Mantenha o arquivo de tema autossuficiente e limpo, para que o bloco
`:root`, `.dark`, `@theme inline` e `@theme` possa ser copiado ou exportado
pelo editor do Studio sem depender de pré-processadores externos.
