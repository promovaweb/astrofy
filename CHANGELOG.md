# Changelog

## [Unreleased]

## [0.15.4] - 2027-01-01

<!-- resumo -->
- Colaboração simplificada por issue no Astrofy, com texto pronto para o seu agente de IA abrir erros, ideias ou melhorias.
<!-- /resumo -->

### Alterado

- Adicionada a seção `## Colabore` no `README.md`, o guia para abrir issues com agente no `CONTRIBUTING.md` e os modelos de issue `erro.yml`, `ideia.yml` e `melhoria.yml`, removendo pedidos de pull request.

## [0.15.3] - 2026-12-31

### Corrigido

- O pacote volta a levar só o ebook da versão atual. A 0.15.2 levava também o da
  0.15.1, passava do limite de tamanho e ficou sem GitHub Release.

## [0.15.2] - 2026-12-31

### Alterado

- O README ganha a seção "Apoio", com as empresas que apoiam a Promovaweb:
  StayCloud e Orkesio.

## [0.15.1] - 2026-12-17

- Corrige o teste `skill-library` no Windows: a leitura do frontmatter normaliza as quebras CRLF do checkout, que impediram a release da 0.15.0 (a tag v0.15.0 ficou sem release).
- Aplica as correções do ensaio das skills em Claude Code, Codex, agy e OpenCode: site recém-instalado deixa de ser lido como projeto 0.14, setup mínimo quando o pedido é só planejar, rascunho de spec validado no fim da entrevista, ids reservados de cabeçalho e rodapé num site sem modelos, branch da tarefa num repositório sem commits, `notes` e `trailingSlash` no `astrofy.toml`, ids `{#id}` no `DESIGN.md`, validação com pasta temporária em `.astrofy/cache/`, linha do Studio para qualquer CLI anterior ao 1.0 e gravação da opção recomendada quando não há pessoa para responder.

## [0.15.0] - 2026-12-17

- Troca as 55 skills do 0.14 pelo mapa da fase 2 do Astrofy Studio 1.0: a orquestradora `astrofy` e 20 skills por área (setup, tasks, pages, landings, content, copy, brand, design, theme, layout, widgets, collections, seo, structured-data, images, performance, accessibility, data, quality e deploy), escritas sobre os contratos de `contracts/` e válidas com e sem o Studio.
- Acrescenta os scripts portáteis das skills: `validar-contrato.mjs` (orquestradora), `conferir-layout.mjs` (conferência cruzada de layout, widgets e templates), `medir-pagespeed.mjs` e `axe-paginas.mjs`.
- Regrava o catálogo, os links em `.agents/skills/` e `.claude/skills/`, o `skills install`, a matriz e a documentação; `docs/skills.md` traz a tabela de correspondência entre as skills do 0.14 e as do 0.15. O teste `skill-library` confere frontmatter, links, termos vetados e modelos de cada skill.

## [0.14.14] - 2026-12-17

- Corrige o teste do SQL dos D1 no Windows, que comparava o arquivo versionado sem normalizar as quebras de linha CRLF do checkout e impediu a release da 0.14.13.
- Abre a fase 2 do Astrofy Studio 1.0 com `docs/fase-2-skills.md`: mapa final da orquestradora `astrofy` e das 20 skills por área, regras comuns e os lotes da fase.

## [0.14.13] - 2026-12-17

- Fecha a fase 1 do Astrofy Studio 1.0 com os contratos de conteúdo compartilhado, JSON-LD (regra por coleção e bloco por página), imagem com `alt` obrigatório e manifesto de variantes, catálogo de eventos com consentimento LGPD e `astrofy.toml`, que recusa qualquer campo de segredo.
- Acrescenta os manifestos das tabelas do D1 da suíte (19 tabelas) e do D1 de cada site (15 tabelas), com o SQL de criação gerado por `contracts/d1/generate-sql.mjs` e conferido num banco em memória.

## [0.14.12] - 2026-12-17

