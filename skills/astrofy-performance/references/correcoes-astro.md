# Correções em Astro por auditoria

Use depois de localizar a rota no código. Os ids são os do Lighthouse usado
pelo PageSpeed Insights; versões recentes trocaram várias auditorias antigas
por insights (sufixo `-insight`), e as duas famílias aparecem nos relatórios.
Antes de aplicar um recurso do Astro, confira a versão em `package.json` e no
lockfile. Sem o recurso na versão instalada, use a alternativa e não atualize
o Astro sem autorização.

## Achar o arquivo

No Astrofy 1.0 a página é montada pelo `<AstrofyLayout>` a partir do
`<rota>.layout.json`, do conteúdo e dos widgets do registro. O caminho até o
arquivo:

- seletor do elemento (`node.selector`, `node.snippet`): procure a classe, o
  `htmlId` ou o texto no layout JSON e no componente do widget;
- arquivo em `/_astro/`: saída do build; o nome antes do hash aponta para o
  componente ou para a ilha de origem;
- outro domínio: script de terceiro, fonte externa ou incorporação de vídeo;
  procure o domínio no código e no `astrofy.toml`.

## Imagens (skill da área: `astrofy-images`)

| Auditoria | Correção |
| --- | --- |
| `image-delivery-insight`, `modern-image-formats`, `uses-optimized-images` | imagem fora do pipeline: suba a original ao R2, use objeto de imagem com perfil e `<Picture>` com AVIF e WebP |
| `uses-responsive-images`, `image-size-responsive` | `sizes` coerente com a largura real no layout; larguras do perfil cobrindo a maior exibição |
| `offscreen-images` | `loading="lazy"` abaixo da primeira dobra |
| `lcp-discovery-insight`, `prioritize-lcp-image` | imagem de LCP com `loading="eager"` e `fetchpriority="high"`; imagem de LCP em `background-image` vira `<img>` ou ganha `<link rel="preload" as="image">` |
| `unsized-images`, `cls-culprits-insight` (imagem) | `width` e `height` ou `aspect-ratio` em toda imagem |

## Fontes e CSS (skills da área: `astrofy-theme` e `astrofy-layout`)

| Auditoria | Correção |
| --- | --- |
| `render-blocking-insight`, `render-blocking-resources` | CSS por página pequeno pode ir inline (`build.inlineStylesheets`, escopo global); fonte externa vira fonte local de `brand/fontes/` |
| `unused-css-rules` | `@source` do Tailwind restrito às pastas do site; CSS de uma seção fica no componente dela |
| `unminified-css`, `unminified-javascript` | arquivo servido de `public/` ou `is:inline`: mova para `src/` e importe |
| `font-display-insight`, `font-display` | `font-display: swap` (ou `optional` em fonte decorativa) em cada `@font-face` |
| `cls-culprits-insight` (fonte) | preload só da fonte do texto principal (`as="font"`, `type="font/woff2"`, `crossorigin`); fonte de reserva ajustada com `size-adjust`, `ascent-override` e `descent-override` |
| `network-dependency-tree-insight`, `critical-request-chains` | sem CSS que importa CSS, sem fonte chamada por CSS externo; `preconnect` para no máximo duas origens |
| `non-composited-animations` | movimento só com `transform` e `opacity`; troque presets que animam `top`, `width` ou `box-shadow` na aba Movimento |
| `dom-size-insight`, `dom-size` | Loop com paginação ou limite; menos containers aninhados sem função |
| `viewport-insight` | `<meta name="viewport" content="width=device-width, initial-scale=1">` no layout base |

## JavaScript e ilhas (skill da área: `astrofy-widgets`)

| Auditoria | Correção |
| --- | --- |
| `unused-javascript`, `bootup-time`, `mainthread-work-breakdown`, `total-blocking-time` | widget sem interação não é ilha; ilha abaixo da dobra com `client:visible`, a que pode esperar com `client:idle`, a de uma largura só com `client:media` |
| `duplicated-javascript-insight` | duas versões da mesma biblioteca (`npm ls <pacote>`) ou framework repetido entre ilhas |
| `legacy-javascript-insight` | polyfill manual ou script antigo em `public/` |
| `third-parties-insight`, `third-party-summary` | terceiro carregado depois do consentimento ou da interação; vídeo com fachada (imagem e botão) que carrega o player no clique |
| `forced-reflow-insight` | no script do componente, leituras de layout antes das escritas de estilo |
| `inp-breakdown-insight` | handler longo dividido; trabalho adiado com `requestIdleCallback` ou `scheduler.yield` quando houver; ilha que re-renderiza inteira a cada tecla |

Scripts de terceiros (GA4, pixel, chat) seguem a camada de eventos e
consentimento do site: nada de remover para ganhar nota. Quando a única
saída for remover, pergunte.

## Entrega (skill da área: `astrofy-deploy`)

Estas linhas costumam ficar fora do código ou no escopo global.

| Auditoria | Correção |
| --- | --- |
| `document-latency-insight`, `server-response-time` | rota estática pré-renderizada; TTFB alto em página estática é cache ou CDN |
| `redirects` | links internos para a URL final; `trailingSlash` igual ao da hospedagem |
| `uses-text-compression` | Brotli ou gzip na hospedagem |
| `cache-insight`, `uses-long-cache-ttl` | `/_astro/*` com `Cache-Control: public, max-age=31536000, immutable` em `public/_headers` |

## Escopos

| Escopo | Alcance |
| --- | --- |
| Página | só a rota, o layout JSON ou o conteúdo dela |
| Componente | widget, template ou ilha usado em outras páginas; liste as rotas |
| Global | layout base, `astro.config.*`, tema, dependências |
| Fora do código | hospedagem, CDN, DNS, terceiro; só descreva o ajuste |

Auditoria sem item e sem orientação clara entra como pendência explicada,
sem correção inventada.
