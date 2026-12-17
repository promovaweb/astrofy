# Identidade visual, logo e fontes locais

`brand/identidade.md`, `brand/logo/` e `brand/fontes/` guardam a matéria
prima visual da marca para o site. Eles entregam o insumo que a
`astrofy-theme` transforma em `@theme` do Tailwind 4 e a `astrofy-design`
transforma em regras do `DESIGN.md`.

## `brand/identidade.md`

### 1. Direção visual observável

Traduza os atributos de `brand/estrategia.md` em traços concretos que
continuem reconhecíveis mesmo sem o logo:

- densidade e respiro (arejado, equilibrado, compacto);
- contraste e peso visual (suave, alto contraste, editorial, técnico);
- tratamento de fotografia, ilustrações e capturas de produto;
- estilo de ícones (traço, preenchimento, biblioteca única adotada).

### 2. Cor base e harmonia

- A cor base nasce de uma marca existente, pesquisa de categoria ou
  preferência declarada pela pessoa na entrevista, nunca de gosto arbitrário
  do agente.
- Registre a cor base em `oklch()` e `hex`, a origem (fornecida pela marca,
  extraída do logo ou escolhida na entrevista) e o esquema de harmonia
  preferido (monocromática, análoga, complementar, split-complementar ou
  tríade).
- Separe cor de logo de cor de interface: uma cor vibrante do logo pode
  permanecer no símbolo sem servir para texto corrido ou botão. A
  `astrofy-theme` deriva as escalas 50 a 950 e mede o contraste.

### 3. Tipografia de base

Registre as famílias escolhidas por função:

- **Títulos** (`heading`);
- **Corpo e interface** (`sans`);
- **Código e números medidos** (`mono`, quando o site usa).

Para cada família, informe: nome exato, origem (`@fontsource`, arquivo local
em `brand/fontes/` ou licença proprietária), licença confirmada, pesos
usados e fallback do sistema.

### 4. Aplicações do site

Documente apenas as aplicações ligadas ao site:

- **Cabeçalho e rodapé:** qual variante do logo entra no modo claro e no
  modo escuro, altura mínima e área de respiro.
- **Favicon e ícones de aplicativo:** `16`, `32`, `48`, `180`, `192` e
  `512` pixels a partir do símbolo compacto.
- **Open Graph e thumbnails:** posicionamento do logo, contraste sobre o
  fundo e zona segura para a `astrofy-images`.

## Ativos do logo em `brand/logo/`

1. Preserve os SVGs mestres em `brand/logo/svg/`. Nunca sobrescreva um SVG
   mestre ao exportar PNGs.
2. Confira no SVG mestre: `viewBox` limpo, transparência real, ausência de
   imagem raster embutida e nomes consistentes.
3. Documente a convenção dos sufixos `light` e `dark` (por exemplo:
   `logo-for-light` para fundo claro e `logo-for-dark` para fundo escuro)
   para impedir uso invertido.
4. Gere variantes apenas a partir do ativo autorizado: principal para fundo
   claro, principal para fundo escuro, monocromático, símbolo quadrado e
   favicons.
5. Registre cada arquivo em `brand/logo/manifest.json` com:
   - `path`: caminho relativo a partir da raiz do site;
   - `format`: `svg`, `png` ou `ico`;
   - `role`: `primary`, `symbol`, `monochrome`, `favicon`, `og`;
   - `background`: `light`, `dark` ou `any`;
   - `width` e `height` (quando aplicável);
   - `origin` e `license`.
6. Verifique legibilidade em fundo claro, fundo escuro, tamanho reduzido e
   monocromático.

## Fontes locais em `brand/fontes/` (LGPD)

No Astrofy 1.0, fontes são servidas pelo próprio site, sem chamada externa
ao Google Fonts que exponha o IP de visitantes:

- **Caminho preferido:** pacotes `@fontsource-variable/*` ou `@fontsource/*`
  instalados no projeto e importados pela `astrofy-theme`.
- **Caminho alternativo:** arquivos `.woff2` licenciados guardados em
  `brand/fontes/`, com `brand/fontes/manifest.json` registrando família,
  peso, estilo, URL ou fornecedor de origem e licença.
- **Fonte proprietária sem redistribuição:** não copie o arquivo para o
  repositório; registre a licença e a instrução de carregamento autorizado.
- Teste sempre acentuação do português, números, negrito e fallback.

## White label da área do cliente (Studio)

Quando o site pertence a uma agência que usa o Astrofy Studio, a marca da
própria agência (domínio, logo, cores, e-mails, PDFs de relatório e
proposta, link mágico e páginas de erro) é configurada de forma 100% white
label no assistente de primeiro uso do Studio. Não misture os ativos da
agência dentro da pasta `brand/` de um site de cliente.