- Acrescenta aos contratos do Astrofy Studio 1.0 o schema do layout (`<rota>.layout.json`), com containers, widgets e templates de ids estáveis, texto só por ligação ao conteúdo, estilo por aparelho sem CSS guardado, Movimento com versão reduzida, Loop, Formulário e vídeo por incorporação.
- Acrescenta os registros de widget (props nas abas Conteúdo e Estilo, capacidades e exemplos para o catálogo) e de template (bloco, cabeçalho, rodapé, modelo de página e cartão de Loop, com condições de exibição por rota), com 31 widgets e 8 templates de exemplo.
- Registra no plano o item 209: as skills abertas viram a fase 2, logo depois dos contratos e antes do sistema, e as fases seguintes passam a ir de 3 a 18.

## [0.14.11] - 2026-12-17

- Inicia a fase 1 do Astrofy Studio 1.0 com os contratos em `contracts/`: JSON Schemas do núcleo comum, da PAGESPEC, da LANDINGSPEC e da SITEPEC, exemplos tirados de páginas e sitespecs reais do website e o teste `tests/contracts-1.0.test.mjs`. O núcleo é composto por `allOf`, a rota dinâmica do Astro vale só nos modelos de coleção e a LANDINGSPEC registra oferta, tráfego, conversão, experimentos sem A/B e fim de campanha.
- Restaura o texto dos itens 26 a 34 do plano, sobrescrito por engano na revisão de 17/12, e marca como resolvidos os pontos em aberto 27 a 34.

## [0.14.10] - 2026-12-17

- Registra o plano aprovado do Astrofy Studio 1.0 em `docs/plano-astrofy-1.0.md`: suíte completa para sites Astro em VPS, distribuída como binário com serial, com 208 escolhas e 18 fases. O código começa na fase 1, pelos JSON Schemas.
- Mantém no pacote só a edição vigente do guia, retirando as edições 0.14.8 e 0.14.9 que estouravam o limite de tamanho e impediram a release da 0.14.9.

## [0.14.9] - 2026-12-05

- Liga cada skill de `skills/` em `.agents/skills/` e `.claude/skills/` por links relativos, para que o repositório tenha as skills no Claude Code, no Codex e no Antigravity (`agy`).
- As referências de `astrofy-design` descrevem a leitura de URL pela ferramenta de busca de páginas de cada agente, sem depender do WebFetch do Claude Code.
- O README informa que o Antigravity lê as skills instaladas em `.agents/skills/`.

## [0.14.8] - 2026-11-22

- Atualiza a identidade visual do projeto e sua apresentação no README.

## [0.14.7] - 2026-11-22

- Inclui apenas a edição vigente do guia no pacote npm.

## [0.14.6] - 2026-11-22

- Documenta a atualização das tarefas do ClickUp para pronto após o commit e publicado após o push.

## [0.14.5] - 2026-11-19

### Corrigido

- Prosa das skills `astrofy-implementation-planner`,
  `astrofy-sitespec-create` e `astrofy-sitespec-implement` (instruções,
  referências e exemplos) sem travessão e sem as palavras vetadas pelo
  validador de proibições do Hub. O comportamento das skills não muda.

## [0.14.4] - 2026-11-14

### Corrigido

- Retiradas as edições anteriores do ebook da distribuição para que o
  pacote npm inclua somente a edição atual e respeite o limite de tamanho.
- Preservada a revisão do guia do usuário publicada no commit da v0.14.3.

## [0.14.3] - 2026-11-14

### Corrigido

- Revisada a redação do guia do usuário em `docs/user/`, com explicações mais precisas e correções de linguagem.
- Atualizados os formatos portáteis da documentação a partir das fontes revisadas.

## [0.14.2] - 2026-11-13

### Alterado

- Nova identidade visual: ícone, logotipo e kit de marca em `brand/`, com o símbolo "Página em órbita", paleta petróleo, turquesa e violeta, tokens, CSS, tema Tailwind, fontes, relatório de contraste, manifesto dos ativos e guia visual.
- README abre com o logotipo do Astrofy nas variantes clara e escura e a linha "Um projeto da Promovaweb".
- A capa do ebook usa o novo ícone em `.ebook/assets/logo.svg`.
- Ebook regerado como `Astrofy-Guia-do-Usuario-v0.14.2`.

## [0.14.1] - 2026-11-13

### Alterado

