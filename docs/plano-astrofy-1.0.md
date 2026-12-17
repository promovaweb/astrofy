# Plano do Astrofy 1.0: suíte completa para sites Astro

Status: aprovado pelo Luiz em 17/12/2026, com 209 escolhas e nenhum ponto em
aberto. A fase 0 fecha com este aceite; o código começa na fase 1, pelos JSON
Schemas.
Aberto em 16/12/2026. Revisto em 17/12/2026: o Astrofy virou uma suíte
completa com interface gráfica, rodando em VPS e distribuída como binário
com serial para alunos (itens 102 a 148), e revisto de novo no mesmo dia nas
lacunas, no construtor, na área do cliente, no primeiro uso e na operação
(itens 149 a 208).

## Escolhas registradas (16/12/2026)

1. O Astrofy absorve uma cópia do Designfy, do Seofy, do Pagespeedfy e do
   visualizador do Astro Kit (item 174), e a parte que toca o site do Inboundfy e do Brandfy (item 112),
   voltadas a sites Astro. Cada cópia evolui dentro do Astrofy, por conta própria.
2. O Designfy e o Seofy originais continuam como projetos separados. O
   Designfy segue também como base do `specsfy-design-*` no Specsfy 2.0.
3. Sem marca nova: os módulos se chamam `astrofy design` e `astrofy seo`,
   com skills `astrofy-design-*` e `astrofy-seo-*`.
4. Os contratos ficam separados e ligados entre si. O debate de 16/12/2026
   redesenhou o conjunto: ver "Contratos e conteúdo" abaixo.
5. Plano antes de código. A implementação começa depois do aceite deste
   documento.
6. A integração não commitada de 24/11 (Designfy 0.1.4 baixado como binário
   externo) fica superada. Ela vai para um `git stash` nomeado, sem apagar.

## Ponto de partida

| Projeto | Base | Versão | Origem a copiar |
| --- | --- | --- | --- |
| Astrofy | Node, CLI próprio, 55 skills | 0.14.9 (npm 0.14.8) | |
| Designfy | Termfy (Bun, CLI, TUI, MCP) | 0.5.0 no changelog | commit `891a14f` |
| Seofy | Termfy (Bun, CLI, TUI, MCP) | 0.1.1 | commit `beb9574` |
| Termfy Starter Kit | Bun, CLI, TUI, MCP, web | 1.0.1 | base do 1.0 |

O commit de origem de cada cópia fica em `docs/origens.md`. A sincronia com
os originais é manual: uma correção feita lá é portada aqui quando fizer
sentido, e vice-versa, sem dependência entre os repositórios.

## Arquitetura do 1.0

O Astrofy passa a ser um binário do Termfy Starter Kit, como os outros
projetos da Promovaweb, com CLI, TUI no padrão de `TUI.md`, servidor MCP e
modo web. Na 1.0 o modo web é a suíte: `astrofy server` roda como serviço
numa VPS preparada pelo SetupVibe, com os sites em pastas, os `astro dev`
ligados, os agentes em terminais do herdr-core e o acesso pelo Cloudflare
Tunnel (itens 102 a 109, 119 e 148). A configuração de cada site fica em
`astrofy.toml`.

| Módulo | Vem de | Conteúdo |
| --- | --- | --- |
| `core` | Astrofy 0.14 | detecção do projeto Astro, `page create`, `plan`, `apply`, checks, tokens, links, specs, `migrate`, `import` |
| `design` | Designfy | catálogo de interface, registro de componentes, paleta pela roda de cores, presets de fundo, capturas pelo Playwright com axe |
| `seo` | Seofy | captura antes e depois, DataForSEO, GA4 e Search Console pelo Composio, histórico no D1, auditorias |
| `speed` | Pagespeedfy | PageSpeed Insights e Core Web Vitals no D1, otimização de build, imagens, fontes e scripts |
| `brand` | Brandfy | estratégia, voz, identidade, tokens, tipografia web, logo e aplicações, base em `brand/` |
| `copy` | Inboundfy | contexto de público e oferta, copy de página, anti-slop, CRO, lead magnet, pricing |
| `server` | novo | painel, área do cliente, login, papéis, auditoria, automações, agentes, Git, fila, API, MCP por HTTP, webhooks |
| `projects` | novo | clientes, propostas, contratos, horas e orçamento |
| `license` | novo | serial, ativação por VPS, conferência diária e atualização assinada |

Os comandos do 0.14 seguem com os mesmos nomes; cada módulo ganha o seu
grupo (`astrofy design`, `astrofy seo`, `astrofy speed`, `astrofy brand`,
`astrofy copy`, `astrofy server`).

### Dados

| Onde | Conta | O que guarda |
| --- | --- | --- |
| Git de cada site | GitHub da agência | conteúdo, specs, `DESIGN.md`, `brand/`, `astrofy.toml` |
| D1 da suíte | Cloudflare da agência | clientes, pessoas, papéis, propostas, contratos, horas, auditoria |
| D1 e R2 de cada site | Cloudflare do dono do site | métricas, chamadas brutas, capturas, leads, comentários, originais de mídia |
| Servidor de licenças | Cloudflare da Promovaweb | seriais, instalações e versões |
| VPS | provedor da agência (StayCloud nos exemplos) | clones dos sites, sessões dos agentes; backup pelo snapshot do provedor |

### Código e licença

Skills, JSON Schemas, `astrofy-starter-kit` e `astrofy-example` seguem
públicos sob o nome Astrofy. A suíte, chamada Astrofy Studio (item 151), é código
privado em `promovaweb/astrofy-studio`, com licença comercial, distribuída só
como binário com serial (itens 132 a 135). O Astrofy público 0.14 fica
congelado como versão comunitária.

## Foco em Astro

O que entra na cópia é ajustado para Astro:

- Registro de componentes: os componentes `.astro` são o padrão; os React
  ficam como ilhas (`client:*`), com Tailwind 4, shadcn e Motion.
- Design system: os tokens do Astrofy e o tema do Designfy viram uma fonte
  só, lida pelo `astrofy tokens` e pelo `astrofy design`.
- SEO: as auditorias leem a saída do Astro (sitemap, `astro:assets`,
  Content Collections, rotas e redirects do Cloudflare), além da captura.
- Capturas e revisões rodam sobre o `astro dev` ou o `astro preview` do
  próprio projeto.

## Contratos e conteúdo

Escolhas do debate de 16/12/2026, uma pergunta por vez:

1. **Conteúdo em JSON, separado do design.** Toda página montada por seções
   tem o conteúdo num JSON (`src/content/pages/<rota>.json` e
   `src/content/landings/<rota>.json`), validado por Content Collections com
   Zod, um schema por tipo de seção. O JSON não leva nada visual: só texto,
   links, mídia com `alt`, o tipo semântico de cada seção, title e
   description.
2. **A VIEWSPEC vira PAGESPEC**, uma por rota e permanente. Ela absorve o
   `page-spec.json` do planner (`.astrofy/pages/`) e a antiga VIEWSPEC.
3. **LANDINGSPEC separada da PAGESPEC.** Landing é destino de campanha
   (anúncio, email, post, parceiro), com uma ação de conversão medida e
   prazo. Home de portal e `/planos` são PAGESPEC, mesmo vendendo.
4. **Núcleo comum.** PAGESPEC e LANDINGSPEC têm schemas separados que
   compartilham um núcleo (rota, conteúdo, design, SEO, histórico, capturas).
   A LANDINGSPEC acrescenta oferta (com fonte em `copy/`), tráfego,
   conversão, argumento, experimentos A/B e ciclo de vida.
5. **Formato JSON com schema**, validado pelo `astrofy check`. A prosa fica
   em campos `notes` com Markdown. TUI e modo web mostram formatado.
6. **A ligação seção → componente fica no código `.astro`** de cada página.
7. **Bloco `design` da spec:** a intenção (regras do guia, clima,
   movimento, referências) é escrita à mão; o mapa seção → componente e
   variante é extraído do `.astro` pelo astrofy e gravado na spec, nunca
   escrito à mão.
8. **Local pela rota, em `specs/`:** `specs/pages/<rota>.json`,
   `specs/landings/<rota>.json`; SITEPEC migra para `specs/tasks/`.
9. **SEO mesclado nas páginas e landings:** consultas-alvo, intenção de
   busca, canonical, tipos de schema e links internos esperados ficam na
   spec da página; title e description, no conteúdo. Séries de medição ficam
   no banco D1 (ver "Dados"); a spec guarda só o resumo.
10. **A SEOSPEC deixa de existir no Astrofy.** O experimento medido vira o
    bloco opcional `measurement` da SITEPEC (linha de base, janela, efeito),
    e a tarefa só fecha depois da medição. SEO de site inteiro (sitemap,
    robots, redirects, migração, lote) é tarefa, isto é, SITEPEC.

11. **SITEPEC em JSON** (`specs/tasks/<id>-<slug>.json`), com um `.md`
    gerado pelo astrofy só para leitura no Git e no ClickUp. As 146
    sitespecs do website migram por script quando houver ordem para migrar o
    website (item 34).
12. **JSON só para páginas e landings montadas por seções.** Posts, docs,
    glossário e changelogs continuam em Markdown/MDX, como os sincronizadores
    do Hub produzem. A PAGESPEC cobre o template de cada coleção.
13. **Migração na primeira tarefa.** Uma página existente ganha conteúdo
    JSON e PAGESPEC quando uma SITEPEC mexe nela pela primeira vez. O
    astrofy mostra quantas faltam.
14. **Fim de campanha:** toda LANDINGSPEC declara o destino (301 para a
    página equivalente ou 410). O astrofy gera o redirect no fim, e o
    `check` acusa landing vencida no ar.
15. **Navegação da landing reduzida por padrão** (`focus`: marca sem menu,
    rodapé com termos, privacidade e contato). Troca para `full` com
    justificativa em `notes`.
16. **Guia de design do site em `DESIGN.md`** (Markdown na raiz, no lugar do
    `VIEWSPEC.md`), com ids de regra que as specs citam e o `check` confere.
17. **Tipos de seção:** vocabulário base do Astrofy, com schema por tipo, e
    tipos próprios do site em `src/content/sections/`.
18. **Idiomas:** um JSON de conteúdo por idioma
    (`<rota>.pt-BR.json`, `<rota>.en.json`) e uma spec só por página, com
    consultas-alvo de SEO por idioma.

19. **Dados no Cloudflare D1.** Medições, histórico, respostas brutas das
    integrações (DataForSEO e outras), dados do painel e das automações
    ficam num banco D1, no modelo do Mcpfy (setup automático, cache em
    memória). Em 16/12/2026 o Seofy desta máquina roda em modo de sessão
    (`~/.seofy/.session-only`): não há histórico local para importar.

20. **Um D1 por site, na conta Cloudflare do dono** (a mesma que hospeda o
    site). O `astrofy setup` cria o banco e grava o id no `astrofy.toml`.
21. **Painel local:** o modo web do Termfy (`astrofy serve`) roda na
    máquina de quem trabalha no site, lendo o repositório e o D1. Acesso
    remoto pela Tailscale, sem servidor publicado.
22. **Automações locais:** coletas periódicas, fim de campanha das landings
    e capturas agendadas rodam no `astrofy serve` ou num serviço do sistema,
    na mesma máquina. Só rodam com a máquina ligada. Ao subir, o serviço
    executa uma vez cada automação atrasada e registra o atraso; o fim de
    campanha é sempre aplicado.

