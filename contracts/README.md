# Contratos do Astrofy 1.0

Esta pasta guarda os JSON Schemas dos contratos do Astrofy 1.0: as specs
que descrevem páginas, landings e tarefas de um site Astro, o layout que o
construtor grava para cada rota, os registros de widgets e templates, a
biblioteca de conteúdo compartilhado, o JSON-LD, as imagens, o catálogo de
eventos, o `astrofy.toml` e os manifestos de tabelas dos bancos Cloudflare
D1 da suíte e de cada site. Os contratos são públicos, como as skills e o
`astrofy-starter-kit`, e servem tanto ao Astrofy Studio quanto a qualquer
ferramenta que queira ler ou gravar as specs de um site.

## Diferença para `packages/schemas/`

`packages/schemas/` pertence ao Astrofy 0.14, congelado como versão
comunitária. Os schemas de lá seguem publicados no pacote npm 0.14 e não
mudam mais. Os contratos do 1.0 nascem aqui, com outro endereço
(`https://astrofy.promovaweb.com/contracts/1.0/`), sem herdar nada de lá.

| Pasta | Linha | Estado |
| --- | --- | --- |
| `packages/schemas/` | 0.14 | congelada |
| `contracts/schemas/` | 1.0 | fase 1 completa |

## Estrutura

```text
contracts/
├── README.md
├── d1/
│   ├── generate-sql.mjs
│   ├── site.sql
│   ├── site.tables.json
│   ├── suite.sql
│   └── suite.tables.json
├── schemas/
│   ├── astrofy-toml.schema.json
│   ├── core.schema.json
│   ├── d1-site.schema.json
│   ├── d1-suite.schema.json
│   ├── events.schema.json
│   ├── image.schema.json
│   ├── landingspec.schema.json
│   ├── layout.schema.json
│   ├── pagespec.schema.json
│   ├── shared.schema.json
│   ├── sitepec.schema.json
│   ├── structured-data.schema.json
│   ├── template.schema.json
│   └── widget.schema.json
└── examples/
    ├── astrofy-toml/
    │   ├── astrofy-example.toml
    │   ├── astrofy-example.toml.json
    │   ├── promovaweb.toml
    │   └── promovaweb.toml.json
    ├── core/
    │   ├── home.json
    │   ├── planos.json
    │   └── portal-herdrfy.json
    ├── events/
    │   └── events.json
    ├── images/
    │   └── images.json
    ├── landingspec/
    │   ├── aula-aberta-founders.json
    │   ├── imersao-ia-aplicada-a-operacao.json
    │   └── webinar-developer-workspace.json
    ├── layout/
    │   └── src/content/
    │       ├── landings/webinars/
    │       │   ├── developer-workspace.layout.json
    │       │   └── developer-workspace.pt-BR.json
    │       └── pages/
    │           ├── index.layout.json
    │           ├── index.pt-BR.json
    │           └── blog/
    │               ├── [...id].layout.json
    │               └── [...id].pt-BR.json
    ├── pagespec/
    │   ├── colecao-blog-post.json
    │   ├── home.json
    │   └── portal-herdrfy.json
    ├── shared/
    │   └── <tipo>/<id>.pt-BR.json (12 itens: planos, FAQs, autor, CTA,
    │       navegação, links, parceiro, projetos e um depoimento hipotético)
    ├── sitepec/
    │   ├── 0124-blog-mcp-antigravity.json
    │   ├── 0125-n8n-migracao-v3-quatro-guias.json
    │   └── 0126-setupvibe-docs-dev94.json
    ├── structured-data/
    │   ├── blog.json
    │   └── portal-herdrfy.block.json
    ├── template/
    │   ├── header-landing-reduzido.json
    │   ├── header-site-principal.json
    │   ├── template-bloco-faq.json
    │   ├── template-card-depoimento.json
    │   ├── template-card-post.json
    │   ├── template-faixa-staycloud.json
    │   ├── template-links-bento.json
    │   └── template-projetos-bento.json
    └── widget/
        └── *.widget.json (31 registros usados pelos layouts e templates)
```

Os exemplos de cada contrato ficam em `examples/<contrato>/` e são
documentos de teste tirados de páginas reais do website da Promovaweb. O
exemplo `aula-aberta-founders.json` é hipotético e exercita o fim em 410 e a
navegação completa; o depoimento `depoimento-exemplo` também é hipotético,
porque os depoimentos do site são de pessoas reais. Os exemplos de layout seguem o caminho pela rota, com o
conteúdo de cada idioma ao lado, para conferir as ligações.

