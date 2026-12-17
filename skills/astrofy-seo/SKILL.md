---
name: astrofy-seo
description: Conduz SEO de página e de site inteiro no Astrofy 1.0 sem SEOSPEC. Mantém o bloco seo por idioma na PAGESPEC e na LANDINGSPEC (consultas-alvo, intenção de busca, canonical ou canonicalPattern, indexable, structuredDataTypes e internalLinks), executa tarefas de site inteiro via SITEPEC (sitemap, robots.txt, _redirects, migração, lotes e medição pelo bloco measurement), e cobre GEO (HTML sem JS, llms.txt e llms-full.txt), links internos, autoridade, presença local, internacional (hreflang) e comércio ou ofertas. Use ao planejar, revisar, migrar ou corrigir SEO e descoberta por IA num site Astro com Astrofy.
---

# Astrofy seo

Dona do SEO de página, do SEO técnico de site inteiro e da descoberta por IA
(GEO) no Astrofy 1.0. No 1.0 não existe SEOSPEC: o estado de SEO de cada rota
mora no bloco `seo` da PAGESPEC ou da LANDINGSPEC, `title` e `description`
moram no conteúdo por idioma, o trabalho de site inteiro entra como SITEPEC e
a medição de efeito usa o bloco `measurement` da própria SITEPEC.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Bloco `seo` da spec, intenção, consultas e HTML | [references/seo-da-pagina.md](references/seo-da-pagina.md) |
| Site inteiro, sitemap, robots, `_redirects`, migração e medição | [references/seo-do-site-e-migracao.md](references/seo-do-site-e-migracao.md) |
| Descoberta por IA (GEO), `llms.txt` e `llms-full.txt` | [references/geo-e-llms.md](references/geo-e-llms.md) |
| Links internos, fragmentos e autoridade/concorrência | [references/links-internos-e-autoridade.md](references/links-internos-e-autoridade.md) |
| Presença local, sites multilíngues (`hreflang`) e comércio/ofertas | [references/local-internacional-e-ecommerce.md](references/local-internacional-e-ecommerce.md) |

Modelo validado em `assets/`:
[sitepec-seo-migracao.json](assets/sitepec-seo-migracao.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes de
   gravar qualquer arquivo. Com o Studio, valide com `astrofy check`. Sem ele,
   valide specs e tarefas com `../astrofy/scripts/validar-contrato.mjs`.
2. **Sem SEOSPEC.** Nunca crie arquivos de SEOSPEC. O estado de SEO da rota
   fica em `seo.<idioma>` na PAGESPEC ou na LANDINGSPEC; mudanças de site
   inteiro e experimentos medidos ficam numa SITEPEC em `specs/tasks/` com
   bloco `measurement` quando houver efeito a acompanhar.
3. **Separação de responsabilidades.** `targetQueries`, `searchIntent`,
   `canonical` (ou `canonicalPattern`), `indexable`, `structuredDataTypes` e
   `internalLinks` ficam na spec. `title` e `description` ficam no JSON de
   conteúdo por idioma (ou no frontmatter de coleções). Regras de JSON-LD ficam
   com `astrofy-structured-data`; métricas de desempenho pós-deploy ficam com
   `astrofy-performance`; consultas ao D1 e DataForSEO ficam com `astrofy-data`.
4. **Rastreamento x indexação.** Distinga diretivas de `robots.txt`
   (rastreamento) de meta `robots` e header `X-Robots-Tag` (indexação). Nunca
   remova `noindex` intencional de ambiente de staging nem use `noindex` para
   esconder página rasa em produção quando ela deve ganhar conteúdo ou ser
   fundida com 301.
5. **Redirects limpos.** Página transferida recebe HTTP 301 para o destino
   equivalente (preservando âncora quando fundida); remoção sem substituta
   recebe HTTP 410; mudança temporária recebe HTTP 302. Zero cadeias e zero
   ciclos.
6. **Sem garantias externas.** Relate o que foi observado no HTML, nos headers,
   nos arquivos e nas consultas datadas. Nunca prometa posição em buscador nem
   citação por sistemas de IA.

## Passos

### 1. Conferir o Studio e delimitar o escopo

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml` (`site.url`,
`site.defaultLocale`, `site.locales`), a SITEPEC ativa (ou abra uma pela
`astrofy-tasks` com `workTypes` contendo `"site-seo"` quando for trabalho de
site inteiro) e as specs das rotas afetadas.

### 2. Alinhar o bloco `seo` da página e a arquitetura de consultas

Siga [references/seo-da-pagina.md](references/seo-da-pagina.md):

- Defina ou revise `seo.<idioma>` na PAGESPEC ou na LANDINGSPEC: consultas-alvo
  (`primary` e `secondary`), `searchIntent`, `canonical` (ou `canonicalPattern`
  em modelo de coleção), `indexable`, `structuredDataTypes` e `internalLinks`.
- Verifique concorrência interna entre rotas que tentam responder à mesma
  consulta e recomende revisão, fusão com 301 ou criação com justificativa.
- Confira no HTML gerado que há uma única tag `canonical`, `title`,
  `description` e diretivas de indexação coerentes com o ambiente.

### 3. Executar tarefas de site inteiro, redirects e migração

Quando o trabalho atingir o site todo, siga
[references/seo-do-site-e-migracao.md](references/seo-do-site-e-migracao.md):

- Confira `sitemap`, `robots.txt` e `_redirects` (incluindo fim de campanha de
  LANDINGSPEC).
- Em migrações ou reestruturações grandes, monte a tabela origem para destino,
  teste os saltos após o deploy e registre o plano de reversão e a medição no
  bloco `measurement` da SITEPEC.

### 4. Revisar links internos, GEO e frentes especializadas

Acione as referências conforme o pedido:

- **Links internos e autoridade:**
  [references/links-internos-e-autoridade.md](references/links-internos-e-autoridade.md).
- **GEO, `llms.txt` e `llms-full.txt`:**
  [references/geo-e-llms.md](references/geo-e-llms.md).
- **Local, multilíngue (`hreflang`) e comércio/ofertas:**
  [references/local-internacional-e-ecommerce.md](references/local-internacional-e-ecommerce.md).

### 5. Validar e registrar

- Valide cada PAGESPEC, LANDINGSPEC ou SITEPEC alterada com `astrofy check`
  (com o Studio) ou com `../astrofy/scripts/validar-contrato.mjs` (sem ele).
- Confira que `seo.<idioma>.structuredDataTypes` casa com o que
  `astrofy-structured-data` gera para a rota ou coleção.
- Quando houver `measurement` na SITEPEC, encaminhe a janela de acompanhamento
  para `astrofy-tasks` e `astrofy-data`.

## Saída

O relato traz: a linha do Studio, a SITEPEC (se houver) e as specs alteradas,
o resumo de `seo.<idioma>` por rota, alterações em sitemap/`robots.txt`/`_redirects`
ou `llms*.txt`, links internos conferidos, resultado das validações de contrato
e HTML, e o que ficou sem conferir (como inspeção de URL no Search Console ou
headers de produção).