23. **Integrações do 1.0:** DataForSEO (do Seofy), PageSpeed Insights (do
    Pagespeedfy) e Google Analytics 4 e Google Search Console pelo
    Composio. Tudo grava respostas brutas e métricas no D1 do site.
24. **Pagespeedfy entra como cópia**, no módulo próprio `astrofy speed`
    (skills `astrofy-speed-*`), cobrindo build, imagens, fontes e scripts.
    O Pagespeedfy original segue no npm.
25. **Composio por site:** cada site guarda a chave da conta Composio do
    dono e o id da conexão Google (como secret no Cloudflare, ver item 33). O `astrofy setup` abre o
    link de conexão do Composio.

26. **Formato dos dados no D1:** uma tabela de chamadas com a resposta bruta
    (fonte, custo, data) e uma de métricas extraídas (data, rota, consulta,
    fonte, métrica, valor). Painel, PAGESPEC e `measurement` leem as
    métricas; o bruto permite reprocessar.

27. **Fronteira Git × D1:** tudo que descreve o site (conteúdo JSON,
    PAGESPEC, LANDINGSPEC, SITEPEC, `DESIGN.md`) fica no Git. O D1 guarda só
    o que é gerado com o tempo: chamadas, métricas, capturas, execuções de
    automações e estado do painel. O D1 nunca é fonte de uma spec.

28. **Capturas no R2 do dono:** PNG, HTML e DOM do Playwright vão para um
    bucket R2 na conta Cloudflare do site, criado pelo `astrofy setup`. O D1
    guarda o índice (rota, data, tarefa, chave no R2), e o painel local lê
    as capturas do R2.

29. **Escopo: o 1.0 sai completo**, com base, contratos, conteúdo JSON, D1,
    R2, painel, automações e os módulos `design`, `seo` e `speed`. O
    caminho passa por pré-releases `1.0.0-dev.N` e `1.0.0-rc.N`.

30. **Schemas primeiro:** a primeira entrega depois do plano é o conjunto de
    JSON Schemas (núcleo comum, PAGESPEC, LANDINGSPEC, SITEPEC, tipos de
    seção, tabelas do D1), com exemplos reais do website, aprovado pelo Luiz
    antes de qualquer CLI, painel ou skill.

31. **Conta Cloudflare obrigatória para painel e dados.** D1 e R2 são
    exigidos mesmo quando o site é hospedado em outro lugar. Specs, conteúdo
    e check funcionam pelo Git, mas painel, histórico, capturas e automações
    precisam da conta. O Astrofy tem suporte total ao `cf`, o CLI do
    Cloudflare, e sempre o sugere para hospedagem e operação.

32. **Custo só registrado:** o custo de cada chamada fica no D1 e aparece no
    painel, sem teto nem bloqueio. O controle de gasto fica na conta de cada
    fornecedor.

33. **Credenciais como secrets no Cloudflare:** as chaves do DataForSEO, do
    Composio e do PageSpeed ficam como secrets na conta Cloudflare do site,
    ao lado do D1, e o astrofy as lê pela API. A única credencial local é o
    acesso ao Cloudflare (pelo login do `cf` ou token no cofre do Termfy),
    necessário para chegar às outras.

34. **Site de teste, website intocado.** As pré-releases rodam num site Astro
    de teste (`astrofy-template/` ou outro). É proibido alterar o website
    da Promovaweb no trabalho do Astrofy 1.0. O website pode ser lido como
    fonte de exemplos, nunca escrito. A migração dele, e a do SEO do Hub, só
    acontece com ordem explícita do Luiz depois do 1.0.

35. **Cópias revistas a cada release:** `docs/origens.md` registra o commit
    de origem de cada cópia (Designfy, Seofy, Pagespeedfy). Cada release do
    Astrofy lista os commits novos dos originais, decide o que portar e
    avança a origem. Nada chega sozinho.

36. **Documentação pública no site de teste:** o site de teste publica a
    documentação do 1.0 e serve de vitrine do framework. O site da
    Promovaweb só aponta para ele depois, com ordem do Luiz.

37. **Site de teste: `promovaweb/astrofy-example`**, repositório público
    novo, submódulo do Hub em `astrofy-example/`. Recebe as pré-releases,
    publica a documentação do 1.0 e serve de vitrine. Nasce no formato do
    1.0, publicado no Cloudflare com D1 e R2.

38. **Skills poucas e completas:** uma orquestradora `astrofy` que roteia o
    pedido e cerca de 20 skills completas por área (páginas, landings,
    conteúdo, design, componentes, SEO, desempenho, imagens, dados,
    Cloudflare, tarefas), com referências. As 55 skills atuais e as dos
    módulos copiados se fundem nelas, no modelo das skills do Designfy.

39. **Entrevista uma pergunta por vez:** as skills que planejam páginas e
    landings fazem uma pergunta por vez, com três opções descritas (a
    recomendada primeiro) e resposta livre, e gravam cada resposta na spec
    antes da próxima.

40. **Painel abre no mapa do site:** árvore de rotas com o estado de cada
    página (spec, conteúdo em JSON, SEO, desempenho, última captura), mais
    landings ativas com prazo, tarefas abertas e automações. Cada página abre
    uma ficha com conteúdo, design, métricas e histórico.

41. **Painel edita conteúdo e specs:** editor por seção com formulário gerado
    do schema de cada tipo, e edição de PAGESPEC, LANDINGSPEC e SITEPEC,
    gravando os JSON no repositório com validação. O painel não faz commit;
    o Git fica com a pessoa ou o agente.

42. **Template público da Promovaweb para Astro:** uma base mínima (layout,
    home, vocabulário base de seções, `specs/` vazio, `DESIGN.md` inicial,
    Cloudflare pelo `cf`) e kits opcionais por tipo de site que o
    `astrofy create` aplica: institucional, SaaS ou produto, infoproduto com
    landings, blog e documentação.

43. **`promovaweb/astrofy-starter-kit`:** repositório template público (MIT,
    pela regra dos templates), submódulo do Hub em `astrofy-starter-kit/`,
    com a base na raiz e os kits em `kits/`. O `astrofy-example` é criado
    com `astrofy create` a partir dele, o que testa o template a cada
    pré-release. O `astrofy-template/` do Hub fica superado.

44. **Importação de dois tipos:** sites de fora do Astro (WordPress,
    Webflow, Wix, HTML publicado) e sites Astro feitos com outros
    frameworks ou templates. Os dois chegam ao formato do 1.0: conteúdo JSON
    por seção, PAGESPEC, imagens, metadados de SEO e 301 das URLs antigas.

45. **Importação em duas mãos:** o `astrofy import` rastreia o site, salva
    HTML e capturas no R2, baixa imagens, lê metadados e monta o mapa de
    redirects. A skill de importação converte uma página por vez: escolhe os
    tipos de seção, escreve o JSON e a PAGESPEC e compara a captura antiga
    com a nova.

46. **Fluxo de conteúdo por status:** cada página e landing tem status
    (rascunho, revisão, aprovado, publicado) e data de publicação opcional.
    O build só gera o que está aprovado ou publicado e com data vencida; uma
    automação dispara o deploy na data. O painel mostra a fila.

47. **Biblioteca de conteúdo compartilhado:** `src/content/shared/` guarda
    planos, preços, depoimentos, FAQs, CTAs e autores, cada item com id. As
    seções citam pelo id e o `check` acusa referência quebrada.

48. **Imagens:** as originais ficam sempre no R2 do dono. As versões de
    produção (otimizadas) ficam onde a pessoa escolher no `astrofy.toml`:
    locais (geradas no build pelo `astro:assets`) ou também no R2.

49. **Perfis de imagem por uso** no `astrofy.toml` (hero, card, thumb,
    avatar, og): larguras, formatos AVIF e WebP, qualidade e proporção. Cada
    imagem do conteúdo JSON declara o uso; o `astrofy images` gera as
    variantes, confere o peso máximo e exige alt.

50. **Formulários com destino externo direto:** o formulário envia direto
    para o serviço declarado na LANDINGSPEC ou PAGESPEC (Luma, Typeform,
    CRM, n8n). O Astrofy registra o destino e mede o clique, sem guardar o
    lead.

51. **Camada de eventos e consentimento:** o template traz um componente de
    consentimento (LGPD) e uma camada de eventos. Cada ação declarada na spec
    vira um evento com nome padronizado, enviado ao GA4 só depois do
    consentimento. O `check` confere que toda ação de conversão tem evento.

52. **Prévia só no painel local:** a revisão acontece no `astro dev` aberto
    pelo painel, inclusive pela Tailscale. Nada é publicado antes da
    aprovação.

53. **Mudança de schema ajustada pelo agente:** sem versão nem script de
    migração de conteúdo. Quando o `check` acusar JSON incompatível, uma
    skill orienta o agente a corrigir cada arquivo afetado.

54. **Backup pelo Time Travel do D1:** sem backup próprio. O Astrofy
    documenta como restaurar um ponto dos últimos 30 dias pelo Time Travel
    nativo do D1 (30 dias no plano Workers Paid, 7 dias no gratuito; o
    assistente recomenda o pago).

55. **Arquivos gerados das specs no build:** uma integração Astro do
    Astrofy lê PAGESPEC e LANDINGSPEC e gera o sitemap (só páginas
    indexáveis e publicadas), o `llms.txt`, o `_redirects` (301 e 410 das
    landings vencidas e das importações) e o robots. Nada escrito à mão.

56. **Acessibilidade com axe em toda captura:** cada captura (antes e depois
    de tarefa, importação ou prévia) roda o axe-core no Playwright e grava as
    violações no D1. A SITEPEC não fecha com violação nova grave, e o mapa do
    site mostra o estado de cada página.

57. **Painel em sete áreas** (depois nove, com Biblioteca e Redirects, itens
    85 e 90): Mapa do site (início), Landings (campanhas
    ativas e vencidas), Tarefas (SITEPEC), Dados (métricas, SEO,
    desempenho, custo), Capturas (antes e depois, axe), Automações (agenda e
    execuções) e Configuração (conta Cloudflare, integrações, perfis de
    imagem). A ficha da página abre de qualquer área.

58. **Ficha com prévia ao lado:** a página renderizada pelo `astro dev`
    ocupa metade da tela, e a outra metade mostra a seção clicada (conteúdo,
    componente e métricas daquela seção). A edição acontece com a página
    sempre à vista.

59. **Página inteira no painel lateral sem seleção:** sem seção clicada, a
    metade lateral mostra a página em blocos (status e publicação, intenção
    e design, SEO, desempenho, capturas com axe, histórico; nas landings,
    oferta e conversão primeiro). Clicar numa seção troca para ela; Esc
    volta.

60. **Pedir ao agente pelo painel:** cada seção e página tem um campo
    "pedir ao agente" que cria uma SITEPEC com o pedido e abre o agente numa
    aba do Herdr (pelo herdrfy) para executá-la. O painel acompanha o status
    e recarrega a prévia quando os arquivos mudam.

61. **Agente por tipo de tarefa:** o `astrofy.toml` mapeia tipo de tarefa
    (design, conteúdo, código, SEO...) para agente, modelo e esforço, como a
    divisão Opus, Astra e Neon do Hub, e o painel escolhe sozinho. O agente
    sempre abre pelo comando completo, com as flags de permissão.