## Contratos

A fase 1 entrega um contrato por lote.

| Lote | Contrato | Arquivo | Estado |
| --- | --- | --- | --- |
| 1 | Núcleo comum | `schemas/core.schema.json` | entregue |
| 2 | PAGESPEC | `schemas/pagespec.schema.json` | entregue |
| 3 | LANDINGSPEC | `schemas/landingspec.schema.json` | entregue |
| 4 | SITEPEC | `schemas/sitepec.schema.json` | entregue |
| 5 | Layout | `schemas/layout.schema.json` | entregue |
| 6 | Registro de widgets e templates | `schemas/widget.schema.json`, `schemas/template.schema.json` | entregue |
| 7 | Conteúdo compartilhado, JSON-LD, imagens e eventos | `schemas/shared.schema.json`, `schemas/structured-data.schema.json`, `schemas/image.schema.json`, `schemas/events.schema.json` | entregue |
| 8 | `astrofy.toml` e tabelas dos dois D1 | `schemas/astrofy-toml.schema.json`, `schemas/d1-suite.schema.json`, `schemas/d1-site.schema.json` | entregue |

### Núcleo comum

O núcleo não descreve um documento final. Ele reúne em `$defs` os blocos
que a PAGESPEC e a LANDINGSPEC compartilham:

| `$def` | Conteúdo |
| --- | --- |
| `identity` | versão do contrato, tipo (`page` ou `landing`), rota e idiomas |
| `route` e `dynamicRoute` | rota comum em kebab-case e rota dinâmica do Astro (`[slug]`, `[...slug]`); `specRoute` aceita as duas e cada contrato restringe |
| `routeTemplates` | ligação por id com `headerId`, `footerId` e `pageTemplateId` opcional, compartilhada por PAGESPEC (obrigatório) e LANDINGSPEC (opcional) |
| `contentRefs` | arquivo de conteúdo por idioma, `<rota>.layout.json` e ids de `src/content/shared/` |
| `designIntent` | regras do `DESIGN.md` por id, clima, movimento, referências e o que a revisão aprovou |
| `seo` e `seoLocale` | consultas-alvo, intenção de busca, `canonical` ou `canonicalPattern`, indexação, tipos de JSON-LD e links internos, por idioma |
| `publication` | status (`draft`, `review`, `approved`, `published`), `publishAt` e `publishedAt` |
| `historySummary` | datas, última tarefa e chave da última captura por aparelho |
| `specCore` | bloco componível com todos os campos comuns, aberto na raiz para composição por `allOf` |

A spec só aponta para os arquivos de conteúdo e de layout. Title e
description ficam no conteúdo; containers e widgets, no layout; séries de
medição, comentários e capturas antigas, no D1 do site.

Os arquivos seguem a rota sem as barras das pontas, e a home usa `index`:
`/planos/` vira `src/content/pages/planos.pt-BR.json` e
`src/content/pages/planos.layout.json`. Num modelo de coleção a rota
dinâmica mantém os colchetes: `/blog/[...id]/` vira
`src/content/pages/blog/[...id].pt-BR.json`.

### Composição por `allOf`

`specCore` fica aberto na raiz (sem `additionalProperties: false`), enquanto
todos os objetos internos continuam fechados. Os contratos finais
(`pagespec.schema.json` e `landingspec.schema.json`) compõem
`core.schema.json#/$defs/specCore` dentro de `allOf`, fixam `kind` com
`const`, declaram os seus campos próprios e fecham o documento com
`unevaluatedProperties: false`. Assim, um campo novo no núcleo chega
automaticamente a todos os contratos compostos sem perder o fechamento da
raiz.

### PAGESPEC

`schemas/pagespec.schema.json` descreve a memória permanente de uma rota em
`specs/pages/<rota>.json`. Além do núcleo comum (com `kind` fixo em `page` e
arquivos de conteúdo e layout restritos a `src/content/pages/`), acrescenta:

| Campo | Papel |
| --- | --- |
| `pageType` | classifica a rota em `standard`, `portal-home` ou `collection-template` |
| `collection` | obrigatório em `collection-template` e proibido nos demais tipos; informa `name`, `kind` e `contentFormat` |
| `templates` | ligação por id com `headerId`, `footerId` e `pageTemplateId` opcional, resolvidos por condição de rota |
| `expectedSections` | seções semânticas esperadas pelo tipo do container (`sectionType`, `required`, `purpose`, `notes`), sem mapa de widgets |
| `migration` | estado da migração a partir de `.astro` (`native`, `pending`, `in-progress`, `migrated`), `legacySource` e `taskId` |

O modelo de coleção usa a rota dinâmica real do Astro em `route` (como
`/blog/[...id]/`), que substitui o antigo `collection.routePattern`, e
declara no SEO `canonicalPattern` (como
`https://promovaweb.com/blog/[...id]/`) no lugar de `canonical`. Os
demais tipos só aceitam a rota comum e `canonical`.

Os tipos esperados de JSON-LD seguem em `seo.<idioma>.structuredDataTypes`
no núcleo; as regras por coleção e o bloco `structuredData` ficam no
conteúdo, nunca duplicados na PAGESPEC.

### LANDINGSPEC

`schemas/landingspec.schema.json` descreve um destino de campanha em
`specs/landings/<rota>.json`, com uma ação de conversão medida e prazo.
Além do núcleo comum (com `kind` fixo em `landing`, só a rota comum e
arquivos restritos a `src/content/landings/`), acrescenta:

| Campo | Papel |
| --- | --- |
| `offer` | fonte em `copy/`, o que é oferecido e o preço (`free`, `paid` com valor, moeda e período, ou `conditional`) |
| `traffic` | `utm_campaign` da campanha e as origens (`ad`, `email`, `post`, `partner`) com os parâmetros UTM esperados |
| `conversion` | uma ação principal (`form-submit` ou `outbound-click`), o nome do evento em snake_case, o destino externo e a caixa de leads opcional no D1, sem guardar lead |
| `argument` | dor, promessa, provas e objeções em campos curtos, e a linha de argumentação em `notes`, sem copy final |
| `experiments` | antes e depois por período, com hipótese, mudança, períodos, estado e resultado; sem variantes nem divisão de tráfego |
| `lifecycle` | início, fim e destino no fim: 301 com `targetRoute` ou 410 sem destino |
| `navigation` | `focus` (padrão) ou `full`, que exige a justificativa em `notes` |
| `templates` | opcional; reutiliza `routeTemplates` do núcleo para vincular `headerId`, `footerId` e `pageTemplateId` por id |

### SITEPEC

`schemas/sitepec.schema.json` descreve uma tarefa do site em
`specs/tasks/<id>-<slug>.json`, com um `.md` gerado só para leitura (que não é
contrato). O documento é independente do `specCore`, fechado na raiz e em
todos os objetos internos, e reutiliza primitivos do núcleo (`contractVersion`,
`taskId`, `slugId`, `dateTime`, `route`, `specRoute` e `markdownNotes`).

| Campo | Papel |
| --- | --- |
| `id`, `slug`, `title`, `summary`, datas | identificação da tarefa (`id` de quatro dígitos), `createdAt`, `updatedAt` e `completedAt` (obrigatório em `done`) |
| `status`, `queue`, `cancelledReason` | ciclo `draft`, `queued`, `in-progress`, `review`, `measuring`, `done` e `cancelled`; `queue` registra a fila única por site (item 176) |
| `scope` | tipos de trabalho (`page`, `landing`, `content`, `site-seo`, `design`, `code`, `migration`), rotas de PAGESPEC e LANDINGSPEC e arquivos tocados |
| `git` | branch dedicada da tarefa e pull request no GitHub (`provider` fixo em `github`) |
| `checklist` | itens com id estável (como as âncoras `{#xxxx}` das sitespecs anteriores), texto e estado |
| `measurement` | opcional; linha de base, janela, métrica no D1, efeito esperado e resultado; quando existe, a tarefa só fecha em `done` com `status: measured` e `result` |
| `qualityGate` | resumo do último resultado por verificação antes do merge (`astro-check`, `astrofy-check`, `build`, `internal-links`, `axe`, `visual-regression`), sem logs |
| `timeSummary` | resumo de minutos humanos e de agentes consolidado do D1 da suíte |
| `externalRef` | vínculo opcional com gestor externo (como ClickUp), só com id e URL pública, sem credenciais |
| `notes` | observações livres em Markdown |

