# Biblioteca de skills do Astrofy

O Astrofy distribui uma orquestradora, `astrofy`, e 20 skills por área para
agentes trabalharem em sites Astro. Elas escrevem specs, conteúdo e layout nos
formatos de [`contracts/`](../contracts/README.md), validam cada arquivo pelo
schema e funcionam com ou sem o Astrofy Studio. Instalar uma skill apenas
disponibiliza os arquivos; a execução ocorre quando você pede o trabalho ao
agente.

## Instalação e atualização

Execute os comandos na raiz do site ou informe `--root` com o caminho do
projeto. Escolha `codex` ou `claude` em `--agent`. Sem `--skill`, a instalação
inclui as 21 skills; para selecionar algumas, use nomes separados por vírgula.

```bash
astrofy skills list
astrofy skills install --agent codex --dry-run
astrofy skills install --agent codex
astrofy skills install --agent claude --skill astrofy,astrofy-theme
astrofy skills install --agent codex --root apps/site --skill astrofy,astrofy-setup
```

O primeiro comando lista o catálogo. O dry-run mostra o destino antes da
escrita. Codex recebe os arquivos em `.agents/skills/`; Claude, em
`.claude/skills/`. O CLI não instala skills globalmente. O manifesto registra
hashes por arquivo e a atualização recusa sobrescrever arquivos
personalizados. Instale sempre a orquestradora junto das skills de área: é ela
que lê o pedido, escolhe a área e encadeia as etapas. Consulte os
[parâmetros do CLI](cli.md#astrofy-skills-install).

## Como cada skill é organizada

Cada skill segue o mesmo modelo:

- `SKILL.md` curto, com o frontmatter (`name` e `description`) e o roteamento
  para as referências;
- `references/` com o conhecimento da área, lido sob demanda;
- `assets/` com modelos prontos (specs, conteúdo, layout, relatórios), todos
  válidos pelo contrato correspondente;
- `scripts/` quando a área precisa de uma conferência executável.

O validador portátil fica na orquestradora, em
`skills/astrofy/scripts/validar-contrato.mjs`, e confere arquivos do site
contra os schemas sem o Studio:

```bash
node skills/astrofy/scripts/validar-contrato.mjs --schemas contracts/schemas contracts/examples/astrofy-toml/astrofy-example.toml
```

## Como solicitar uma execução

Peça o trabalho em linguagem natural e cite a orquestradora quando não souber
qual área resolve. Por exemplo:

> Use a skill astrofy neste site. Quero uma página de preços nova em
> `/precos/`, com os planos de `src/content/shared/` e o tema atual.

A orquestradora confere se o Studio está instalado, abre a tarefa pela
`astrofy-tasks` e encadeia `astrofy-pages`, `astrofy-copy`,
`astrofy-content`, `astrofy-layout` e as conferências até a entrega validada.
Quando a área é conhecida, chame a skill direto, como `astrofy-theme` para um
ajuste de tokens.

Ao terminar, o agente informa os arquivos alterados, as validações rodadas e
as pendências reais. Publicação, envio de formulário e gravação no D1 de
produção só acontecem com autorização explícita.

## Mapa das skills

| Skill | Cobre |
| --- | --- |
| `astrofy` | orquestradora: pedido, conferência do Studio, roteamento, encadeamento, validação sem o Studio |
| `astrofy-setup` | projeto novo ou existente, `astrofy.toml`, estrutura, Cloudflare D1 e R2, idiomas, migração do 0.14 |
| `astrofy-tasks` | SITEPEC: criar, planejar, implementar, fila por site, `measurement` |
| `astrofy-pages` | PAGESPEC com entrevista, tipos de página, modelos de coleção, migração na primeira tarefa |
| `astrofy-landings` | LANDINGSPEC: oferta, tráfego, conversão, argumento, experimentos, fim de campanha |
| `astrofy-content` | conteúdo JSON por idioma, biblioteca compartilhada, revisão editorial, tradução |
| `astrofy-copy` | copy de página e landing, posicionamento, oferta, anti-slop |
| `astrofy-brand` | `brand/`: voz, termos, logo e cores de base |
| `astrofy-design` | `DESIGN.md`, intenção de design, revisão item a item |
| `astrofy-theme` | tema do Tailwind 4, presets, tokens, geração pela marca |
| `astrofy-layout` | `<rota>.layout.json`, containers, widgets, templates, formulário, movimento |
| `astrofy-widgets` | registro de widgets, props, exemplos do catálogo, ilhas React, templates salvos |
| `astrofy-collections` | blog, docs, glossário, eventos e coleções em Markdown ou MDX |
| `astrofy-seo` | SEO da página e do site, GEO, links internos, redirects, migração |
| `astrofy-structured-data` | regras de JSON-LD por coleção e bloco `structuredData` por página |
| `astrofy-images` | objeto de imagem, perfis, R2, otimização, Open Graph por página |
| `astrofy-performance` | desempenho depois do deploy, PageSpeed, orçamento, `measurement` |
| `astrofy-accessibility` | WCAG 2.2 AA, axe com grave e aviso, contraste, foco, teclado, movimento |
| `astrofy-data` | D1 do site, métricas, eventos e consentimento, leads, monitoramento |
| `astrofy-quality` | portão de qualidade antes do merge, testes, revisão de código, segurança |
| `astrofy-deploy` | Cloudflare, build limpo, publicação da `main`, fim de campanha |

## Fluxos de uso

A [matriz operacional](skill-matrix.md) relaciona as 21 skills com suas
dependências, entradas, saídas e as categorias do `astrofy check` que conferem
cada área. Ela é gerada de `skills/astrofy/references/workflow.json` e
conferida por `npm run skills:matrix:check`. O comando `astrofy setup` usa o
mesmo arquivo para registrar o andamento do projeto.

Os encadeamentos completos (site novo, adoção, página nova, página ainda em
`.astro`, landing, ajuste de texto, ajuste visual, SEO de site inteiro e
desempenho) estão em `skills/astrofy/references/encadeamentos.md`. Um resumo:

| Trabalho | Sequência |
| --- | --- |
| Site novo | setup → brand → design → theme → tasks → página nova |
| Adoção em site existente | setup → design (descrevendo o que existe) |
| Página nova | tasks → pages → copy → content → layout → seo e structured-data → images → accessibility e quality → tasks |
| Landing de campanha | tasks → landings → copy e content → layout → data → quality e deploy |
| Ajuste visual | tasks → design → layout ou theme → accessibility |
| SEO de site inteiro | tasks → seo → deploy, com data acompanhando a medição |
| Desempenho | performance → tasks → skill da área → performance de novo |

Os nomes abreviados usam o prefixo `astrofy-`.

## Mudança do 0.14 para o 0.15

A versão 0.15.0 troca as 54 skills do Astrofy 0.14 pelo mapa acima. O
conhecimento das antigas foi absorvido pelas referências das novas; nenhuma
delas segue distribuída. Projetos que instalaram skills do 0.14 devem rodar
`astrofy skills install` de novo e apagar as pastas antigas de
`.agents/skills/` e `.claude/skills/` depois de conferir as personalizações
locais. A migração dos arquivos do projeto (`.astrofy/`, `.sitespec/`,
`VIEWSPEC.md`) está em `skills/astrofy-setup/references/migracao-014.md`.

As regras do `astrofy check` continuam as mesmas 92; o campo `skill` de cada
regra passou a apontar para a skill nova que cuida do assunto.

### Correspondência entre as skills

| Skill do 0.14 | Skill do 0.15 |
| --- | --- |
| `astrofy-setup` | `astrofy-setup`, com o roteamento na orquestradora `astrofy` |
| `astrofy-init` | `astrofy-setup` |
| `astrofy-config` | `astrofy-setup` |
| `astrofy-architecture` | `astrofy` (`references/arquitetura.md`) |
| `astrofy-routing` | `astrofy-setup` (idiomas e rotas) e `astrofy-seo` (redirects) |
| `astrofy-i18n` | `astrofy-setup` (idiomas e rotas) e `astrofy-content` (tradução) |
| `astrofy-sitespec-create` | `astrofy-tasks` |
| `astrofy-sitespec-implement` | `astrofy-tasks` |
| `astrofy-implementation-planner` | `astrofy-tasks` |
| `astrofy-page-planner` | `astrofy-pages` |
| `astrofy-plan-homepage` | `astrofy-pages` (roteiro da Home) |
| `astrofy-plan-about-page` | `astrofy-pages` (roteiro Sobre) |
| `astrofy-plan-contact-page` | `astrofy-pages` (roteiro Contato) |
| `astrofy-plan-pricing-page` | `astrofy-pages` (roteiro Preços) |
| `astrofy-plan-product-page` | `astrofy-pages` (roteiro Produto) |
| `astrofy-plan-sales-page` | `astrofy-pages` (roteiro Vendas) e `astrofy-landings` |
| `astrofy-plan-service-page` | `astrofy-pages` (roteiro Serviço) |
| `astrofy-homepage` | `astrofy-pages` e `astrofy-layout` |
| `astrofy-landing-pages` | `astrofy-landings` |
| `astrofy-editorial-review` | `astrofy-content` (revisão editorial) e `astrofy-copy` |
| `astrofy-branding` | `astrofy-brand` |
| `astrofy-design` | `astrofy-design` (refeita para `DESIGN.md` e revisão item a item) |
| `astrofy-page-design` | `astrofy-design` e `astrofy-layout` |
| `astrofy-design-system` | `astrofy-theme` |
| `astrofy-tailwind` | `astrofy-theme` |
| `astrofy-themes` | `astrofy-theme` |
| `astrofy-sections` | `astrofy-layout` e `astrofy-widgets` |
| `astrofy-header` | `astrofy-layout` (template de cabeçalho) |
| `astrofy-footer` | `astrofy-layout` (template de rodapé) |
| `astrofy-navigation` | `astrofy-layout` |
| `astrofy-forms` | `astrofy-layout` (formulário) |
| `astrofy-components` | `astrofy-widgets` |
| `astrofy-component-docs` | `astrofy-widgets` (o registro do widget é a documentação) |
| `astrofy-react` | `astrofy-widgets` (ilhas React) |
| `astrofy-blog` | `astrofy-collections` |
| `astrofy-blog-post` | `astrofy-collections` |
| `astrofy-blog-archives` | `astrofy-collections` |
| `astrofy-mdx` | `astrofy-collections` |
| `astrofy-markdown` | `astrofy-collections` |
| `astrofy-documentation` | `astrofy-collections` |
| `astrofy-seo` | `astrofy-seo` |
| `astrofy-geo` | `astrofy-seo` (GEO e `llms.txt`) |
| `astrofy-internal-links` | `astrofy-seo` (links internos) |
| `astrofy-structured-data` | `astrofy-structured-data` |
| `astrofy-images` | `astrofy-images` |
| `astrofy-open-graph` | `astrofy-images` (Open Graph) |
| `astrofy-accessibility` | `astrofy-accessibility` |
| `astrofy-checkup` | `astrofy-quality` (portão de qualidade) |
| `astrofy-testing` | `astrofy-quality` |
| `astrofy-code-quality` | `astrofy-quality` |
| `astrofy-security` | `astrofy-quality` |
| `astrofy-build-deploy` | `astrofy-deploy` |
| `astrofy-cloudflare` | `astrofy-deploy` |
| `astrofy-cloudflare-deploy` | `astrofy-deploy` |

`astrofy-tasks`, `astrofy-copy`, `astrofy-performance` e `astrofy-data`
cobrem também assuntos que no 0.14 vinham de outros frameworks da Promovaweb
(Specsfy, Inboundfy, Pagespeedfy e Seofy). A spec da fase está em
[`fase-2-skills.md`](fase-2-skills.md).

## Validação

A [validação das skills](skills-validation.md) descreve os testes que
conferem o catálogo, o frontmatter, os links, os termos vetados e os modelos
de `assets/`.
