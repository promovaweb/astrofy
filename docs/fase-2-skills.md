# Fase 2 do Astrofy Studio 1.0: skills abertas

Spec da fase 2 do [plano](plano-astrofy-1.0.md), aberta em 17/12/2026 pelo
item 209: as skills abertas vêm logo depois dos contratos da fase 1 e antes
de todo o código da suíte.

## Objetivo

Uma orquestradora `astrofy` e 20 skills por área (item 38), no modelo das
skills do Designfy: cada uma completa, com `SKILL.md` curto que roteia e
`references/` com o conhecimento. As 55 skills do Astrofy 0.14 e as skills
copiadas do Designfy, do Seofy, do Pagespeedfy, do Brandfy e do Inboundfy
(no que toca o site) se fundem nelas. As skills escrevem specs, layout e
conteúdo nos formatos de `contracts/` e validam o que escrevem contra os
schemas.

## Regras de todas as skills

1. **Contratos como fonte.** Toda skill que grava um arquivo do site valida
   o resultado contra o schema de `contracts/schemas/` e roda a conferência
   cruzada que couber. O texto fica no conteúdo, nunca no layout.
2. **Studio presente ou ausente (item 188).** A skill confere se o binário
   `astrofy` do Studio responde. Com ele, usa `astrofy check` e os demais
   comandos. Sem ele, valida pelos schemas e pela leitura do projeto, avisa
   na entrega o que ficou sem conferir e indica o Studio.
3. **Uma pergunta por vez (item 39).** As skills que planejam páginas,
   landings, tarefas e marca perguntam uma coisa por vez, com três opções
   descritas, a recomendada primeiro, e resposta livre, e gravam cada
   resposta na spec antes da próxima.
4. **Quatro agentes.** Cada skill funciona em Claude Code, Codex,
   Antigravity (`agy`) e OpenCode, sem depender de ferramenta exclusiva de
   um deles, e passa por ensaio real em cada um no fim da fase.
5. **Texto de instrução limpo.** `SKILL.md` e `references/` em português do
   Brasil, sem travessão como pontuação e sem os termos vetados pelo
   `npm run validar:skills-prohibited` do Hub.
6. **Website intocado.** Os exemplos das skills saem de
   `contracts/examples/` e do site de teste; o website da Promovaweb só é
   lido.

## Mapa final, skill por skill