### Layout

`schemas/layout.schema.json` descreve o `<rota>.layout.json` ao lado do
conteúdo (item 164), gravado pelo construtor no estilo Elementor (itens 156
e 167) e lido pelo `<AstrofyLayout>` no build (item 181). Um layout serve a
todos os idiomas. O documento é fechado na raiz e em todos os objetos e usa
o vocabulário do item 184: container, widget e template.

| Parte | Papel |
| --- | --- |
| `contractVersion`, `kind`, `route` | cabeçalho; `kind` é `page` ou `landing`, e a landing só aceita a rota comum |
| `tree` | árvore em ordem de exibição; o primeiro nível aceita container e template, nunca widget solto |
| `container` | caixa `row`, `column`, `flex` ou `grid`, com propriedades por aparelho, tag HTML, filhos e `sectionType` opcional |
| `widget` | id e versão no registro, `props` só com valores de configuração e `bindings` para o texto |
| `template` | instância de template global por id, sem copiar a árvore (item 196) |
| `style` | estilo livre por aparelho (`desktop`, `tablet`, `mobile`) e `hover`, com token do tema ou valor livre (itens 154 e 168) |
| `motion` | entrada, hover, rolagem, loop e contador, por preset ou valores, com `reducedMotion` obrigatório (item 195) |
| `loop` | fonte (coleção, filtro, ordem, limite, paginação) e cartão por template ou desenhado no construtor (item 193) |
| `form` | campos, etapas, mensagens, Turnstile por referência ao segredo, campo isca e o evento da conversão da spec (item 194) |
| `video` | YouTube ou Vimeo por id ou por ligação, sem arquivo próprio (item 199) |

Cada nó tem `id` estável, usado pela trava, pelo histórico de revisões e
pelos comentários (itens 191 e 192). Ids, nomes e versões são dados do
construtor; o texto da página nunca entra no layout.

As ligações (`bindings`) apontam para quatro origens:

- `content`: caminho no JSON de conteúdo da rota, por idioma;
- `shared`: item de `src/content/shared/` por id (item 47);
- `item`: campo do item atual, só dentro do cartão de um Loop;
- `entry`: campo da entrada atual, só no modelo de coleção, como o corpo em
  Markdown no widget `markdown-body` (item 170).

As `props` aceitam booleano, número e palavra-chave em minúsculas
(variante, tamanho, ícone). Frase, link e caminho de mídia são conteúdo e
entram por ligação. Um valor livre de estilo é uma única propriedade, sem
ponto e vírgula, chaves nem `url()`: o CSS é gerado no build, nunca
guardado. Os widgets `loop`, `form` e `video` exigem o bloco do mesmo
nome, proibido nos demais.

### Registro de widgets

`schemas/widget.schema.json` descreve o arquivo `<Componente>.widget.json` ao
lado de cada componente que vira widget no construtor (itens 169 e 184). Ele
fornece os metadados da gaveta, o contrato de props e os exemplos do catálogo
pela Container API do Astro (item 175).

| Campo | Papel |
| --- | --- |
| `id`, `version`, `name`, `description`, `icon`, `category` | identificação usada no layout (`widget.id` e `widget.version`), ícone e organização da gaveta (item 157) |
| `origin` | origem `builtin` (fábrica do Astrofy), `kit` (com `kitId` obrigatório) ou `site` |
| `component` | caminho do componente `.astro` ou ilha React (`runtime`: `astro` ou `react-island` com `hydration` obrigatório) |
| `capabilities` | se aceita filhos, se entra em cartão de Loop, se é um dos três widgets especiais (`loop`, `form`, `video`) e se é ilha interativa |
| `suggestedSectionType` | tipo de seção semântico sugerido quando o widget representa um bloco inteiro |
| `props.content` | campos da aba Conteúdo preenchidos por ligação (`short-text`, `rich-text`, `link`, `media` com `requireAlt: true`, `list`, `object`, `date`, `number`) |
| `props.style` | props curtas da aba Estilo gravadas no layout (`boolean`, `number` ou `keyword` com `options` fechadas, sem texto livre) |
| `examples` | lista obrigatória (`minItems: 1`) de stories por variante, estado e aparelho para o catálogo; o `check` acusa widget sem exemplo |

### Registro de templates