62. **Área Dados, site primeiro:** abre com o site inteiro (cliques e
    impressões do Search Console, sessões e conversões do GA4, posições do
    DataForSEO, Core Web Vitals e custo do mês), com período e comparação.
    Uma tabela de páginas ordena por qualquer métrica e abre a ficha.

63. **Área Landings em cartões:** um cartão por landing com oferta, prazo,
    conversão e status, agrupados em ativas, agendadas e encerradas.

64. **Área Tarefas em quadro por status:** colunas planejada, em andamento,
    medindo e entregue. Cada cartão mostra rotas afetadas, agente em
    execução e checklist; a coluna "medindo" mostra quanto falta da janela do
    `measurement`. Clicar abre a SITEPEC com o `.md` gerado.

65. **Área Capturas em galeria por página:** a captura mais recente de cada
    página, com o histórico em linha do tempo ao abrir e comparação lado a
    lado.

66. **Área Automações em calendário:** semana e mês com cada execução
    prevista e passada, incluindo fins de campanha das landings e
    publicações agendadas de conteúdo.

67. **Automações editadas no calendário:** clicar num dia ou numa execução
    abre um formulário para criar, editar, pausar ou rodar agora. A
    configuração é gravada no `astrofy.toml` (Git) e o histórico das
    execuções fica no D1.

68. **Configuração como checklist de prontidão:** abre com o estado de cada
    ligação (conta Cloudflare, D1, R2, DataForSEO, Composio com GA4 e Search
    Console, PageSpeed, Herdr e agentes), o que falta e um botão para
    resolver cada item. Abaixo, os ajustes do site: perfis de imagem,
    agentes por tipo de tarefa, idiomas e navegação padrão das landings.

69. **Visual do painel pelo design system da casa:** o mesmo do SetupVibe
    web e do painel do Specsfy (layout fluido sem container, Switch no lugar
    de checkbox, movimento), com a paleta e o logo do Astrofy. O Hallmark
    decide os detalhes, com slop test.

70. **Barra lateral recolhível:** as sete áreas numa barra à esquerda que
    recolhe para ícones (mais espaço para a prévia). Topo com nome do site,
    ambiente, busca de páginas por rota e o botão "pedir ao agente". Mesmo
    padrão do SetupVibe web.

71. **Mapa como árvore com miniaturas:** rotas em colunas, como um sitemap
    visual. Cada nó tem a miniatura da última captura e selos de estado
    (spec, conteúdo JSON, SEO, desempenho, axe). Landings ficam num ramo
    próprio com o prazo. Zoom e ramos recolhíveis.

72. **Estado com símbolo, cor e palavra:** o padrão do `TUI.md` levado
    para a web. Todo estado tem os três juntos (por exemplo ● publicado,
    ◐ em revisão, ▲ vencendo, ✕ com erro), nunca só cor, com o mesmo
    vocabulário na TUI, no CLI e no painel.

73. **Temas claro, escuro e sistema** no painel, seguindo o sistema por
    padrão, com troca no topo. A prévia do site na ficha mantém o tema do
    próprio site.

74. **Edição de texto na prévia:** o texto é editado clicando direto na
    página renderizada (edição inline), gravando no conteúdo JSON. A
    lateral mostra só o que não é texto: links, mídia e referências à
    biblioteca compartilhada.

75. **Marcação de campo nos componentes:** os componentes de seção usam um
    helper do Astrofy que, só no `astro dev`, adiciona ao HTML o caminho do
    campo (por exemplo `hero.title`). Em produção nada é adicionado. O
    `check` acusa texto do JSON renderizado sem a marcação.

76. **Gravação pelo botão Salvar:** as edições ficam pendentes na tela e só
    vão para o JSON ao clicar em Salvar, com um resumo do que mudou. Sair
    sem salvar pede confirmação.

77. **Troca de aparelho na prévia:** botões no topo para celular, tablet,
    notebook e desktop (os tamanhos do Astro Kit), com a largura real de
    cada um e escala para caber. A edição inline funciona em qualquer
    tamanho.

78. **Bastante movimento no painel:** o padrão do website levado ao painel,
    com entradas animadas, contadores, gráficos desenhando e hover vivo nos
    cartões, sempre com versão parada em `prefers-reduced-motion`.

79. **Protótipo navegável do painel antes do código:** um protótipo HTML
    das telas principais (mapa, ficha com prévia e edição inline, landings,
    tarefas, dados, calendário, configuração) com dados de exemplo,
    publicado como página privada para o Luiz usar e comentar. Feito pelo
    Hallmark, com slop test.

80. **Alertas em quatro canais:** caixa de alertas no painel (com contador e
    símbolo no nó do mapa), notificação do sistema operacional pelo serviço,
    notificação do navegador com o painel aberto e canal do Discord pelo
    Discordfy, configurado por site. Posição que caiu, landing vencendo,
    automação que falhou e violação nova de axe são alertas.

81. **Acesso ao painel por PIN de 4 dígitos:** definido na primeira
    execução e guardado com hash no cofre local. Cada navegador pede o PIN
    uma vez e guarda a sessão por 30 dias. Tentativas erradas seguidas
    bloqueiam por alguns minutos. Vale também no localhost e pela Tailscale.

82. **Um painel para vários sites:** um `astrofy serve` por máquina, com os
    sites registrados (pasta e conta Cloudflare). Um seletor no topo troca
    de site, e uma tela inicial lista todos com alertas e números
    principais. As automações de todos rodam no mesmo serviço.

83. **Estados vazios em bento de próximos passos:** todo vazio mostra
    cartões com ação direta (criar a primeira página, importar um site,
    conectar o Search Console, criar uma landing, agendar a primeira
    coleta). Cada cartão executa ou pede ao agente.

84. **Bandeja de alterações:** um contador no topo abre os arquivos
    alterados e ainda fora do Git (pelo painel ou pelo agente), com diff
    legível (campo antes e depois, não JSON cru) e quem mudou. O painel não
    commita, mas pode pedir ao agente para commitar com uma mensagem
    sugerida.

85. **Área Biblioteca (a oitava):** aba Mídia (subir imagens com as
    originais para o R2, alt, perfil, onde cada imagem é usada) e aba
    Compartilhado (planos, preços, depoimentos, FAQs, CTAs e autores, com as
    páginas que usam cada item).

86. **Fila de sugestões por regras e por IA:** regras fixas do Astrofy rodam
    após cada coleta e geram sugestões com a comprovação (números e
    período); além delas, um agente lê os dados e escreve sugestões em texto
    livre. Cada sugestão tem "pedir ao agente" (cria a SITEPEC já com o
    `measurement`) ou "descartar com motivo", e aparece no início e na
    ficha da página.

87. **Sugestões por IA pelo agente do site, após a coleta semanal:** o
    serviço abre o agente configurado para o tipo "análise" no
    `astrofy.toml`, numa aba do Herdr, com uma skill que lê o D1 e grava as
    sugestões. Também dá para pedir uma análise na hora pelo painel.

88. **Marcas nos gráficos:** cada deploy, tarefa entregue, landing e
    importação fica no D1 e aparece como marca vertical nos gráficos, mais
    marcas manuais (atualização do Google, campanha externa). Clicar numa
    marca abre a tarefa ou a landing.

89. **Relatório mensal em PDF e página compartilhável:** ao fim de cada mês
    uma automação gera o relatório (busca, tráfego, conversão, velocidade,
    entregas, landings e próximos passos) como PDF e como página publicada
    no R2 com link privado, sem login, que o cliente abre e pode imprimir.
    Os dois ficam listados no painel, e qualquer período pode ser gerado à
    mão.

90. **Área Redirects (a nona):** todos os 301 e 410 com a origem (landing,
    importação, manual), criação manual, teste de cadeia, loop e destino
    quebrado, e os 404 recebidos pelo Cloudflare sugerindo redirects novos.
    Os manuais ficam num JSON em `specs/`, e o `_redirects` continua
    gerado no build.

91. **Ctrl+K e atalhos por área:** a paleta abre qualquer página, área,
    landing ou tarefa e roda ações (pedir ao agente, rodar automação,
    capturar). Números 1 a 9 trocam de área, `?` mostra os atalhos, e cada
    tela mostra os seus em chips, como nas TUIs da casa.

92. **Celular para acompanhar e aprovar:** no celular o painel é completo
    para alertas, números, landings, tarefas e capturas, aprovar revisões e
    pedir ao agente. A ficha mostra a prévia em tela cheia com edição de
    texto inline, e o mapa vira lista. Biblioteca e configuração ficam
    simplificadas.

93. **Papéis com PIN próprio:** cada pessoa tem o próprio PIN de 4 dígitos
    (item 81) e um papel: dono (tudo), editor (conteúdo e biblioteca),
    revisor (ver, comentar e aprovar) e cliente (ver dados, relatório e
    aprovar). A bandeja de alterações e o histórico mostram quem fez o quê.
    O acesso é sempre pela máquina do dono, via Tailscale.

94. **Comentário na seção e aprovação por página:** na prévia, revisor e
    cliente comentam presos a uma seção, com o aparelho e a captura do
    momento. A página ou landing só passa a publicado depois de aprovada por
    quem o `astrofy.toml` exigir. Os comentários ficam no D1, e cada um pode
    virar "pedir ao agente".

95. **Histórico em linha do tempo pelo Git:** o bloco Histórico lê o Git do
    arquivo de conteúdo e mostra cada versão com data, autor, tarefa ligada
    e a captura daquele momento. Escolher uma versão mostra o diff legível
    por campo e permite restaurar campos ou a página inteira, o que vira
    alteração na bandeja, sem commit.

96. **Seletor de idioma e estado de tradução:** um seletor no topo da ficha
    troca a prévia e a edição. O mapa mostra, por página, os idiomas em dia,
    desatualizados (o original mudou depois) ou ausentes. Traduzir ou
    atualizar vira "pedir ao agente" do tipo tradução.

97. **Painel exige conexão:** sem internet ou sem resposta do Cloudflare
    (D1, R2), o painel avisa que precisa da conexão e não abre até ela
    voltar. Automações atrasadas seguem a regra do item 22.

98. **Coleções agrupadas e carga sob demanda:** no mapa, coleções grandes
    (posts, docs) aparecem como um nó com contagem e estado resumido, que
    abre numa lista paginada com ordenação. Miniaturas e métricas carregam
    só para o que está visível. Meta: mapa aberto em menos de 2 segundos com
    5 mil páginas.

99. **Editor de texto rico para Markdown e MDX:** grava Markdown limpo
    (títulos, listas, links, imagens da biblioteca, blocos de código), com
    os campos do frontmatter num formulário ao lado, validados pelo schema
    da coleção. Componentes MDX aparecem como blocos protegidos, com prévia
    ao lado, como nas páginas.

100. **Criar página ou landing com assistente curto e agente:** o botão
     "nova página" ou "nova landing" pede rota, tipo e objetivo (na landing:
     oferta, ação, meta e prazo), uma pergunta por vez. O painel cria a spec
     e uma SITEPEC e abre o agente de design para montar seções e conteúdo.
     A página surge no mapa como rascunho.