- A publicação no npm passa a ser feita só pela máquina local; o workflow de release não publica mais no npm.
- O workflow `.github/workflows/release.yml` continua validando, empacotando e criando a GitHub Release com o tarball, o PDF, o EPUB e o `SHA256SUMS`, sem token do npm nem permissão `id-token`.
- `release:check` passa a falhar quando o workflow de release contém `npm publish` ou um token do npm.
- `CONTRIBUTING.md` descreve a publicação local, com download do tarball da release, conferência do hash, `npm publish` e `npm view`.
- Ebook regerado como `Astrofy-Guia-do-Usuario-v0.14.1`.

## [0.14.0] - 2026-11-13

### Alterado

- Licença trocada para a GNU AGPL 3.0 (SPDX `AGPL-3.0-only`), com o arquivo `LICENSE` na raiz e o campo `license` do `package.json` atualizado. A partir desta versão, o projeto é distribuído sob a GNU AGPL 3.0; versões anteriores continuam sob a licença com que foram publicadas.
- README ganha o badge e a seção de licença, com a ressalva de que a licença não concede o uso do nome e do logo do Astrofy nem da marca Promovaweb.
- `CONTRIBUTING.md` informa que as contribuições entram sob a mesma licença do projeto.
- Ebook regerado como `Astrofy-Guia-do-Usuario-v0.14.0`.

## [0.13.1] - 2026-11-13

### Alterado

- README reorganizado para quem usa o Astrofy, com cabeçalho da Promovaweb, banner do Discord, links para a documentação publicada, os planos da Promovaweb e a tabela dos repositórios usados.
- Novo `CONTRIBUTING.md` para quem contribui, com ambiente, organização do código, fluxo de trabalho, validações, documentação e releases.
- Configuração do markdownlint libera o HTML do cabeçalho do README.
- Ebook regerado como `Astrofy-Guia-do-Usuario-v0.13.1`.

## [0.13.0] - 2026-10-21

### Adicionado

- Skill `astrofy-design`, com os modos `build`, `study`, `audit` e `redesign` para composição, tipografia, cores, temas e movimento integrados aos tokens e componentes do projeto Astro. Referências, paletas e avisos de licença ficam incluídos na skill.
- Guia prático e referência de uso do Astrofy Design em `docs/user/11-astrofy-design.md` e `docs/user/12-astrofy-design-referencia.md`, também no PDF e no EPUB.
- Testes da skill em `tests/design-skill.test.mjs`.

### Alterado

- Catálogo de skills, workflow do `astrofy-setup`, matriz de skills, documentação do usuário e validação do pacote incluem o Astrofy Design.
- Ebook regerado como `Astrofy-Guia-do-Usuario-v0.13.0`.

## [0.12.0] - 2026-10-20

### Adicionado

- Inclui verificações GEO de llms.txt e llms-full.txt e um modelo de gerador para projetos Astro.
- Atualiza a documentação e a matriz das skills para conferir URLs, conteúdo publicado e possíveis credenciais.

## [0.11.0] - 2026-10-13

### Adicionado

- `astrofy-cloudflare` configura e valida o Cloudflare em um projeto Astro:
  classifica o alvo de publicação, confere os pré-requisitos do `cf`, escolhe
  o caminho de build e registra a configuração de `cloudflare.config.ts`,
  `.gitignore`, `tsconfig.json` e scripts sem trocar o adaptador nem o modo em
  uso.
- `astrofy-cloudflare-deploy` define e valida os comandos de publicação e
  operação no Cloudflare: scripts por caminho, modos, build prebuilt,
  previews, credenciais por token em CI e conferência da URL pública.
- As duas skills documentam o beta do `cf`, a remoção do suporte a Cloudflare
  Pages no adaptador Astro v13 e o caminho `astro build` mais
  `wrangler deploy` enquanto o Astro 6 e posteriores não fazem build com a
  CLI.

### Alterado

- O catálogo passa de 51 para 53 skills, com a matriz operacional, o guia das
  skills e o `workflow.json` sincronizados.

### Validação

- Suíte unitária, `skills:matrix:check`, `docs:verify`, `ebook:verify` e
  `release:check`.

