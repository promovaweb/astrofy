---
name: astrofy-pages
description: "Cria e atualiza a PAGESPEC do Astrofy 1.0 em specs/pages/<rota>.json com entrevista uma pergunta por vez (três opções descritas, recomendada primeiro, resposta livre e gravação antes da próxima). Cobre página comum, home de portal e modelo de coleção com rota dinâmica, seções esperadas, intenção de design, SEO por idioma, modelos por condição de rota e migração de página .astro na primeira tarefa. Traz roteiros próprios para Home, Sobre, Contato, Preços, Produto, Vendas e Serviço. Não escreve conteúdo nem layout: entrega a spec validada e encaminha para astrofy-content e astrofy-layout. Use para planejar, reformular ou migrar qualquer página permanente num site Astro com Astrofy."
---

# Astrofy pages

Dona da PAGESPEC em `specs/pages/<rota>.json`: a memória permanente de cada
rota do site Astrofy 1.0. Ela conduz a entrevista, grava e valida a spec e
encaminha a execução de texto e layout para `astrofy-content` (ou
`astrofy-copy` quando faltar direção) e `astrofy-layout`.

## Leitura prévia

Leia só o que a etapa e o tipo de página pedem:

| Etapa ou tipo | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Campos e regras do schema `pagespec` | [references/contrato-pagespec.md](references/contrato-pagespec.md) |
| Condução da entrevista (uma pergunta por vez) | [references/entrevista.md](references/entrevista.md) |
| Tipos arquiteturais, modelos e migração `.astro` | [references/tipos-e-migracao.md](references/tipos-e-migracao.md) |
| Roteiro: Home | [references/tipo-home.md](references/tipo-home.md) |
| Roteiro: Sobre | [references/tipo-sobre.md](references/tipo-sobre.md) |
| Roteiro: Contato | [references/tipo-contato.md](references/tipo-contato.md) |
| Roteiro: Preços | [references/tipo-precos.md](references/tipo-precos.md) |
| Roteiro: Produto | [references/tipo-produto.md](references/tipo-produto.md) |
| Roteiro: Vendas (página permanente) | [references/tipo-vendas.md](references/tipo-vendas.md) |
| Roteiro: Serviço | [references/tipo-servico.md](references/tipo-servico.md) |