| Skill | Cobre | Funde (0.14 e cópias) |
| --- | --- | --- |
| `astrofy` | orquestradora: lê o pedido, escolhe a skill, confere o Studio, encadeia as etapas | `astrofy-architecture`, `designfy`, `seofy` |
| `astrofy-setup` | projeto novo ou existente, `astrofy.toml`, estrutura, Cloudflare D1 e R2, idiomas, migração do 0.14 | `astrofy-init`, `astrofy-setup`, `astrofy-config`, `astrofy-routing`, `astrofy-i18n` (base) |
| `astrofy-tasks` | SITEPEC: criar, planejar, implementar, fila por site, `measurement` | `astrofy-sitespec-create`, `astrofy-sitespec-implement`, `astrofy-implementation-planner` |
| `astrofy-pages` | PAGESPEC com entrevista, tipos de página, modelos de coleção, migração na primeira tarefa | `astrofy-page-planner`, `astrofy-plan-*` (7), `astrofy-homepage` |
| `astrofy-landings` | LANDINGSPEC: oferta, tráfego, conversão, argumento, experimentos, fim de campanha | `astrofy-landing-pages`, `inboundfy-growth-cro` (parte de landing) |
| `astrofy-content` | conteúdo JSON por idioma, biblioteca compartilhada, revisão editorial, tradução | `astrofy-editorial-review`, `astrofy-i18n` (conteúdo), `designfy-content` |
| `astrofy-copy` | copy de página e landing, posicionamento, oferta, anti-slop | `inboundfy-copy-*` no que toca o site, `inboundfy-anti-slop` |
| `astrofy-brand` | `brand/`: voz, termos, logo e cores de base para o tema | `astrofy-branding`, `brandfy-*` no que toca o site |
| `astrofy-design` | `DESIGN.md`, intenção de design da spec, revisão item a item | `astrofy-design`, `astrofy-page-design`, `designfy-review`, `designfy-viewspec`, `designfy-websites` |
| `astrofy-theme` | tema do Tailwind 4, presets, tokens, geração pela marca | `astrofy-design-system`, `astrofy-tailwind`, `astrofy-themes`, `designfy-design-system` |
| `astrofy-layout` | `<rota>.layout.json`: containers, widgets, templates, condições de rota, Loop, Formulário, Movimento, responsivo | `astrofy-sections`, `astrofy-header`, `astrofy-footer`, `astrofy-navigation`, `astrofy-forms`, `designfy-motion`, `designfy-responsive` |
| `astrofy-widgets` | componentes que viram widgets, registro de props, exemplos do catálogo, ilhas React | `astrofy-components`, `astrofy-component-docs`, `astrofy-react`, `designfy-components`, `designfy-webapps` |
| `astrofy-collections` | blog, docs e coleções em Markdown ou MDX, arquivos, modelos | `astrofy-blog`, `astrofy-blog-archives`, `astrofy-blog-post`, `astrofy-markdown`, `astrofy-mdx`, `astrofy-documentation` |
| `astrofy-seo` | SEO da página e do site, GEO, links internos, redirects, migração, local e internacional | `astrofy-seo`, `astrofy-geo`, `astrofy-internal-links`, `seofy-tecnico`, `seofy-conteudo`, `seofy-autoridade`, `seofy-migracao`, `seofy-local-internacional`, `seofy-ecommerce` |
| `astrofy-structured-data` | regras de JSON-LD por coleção e bloco por página | `astrofy-structured-data` |
| `astrofy-images` | objeto de imagem, perfis, manifesto, Open Graph e thumbnails | `astrofy-images`, `astrofy-open-graph`, `seofy-midia` |
| `astrofy-performance` | desempenho depois do deploy, PageSpeed, correções em Astro | `pagespeedfy-otimizar-pagina`, `seofy-desempenho` |
| `astrofy-accessibility` | axe, contraste, foco, movimento reduzido, avisos do construtor | `astrofy-accessibility`, `designfy-accessibility` |
| `astrofy-data` | D1 do site, métricas, eventos e consentimento, leads, DataForSEO, capturas, monitoramento | `seofy-dataforseo`, `seofy-captura`, `seofy-monitoramento`, `seofy-seospec` (medição) |
| `astrofy-quality` | `astrofy check`, testes, portão de qualidade, segurança, revisão de código | `astrofy-checkup`, `astrofy-testing`, `astrofy-code-quality`, `astrofy-security` |
| `astrofy-deploy` | Cloudflare, build, publicação só da `main`, `_redirects`, fim de campanha | `astrofy-cloudflare`, `astrofy-cloudflare-deploy`, `astrofy-build-deploy` |

O SEOSPEC do Seofy não volta: estado de SEO na página e medição na SITEPEC
(item 10). A tabela da seção "Skills" do plano, com especialistas
`astrofy-design-*` e `astrofy-seo-*`, fica substituída por este mapa, que
segue o item 38 (poucas skills completas); o conteúdo dos especialistas
entra como `references/` da skill da área.

## Onde ficam

As skills novas são escritas em `skills-next/` durante a fase, para que as
55 skills do 0.14 sigam publicadas sem quebra. O último lote troca
`skills-next/` por `skills/`, atualiza `skills/catalog.json`, os links em
`.agents/skills/` e `.claude/skills/` e o `skills install`, e sai como
0.15.0.

## Lotes

Um lote por vez, alternando Claude Opus 5.5 medium e agy Gemini 4 Neon
medium, cada um com brief em arquivo e conferência do orquestrador.

| Lote | Skills | Agente |
| --- | --- | --- |
| 1 | `astrofy` (orquestradora) e `astrofy-setup` | Opus |
| 2 | `astrofy-tasks` e `astrofy-pages` | agy |
| 3 | `astrofy-landings`, `astrofy-content` e `astrofy-copy` | Opus |
| 4 | `astrofy-brand`, `astrofy-design` e `astrofy-theme` | agy |
| 5 | `astrofy-layout` e `astrofy-widgets` | Opus |
| 6 | `astrofy-collections`, `astrofy-seo` e `astrofy-structured-data` | agy |
| 7 | `astrofy-images`, `astrofy-performance` e `astrofy-accessibility` | Opus |
| 8 | `astrofy-data`, `astrofy-quality` e `astrofy-deploy` | agy |
| 9 | troca para `skills/`, catálogo, links, `skills install` e validação | Opus |
| 10 | ensaio real em Claude Code, Codex, agy e OpenCode num projeto de teste fora do website | orquestrador |

## Para a revisão do Luiz

- O mapa de 20 skills substitui os especialistas `astrofy-design-*` e
  `astrofy-seo-*` da tabela de skills do plano, pelo item 38.
- Desenvolvimento em `skills-next/` e troca na 0.15.0.