## [0.10.2] - 2026-10-13

### Corrigido

- O manual mais extenso (0.10.1) deixou o tarball com 983,5 kB, acima do
  limite de 900 kB verificado por `scripts/validate-package.mjs`; a
  publicação de 0.10.1 falhou no CI antes de chegar ao npm. Sobe o
  limite para 1,2 MB, com margem para o crescimento esperado do manual.

### Validação

- `npm pack` seguido de `package:verify` contra o tarball real.
- Suíte unitária e release.

## [0.10.1] - 2026-10-13

### Alterado

- Reescreve os 12 capítulos do guia do usuário com muito mais
  profundidade: cada um explica o porquê do mecanismo, não só o passo,
  cobre pelo menos um percurso completo e um desvio real (falha,
  ambiguidade, mudança de especificação), e usa exemplos concretos do
  domínio do Astrofy. O manual passa de 764 para 1365 linhas de conteúdo
  real. `docs/architecture.md` ganha a seção "Conteúdo do manual do
  usuário", que formaliza isso como regra para futuras edições.

### Validação

- Suíte unitária (99 testes), incluindo os testes que conferem a
  cobertura dos sete tipos de página, dos seis estados de tarefa e dos
  comandos públicos citados no manual.
- Ebook recompilado e verificado.

## [0.10.0] - 2026-10-12

### Alterado (ruptura)

- `astrofy plan` não grava mais `.astrofy/plans/<slug>/implementation-plan.json`
  nem `.md`. Em vez disso, cria/reconcilia três sitespecs por página
  (`route`, `content`, `check`) em `.sitespec/`, com `page` e `task` no
  front matter apontando de volta para a página. `astrofy apply` passa a
  operar sobre essas sitespecs: `completed` grava `status: done` com a
  checklist inteira marcada, `failed` grava `blocked`, `skipped` grava
  `archived`; a flag `--status` e o comportamento sem `--task` continuam
  os mesmos. `astrofy sitespec progress` e a aba Specs da TUI mostram as
  tarefas de página junto das tarefas pontuais, no mesmo resumo — pedido
  explícito de unificação entre sitespec, pagespec e o planner.
- O schema `implementation-plan.schema.json` foi removido; `sitespec.schema.json`
  ganhou os campos opcionais `page` e `task`.
- Projetos com `.astrofy/plans/` de uma versão anterior precisam rodar
  `astrofy plan --slug <slug>` de novo após atualizar, para cada página com
  plano pendente; os arquivos antigos não são lidos nem migrados automaticamente.

### Adicionado

- Comando `astrofy sitespec progress`, com `--watch`/`--interval`: resumo
  por status, progresso de checklist e barra textual (`█`/`░`), no mesmo
  formato usado pelo Specsfy. Sem `--watch`, uma consulta única; com
  `--watch`, reimprime a cada mudança detectada e só termina com `Ctrl+C`.
- Barra de progresso na aba Specs da TUI (label da lista) e em cada linha
  de `astrofy sitespec list`.

### Validação

- Suíte unitária (99 testes), incluindo o percurso completo de
  `page create` → `page answer` → `plan` → `apply` sobre sitespecs, e a
  reconciliação de um replano sem perda de progresso.
- Documentação, ebook e release.

## [0.9.0] - 2026-10-12

### Adicionado

- `astrofy` sem nenhum comando abre a TUI (antes abria `status`); sem TTY ou
  com `--json`/`--ci`, continua devolvendo a mesma consulta de `status`, sem
  mudança para automação existente.
- Comando `astrofy review --rule --status --reviewer --reason [--page|--component]`
  para registrar revisão manual ou híbrida sem abrir o painel — a mesma
  operação da tecla `m` da TUI, disponível para scripts e para um agente de
  IA sem terminal interativo.

### Corrigido

- O Playwright e a cadeia de Markdown/MDX usada por `docs check` eram
  importados no topo do CLI e carregavam em toda invocação, inclusive
  `--help`. Passam a ser importados sob demanda, só quando o comando
  realmente precisa deles; `--help` caiu de ~570ms para ~235ms.

### Validação