Modelos validados em `assets/`:
[pagespec-padrao.json](assets/pagespec-padrao.json) e
[pagespec-colecao.json](assets/pagespec-colecao.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Valide a PAGESPEC com `astrofy check` (com o Studio) ou com
   `../astrofy/scripts/validar-contrato.mjs` (sem ele).
2. **Página permanente x landing.** Home de portal, `/precos/`, página de
   produto ou de oferta permanente são PAGESPEC (`kind: "page"`). Destino de
   campanha com prazo e conversão medida vai para `astrofy-landings`
   (LANDINGSPEC): encaminhe antes de entrevistar.
3. **Uma pergunta por vez.** Inferir tudo que o projeto já responde
   (`astrofy.toml`, `DESIGN.md`, `brand/`, páginas e modelos existentes).
   Para o que faltar, pergunte uma coisa por vez, com três opções descritas
   (a recomendada primeiro) e espaço para resposta livre, e grave cada
   resposta na PAGESPEC antes da próxima pergunta.
4. **Sem texto nem layout na spec.** A PAGESPEC aponta os caminhos de
   `content.files` e `content.layout`, e registra `expectedSections` pelo
   `sectionType` do container. Nunca coloque copy final, `title`,
   `description` nem mapa de widgets ou componentes dentro da PAGESPEC.
5. **Intenção de design só como intenção.** O bloco `design` registra apenas
   `rules` do `DESIGN.md`, `mood`, `motion`, `references` e `approved`.
6. **Não invente fatos.** Fatos confirmados, conteúdo já publicado e lacunas
   ficam separados em `notes`. Informação ausente fica pendente para a
   etapa de conteúdo, nunca preenchida com texto inventado.
7. **Migração na primeira tarefa.** Se a rota já existe em `.astro`, comece
   com `migration.status: "in-progress"`, `legacySource` apontando para o
   arquivo `.astro` e `taskId` da SITEPEC ativa.

## Passos

### 1. Conferir o Studio e reconhecer o projeto

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml` (`site.url`,
`site.defaultLocale`, `site.locales`, `paths`), `DESIGN.md`, `brand/` e
eventuais modelos em `src/content/templates/`. Confira se já existe
PAGESPEC em `specs/pages/` ou arquivo `.astro` em `src/pages/` para a rota.

### 2. Confirmar rota, `pageType` e roteiro editorial

Siga [references/tipos-e-migracao.md](references/tipos-e-migracao.md):

- Confirme que a página é permanente (PAGESPEC) e não landing de campanha.
- Defina `pageType` (`standard`, `portal-home` ou `collection-template`).
- Quando for página editorial ou comercial, escolha o roteiro em
  `references/tipo-*.md` (Home, Sobre, Contato, Preços, Produto, Vendas ou
  Serviço). Se dois roteiros forem plausíveis, pergunte antes de entrevistar.

### 3. Conduzir a entrevista uma pergunta por vez

Siga [references/entrevista.md](references/entrevista.md) combinado ao
roteiro do tipo escolhido. Assim que confirmar a rota, crie o arquivo
`specs/pages/<rota>.json` e grave cada resposta recebida antes de formular a
pergunta seguinte. Até o fim da entrevista o arquivo não passa no schema,
porque faltam os blocos ainda não respondidos; a regra está em
[references/entrevista.md](references/entrevista.md#arquivo-em-construção).
Sem pessoa para responder, grave a opção recomendada e a marca de que não
houve confirmação, como diz a regra 6 da orquestradora `astrofy`.

Cubra, na ordem, só o que o projeto não respondeu:

1. Finalidade, público e ação principal (registrados nos `purpose` de
   `expectedSections` e em `notes`).
2. Arquitetura de `expectedSections` (três composições diferentes,
   recomendada primeiro).
3. Modelos por condição de rota (`templates`: `headerId`, `footerId` e
   `pageTemplateId` opcional). Site sem nenhum modelo salvo: siga
   [references/tipos-e-migracao.md](references/tipos-e-migracao.md#site-sem-modelos-salvos).
4. Intenção de design (`design`: `rules` do `DESIGN.md`, `mood`, `motion` e
   `references`).
5. SEO por idioma (`seo.<idioma>`: `targetQueries`, `searchIntent`,
   `canonical` ou `canonicalPattern`, `indexable`, `structuredDataTypes` e
   `internalLinks`).
6. Estado de publicação (`publication.status` e `publishAt` se agendado) e
   itens compartilhados (`content.sharedRefs`).

### 4. Revisar e validar a PAGESPEC

Apresente à pessoa o resumo estruturado da PAGESPEC (rota, `pageType`,
modelos, seções esperadas, intenção de design, SEO por idioma e pendências
de conteúdo). Valide o JSON com `astrofy check` ou com o validador portátil
da orquestradora e rode as conferências cruzadas de
[references/contrato-pagespec.md](references/contrato-pagespec.md).

### 5. Encaminhar para conteúdo e layout

Marque o item correspondente na checklist da SITEPEC ativa e encaminhe:

- para `astrofy-copy`, se o texto ainda precisa de direção editorial ou
  posicionamento;
- para `astrofy-content`, para escrever `src/content/pages/<rota>.<idioma>.json`
  e itens compartilhados;
- para `astrofy-layout`, para montar `src/content/pages/<rota>.layout.json`
  atendendo às `expectedSections`.

## Saída

O relato traz: a linha do Studio, o caminho da PAGESPEC gravada, `route`,
`pageType`, `migration.status`, lista de `expectedSections` obrigatórias e
opcionais, `templates` escolhidos, idiomas cobertos em `seo`, pendências
registradas em `notes`, resultado da validação e o encaminhamento para
`astrofy-content` (ou `astrofy-copy`) e `astrofy-layout`.
