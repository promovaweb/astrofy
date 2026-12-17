# Contratos do Astrofy 1.0

Esta pasta guarda os JSON Schemas dos contratos do Astrofy 1.0: as specs
que descrevem páginas, landings e tarefas de um site Astro. Os contratos
são públicos, como as skills e o `astrofy-starter-kit`, e servem tanto ao
Astrofy Studio quanto a qualquer ferramenta que queira ler ou gravar as
specs de um site.

## Diferença para `packages/schemas/`

`packages/schemas/` pertence ao Astrofy 0.14, congelado como versão
comunitária. Os schemas de lá seguem publicados no pacote npm 0.14 e não
mudam mais. Os contratos do 1.0 nascem aqui, com outro endereço
(`https://astrofy.promovaweb.com/contracts/1.0/`), sem herdar nada de lá.

| Pasta | Linha | Estado |
| --- | --- | --- |
| `packages/schemas/` | 0.14 | congelada |
| `contracts/schemas/` | 1.0 | em construção na fase 1 |

## Estrutura

```text
contracts/
├── README.md
├── schemas/
│   ├── core.schema.json
│   ├── landingspec.schema.json
│   ├── pagespec.schema.json
│   └── sitepec.schema.json
└── examples/
    ├── core/
    │   ├── home.json
    │   ├── planos.json
    │   └── portal-herdrfy.json
    ├── landingspec/
    │   ├── aula-aberta-founders.json
    │   ├── imersao-ia-aplicada-a-operacao.json
    │   └── webinar-developer-workspace.json
    ├── pagespec/
    │   ├── colecao-blog-post.json
    │   ├── home.json
    │   └── portal-herdrfy.json
    └── sitepec/
        ├── 0124-blog-mcp-antigravity.json
        ├── 0125-n8n-migracao-v3-quatro-guias.json
        └── 0126-setupvibe-docs-dev94.json
```

Os exemplos de cada contrato ficam em `examples/<contrato>/` e são
documentos de teste tirados de páginas reais do website da Promovaweb. O
exemplo `aula-aberta-founders.json` é hipotético e exercita o fim em 410 e a
navegação completa.

## Contratos

A fase 1 entrega um contrato por lote.

| Lote | Contrato | Arquivo | Estado |
| --- | --- | --- | --- |
| 1 | Núcleo comum | `schemas/core.schema.json` | entregue |
| 2 | PAGESPEC | `schemas/pagespec.schema.json` | entregue |
| 3 | LANDINGSPEC | `schemas/landingspec.schema.json` | entregue |
| 4 | SITEPEC | `schemas/sitepec.schema.json` | entregue |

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
  depois dele.

O teste já exercita essa conferência sobre os exemplos.

## Como validar

Pela raiz do Hub:

```bash
(cd astrofy && node --test tests/contracts-1.0.test.mjs)
```

O teste compila o núcleo, a PAGESPEC, a LANDINGSPEC e a SITEPEC no Ajv em modo
estrito, com `ajv-formats`, valida os exemplos e confere que documentos
inválidos são recusados. Ele também roda junto da suíte unitária (`npm test`).
