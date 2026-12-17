# Skills do Astrofy

Esta pasta guarda as skills abertas do Astrofy: a orquestradora `astrofy` e
20 skills por área, escritas na fase 2 do
[plano](../docs/plano-astrofy-1.0.md), pela
[spec da fase](../docs/fase-2-skills.md). Elas escrevem specs, layout e
conteúdo nos formatos de [`contracts/`](../contracts/README.md) e tratam a
ausência do Astrofy Studio.

As 21 skills substituem as 54 skills do Astrofy 0.14 desde a versão 0.15.0. A
correspondência entre as antigas e as novas está em
[`docs/skills.md`](../docs/skills.md#correspondência-entre-as-skills).

Cada skill segue o modelo das skills do Designfy: `SKILL.md` curto que
roteia e `references/` com o conhecimento, mais `assets/` e `scripts/`
quando precisa. O catálogo distribuído é `catalog.json` e o encadeamento
usado pelo `astrofy setup` e pela matriz é
`astrofy/references/workflow.json`.

## Estado

| Skill | Cobre | Lote | Estado |
| --- | --- | --- | --- |
| `astrofy` | orquestradora: pedido, conferência do Studio, roteamento, encadeamento, validação sem o Studio | 1 | escrita |
| `astrofy-setup` | projeto novo ou existente, `astrofy.toml`, estrutura, Cloudflare D1 e R2, idiomas, migração do 0.14 | 1 | escrita |
| `astrofy-tasks` | SITEPEC: criar, planejar, implementar, fila por site, `measurement` | 2 | escrita |
| `astrofy-pages` | PAGESPEC com entrevista, tipos de página, modelos de coleção, migração na primeira tarefa | 2 | escrita |
| `astrofy-landings` | LANDINGSPEC: oferta, tráfego, conversão, argumento, experimentos, fim de campanha | 3 | escrita |
| `astrofy-content` | conteúdo JSON por idioma, biblioteca compartilhada, revisão editorial, tradução | 3 | escrita |
| `astrofy-copy` | copy de página e landing, posicionamento, oferta, anti-slop | 3 | escrita |
| `astrofy-brand` | `brand/`: voz, termos, logo e cores de base | 4 | escrita |
| `astrofy-design` | `DESIGN.md`, intenção de design, revisão item a item | 4 | escrita |
| `astrofy-theme` | tema do Tailwind 4, presets, tokens, geração pela marca | 4 | escrita |
| `astrofy-layout` | `<rota>.layout.json`, containers, widgets, templates, formulário, movimento, conferência cruzada portátil | 5 | escrita |
| `astrofy-widgets` | registro de widgets, props, exemplos do catálogo, ilhas React, templates salvos | 5 | escrita |
| `astrofy-collections` | blog, docs, glossário, eventos e coleções em Markdown ou MDX, arquivos e modelos | 6 | escrita |
| `astrofy-seo` | SEO da página e do site, GEO, links internos, redirects, migração, local, internacional e comércio | 6 | escrita |
| `astrofy-structured-data` | regras de JSON-LD por coleção e bloco `structuredData` por página | 6 | escrita |
| `astrofy-images` | objeto de imagem, perfis, R2, otimização, ícones e logos, Open Graph por página | 7 | escrita |
| `astrofy-performance` | desempenho depois do deploy, PageSpeed, orçamento, correções em Astro, `measurement` | 7 | escrita |
| `astrofy-accessibility` | WCAG 2.2 AA, axe com grave e aviso, contraste, foco, teclado, leitores, formulários, movimento | 7 | escrita |
| `astrofy-data` | D1 do site, chamadas brutas e métricas, DataForSEO, Composio (GA4 e Search Console), capturas no R2, eventos e LGPD, leads, monitoramento e `measurement` | 8 | escrita |
| `astrofy-quality` | portão de qualidade pré-merge (`qualityGate`), testes gerados e próprios, revisão de código, segurança e gatilho pós-deploy de desempenho | 8 | escrita |
| `astrofy-deploy` | Cloudflare Workers ou Pages (`cf` e Wrangler), build limpo, publicação só da `main` com `publishAt`, `_redirects`, fim de campanha e PR no GitHub | 8 | escrita |

## Validador portátil

`astrofy/scripts/validar-contrato.mjs` valida arquivos do site contra os
schemas sem o Studio. Pela raiz deste repositório, contra os exemplos:

```bash
node skills/astrofy/scripts/validar-contrato.mjs --schemas contracts/schemas contracts/examples/astrofy-toml/astrofy-example.toml
```