101. **Deploy acompanhado no painel e disparado pelo agente:** o painel
     mostra o último deploy (versão, hora, status no Cloudflare ou no host),
     compara produção com o local e lista o que falta publicar. "Publicar"
     pede ao agente commit, push e conferência, e o painel segue sem
     commitar. A publicação agendada (item 46) usa o mesmo caminho.

102. **Suíte completa rodando em VPS:** o Astrofy é uma suíte completa de
     ferramentas com interface gráfica para desenvolver sites em Astro e
     roda em VPS (StayCloud nos exemplos). Os itens que falam em máquina
     local, serviço ligado e acesso pela Tailscale (21, 22, 81, 82, 93 e
     97) são revistos a partir desta escolha.

103. **Servidor do Astrofy com os sites em pastas:** uma instalação por VPS
     (`astrofy server`, serviço do sistema) hospeda o painel, as
     automações, os agentes e os repositórios Git dos sites, clonados em
     pastas. Cada site roda o `astro dev` sob demanda para a prévia. O
     acesso é por domínio próprio com HTTPS (Traefik ou Caddy) e,
     opcionalmente, pela Tailscale.

104. **Login por passkey e link mágico:** sem senha, cada pessoa entra por
     passkey ou por um link enviado por e-mail. O PIN de 4 dígitos (item 81)
     passa a só desbloquear uma sessão já aberta naquele navegador. O
     painel bloqueia por tentativas, registra os acessos e convida editor,
     revisor e cliente por link.

105. **Agentes em terminais no servidor, vistos no painel:** o servidor abre
     cada agente num terminal gerenciado (herdr-core na VPS), com o login do
     agente feito uma vez pelo dono. Uma área Agentes (a décima) mostra o
     terminal ao vivo de cada tarefa (ler, responder, parar), a fila de
     pedidos e o limite de agentes em paralelo por site.

106. **Área Código com editor e terminal:** árvore de arquivos, editor
     (Monaco, com TypeScript, Astro e Tailwind), busca, terminal e o diff da
     bandeja. Só para o papel dono e um novo papel desenvolvedor. Também dá
     para abrir o site no VS Code ou no Cursor local pelo Remote SSH.

107. **Área Git com branch por tarefa:** cada SITEPEC trabalha numa branch
     própria. A bandeja ganha commit com mensagem sugerida, push e pull
     request no GitHub (revisão, checks, merge), feitos por dono e
     desenvolvedor. Substitui a regra do item 41 (o painel nunca commita) e
     ajusta os itens 84 e 101. O agente continua podendo commitar na branch
     da tarefa.

108. **Prévia só no painel, sem prévia por branch:** a regra do item 52
     continua, agora com o painel na VPS. Não há link de prévia por branch
     nem preview do Cloudflare Pages; revisão e aprovação acontecem na ficha
     da página dentro da suíte.