`schemas/template.schema.json` descreve um template salvo em
`src/content/templates/<id>.json` (itens 157, 184, 196 e 197). A árvore
reutiliza `layout.schema.json#/$defs/rootNode` por `$ref`, mantendo todas as
regras de containers, widgets, ligações, estilo e movimento sem duplicação.

| Campo | Papel |
| --- | --- |
| `id`, `version`, `name`, `description`, `category`, `origin`, `thumbnail` | identificação usada no layout e nas specs, origem e miniatura na gaveta |
| `kind` | tipo do template: `block` (seção para a gaveta), `header`, `footer`, `page` ou `loop-card` |
| `global` | quando `true`, o template entra por referência (item 196) e editar atualiza todas as páginas vinculadas |
| `tree` | árvore de nós validada por `layout.schema.json#/$defs/rootNode` |
| `displayConditions` | obrigatório em `header`, `footer` e `page` e proibido em `block` e `loop-card`; define `priority`, `include` e `exclude` com regras `entire-site`, `route-prefix`, `collection`, `landings` e `routes` (item 197) |
| `sampleContent` | conteúdo de exemplo opcional marcado com `placeholder: true` e `locale`, inserido junto com blocos da gaveta para troca editorial (item 157) |

### Conteúdo compartilhado

`schemas/shared.schema.json` descreve um item da biblioteca em
`src/content/shared/<tipo>/<id>.<idioma>.json` (item 47), um arquivo por
idioma. As seções citam o item pelo id numa ligação `shared` do layout, e a
spec o declara em `content.sharedRefs`. A raiz escolhe o tipo por `oneOf`,
e cada tipo é um objeto fechado com os campos comuns (`contractVersion`,
`id`, `type`, `locale`, `label` e `notes`).

| Tipo | Campos próprios |
| --- | --- |
| `plan` | nome, descrição, preço estruturado (valor, moeda, período, parcelas), recursos, selo, destaque, ação e imagem |
| `price` | preço avulso com condições |
| `testimonial` | texto, nome, papel, avatar, link e a data da autorização de publicação |
| `faq` | perguntas e respostas, com fonte opcional |
| `cta` | título, texto e ações principal e secundária |
| `author` | nome, papel, biografia, avatar, perfil e redes públicas (`sameAs` do JSON-LD) |
| `navigation` | marca, itens com um nível de submenu, botão e rótulo do seletor de tema |
| `link-list` | lista de links em cartões |
| `partner` | parceiro com chamada, botão `rel: sponsored` e aviso de parceria |
| `project-list` | lista de projetos com destino e documentação |

Toda mídia usa o objeto de imagem de `image.schema.json`.

### JSON-LD

`schemas/structured-data.schema.json` tem dois documentos finais (itens 163
e 166):

| `$def` | Arquivo | Papel |
| --- | --- | --- |
| `collectionRule` (raiz) | `src/content/structured-data/<coleção>.json` | nós do schema.org que todo item da coleção gera, com a coleção e a rota dinâmica da PAGESPEC do modelo |
| `pageBlock` | bloco `structuredData` do JSON de conteúdo | `nodes` liga tipos novos, `disable` desliga nós herdados da regra e `extend` completa nós herdados |

Cada nó tem `id` (vira o `@id`), um tipo da lista fechada do schema.org e
as propriedades em camelCase. O valor de uma propriedade é uma ligação
(`content`, `shared`, `entry` e `item`, as mesmas do layout, mais `site`,
`computed` e `fixed`), uma referência a outros nós, um nó aninhado (como o
`Offer` de um `Product`) ou uma lista mapeada (como as perguntas de um FAQ
viradas em `Question`). O valor fixo aceita só número, booleano, código ou
URL sem espaços: o texto vem sempre por ligação.

### Imagens

`schemas/image.schema.json` reúne os contratos de mídia (itens 48, 49 e
121):

| Parte | Papel |
| --- | --- |
| `$defs/image` | objeto de imagem do conteúdo: chave da original no R2 (`originals/...`), `alt` obrigatório (vazio só com `decorative: true`), uso pelo nome do perfil, medidas, foco ou recorte, crédito e origem (`upload`, `unsplash` com crédito obrigatório ou `ai-generated`) |
| raiz | manifesto que o `astrofy images` grava em `.astrofy/images.json`: por original, a chave, o hash, as medidas, a origem, onde é usada e, por perfil, o peso máximo, a conferência de peso e as variantes (largura, AVIF ou WebP, peso, hash, local ou R2) |