- Suíte unitária, com teste novo para o comando padrão sem argumentos e para
  `review` (regra automática recusada, campos obrigatórios, registro e
  leitura de volta pela checklist).
- Documentação, ebook e release.

## [0.8.2] - 2026-10-12

### Corrigido

- `astrofy setup` recalculava hash de todos os arquivos do projeto a cada
  execução, lendo o conteúdo inteiro mesmo sem mudança. Passa a comparar
  `mtime` e tamanho contra um cache em `.astrofy/cache/file-hashes.json` e
  só relê e recalcula o que de fato mudou; a leitura dos demais arquivos
  também passa a ser concorrente, em lotes de 32.

### Validação

- Suíte unitária, com asserção nova de que o cache reaproveita hash de
  arquivo inalterado e recalcula o de um arquivo editado.

## [0.8.1] - 2026-10-12

### Corrigido

- Atualiza o `README.md` da raiz para a versão 0.8.0 do pacote e documenta o
  fluxo de tarefas pontuais (`astrofy-sitespec-create`,
  `astrofy-sitespec-implement`, `astrofy sitespec list` e a aba Specs da
  TUI), que ainda não apareciam ali.

### Validação

- Suíte unitária, documentação, ebook e release.

## [0.8.0] - 2026-10-12

### Adicionado

- Contrato `SITEPEC.md` para tarefas pontuais de desenvolvimento do site em
  `.sitespec/<id>-<slug>/`, com front matter fechado (`status`, `priority`,
  `dependsOn`, `estimateMinutes`/`estimateBasis`) e checklist com `{#id}`
  estável por item.
- Comando `astrofy sitespec list`, somente leitura: valida o contrato,
  resolve `blockedBy`/`missingDependencies` entre tarefas e informa o
  próximo id livre.
- Aba **Specs** (`Ctrl+S`) na TUI, para navegar `.sitespec/` e acompanhar
  progresso, prioridade e dependências sem gravar nada.
- Skills `astrofy-sitespec-create` e `astrofy-sitespec-implement`: a
  primeira mapeia skills relacionadas ao pedido, esclarece dúvidas reais com
  no máximo três perguntas e escreve a tarefa; a segunda executa os itens e
  atualiza o arquivo até `done`, `blocked` ou `archived`.
- Capítulo "Tarefas do site com sitespec" no guia do usuário, entre execução
  retomável e retomada/manutenção; ebook recompilado em PDF e EPUB.

### Validação

- Suíte unitária, fixtures de compatibilidade e de projeto, matriz de
  skills, manual, ebook e release.

## [0.7.1] - 2026-09-28

### Corrigido

- Explicita os comandos `astrofy inspect` e `astrofy init` no guia de
  instalação, mantendo os exemplos de uso pelo terminal ao lado do fluxo por
  conversa.

### Validação

- Matriz de skills, documentação, ebook, pacote isolado e release.

## [0.7.0] - 2026-09-28

### Adicionado

- Amplia o fluxo retomável de planejamento de páginas e atualiza a matriz de
  skills com entradas, saídas e dependências revisadas.
- Atualiza o guia do usuário, diagramas e exemplos das skills editoriais e de
  planejamento; recompila PDF e EPUB do ebook.

### Validação

- `npm run ebook`, `npm run ebook:verify` e `npm run release:check`.

## [0.6.0] - 2026-09-18

### Adicionado

- Comandos retomáveis `page create`, `page answer`, `page status`, `plan` e
  `apply` para conduzir páginas desde a entrevista até as tarefas técnicas.
- Contratos de página com SEO, integrações, acessibilidade e testes.
- Comandos `browser status`, `browser install` e `browser remove` para manter
  Chromium sob demanda.
- Métricas locais nos relatórios e histórico das execuções do setup.
- Matriz gerada de skills, entradas, saídas, dependências e validações.
- Fixtures permanentes para projeto mínimo, Tailwind, React, MDX, migração do
  Astro 6 e estrutura personalizada.
- Opção `migrate --check` para automação sem escrita.

### Alterado

- A suíte separa testes unitários e de browser; somente dois jobs da CI usam
  Chromium e ambos restauram seu cache.
- A release aguarda a validação do commit e deixa de disparar outra matriz ao
  criar a tag.
