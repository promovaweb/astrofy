# Roteamento

O mapa completo das skills do Astrofy 1.0. A orquestradora escolhe uma skill
principal por pedido e chama as outras na ordem de
[encadeamentos.md](encadeamentos.md).

## Mapa

| Skill | Chame quando o pedido falar de | Grava |
| --- | --- | --- |
| `astrofy-setup` | site novo, adotar o Astrofy num site existente, `astrofy.toml`, pastas, Cloudflare D1 e R2, idiomas e rotas de base, migrar do 0.14 | `astrofy.toml`, estrutura de pastas, `.gitignore` |
| `astrofy-tasks` | tarefa nova, planejar ou executar uma tarefa, fila do site, medir o efeito de uma mudança | `specs/tasks/<id>-<slug>.json` |
| `astrofy-pages` | página nova ou existente, tipo de página, modelo de coleção, migrar uma página para conteúdo em JSON | `specs/pages/<rota>.json` |
| `astrofy-landings` | página de campanha, oferta, anúncio, conversão, experimento, fim de campanha | `specs/landings/<rota>.json` |
| `astrofy-content` | texto de página ou landing, tradução, biblioteca compartilhada, revisão editorial | `src/content/pages/`, `src/content/landings/`, `src/content/shared/` |
| `astrofy-copy` | escrever ou reescrever copy, posicionamento, oferta, texto genérico demais | conteúdo, por meio da `astrofy-content` |
| `astrofy-brand` | marca, voz, termos, logo, cores de base | `brand/` |
| `astrofy-design` | guia de design, intenção de design de uma página, revisão de design | `DESIGN.md`, bloco `design` das specs |
| `astrofy-theme` | tema do Tailwind, tokens, presets, tema a partir da marca | CSS do tema |
| `astrofy-layout` | estrutura da página, containers, widgets na página, templates, header, footer, formulário, movimento, responsivo | `<rota>.layout.json`, `src/content/templates/` |
| `astrofy-widgets` | componente novo que vira widget, props, exemplos do catálogo, ilha React | `<Componente>.widget.json` e o componente |
| `astrofy-collections` | blog, documentação, coleção em Markdown ou MDX, arquivos paginados | coleções e modelos de coleção |
| `astrofy-seo` | SEO de página ou do site, GEO, links internos, redirects, migração de URLs, SEO local e internacional | bloco `seo` das specs, redirects |
| `astrofy-structured-data` | JSON-LD por coleção ou por página | `src/content/structured-data/`, bloco `structuredData` |
| `astrofy-images` | imagem, perfil de imagem, Open Graph, thumbnail | objetos de imagem, perfis |
| `astrofy-performance` | desempenho medido, PageSpeed, correções de velocidade | código e tarefas de correção |
| `astrofy-accessibility` | acessibilidade, contraste, foco, movimento reduzido | correções e itens de checklist |
| `astrofy-data` | métricas, eventos e consentimento, leads, DataForSEO, capturas, monitoramento | `src/content/events.json`, consultas ao D1 do site |
| `astrofy-quality` | `astrofy check`, testes, portão de qualidade, segurança, revisão de código | `qualityGate` da SITEPEC |
| `astrofy-deploy` | publicar, build, hospedagem, `_redirects`, aplicar o fim de campanha | configuração de hospedagem |

## Regras de escolha

1. **Sem `astrofy.toml`, começa pela `astrofy-setup`.** Qualquer outro
   pedido espera a configuração do site.
2. **Mudança no site passa por tarefa.** Se o pedido altera arquivos do
   site e ainda não existe SITEPEC para ele, a `astrofy-tasks` abre a
   tarefa antes da skill de área.
3. **Página permanente ou campanha?** Destino de anúncio, email, post ou
   parceiro, com ação medida e prazo, é landing (`astrofy-landings`). Home,
   página de planos e página de produto são páginas, mesmo vendendo
   (`astrofy-pages`).
4. **Texto vai para conteúdo.** Pedido de "mudar o título" ou "trocar o
   texto do botão" é `astrofy-content`, não `astrofy-layout`.
5. **Post e documentação são coleção.** Artigos, docs, glossário e
   changelogs seguem em Markdown ou MDX (`astrofy-collections`); só o modelo
   da coleção tem PAGESPEC.
6. **SEO de site inteiro é tarefa.** Sitemap, robots, redirects em lote e
   migração de URLs entram como SITEPEC com `workTypes: ["site-seo"]`.
7. **Pedido amplo vira mais de uma tarefa.** "Refazer o site" não é uma
   tarefa: proponha a lista de tarefas e abra uma por vez.

## Skill não instalada

Algumas skills do mapa podem não estar instaladas no agente. Confira se a
pasta da skill existe na pasta de skills do agente antes de chamá-la.
Quando faltar:

- diga à pessoa qual skill falta e como instalar (`npx skills add
  promovaweb/astrofy --skill <nome>`);
- se a pessoa preferir seguir, trabalhe só com o schema do contrato da área
  e a leitura do projeto, sem inventar regras da área;
- registre no relato a skill que faltou.