Os perfis em si ficam no `astrofy.toml` (lote 8); aqui entra só o nome.

### Eventos e consentimento

`schemas/events.schema.json` descreve o catálogo em `src/content/events.json`
(itens 50, 51 e 194):

| Campo | Papel |
| --- | --- |
| `ga4` | destino GA4 por `gtag` (`G-...`) ou `gtm` (`GTM-...`) e o Consent Mode |
| `consent` | rota da política de privacidade, renovação e as três categorias da LGPD: `necessary` sempre concedida, `analytics` e `marketing` negadas até o aceite |
| `events` | nome no formato do `eventName` da LANDINGSPEC e do formulário, descrição, gatilho (`form-submit`, `outbound-click`, `click` por atributo `data-`, `scroll-depth`, `video-progress`), parâmetros tipados sem dado pessoal, destino `ga4`, categoria com `waitForConsent: true` e a marca de conversão |

### `astrofy.toml`

`schemas/astrofy-toml.schema.json` descreve a configuração na raiz de cada site,
validada depois da leitura do TOML (itens 15, 18, 20, 31, 48, 49, 61, 67, 87,
94, 110, 120, 128, 137, 140, 176, 177 e 190). Todos os objetos são fechados e
nenhum campo de segredo (`token`, `secret`, `apiKey`, `password`) é aceito: as
chaves de API ficam cifradas no D1 da suíte.

| Bloco | Papel |
| --- | --- |
| `site` | id em kebab-case, nome, domínio, URL HTTPS, idioma padrão, idiomas, `trailingSlash` e kit opcional |
| `paths` | caminhos relativos de `specs`, `content`, `design` (`DESIGN.md`), `brand` e destinos auxiliares |
| `cloudflare` | nomes públicos do D1 e do R2 na conta do dono, domínio público opcional do R2 e `hosting` (`cloudflare-workers`, `cloudflare-pages`, `netlify`, `vercel`, `vps-static`) |
| `images` | `originals` fixo em `r2`, `variants` (`local`, `r2` ou `both`) e `profiles` por uso (`hero`, `card`, `thumb`, `avatar`, `og` e perfis próprios) com larguras, formatos `avif` e `webp`, qualidade, proporção e `maxBytes` |
| `preferences` | navegação padrão das landings (`focus` ou `full`), papéis de aprovação, retenção de leads e auditoria e canal público do Discordfy |
| `integrations` | liga/desliga e identificadores públicos de `dataforseo`, `pagespeed`, `composio`, `ga4`, `resend`, `turnstile`, `unsplash` e `aiImages`, sem segredos |
| `features`, `agents`, `automations`, `limits` | recursos ativáveis (item 137), roteamento de agentes por tipo de tarefa (itens 61 e 87), automações agendadas no Git (item 67) e limites técnicos com `maxConcurrentAgents` fixo em `1` (item 176) |

### Tabelas dos bancos D1

`schemas/d1-suite.schema.json` e `schemas/d1-site.schema.json` descrevem os
manifestos de tabelas SQLite dos dois bancos Cloudflare D1 (itens 20, 26, 27 e
129). Os dois schemas exigem chave primária em toda tabela (simples ou
composta) e recusam nomes de tabelas de specs, conteúdo do site, layout ou
`DESIGN.md`, preservando a fronteira entre Git e D1 do item 27.

| Manifesto | Conta | Tabelas | SQL gerado |
| --- | --- | --- | --- |
| `d1/suite.tables.json` | agência (`ownerAccount: agency`) | 19 tabelas: clientes, pessoas, passkeys, links mágicos, sessões, tokens de API, sites, papéis por site, propostas, contratos, horas de pessoas, execuções de agentes e IA, fila de tarefas, trava por página, chaves cifradas, licença, white label, webhooks e auditoria | `d1/suite.sql` |
| `d1/site.tables.json` | dono do site (`ownerAccount: site-owner`) | 15 tabelas: chamadas brutas, métricas extraídas, capturas no R2, violações do axe, execuções de automações, revisões do construtor (item 192), aprovações, comentários, leads com retenção, pedidos do cliente, sugestões, marcas nos gráficos, alertas, testes e relatórios mensais | `d1/site.sql` |