- O pacote npm conserva apenas o ebook atual e aplica limite de tamanho.

### Validação

- Suítes unitária e Chromium, fixtures de projeto, schemas, manual, ebook,
  tarball isolado e matriz completa da CI.

## [0.5.4] - 2026-09-18

### Corrigido

- O teste do formatador executa o arquivo JavaScript do `markdownlint-cli`
  com o Node.js, funcionando da mesma forma em Linux, macOS e Windows.

### Validação

- Matriz completa de Node.js 22.12, 24 e 26 nos três sistemas operacionais.

## [0.5.3] - 2026-09-18

### Corrigido

- O `prepack` permanece portátil em Linux, Windows e macOS e deixa a validação
  de PDF e EPUB no job documental que instala as ferramentas necessárias.

### Validação

- Matriz de Node.js e sistemas operacionais, job documental e workflow de
  release executados separadamente.

## [0.5.2] - 2026-09-18

### Corrigido

- O workflow publica o tarball por um caminho relativo explícito, impedindo que
  o npm interprete o arquivo como uma dependência Git.

### Validação

- Suíte, ebook e instalação isolada aprovados no GitHub Actions antes da etapa
  de publicação.

## [0.5.1] - 2026-09-18

### Corrigido

- O workflow de release instala o Chromium antes da suíte completa.
- O teste de Markdown usa o executável instalado no próprio repositório.
- `markdownlint-cli` passa a ser dependência de desenvolvimento explícita,
  removendo a dependência acidental do diretório pai.

### Validação

- Suíte completa em checkout isolado pelo GitHub Actions.
- Pipeline automatizado de pacote, npm, ebook e GitHub Release.

## [0.5.0] - 2026-09-18

### Adicionado

- Exemplos completos para landing page de vendas, produto, serviço, Home,
  Sobre, Contato e Preços.
- Diagramas do fluxo e da relação entre orquestradoras, artefatos e skills.
- Capítulo sobre estados, execução e retomada prática das tarefas técnicas.
- Testes da ordem dos capítulos, links, comandos, tipos de página, estados e
  versões da documentação.
- Workflow de release para validar a tag, instalar o pacote em isolamento,
  publicar no npm e anexar ebook, tarball e checksums ao GitHub.

### Corrigido

- A distribuição npm passa a incluir `.ebook/`, permitindo executar os
  comandos documentados dentro do pacote instalado.
- Temporários em `.ebook/build/` deixam de integrar o Git e o pacote.

### Alterado

- PDF e EPUB incorporam Inter e Manrope a partir de dependências fixadas.
- A conferência do ebook valida XML, navegação interna, fontes, aliases, hashes
  e seções obrigatórias.
- A CI possui um job próprio para manual, ebook, release e pacote instalado.

### Validação

- `npm test`, `npm run docs:verify`, `npm run ebook:verify`,
  `npm run release:check` e instalação isolada do tarball.

## [0.4.0] - 2026-09-18

### Adicionado

- Manual técnico em dez capítulos para instalação, setup, planejamento de
  páginas, entrevista, plano de implementação, execução, retomada e solução de
  problemas.
- Exemplo completo do percurso de uma página de produto, desde o pedido até o
  checkup da implementação.
- Pipeline reproduzível que compila a documentação canônica em PDF e EPUB e
  registra fontes e hashes em um manifesto.
- Ebook versionado e aliases estáveis incluídos no pacote npm.

### Alterado

- O índice principal e a referência das skills passam a encaminhar para o
  manual completo.
- A versão do manual acompanha a versão do CLI e da biblioteca de skills.

### Validação

- `npm run ebook:verify` confere versão, fontes, hashes, aliases, EPUB e texto
  esperado no PDF.
- O pipeline segue o design system de documentos A4 do Hub.

## [0.3.0] - 2026-09-18

### Adicionado

- Duas orquestradoras para definir páginas por conversa e converter a
  especificação aprovada em tarefas técnicas retomáveis.
- Sete entrevistadoras para páginas de vendas, produto, serviço, Home, Sobre,
  Contato e Preços.
- Schemas fechados para `page-spec.json` e `implementation-plan.json`, com
  estados, áreas, ações, mídia, fases, dependências, estimativas e validações.