109. **VPS preparada pelo SetupVibe:** a instalação e a operação do
     ambiente da VPS (pacotes, Bun, Node, Git, Playwright, proxy com HTTPS,
     serviço do sistema) ficam com o SetupVibe
     ([promovaweb/setupvibe](https://github.com/promovaweb/setupvibe)). O
     Astrofy só mostra o status do próprio serviço.

110. **Hospedagem com Cloudflare como padrão:** Cloudflare Workers ou Pages é
     o destino padrão e sugerido, configurado pelo `cf` (domínio, DNS,
     deploy). Outros destinos entram por adaptador: Netlify, Vercel ou o
     build estático servido na própria VPS, pelo proxy. A área Configuração
     mostra o destino de cada site.

111. **Monitoramento completo de produção nas automações:** disponibilidade a
     cada 5 minutos, varredura semanal de links internos e externos
     quebrados, validade do certificado e do domínio, teste do destino de
     cada formulário e conferência de que a produção bate com o último
     deploy. Tudo vira alerta (item 80) e fica no D1.

112. **Inboundfy e Brandfy mesclados no que toca o site:** como Designfy,
     Seofy e Pagespeedfy, entram como cópias que evoluem dentro do Astrofy, e
     os originais seguem como projetos à parte
     ([promovaweb/inboundfy](https://github.com/promovaweb/inboundfy),
     [promovaweb/brandfy](https://github.com/promovaweb/brandfy)). Do
     Inboundfy entra o que serve ao site (contexto de marca, público, oferta,
     depoimentos e concorrentes; copy de página, oferta, persuasão e
     posicionamento; anti-slop; CRO, lead magnet, signup, popups, pricing e
     experimentação; arquitetura do site, SEO, GEO e dados estruturados;
     blog). Do Brandfy entra o que o site usa (estratégia, voz, identidade
     visual, tokens, tipografia web, logo e aplicações). Canais fora do site
     (Instagram, LinkedIn, YouTube, podcast, e-mail frio, anúncios) ficam
     fora. O recorte fino sai do registro em `docs/origens.md`.

113. **Módulos `brand` e `copy` e área Marca:** `astrofy brand`
     (estratégia, voz, identidade, tokens, logo, vindo do Brandfy) e
     `astrofy copy` (contexto de público e oferta, copy de página,
     anti-slop, CRO, vindo do Inboundfy). A área Marca (a décima terceira,
     depois de Agentes, Código e Git) guarda a base em `brand/` no Git, que
     toda tarefa entrega ao agente, e o `check` confere termos proibidos e
     voz no conteúdo.

114. **Sem teste A/B na 1.0:** experimentos ficam registrados na spec como
     antes e depois por período, medidos pelo `measurement`, sem divisão
     de tráfego. A/B com variantes fica para depois da 1.0.

115. **Portão de qualidade completo:** antes de merge e de publicar, a VPS
     roda `astro check`, `astrofy check` (specs, eventos, marcação de
     campos, termos proibidos), build, links internos, axe e PageSpeed das
     páginas alteradas contra a versão anterior, e a regressão visual das
     capturas. O resultado aparece no PR e na tarefa, e item grave trava a
     publicação.

116. **Gestão de projetos completa:** clientes, contratos, horas por
     tarefa, orçamento consumido e propostas dentro da suíte, com os sites,
     as pessoas convidadas e os relatórios agrupados por cliente.

117. **Horas por cronômetro na tarefa e tempo dos agentes:** cada SITEPEC tem
     cronômetro e lançamento manual por pessoa. Tempo e custo de cada agente
     (duração da sessão, tokens quando houver) entram à parte. O contrato
     define valor por hora ou pacote, e o painel mostra horas e orçamento
     consumidos por cliente e por mês, com alerta perto do limite.

118. **Proposta como página com aceite, numa área do cliente:** a proposta é
     montada no painel (escopo em páginas e landings, prazos, valor por hora
     ou pacote) e aceita com registro de nome, data e IP. Aceita, vira
     contrato no cliente e gera as SITEPECs iniciais. Cobrança fica fora da
     suíte. Proposta, relatórios, aprovações e comentários do cliente ficam
     numa área do cliente exposta por um Cloudflare Tunnel, sem abrir portas
     na VPS.

119. **Cloudflare Tunnel para toda a suíte:** painel da equipe e área do
     cliente saem pelo Tunnel, em domínios separados (por exemplo
     `astrofy.agencia.com` e `cliente.agencia.com`). A VPS não abre
     portas HTTP, o HTTPS fica com o Cloudflare e o proxy local sai. A
     Tailscale segue como acesso opcional da equipe. Ajusta os itens 103 e
     109 (o SetupVibe instala o `cloudflared` no lugar do proxy).

120. **Caixa de leads opcional no D1:** além do destino externo (item 50), o
     formulário pode gravar uma cópia por um Worker do site no D1 do dono,
     com consentimento LGPD. O painel e a área do cliente mostram os leads
     por página, landing e campanha, com exportação CSV e reenvio por
     webhook (n8n, CRM). O prazo de retenção é configurável.

121. **Open Graph automático, IA opcional e Unsplash:** a imagem Open Graph
     de cada página é gerada no build a partir de um modelo da marca
     (título, cores, logo), sem IA. Na Biblioteca, há geração de imagens por
     IA (capas, ilustrações), opcional, com a chave como secret e o custo
     registrado, e busca no Unsplash com o crédito do autor gravado no
     manifesto. Toda imagem exige alt e tem o original no R2.

122. **Navegação no padrão do painel do Specsfy v2** (`specsfy-cli/INTERFACE.md`):
     áreas agrupadas por etapa da jornada, com pílulas na barra superior
     separadas por linhas finas; barra lateral recolhível por grupos, com as
     visões de cada área como submenu inline ou em flyout na barra recolhida,
     sem abas duplicadas na página; breadcrumb `Site / Área / Visão`;
     superfícies neutras e cor de cada área só como acento, em pastel
     acinzentado, com a verificação de contraste e daltonismo; gaveta no
     celular; layout fluido; troca de tela sem piscar, com prefetch e barra
     de progresso de 2 px.

123. **Áreas em quatro etapas do site:** `Início, Marca, Biblioteca` |
     `Mapa, Landings, Código` | `Tarefas, Agentes, Git, Automações` |
     `Dados, Capturas, Leads, Redirects`. No nível da suíte, fora do site:
     Clientes (com propostas, contratos e horas), Servidor e Configuração.
     Substitui a contagem dos itens 57, 85, 90, 105 e 113.

124. **Dependências por automação semanal com tarefa pronta:** a automação
     confere versões novas e vulnerabilidades (npm audit e avisos do GitHub)
     de cada site. Atualização de correção vira SITEPEC com branch, o agente
     atualiza, o portão de qualidade roda e o PR fica pronto para
     aprovação. Versão major do Astro vira tarefa com o guia de migração
     lido. Vulnerabilidade grave gera alerta.

125. **Reuso só pelos kits do starter:** peças reaproveitáveis ficam nos
     kits do `astrofy-starter-kit` (item 43). A suíte não copia seções,
     componentes ou temas de um site para outro.

126. **API, MCP por HTTP, MCP stdio e webhooks:** toda ação do painel existe
     na API (token por pessoa, com o papel dela) e como tool no MCP por
     HTTP, para Claude, Codex ou n8n operarem a suíte de fora, e também no
     MCP stdio do próprio binário na VPS. Webhooks de saída para eventos
     (tarefa entregue, deploy, lead, alerta, aprovação).

127. **Planejamento editorial fora da suíte:** pauta e calendário do blog
     ficam no ClickUp ou no Inboundfy original. A suíte cuida da publicação
     com status e data (item 46), sem pauta nem calendário editorial.

128. **Trilha de auditoria completa no D1:** acesso, login, convite, mudança
     de papel, edição, aprovação, merge, deploy, uso de secret (sem o
     valor), exportação de leads e ação de agente vão para uma tabela de
     auditoria imutável, filtrável por site, pessoa e período, com retenção
     configurável.

129. **Um D1 da suíte e um D1 por site:** o D1 da suíte, na conta
     Cloudflare da agência, guarda clientes, pessoas, papéis, propostas,
     contratos, horas e auditoria. Cada site mantém o próprio D1 e R2 na
     conta do dono do site (item 20), com métricas, capturas, leads e
     comentários.

130. **Sem fluxo de entrega do site:** o site fica sempre na suíte da
     agência, e o cliente acessa só a área dele. A suíte não tem assistente
     de transferência nem de recebimento.

131. **Ajuda no contexto e tour por papel:** cada tela tem um painel de ajuda
     (o que faz, dicas, perguntas frequentes) vindo da documentação pública.
     No primeiro acesso, um tour curto por papel (o cliente vê só
     aprovações, dados e relatório). Todo campo tem descrição, e `?` abre a
     ajuda da tela.

132. **Binário com serial para alunos:** a suíte sai como binário com
     serial, para os alunos da Promovaweb, com até 5 instalações em VPS
     diferentes por serial. Instalações além disso são vendidas à parte.
     Revê a licença do Astrofy (hoje AGPL) e o item 1 de "Perguntas
     respondidas"; o modelo de código e licença será decidido em seguida.

133. **Skills e starter abertos, suíte fechada:** skills, contratos (JSON
     Schemas), `astrofy-starter-kit` e `astrofy-example` seguem públicos
     (AGPL e MIT). A suíte (servidor, painel, automações, módulos, gestão)
     vira código privado com licença comercial, distribuído só como
     binário. O Astrofy público atual (0.14) fica congelado como versão
     comunitária. Substitui o item 1 de "Perguntas respondidas" sobre o
     módulo `seo` público.

134. **Servidor de licenças no Cloudflare:** um Worker da Promovaweb com D1
     emite o serial ao aluno ativo (ligado ao plano) e registra cada VPS
     pela identidade da máquina. O binário ativa uma vez e confere a cada
     24 h, com 7 dias de tolerância sem rede. A pessoa libera uma VPS antiga
     para instalar em outra. Aluno que sai do plano fica com a versão atual,
     sem atualizações.

135. **Atualização com aviso no painel e um clique:** o servidor de licenças
     informa a versão nova e o changelog. O dono atualiza em um clique ou
     por `astrofy update`: o binário baixa, confere a assinatura, migra o
     D1 da suíte, reinicia e volta à versão anterior se a saúde falhar.
     Canais estável e beta.

136. **Interface só em português:** painel, área do cliente, relatórios,
     propostas, ajuda e e-mails em pt-BR, para os alunos da Promovaweb.
     Inglês fica para depois da 1.0. Código, CLI e chaves seguem em inglês.

137. **Pacote de recursos ativáveis por site:** ligados na Configuração,
     cada um com componente, schema e check: busca estática (Pagefind),
     newsletter (destino externo), WhatsApp flutuante, banner de
     consentimento, avisos e faixas com prazo, página de status, FAQ com
     dados estruturados, mapa e horário (negócio local), depoimentos e
     galeria.

138. **E-mail pela API do Resend:** link mágico, convites, alertas e
     relatórios saem pela API do Resend, com a chave da agência como secret
     e o remetente no domínio dela. O setup testa o envio e confere o
     domínio verificado (SPF e DKIM). Modelos de e-mail em pt-BR com a marca
     da agência.

139. **Backup da VPS pelo snapshot do provedor:** o backup do que vive na
     VPS fica com o snapshot do provedor (StayCloud nos exemplos), fora da
     suíte. Os D1 seguem pelo Time Travel (item 54).

140. **Sem limite de licença, com limites técnicos:** o serial só conta
     instalações (item 132). Sites, pessoas e clientes são ilimitados. A
     suíte aplica limites técnicos configuráveis para proteger a VPS:
     `astro dev` ativos ao mesmo tempo, agentes em paralelo e capturas
     simultâneas, com sugestão de tamanho de VPS pelo uso.

141. **Importador WordPress pela API:** além da captura genérica, lê a REST
     API do WordPress (ou o XML de exportação). Posts viram Markdown com
     frontmatter, páginas viram candidatas a JSON por seção, mídias vão ao
     R2 com alt, categorias e tags viram taxonomia, e cada URL antiga que
     muda ganha 301. O SEO do Yoast ou do Rank Math entra no conteúdo.

142. **Notificações iguais para todos do site:** os alertas ficam visíveis a
     todas as pessoas do site, nos canais do item 80, sem preferência
     pessoal nem central por pessoa.

143. **Assistente de configuração até o primeiro site:** em página inteira,
     uma etapa por vez: ativar o serial, criar a conta com passkey, conectar
     o Cloudflare (D1 da suíte, Tunnel), o GitHub e o Resend, logar os
     agentes e criar o primeiro site a partir de um kit ou de uma
     importação. Termina no mapa do site com a primeira tarefa sugerida.
     Etapas podem ser puladas e retomadas pela Configuração.

144. **Área de membros fora da 1.0:** os sites continuam estáticos e
     públicos. Área de membros, login de visitante e conteúdo pago ficam
     para depois da 1.0.

145. **Venda por botão de compra externo:** produtos e ofertas são conteúdo
     (biblioteca compartilhada, item 47) com botão que leva ao checkout
     externo (Hotmart, Kiwify, Asaas, Stripe), clique medido como conversão
     e dados estruturados de produto. Sem carrinho nem pagamento dentro do
     site.

146. **Coleção de eventos com dados estruturados:** data, horário com fuso,
     local ou link e inscrição externa (Luma, Sympla), com listagem, página
     de evento, dados estruturados de evento e arquivo `.ics`. Evento
     passado sai da listagem sozinho, e a página mostra que terminou, com
     301 opcional.

147. **Posts sem comentários:** o site segue estático, sem moderação, spam
     nem dados pessoais. A conversa vai para a comunidade ou para as redes,
     com um CTA no fim do post.

148. **Todos os servidores de prévia ligados:** o `astro dev` de cada site
     fica ligado o tempo todo, para a prévia abrir na hora, ao custo de
     memória. Ajusta o item 103 (que previa subir sob demanda) e o limite de
     `astro dev` simultâneos do item 140, que passa a orientar o tamanho da
     VPS.

149. **Suíte no novo repositório privado `promovaweb/astrofy-studio`:** novo
     submódulo do Hub. O `promovaweb/astrofy` continua público, com o 0.14
     congelado, as skills, os JSON Schemas e o guia. A suíte embute skills
     e schemas pela versão fixada, como o Specsfy CLI faz com o framework.

150. **Servidor de licenças como projeto próprio:** novo repositório privado
     (nome a definir, por exemplo `promovaweb/licensefy`) com o Worker, o D1
     e uma biblioteca de ativação que outros binários do Termfy podem usar.
     Lista própria no ClickUp, ligada aos planos dos alunos. O Astrofy é o
     primeiro cliente.

151. **Nome da suíte: Astrofy Studio.** O produto fechado se chama Astrofy
     Studio, e o repositório privado passa a ser `promovaweb/astrofy-studio`
     (ajusta o item 149). Astrofy segue como o nome do framework aberto
     (skills, schemas, starter kit).

152. **Pacotes de instalações extras:** além das 5 do serial, o aluno compra
     pacotes avulsos (por exemplo +5 instalações), somados ao serial
     enquanto ele for aluno ativo. O preço fica na página de planos, e o
     servidor de licenças libera as vagas ao confirmar o pagamento.

153. **Git e publicação também pelo agente:** além do painel (item 107),
     commit, push, pull request e publicação continuam podendo ser pedidos
     ao agente, como nos itens 84 e 101. Os dois caminhos convivem.

154. **Editor completo de tema Tailwind:** a suíte edita o tema Tailwind 4 do
     site (`@theme` no CSS): cores, tipografia, espaçamento, raios, sombras,
     breakpoints e modo escuro. Fica na visão Tema da área Marca: paleta
     pela roda de cores (módulo `design`) com escalas 50 a 950 e papéis
     (primária, superfície, texto, borda, estados), fontes do Google Fonts
     baixadas e servidas pelo próprio site (LGPD, sem chamada ao Google),
     escala tipográfica, espaçamento, raios, sombras, breakpoints e modo
     escuro. Cada ajuste aparece na hora na prévia do site e numa vitrine de
     componentes, com contraste WCAG conferido. O Salvar grava o `@theme`
     no CSS e o `DESIGN.md`, como alteração na bandeja.

155. **Presets de tema e geração pela marca:** o editor abre com presets
     prontos (os dos kits do starter) e um botão "gerar pela marca", que
     monta o tema a partir do logo, das cores e do tom da área Marca.
     Importa um tema Tailwind ou shadcn colado e exporta o `@theme` para
     copiar.

156. **Editor drag and drop:** na ficha, as seções da página são arrastadas
     para reordenar, duplicar ou remover, e novas seções entram arrastadas
     do seletor de blocos. É um construtor livre: elementos são arrastados
     dentro das seções, e espaços, colunas e posições se ajustam
     livremente. O layout passa a viver em dados, o que revê a separação
     total entre conteúdo e design do item 1.

157. **Seletor de blocos prontos e do próprio site:** uma gaveta com os
     blocos de fábrica do Astrofy (tipos de seção base e dos kits) e os
     blocos do próprio site (`src/content/sections/`), com miniatura,
     busca e filtro por tipo. Escolher um bloco insere a seção com
     conteúdo de exemplo marcado para troca.

158. **Revisão de design e Storybook no padrão do Specsfy:** cada componente
     e bloco do site tem story, e uma tela de revisão em catálogo
     (`specsfy-cli/INTERFACE.md`, tela Storybook) permite selecionar itens
     e aprovar, pedir revisão ou reprovar, com comentário. Pedir revisão
     vira tarefa para o agente; a aprovação é de pessoa, nunca de agente.

159. **Linha do tempo em prints (cápsula do tempo):** cada página guarda a
     sequência das suas capturas (R2, índice no D1) e mostra o progresso
     como uma linha do tempo visual, com reprodução em sequência, filtro por
     aparelho e marca de cada tarefa ou deploy que causou a mudança.

160. **Visualizador de telas do Astro Kit embutido:** o visualizador
     responsivo do Astro Kit ([promovaweb/astrokit](https://github.com/promovaweb/astrokit))
     entra na suíte, com os formatos e dispositivos dele (celulares,
     tablets, notebooks, monitores HD a 4K e tamanhos próprios), telas lado
     a lado e rolagem sincronizada, na ficha e numa visão própria.

161. **Suíte de testes:** a suíte roda e mostra os testes de cada site
     (unidade, componentes, ponta a ponta com Playwright, links, axe,
     regressão visual e desempenho), com histórico no D1, falhas ligadas à
     página e à tarefa, e criação de testes pedida ao agente. O portão de
     qualidade (item 115) usa os mesmos testes.

162. **Área de design de thumbnails:** usa o mesmo sistema de thumbnails da
     Promovaweb (composição única do `ogCard`, skills
     `website-opengraph-thumbnail` e `website-opengraph-card`), com
     modelo por área do site e ajuste por página. A thumbnail é gerada em
     tempo real na tela, enquanto título, área e descrição mudam, e no
     build. Substitui o modelo genérico do item 121.

163. **Editor de JSON-LD:** o agente preenche o JSON-LD de cada página e
     coleção (Organization, WebSite, Article, Product, Event, FAQ,
     BreadcrumbList e outros) e a pessoa seleciona, num editor, quais tipos
     e campos entram em cada página e em cada coleção, com validação pelo
     schema.org e prévia do resultado rico.

164. **Layout em arquivo ao lado do conteúdo:** o texto segue no JSON de
     conteúdo (por idioma) e o layout vai para `<rota>.layout.json`: árvore
     de blocos e elementos, colunas, espaços e posições, só com tokens do
     tema Tailwind (sem pixels soltos) e por ponto de quebra. Tradução, SEO
     e edição de texto não tocam o layout, e o layout serve a todos os
     idiomas. Ganha JSON Schema na fase 1.

165. **Revisão item a item de tudo, inclusive conteúdo:** a tela de revisão,
     com seleção múltipla, cobre componentes e blocos (pelas stories),
     páginas e landings (pelas capturas por aparelho), mudanças de tema,
     layout e cada alteração de texto. Reprovado volta ao estado anterior,
     revisar vira tarefa do agente com o comentário, aprovado libera o
     merge. Nada publica sem aprovação, e o portão de qualidade (item 115)
     exige a revisão concluída. Amplia o item 94.

166. **JSON-LD por regras de coleção e ajuste por página:** cada coleção tem
     uma regra (por exemplo, todo post gera Article e BreadcrumbList, com
     campos ligados ao frontmatter), e cada página pode ligar, desligar ou
     completar tipos no próprio conteúdo (bloco `structuredData`). O
     agente propõe, a pessoa seleciona, e o build monta o JSON-LD final,
     conferido pelo `check`.

167. **Construtor no estilo Elementor:** a referência de uso do construtor
     livre (item 156) é o Elementor: painel de widgets à esquerda para
     arrastar, containers aninhados (linhas e colunas com flex e grid),
     abas Conteúdo, Estilo e Avançado por elemento, edição por ponto de
     quebra, navegador em árvore dos elementos, desfazer e refazer,
     histórico de revisões e estilos globais (o tema do item 154). Tudo
     grava no `<rota>.layout.json` e no conteúdo, sem HTML solto.

168. **Estilo livre como no Elementor:** a aba Estilo aceita qualquer valor
     em qualquer campo (px, hex e outros), sem aviso. Os tokens do tema
     aparecem só como sugestão. Revê a regra do item 164 (só tokens).

169. **Widgets do site por registro de schema de props:** cada componente
     que vira widget declara, num arquivo ao lado, o schema das props (Zod
     ou JSON Schema) com nome, ícone, campos de Conteúdo e Estilo e valores
     de exemplo. O construtor gera o painel do widget a partir dele. O
     agente cria o registro para componentes existentes, e o `check`
     acusa widget sem story.

170. **Construtor para tudo, inclusive `.astro` à mão:** páginas e
     landings em JSON, modelos de coleção (posts, eventos, docs, com o corpo
     em Markdown como widget), cabeçalho e rodapé globais e também páginas
     `.astro` escritas à mão, que são convertidas para layout em dados
     (`<rota>.layout.json` e conteúdo) na primeira edição, pelo agente,
     com captura antes e depois para conferir que nada mudou.

171. **Cápsula do tempo com print diário:** um print por dia de cada página
     alterada, independente de tarefa ou deploy, por aparelho, no R2 com
     índice no D1. A linha do tempo do item 159 mostra esses prints com
     data.

172. **Testes gerados pelas specs e pelo construtor:** cada site vem do
     starter com Vitest e Playwright prontos. A suíte gera os testes do que
     já sabe: toda página carrega sem erro, toda conversão dispara o evento,
     todo formulário chega ao destino, links, axe e regressão visual por
     aparelho. Testes específicos são pedidos ao agente. A área mostra
     resultado por página, histórico e testes instáveis.

173. **Cópia do ogCard como motor de thumbnails:** o `ogCard.mjs` e a
     anatomia das skills (área, rótulo, título, descrição) são copiados para
     o Astrofy como motor, lendo o website sem alterá-lo, e registrados em
     `docs/origens.md`. Cada site tem modelos por área editados no
     construtor (fundo, logo, cores e fontes do tema), ajuste por página e
     prévia em tempo real. O build gera o PNG e as tags Open Graph.

174. **Visualizador do Astro Kit como cópia:** copiado para o Astrofy Studio
     (registro em `docs/origens.md`) e evoluído lá, na ficha e numa visão
     própria, com os aparelhos dele, rolagem sincronizada e as capturas por
     aparelho. O Astro Kit segue como projeto separado.

175. **Catálogo próprio de componentes pela Container API do Astro:** no
     lugar do Storybook, um catálogo no padrão visual do Storybook do
     Specsfy. Cada widget renderiza pelos valores de exemplo do registro
     (item 169), com a Container API do Astro, em variantes, estados e
     aparelhos. Ilhas React aparecem no mesmo catálogo. A revisão do item
     158 usa este catálogo, e "story" no plano passa a significar o exemplo
     do registro.

176. **Uma tarefa por vez por site:** cada site tem um `astro dev` e uma
     branch ativa, a da tarefa em execução. Agentes, painel e construtor
     trabalham nessa branch, e as outras tarefas esperam numa fila por
     site, visível na área Tarefas. Sem tarefa ativa, uma edição no painel
     abre uma tarefa nova com a própria branch. O paralelismo acontece entre
     sites, não dentro de um site. Ajusta os itens 105 e 140 (limite de
     agentes por site passa a ser um) e resolve o ponto em aberto 1.

177. **Chaves cifradas no D1 da suíte:** secrets do Cloudflare não podem ser
     lidos de volta pela API, então as chaves de DataForSEO, Composio,
     PageSpeed, Resend e IA ficam cifradas numa tabela do D1 da suíte, uma
     entrada por site e uma da agência. A chave mestra fica na VPS, fora das
     pastas dos sites, com backup separado orientado pelo assistente de
     primeiro uso (item 143). O painel mostra só se cada chave existe e
     quando foi testada, e todo uso entra na auditoria (item 128). A única
     credencial do Cloudflare de cada dono segue como token no cofre da VPS.
     Substitui o item 33 e resolve o ponto em aberto 2.

178. **Desempenho medido só depois do deploy:** o portão de qualidade (item
     115) não mede desempenho, porque a prévia não tem endereço público. O
     PageSpeed Insights roda nas páginas alteradas logo após cada deploy e
     compara com a medição anterior. Uma queda vira alerta (item 80) e uma
     tarefa de correção sugerida, com a marca do deploy no gráfico (item
     88). Ajusta o item 115 e resolve o ponto em aberto 3.

179. **Sem isolamento entre sites na 1.0:** suíte, sites e agentes rodam com
     o mesmo usuário na VPS. A documentação e o assistente de primeiro uso
     avisam que um agente de um site consegue ler os arquivos dos outros e
     recomendam uma VPS por cliente com dados sensíveis. Usuário Linux ou
     contêiner por site fica para depois da 1.0. Resolve o ponto em aberto
     4.

180. **Só publica o que está na main:** a publicação agendada (item 46)
     considera apenas o conteúdo que já passou pela revisão e pelo merge.
     Na data, a automação dispara o deploy da main, e o build inclui o que
     tiver `publishAt` vencido. Conteúdo ainda numa branch ou sem
     aprovação não é publicado na data: fica de fora e gera alerta para o
     dono e o revisor. Resolve o ponto em aberto 5.

181. **Renderizador Astro e CSS gerado no build:** o componente
     `<AstrofyLayout>`, do `astrofy-starter-kit` aberto, lê o
     `<rota>.layout.json` e o conteúdo e monta os widgets no build, em HTML
     estático, sem JavaScript extra além das ilhas declaradas. Cada estilo
     livre vira uma classe com hash num CSS por página, com os pontos de
     quebra em media queries, deduplicado e minificado. Só o JSON vai para o
     Git, e o site faz o build fora da suíte, sem o construtor. No `astro
     dev` o mesmo renderizador recarrega na hora. Resolve o ponto em aberto
     6.

182. **Aviso no construtor, trava só o grave:** durante a edição, o
     construtor marca no próprio elemento contraste insuficiente e texto
     pequeno demais, sem bloquear. No portão de qualidade, só a violação
     grave do axe (texto ilegível, controle sem nome, imagem sem alt) trava
     o merge; o resto vira aviso na tela de revisão. Ajusta o item 168
     (aviso discreto em vez de nenhum aviso) e resolve o ponto em aberto 7.

183. **Só o construtor, sem ficha separada:** a página abre direto no
     construtor no estilo Elementor. A edição de texto inline (item 74)
     acontece dentro dele, e dados, SEO, JSON-LD, desempenho, capturas,
     cápsula do tempo, histórico, comentários e aprovação viram painéis
     laterais do próprio construtor. Revisor e cliente abrem o mesmo
     construtor em modo de leitura, só com comentários e aprovação. No
     celular (item 92), o modo de leitura mostra a prévia em tela cheia.
     Substitui os itens 58 e 59 e resolve o ponto em aberto 8.

184. **Vocabulário do Elementor:** a suíte usa container, widget e template.
     Container é a caixa de layout (linha, coluna, flex, grid) e pode ser
     aninhado; widget é o elemento arrastável, ligado a um componente
     `.astro` ou React pelo registro de props (item 169); template é um
     conjunto salvo de containers e widgets, de fábrica ou do site, que o
     seletor de blocos (item 157, agora seletor de templates) insere. O
     tipo de seção (item 17) vira um atributo opcional do container (hero,
     preços, FAQ), lido pelo SEO e pelas specs. "Componente" fica só para o
     código. Resolve o ponto em aberto 9.

185. **Bloco `design` da PAGESPEC só com a intenção:** regras do
     `DESIGN.md` seguidas, clima, movimento, referências e o que a revisão
     aprovou. O mapa de containers e widgets sai da spec, porque o
     `<rota>.layout.json` já é a fonte, e painel e `check` leem a estrutura
     direto dele. Substitui o item 7 e resolve o ponto em aberto 10.

186. **Papel por site e construtor por papel:** cada pessoa tem um papel
     em cada site (editora num, cliente em outro), e o dono da suíte é dono
     em todos. No construtor, o editor mexe em texto e mídia; o designer,
     papel novo, em containers, layout, estilo, templates e tema; o
     desenvolvedor em tudo e na área Código; revisor e cliente só leem,
     comentam e aprovam. O cliente recebe só alertas de aprovação, relatório
     e leads, e os alertas técnicos ficam com a equipe. Ajusta os itens 93,
     106 e 142 e resolve o ponto em aberto 11.

187. **Agentes com conta da agência e uso atribuído:** os agentes rodam com
     contas da agência, por chave de API ou assinatura de equipe, nunca com
     a assinatura pessoal de alguém. Cada sessão registra quem pediu, site,
     tarefa, duração e tokens quando houver, e as horas e o custo do item
     117 usam esse registro. O assistente de primeiro uso explica os termos
     de uso de cada fornecedor. Ajusta o item 105 e resolve o ponto em
     aberto 12.

188. **Skills públicas chamam o Studio e tratam a ausência:** as skills
     abertas podem chamar comandos do binário do Studio (`astrofy check` e
     outros). Quando o binário não está instalado, a skill segue sem ele:
     faz o que dá com os JSON Schemas e a leitura do projeto, avisa na
     entrega o que ficou sem conferir e indica o Studio. Não há CLI aberto
     novo, e o Astrofy 0.14 segue congelado. Resolve o ponto em aberto 13.

189. **Só GitHub na 1.0:** PR, checks e avisos de vulnerabilidade pelo `gh` e
     pela API do GitHub, com a conexão conferida no assistente de primeiro
     uso. GitLab, Bitbucket e Gitea ficam para depois da 1.0, por adaptador,
     sem mudar o fluxo. Resolve o ponto em aberto 14.

190. **Composio da agência com conexão do cliente:** a agência tem uma conta
     Composio, com a chave cifrada no D1 da suíte (item 177). Cada site é um
     usuário próprio dentro dessa conta, e o cliente só autoriza o Google
     dele (GA4 e Search Console) por um link enviado pela suíte, sem criar
     conta. Substitui o item 25 e resolve o ponto em aberto 15.

191. **Trava por página:** quem abre a página para editar no construtor pega
     a trava; as outras pessoas veem quem está editando, ficam em modo de
     leitura e podem pedir a vez. Enquanto o agente trabalha numa página, ela
     fica travada para pessoas, e a prévia recarrega a cada gravação dele.
     A trava cai por inatividade, com aviso antes, e todo pedido de vez e
     toda queda entram na auditoria. Resolve o ponto em aberto 17.

192. **Salvar grava no disco, commit no fim da tarefa:** o Salvar do
     construtor só grava os arquivos na branch da tarefa. Cada Salvar vira
     uma revisão no D1 do site (autor, página, resumo, diff por campo e
     captura), que o histórico de revisões do construtor mostra e permite
     restaurar. O commit sai quando a tarefa vai para revisão, com a lista
     das revisões na mensagem; depois disso o histórico segue pelo Git (item
     95). Resolve o ponto em aberto 18.

193. **Widget Loop e campos dinâmicos:** um widget Loop consulta uma
     coleção no build (filtro, ordem, quantidade, paginação) e repete um
     template de cartão desenhado no próprio construtor. Em qualquer widget,
     texto, link ou imagem pode vir de um campo da coleção, nos modelos de
     coleção (item 170). Tudo é resolvido no build, sem JavaScript, e o
     schema do layout (fase 1) ganha a consulta e a ligação de campo.
     Resolve o ponto em aberto 19.

194. **Widget Formulário completo:** campos arrastáveis (texto, e-mail,
     telefone com máscara, seleção, opções, data, consentimento LGPD),
     validação, mensagens, campos condicionais, etapas e redirecionamento.
     Proteção contra spam pelo Cloudflare Turnstile e um campo isca. O envio
     segue os itens 50 e 120 (destino externo e cópia opcional no D1), e o
     evento de conversão é criado sozinho (item 51). O monitoramento (item
     111) testa cada formulário com um envio marcado como teste. Resolve o
     ponto em aberto 20.

195. **Aba Movimento por elemento, com presets:** cada container e widget
     ganha uma aba Movimento ao lado de Conteúdo, Estilo e Avançado: entrada
     ao rolar, hover, rolagem (parallax, fixar), loop (faixas e letreiros) e
     contadores, com duração, atraso e curva. Presets da casa e do tema. A
     saída é CSS e um script pequeno compartilhado, com a versão parada em
     `prefers-reduced-motion` e os loops com pausa. O `check` avisa quando
     uma tela de rolagem fica sem movimento. Resolve o ponto em aberto 21.

196. **Template global por referência:** um template pode ser marcado como
     global. As páginas guardam só a referência, e editar o template muda
     todas, com a lista de páginas afetadas antes de salvar e a revisão
     (item 165) cobrindo cada uma. Desligar o vínculo numa página cria uma
     cópia local. Conteúdo repetido (preços, depoimentos, FAQ) segue na
     biblioteca compartilhada (item 47), lida pelos widgets. Resolve o ponto
     em aberto 22.

197. **Modelos por condição de rota:** cabeçalho, rodapé e modelos de
     página têm condições, como no Theme Builder do Elementor: o site
     inteiro, um prefixo de rota (`/docs/*`), uma coleção, as landings ou
     páginas escolhidas, com exceções. A condição mais específica vence, e o
     construtor mostra qual modelo vale em cada página. As landings usam por
     padrão o cabeçalho reduzido do item 15. Amplia o item 170 e resolve o
     ponto em aberto 23.

198. **IA no elemento, sem tarefa:** no elemento selecionado, o construtor
     reescreve, encurta ou traduz texto com a voz da área Marca, gera um
     container a partir de uma frase, sugere alt de imagem e cria variações
     de título. Roda por chamada direta ao modelo, com a chave da agência
     (item 177), sem abrir terminal, e o resultado entra como alteração
     pendente até o Salvar. Custo e uso entram no registro do item 187.
     Mudanças maiores seguem pelo agente com tarefa (item 60). Resolve o
     ponto em aberto 24.

199. **Vídeo só por incorporação:** sem vídeo próprio na 1.0. O widget
     Vídeo incorpora YouTube e Vimeo com capa leve, que só carrega o player
     no clique, e grava os dados estruturados de vídeo. Upload, conversão e
     entrega de vídeo (R2 ou Cloudflare Stream) ficam para depois da 1.0.
     Resolve o ponto em aberto 25.

200. **Área do cliente abre com pendências e números:** uma tela por site
     com o que espera pelo cliente no topo (aprovações, proposta), depois os
     números do mês (visitas, conversões, leads, posições) e as entregas
     recentes com antes e depois. Abas Aprovações, Relatórios, Leads e
     Propostas e contratos. Com mais de um site, abre na lista deles. Resolve o ponto em aberto 26.

201. **Área do cliente totalmente white label:** domínio, logo,
     cores, nome nos e-mails (item 138), PDF de relatórios e propostas,
     páginas de erro, link mágico e passkey com a marca da agência,
     configurados no assistente de primeiro uso. O cliente não vê Astrofy,
     Astrofy Studio nem Promovaweb em lugar nenhum, nem no código-fonte das
     páginas, nos cabeçalhos HTTP ou nos metadados dos arquivos. Resolve o ponto em aberto 27.

202. **Pedidos do cliente com triagem da equipe:** o cliente abre um pedido
     (texto, página, prints e anexos) ou marca um ponto na prévia. O pedido
     cai numa caixa de entrada da equipe, que aceita, recusa ou pede
     detalhes. Aceito, vira tarefa com estimativa de horas que desconta do
     contrato (item 117) e entra na fila do site (item 176). O cliente
     acompanha o status pela área dele. Nada vai direto ao agente. Resolve o ponto em aberto 28.

203. **Instalação pelo SetupVibe:** o aluno instala o Studio pelo próprio
     SetupVibe ([promovaweb/setupvibe](https://github.com/promovaweb/setupvibe)),
     na TUI ou no modo web dele, onde o Astrofy Studio aparece como um item a
     instalar. O SetupVibe prepara a VPS (item 109), instala o binário, pede e
     ativa o serial, configura o `cloudflared` e o domínio e entrega o
     endereço do assistente de primeiro uso (item 143), que segue no
     navegador. Atualizações do ambiente também passam pelo SetupVibe; as do
     Studio seguem pelo item 135. A instalação é acompanhada
     por aulas da Promovaweb, do contrato da VPS na StayCloud ao primeiro
     acesso, e cada etapa do SetupVibe e do assistente aponta para a aula
     correspondente. Resolve o ponto em aberto 29.

204. **Studio local para aprender:** o mesmo binário roda no computador do
     aluno (Linux, macOS ou Windows com WSL) em modo local, instalado pelo
     SetupVibe, com um site de exemplo e D1 e R2 simulados localmente.
     Construtor, specs, agentes e testes funcionam; Dados, área do cliente,
     Tunnel e deploy ficam desligados, com o aviso do que falta. A instalação
     local não conta entre as 5 do serial (item 132) e pode migrar depois
     para a VPS. Resolve o ponto em aberto 30.

205. **Curso completo à parte:** o aprendizado do fluxo fica num curso
     completo da Promovaweb, fora do produto. O Studio não tem trilha guiada
     nem aulas embutidas; a ajuda de cada tela e o tour por papel (item 131)
     seguem, com links para as aulas do curso quando houver. Como o Studio é
     white label para o cliente (item 201), esses links aparecem só para a
     equipe da agência. Resolve o ponto em aberto 31.

206. **Supervisor com retomada:** o Studio roda como serviço do systemd e
     supervisiona os `astro dev`, o `cloudflared` e os terminais dos agentes,
     reiniciando o que cair com espera crescente. Depois de um reinício, as
     tarefas que estavam com agente voltam para a fila marcadas como
     interrompidas, e as automações atrasadas rodam uma vez (item 22).
     Enquanto a VPS está fora, o cliente vê uma página de manutenção com a
     marca da agência, servida pelo Cloudflare. Toda queda vira alerta (item
     80). Resolve o ponto em aberto 32.

207. **Limpeza automática e painel de recursos:** a área Servidor mostra
     disco, memória e CPU por site (`astro dev`, agentes, builds e
     capturas). Uma automação diária limpa builds antigos, capturas locais já
     enviadas ao R2, logs com mais de 30 dias e o cache de pacotes, e os
     sites compartilham dependências pelo pnpm. Disco ou memória em 80% gera
     alerta com a sugestão de VPS maior (item 140). Resolve o ponto em aberto 33.

208. **Pacote de diagnóstico sob demanda, sem telemetria:** logs estruturados
     por serviço e por site, vistos na área Servidor. O botão "Gerar
     diagnóstico" (e `astrofy doctor --bundle`) monta um arquivo com versões,
     configuração sem segredos, saúde dos serviços e logs recentes, que a
     pessoa revisa e envia ao suporte. Nada sai da VPS sem ação da pessoa,
     além da conferência de licença (item 134). Resolve o ponto em aberto 34.

209. **Skills antes do sistema:** depois dos contratos da fase 1, as skills
     abertas (a orquestradora `astrofy` e cerca de 20 por área, itens 38 e
     39) viram a fase 2, antes do protótipo e de todo o código da suíte. Elas
     escrevem specs, layout e conteúdo nos formatos dos schemas aprovados,
     tratam a ausência do Studio (item 188) e passam por ensaio real em Claude
     Code, Codex, Antigravity e OpenCode. A fase de API e MCP deixa de incluir
     as skills. Escolha do Luiz em 17/12/2026.

Contratos resultantes:

| Contrato | Papel | Ciclo de vida |
| --- | --- | --- |
| SITEPEC | tarefa, com `measurement` opcional | fecha na entrega ou após a medição |
| PAGESPEC | memória da página: intenção, design, SEO | permanente, enquanto a rota existir |
| LANDINGSPEC | página de campanha: núcleo + oferta e conversão | início e fim da campanha |

## Skills

| Origem | Destino |
| --- | --- |
| `designfy` (orquestradora) | absorvida pela rota do `astrofy-setup` e do `astrofy-design` |
| `designfy-*` (10 especialistas) | `astrofy-design-*` |
| `seofy` (orquestradora) | `astrofy-seo` (sem SEOSPEC: estado na página, medição na SITEPEC) |
| `seofy-*` (12 especialistas) | `astrofy-seo-*` |
| `brandfy-*` (o que o site usa) | `astrofy-brand-*` |
| `inboundfy-*` (o que o site usa, item 112) | `astrofy-copy-*` |

Skills do Astrofy que se sobrepõem e serão fundidas com as novas:
`astrofy-design`, `astrofy-design-system`, `astrofy-page-design`,
`astrofy-accessibility`, `astrofy-components`, `astrofy-seo`, `astrofy-geo`,
`astrofy-structured-data`, `astrofy-open-graph`, `astrofy-images`,
`astrofy-internal-links`. O mapa final, skill por skill, sai na fase 2 (item 209).

Todas as skills valem em Claude Code, Codex, Antigravity e OpenCode, com
ensaio real em cada agente. O `skills install` passa a aceitar os quatro.

## Fases

Revistas em 17/12/2026 com a suíte em VPS, o binário com serial, a gestão
de projetos e as cópias do Inboundfy e do Brandfy. Schemas e protótipo vêm
antes do código e passam pela aprovação do Luiz.

| Fase | Entrega | Versão |
| --- | --- | --- |
| 0 | plano aprovado, ClickUp e `overview/` atualizados, stash da integração de 24/11 | |
| 1 | JSON Schemas: núcleo, PAGESPEC, LANDINGSPEC, SITEPEC, tipos de seção, layout (`<rota>.layout.json`), registro de widgets, regras de JSON-LD, conteúdo compartilhado, manifesto de imagens, eventos, `astrofy.toml`, tabelas do D1 da suíte e do D1 do site; exemplos lidos do website; aprovação | |
| 2 | skills abertas (item 209): orquestradora `astrofy` e cerca de 20 por área, escrevendo nos formatos da fase 1, tratando a ausência do Studio, com ensaio real em Claude Code, Codex, Antigravity e OpenCode; aprovação | 0.15.N |
| 3 | protótipo navegável da suíte (item 79): nível da suíte, as quatro etapas do site, construtor com painéis laterais e modo de leitura, área do cliente white label; aprovação | |
| 4 | núcleo: base no Termfy Starter Kit, repositório privado da suíte, comandos do 0.14 portados, `check`, `spec list`, `migrate`, integração Astro que gera sitemap, `llms.txt`, `_redirects` e robots | 1.0.0-dev.N |
| 5 | licença: servidor de licenças no Cloudflare, serial, ativação por VPS, atualização assinada com volta automática, canais estável e beta | 1.0.0-dev.N |
| 6 | servidor: `astrofy server`, instalação pelo SetupVibe, modo local, supervisor com retomada, limpeza e painel de recursos, pacote de diagnóstico, Cloudflare Tunnel, D1 da suíte, login por passkey e link mágico pelo Resend, PIN, papéis, auditoria, assistente de primeiro uso, ajuda e tour | 1.0.0-dev.N |
| 7 | `astrofy-starter-kit` (base, kits, recursos ativáveis, eventos, botão de compra) e `astrofy-example` criado pela suíte | 1.0.0-dev.N |
| 8 | painel do site: construtor no estilo Elementor com layout em dados, renderizador `<AstrofyLayout>`, widgets por registro de props, Loop, Formulário, Vídeo, aba Movimento, templates globais, modelos por condição, trava por página, revisões no D1, IA no elemento, seletor de templates, conversão de `.astro` à mão, editor de tema Tailwind, mapa, edição inline dentro do construtor, editor de Markdown e MDX, histórico pelo Git, idiomas, Biblioteca, Landings, Redirects, criação de página com assistente | 1.0.0-dev.N |
| 9 | trabalho: Tarefas, Agentes em terminais, Código, Git com branch por tarefa e PR (painel e agente), suíte de testes gerados, Automações em calendário, fila e limites técnicos, portão de qualidade, dependências, hospedagem com adaptadores e deploy | 1.0.0-dev.N |
| 10 | módulo `design`, catálogo de componentes pela Container API, revisão item a item, capturas com axe, cápsula do tempo, visualizador do Astro Kit, motor de thumbnails, camada de eventos com consentimento | 1.0.0-dev.N |
| 11 | módulo `seo` com Composio, editor de JSON-LD, área Dados, marcas nos gráficos, sugestões por regras e pelo agente, monitoramento de produção, alertas em quatro canais, caixa de leads | 1.0.0-dev.N |
| 12 | módulo `speed`, perfis de imagem, Open Graph automático, imagens por IA e Unsplash | 1.0.0-dev.N |
| 13 | módulos `brand` e `copy` e área Marca | 1.0.0-dev.N |
| 14 | gestão de projetos: Clientes, propostas com aceite, contratos, horas e orçamento, relatório mensal; área do cliente white label com início, aprovações e pedidos com triagem | 1.0.0-dev.N |
| 15 | importação: sites externos, Astro de outros frameworks e WordPress pela API | 1.0.0-dev.N |
| 16 | API, MCP por HTTP, MCP stdio e webhooks; ensaio das skills contra o Studio real | 1.0.0-dev.N |
| 17 | `astrofy-example` de ponta a ponta numa VPS real, inclusive `migrate`, `import` e um aluno de teste com serial | 1.0.0-rc.N |
| 18 | README, CONTRIBUTING, ebook, `origens.md`, documentação no `astrofy-example`, release | 1.0.0 |

Cada fase abre uma spec em `specs/` e uma tarefa na lista `astrofy` do
ClickUp.

## Escolhas revistas

Escolhas posteriores substituíram ou ajustaram estas. O texto original fica
nos itens para o histórico; vale a escolha da direita.

| Item | Ficou | Vale |
| --- | --- | --- |
| 20 | D1 por site na conta do dono | mantido, mais o D1 da suíte (129) |
| 21 | painel local, pela Tailscale | servidor na VPS (103), Cloudflare Tunnel (119) |
| 22 | automações locais com o serviço ligado | rodam no servidor da VPS (103) |
| 25 | Composio na conta de cada dono | conta da agência, conexão do cliente (190) |
| 33 | chaves como secrets lidos do Cloudflare | chaves cifradas no D1 da suíte, chave mestra na VPS (177) |
| 41 | o painel nunca commita | Git com branch por tarefa e PR (107) |
| 52 | prévia só no painel local | prévia só no painel, agora na VPS (108) |
| 57 | sete áreas | quatro etapas do site e o nível da suíte (123) |
| 81 | PIN abre o painel | login por passkey e link mágico; o PIN desbloqueia a sessão (104) |
| 82 | um `astrofy serve` por máquina | um servidor por VPS (103) |
| 84, 101 | commit pedido ao agente | commit, push e PR pelo painel (107) e também pelo agente (153) |
| 103 | proxy com HTTPS e `astro dev` sob demanda | Tunnel (119) e todos os `astro dev` ligados (148) |
| 109 | SetupVibe instala o proxy | SetupVibe instala o `cloudflared` (119) |
| Perguntas, 1 | módulo `seo` público sob AGPL | suíte fechada (133) |
| 1, 6, 7 | conteúdo sem nada visual; seção ligada ao componente no `.astro` | construtor livre com layout em dados (156); bloco `design` só com a intenção (185) |
| 164 | layout só com tokens do tema | estilo livre, tokens como sugestão (168) |
| 58, 59 | ficha com prévia e lateral | só o construtor, com painéis laterais (183) |
| 17, 157 | tipos de seção e blocos | container com tipo opcional, widget e template (184) |
| 93, 142 | papéis únicos; alertas iguais para todos | papel por site, construtor por papel, cliente sem alertas técnicos (186) |
| 168 | estilo livre sem aviso | aviso no construtor, trava só o grave (182) |
| 115 | PageSpeed antes do merge | desempenho medido depois do deploy (178) |
| 105, 140 | agentes em paralelo por site | uma tarefa por vez por site, fila (176) |
| fases | skills na fase de API e MCP, depois do sistema | skills na fase 2, logo depois dos contratos (209) |

## Pontos em aberto

Revisão do plano inteiro em 17/12/2026, depois do item 175. Cada ponto vira
um item numerado quando for decidido. Os pontos 1 a 16 viraram os itens 176
a 190; os pontos 17 a 25 vêm da segunda revisão, focada no construtor, e viraram
os itens 191 a 199; os pontos 26 em diante cobrem área do cliente, primeiro
uso do aluno e operação da suíte.

1. **Prévia e branches:** resolvido pelo item 176.
2. **Secrets ilegíveis:** resolvido pelo item 177.
3. **PageSpeed sem URL pública:** resolvido pelo item 178.
4. **Isolamento entre sites na VPS:** resolvido pelo item 179.
5. **Publicação agendada com aprovação e PR:** resolvido pelo item 180.
6. **Como o layout em dados vira página:** resolvido pelo item 181.
7. **Estilo livre e portão de qualidade:** resolvido pelo item 182.
8. **Dois editores na ficha:** resolvido pelo item 183.
9. **Vocabulário:** resolvido pelo item 184.
10. **Bloco `design` da PAGESPEC:** resolvido pelo item 185.
11. **Papéis por site ou por suíte:** resolvido pelo item 186.
12. **Contas dos agentes:** resolvido pelo item 187.
13. **Skills abertas sem binário aberto:** resolvido pelo item 188.
14. **Só GitHub:** resolvido pelo item 189.
15. **Composio na conta do dono do site:** resolvido pelo item 190.
16. **Ajustes de texto sem escolha:** aplicados nos itens 29, 54 e 154.
17. **Pessoa e agente na mesma página:** resolvido pelo item 191.
18. **Granularidade do Git no construtor:** resolvido pelo item 192.
19. **Widgets dinâmicos:** resolvido pelo item 193.
20. **Formulários no construtor:** resolvido pelo item 194.
21. **Movimento no construtor:** resolvido pelo item 195.
22. **Widgets e templates globais:** resolvido pelo item 196.
23. **Cabeçalho, rodapé e modelos por condição:** resolvido pelo item 197.
24. **IA dentro do construtor:** resolvido pelo item 198.
25. **Vídeo:** resolvido pelo item 199.
26. **Área do cliente, entrada:** resolvido pelo item 200.
27. **Área do cliente, marca:** resolvido pelo item 201.
28. **Área do cliente, pedidos:** resolvido pelo item 202.
29. **Primeiro uso, instalação:** resolvido pelo item 203.
30. **Primeiro uso, sem VPS:** resolvido pelo item 204.
31. **Primeiro uso, aprendizado:** resolvido pelo item 205.
32. **Operação, quedas e reinício:** resolvido pelo item 206.
33. **Operação, disco e memória:** resolvido pelo item 207.
34. **Operação, diagnóstico e suporte:** resolvido pelo item 208.

## Perguntas respondidas (16/12/2026)

1. **Licença (substituída pelo item 133):** o módulo `astrofy seo` entra no Astrofy público, sob AGPL,
   inclusive o cliente do DataForSEO (a chave de cada pessoa fica no cofre
   local). O Seofy original continua privado.
2. **Web apps:** entram os componentes do Designfy que também aparecem em
   site (tabelas de preço, abas, acordeões, formulários). A skill
   `designfy-webapps` e os painéis ficam de fora.
3. **Projetos 0.14:** `astrofy migrate` converte `.sitespec/` em
   `specs/tasks/`, `VIEWSPEC.md` em `DESIGN.md`, `viewspec/` em PAGESPEC e
   `designfy.json` em `astrofy.toml`, com `--dry-run` e relatório. O
   primeiro caso é o site de teste `astrofy-example` (itens 34 e 37).
4. **SEO do Hub:** a escolha de 16/12/2026 foi migrar o website para o
   `astrofy seo`, mas a migração fica suspensa pelo item 34 até ordem
   explícita depois do 1.0. Não há histórico local do Seofy para importar
   (modo de sessão). O Seofy fica para sites que não são Astro.
5. **ClickUp:** lista `astrofy` nova no espaço Promovaweb, com MCP
   `astrofy` do ClickUpfy e uma tarefa por fase.
