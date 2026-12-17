# Matriz operacional das skills

Esta matriz é gerada pelo workflow canônico. Ela mostra dependências, entradas,
saídas e o comando que confere o domínio associado a cada skill.

| Skill | Depende de | Entradas | Saídas | Validação |
| --- | --- | --- | --- | --- |
| `astrofy` | Nenhum | `pedido da pessoa`, `astrofy.toml`, `presença do Astrofy Studio` | `skill da área escolhida`, `encadeamento até a entrega` | Revisão do artefato de saída |
| `astrofy-setup` | `astrofy` | `package.json`, `astro.config.*`, `lockfile` | `astrofy.toml`, `specs/`, `src/content/`, `D1 e R2 do site` | `astrofy check --category config`, `astrofy check --category project` |
| `astrofy-tasks` | `astrofy-setup` | `pedido de tarefa`, `astrofy.toml` | `specs/tasks/<id>-<slug>.json` | Revisão do artefato de saída |
| `astrofy-brand` | `astrofy-setup` | `arquivos de marca existentes`, `entrevista` | `brand/`, `copy/ofertas/<slug>.md`, `copy/institucional.md` | `astrofy check --category brand` |
| `astrofy-design` | `astrofy-brand` | `brand/`, `site existente` | `DESIGN.md`, `bloco design da spec` | Revisão do artefato de saída |
| `astrofy-theme` | `astrofy-brand`, `astrofy-design` | `brand/`, `DESIGN.md` | `tema do Tailwind 4` | `astrofy check --category design-system`, `astrofy check --category theme` |
| `astrofy-pages` | `astrofy-tasks` | `SITEPEC`, `entrevista` | `specs/pages/<rota>.json` | Revisão do artefato de saída |
| `astrofy-landings` | `astrofy-tasks`, `astrofy-brand` | `SITEPEC`, `copy/ofertas/<slug>.md`, `entrevista` | `specs/landings/<rota>.json` | Revisão do artefato de saída |
| `astrofy-copy` | `astrofy-brand`, `astrofy-pages`, `astrofy-landings` | `brand/`, `copy/`, `argumento da spec` | `copy por chave` | Revisão do artefato de saída |
| `astrofy-content` | `astrofy-pages`, `astrofy-landings`, `astrofy-copy` | `spec validada`, `copy por chave` | `src/content/pages/`, `src/content/landings/`, `src/content/shared/` | `astrofy check --category editorial` |
| `astrofy-widgets` | `astrofy-theme` | `componentes .astro`, `ilhas React` | `<Componente>.widget.json`, `src/content/templates/` | `astrofy check --category components`, `astrofy check --category react` |
| `astrofy-layout` | `astrofy-design`, `astrofy-theme`, `astrofy-content`, `astrofy-widgets` | `spec validada`, `conteúdo JSON`, `registro de widgets` | `<rota>.layout.json` | `astrofy check --category footer`, `astrofy check --category forms`, `astrofy check --category header`, `astrofy check --category layout`, `astrofy check --category navigation` |
| `astrofy-collections` | `astrofy-pages` | `coleções em Markdown ou MDX`, `modelo de coleção da PAGESPEC` | `src/content.config.ts`, `arquivos e taxonomias` | `astrofy check --category blog`, `astrofy check --category docs`, `astrofy check --category mdx` |
| `astrofy-seo` | `astrofy-pages`, `astrofy-landings`, `astrofy-content` | `bloco seo da spec`, `HTML renderizado` | `bloco seo por idioma`, `sitemap, robots.txt e _redirects` | `astrofy check --category geo`, `astrofy check --category links`, `astrofy check --category routing`, `astrofy check --category seo` |
| `astrofy-structured-data` | `astrofy-seo`, `astrofy-collections` | `structuredDataTypes`, `conteúdo publicado` | `src/content/structured-data/<coleção>.json`, `bloco structuredData` | `astrofy check --category structured` |
| `astrofy-images` | `astrofy-content` | `objeto de imagem`, `perfis do astrofy.toml` | `imagens otimizadas com alt`, `Open Graph por página` | `astrofy check --category images`, `astrofy check --category og` |
| `astrofy-data` | `astrofy-setup` | `astrofy.toml`, `conversões das specs` | `src/content/events.json`, `D1 do site com métricas e leads` | Revisão do artefato de saída |
| `astrofy-accessibility` | `astrofy-layout`, `astrofy-theme` | `HTML renderizado`, `tokens do tema` | `relatório do axe com grave e aviso` | `astrofy check --category accessibility` |
| `astrofy-quality` | `astrofy-layout`, `astrofy-seo`, `astrofy-structured-data`, `astrofy-images`, `astrofy-accessibility` | `escopo alterado`, `build atual` | `qualityGate da SITEPEC` | `astrofy check --category architecture`, `astrofy check --category quality` |
| `astrofy-deploy` | `astrofy-quality`, `astrofy-data` | `branch main`, `astrofy.toml` | `publicação conferida`, `_redirects` | Revisão do artefato de saída |
| `astrofy-performance` | `astrofy-deploy` | `URL publicada`, `orçamento da página` | `bloco measurement da SITEPEC` | Revisão do artefato de saída |

## Entrada e encerramento

A entrada é `astrofy`. O fluxo termina com `astrofy-quality`, `astrofy-deploy`.