O script `d1/generate-sql.mjs` gera `d1/suite.sql` e `d1/site.sql` de forma
determinística a partir dos manifestos. O modo `--check` confere que o SQL
versionado corresponde aos manifestos.

### Relações que o schema não cobre

O JSON Schema não compara valores entre campos. O `astrofy check` confere:

- `defaultLocale` consta em `locales`;
- `content.files` e `seo` têm exatamente os idiomas de `locales`;
- os caminhos de conteúdo e de layout correspondem à rota e ao tipo;
- `canonicalPattern` aponta para a mesma rota da spec;
- na landing, a campanha começa antes de terminar, o 301 não aponta para a
  própria rota e os períodos de cada experimento ficam antes e depois da
  mudança;
- na SITEPEC, `updatedAt` não é anterior a `createdAt`, os ids da `checklist`
  não se repetem e a janela do `measurement` começa no fim da linha de base ou
  depois dele;
- no layout, os ids não se repetem na árvore, a rota e o tipo batem com a
  spec, toda ligação `content` existe no conteúdo de cada idioma, todo item
  `shared` consta em `content.sharedRefs`, as ligações `item` ficam dentro
  de cartão de Loop e as `entry` só em rota dinâmica, nenhuma prop está em
  `props` e em `bindings` ao mesmo tempo, cada seção obrigatória da
  PAGESPEC tem um container com o seu `sectionType` e nenhum container usa
  tipo fora das `expectedSections`, e o formulário da landing usa o evento
  da conversão da LANDINGSPEC;
- entre layouts, widgets e templates, todo `widget.id` e todo `template.id`
  referenciado existe no registro correspondente com versão semver
  compatível, toda prop em `props` pertence à aba Estilo do widget com tipo
  e opção válidos, toda ligação em `bindings` pertence à aba Conteúdo, e
  cada ligação `content` de um template com `sampleContent` existe em
  `sampleContent.data`;
- no conteúdo compartilhado, cada arquivo fica no caminho do seu tipo, id e
  idioma, todo `content.sharedRefs` das specs tem item no idioma padrão e
  toda ligação `shared` de layouts e templates aponta para um item com o
  caminho pedido;
- nas imagens, toda imagem do conteúdo e da biblioteca tem entrada no
  manifesto com o lugar em `usedIn` e variantes no perfil do uso, todo
  `usedIn` aponta para a imagem certa e a conferência de peso bate com o
  peso das variantes;
- no JSON-LD, a regra é da coleção e da rota da PAGESPEC, os ids não se
  repetem, `disable`, `extend` e as referências apontam para nós que
  existem, as ligações `shared` constam em `content.sharedRefs`, `entry`
  só aparece em regra de coleção, `item` só em lista mapeada, e os nós
  montados cobrem todos os `structuredDataTypes` da spec;
- nos eventos, nomes e parâmetros não se repetem, e toda conversão das specs
  e todo formulário dos layouts têm evento de conversão no catálogo, com a
  mesma ação e, no clique externo, o domínio do destino;
- no `astrofy.toml`, `site.defaultLocale` consta em `site.locales`, `site.url`
  corresponde a `site.domain`, cada perfil citado no manifesto de imagens
  existe em `images.profiles` com o mesmo `maxBytes` e `integrations.ga4`
  combina com o catálogo de eventos;
- nos manifestos de D1, nomes de tabelas, colunas e índices não se repetem,
  todas as colunas citadas em chaves e índices existem na tabela, toda chave
  estrangeira aponta para tabela e coluna existentes no mesmo banco e o SQL
  gerado por `d1/generate-sql.mjs` bate com o arquivo versionado e executa em
  SQLite.

O teste já exercita essa conferência sobre os exemplos.

## Como validar

Pela raiz do Hub:

```bash
(cd astrofy && node --test tests/contracts-1.0.test.mjs)
```

O teste compila o núcleo, a PAGESPEC, a LANDINGSPEC, a SITEPEC, o layout,
o registro de widgets, o registro de templates, a imagem, o conteúdo
compartilhado, o JSON-LD, os eventos, o `astrofy.toml` e os manifestos dos
dois D1 no Ajv em modo estrito, com `ajv-formats`, valida os exemplos, gera e
executa o SQL dos D1 em memória com `node:sqlite` quando disponível e confere
que documentos inválidos são recusados. Ele também roda junto da suíte
unitária (`npm test`).