- Testes dos contratos, do roteamento entre especialistas e da instalação das
  49 skills em Codex e Claude.

### Alterado

- O setup inclui o planejamento modular no grafo sem executar ou publicar uma
  página automaticamente.
- A documentação explica a entrevista por checkpoints, as saídas em
  `.astrofy/pages/` e `.astrofy/plans/` e o encaminhamento para as skills
  técnicas existentes.

### Validação

- `npm test`: 84 testes aprovados.
- TypeScript, Markdown, schemas e proibições das skills aprovados.
- Nove skills novas aprovadas pelo validador estrutural de skills.

Não há migração obrigatória. Projetos podem continuar usando as skills
existentes e adotar o planejamento quando precisarem definir uma página.

## [0.2.0] - 2026-09-17

### Adicionado

- O comando `astrofy setup` coordena a entrada em projetos existentes e grava
  um estado retomável com hashes, arquivos alterados e marcos das 40 skills.
- O workflow distribuído declara dependências, entradas e saídas de todas as
  skills; um schema fechado valida o estado antes da escrita.
- A fixture permanente do Astro 7.3.3 e o CI conferem Actions, autenticação
  SSR, Content Layer, MDX, paginação, i18n e `ClientRouter`.
- A skill `astrofy-markdown` aplica markdownlint com configuração herdada e
  conserva frontmatter, links, código e arquivos MDX fora do escopo do linter.

### Alterado

- As 40 skills passam a usar procedimentos técnicos aprofundados, exemplos
  próprios e referências com versão e data de conferência.
- Os runners de compatibilidade abrangem Astro 5, 6 e 7, com cenários de build,
  navegador, hidratação, componentes e tokens.

### Validação

- `npm test`: 81 testes aprovados.
- Builds e testes de navegador aprovados em Astro 5.13.0, 6.0.0 e 7.3.3.
- Procedimentos especializados do Astro 7 aprovados em Chromium.
- TypeScript, Markdown, schemas, pacote npm e proibições das skills aprovados.
- Não há migração obrigatória; `astrofy setup` cria o novo estado quando usado.

## [0.1.1] - 2026-09-17

### Corrigido

- O comando global `astrofy` passa a executar ao reconhecer o link criado
  pelo npm. Importar o módulo continua sem iniciar comandos.
- Os testes usam caminhos reais no Windows e macOS e conferem documentação
  com finais de linha LF e CRLF.

### Alterado

- A configuração de publicação e o guia de instalação passam a indicar
  acesso público no npm, conforme a autorização de distribuição.
- A CI confere a instalação global, a ajuda e a versão do executável.

### Validação

- Suíte de 73 testes, incluindo regressão da execução por caminho simbólico.
- Matriz de CI com Linux, Windows e macOS em Node 22.12.0, 24 e 26.
- Instalação do pacote e abertura da TUI pelo comando global.
- Não há alteração no contrato do projeto nem migração necessária.

## [0.1.0] - 2026-09-17

### Adicionado

- CLI Node.js para adoção em projetos Astro, inspeção, checks por escopo,
  geração de tokens, documentação, links, relatórios e migração de contratos.
- Biblioteca de 38 skills com referências e instalação local em Codex e Claude.
- Checklist com 90 regras, histórico, revisão manual e atualização de validade.
- TUI com filtros, detalhes, progresso, cancelamento e exportação de relatórios.
- Schemas locais, geração CSS light/dark, importação Brandfy e proteção de
  escrita, caminhos, processos e credenciais reconhecidas nos relatórios.

### Distribuição

- Pacote npm com acesso restrito e licença `UNLICENSED`.
- Node.js 22.12.0 ou posterior; Chromium instalado separadamente para checks
  de navegador. A instalação inicial não exige migração de contrato.
- O template de site não integra esta release.

### Validação

- `npm test`: 71 testes em Linux com Node 22.12.0.
- `npm pack` e instalação do tarball em diretório temporário.
- Validação das skills e Markdown no Hub.
- A matriz remota de Windows, macOS e outras versões de Node permanece
  identificada separadamente na documentação de compatibilidade.
