# Banco D1 do site, fronteira de dados e segredos

O Astrofy 1.0 separa rigorosamente o que define o site do que nasce durante a
operação, além de separar os bancos por responsabilidade e propriedade.

## Dois bancos D1 e um bucket R2

| Recurso | Conta Cloudflare | O que armazena |
| --- | --- | --- |
| Git do site | Agência (GitHub) | Specs, conteúdo JSON, layout, `DESIGN.md`, `brand/`, `events.json`, `astrofy.toml` |
| D1 da suíte | Agência | Clientes, pessoas, papéis, propostas, contratos, horas, trilha de auditoria e chaves cifradas |
| D1 do site | Dono do site | Chamadas brutas, métricas, índice de capturas, axe, automações, revisões, aprovações, comentários, leads, pedidos do cliente, sugestões, marcas nos gráficos, alertas, testes e relatórios |
| R2 do site | Dono do site | Originais de mídia, capturas (PNG, HTML e DOM), anexos de pedidos e relatórios PDF/HTML |

Mesmo quando o site é hospedado fora do Cloudflare, o D1 e o R2 do dono são
exigidos para o painel, histórico, capturas e automações funcionarem. Sem eles,
specs, conteúdo e `check` seguem operando pelo Git.

## Tabelas do D1 do site

O manifesto canônico fica em `contracts/d1/site.tables.json` (validado por
`d1-site.schema.json`, com SQL gerado em `contracts/d1/site.sql`). Ele define
15 tabelas, em ordem compatível com chaves estrangeiras:

| Tabela | Papel operacional |
| --- | --- |
| `integration_calls` | Respostas brutas de DataForSEO, PageSpeed, GA4, Search Console, Unsplash e IA, com `status_code`, `cost_usd` e `payload_json` para reprocessamento |
| `metrics` | Série histórica extraída por `metric_date`, `route`, `query`, `device`, `source`, `metric_name` e `metric_value` |
| `captures` | Índice das capturas no R2 (`png_r2_key`, `html_r2_key`, `dom_r2_key`), aparelho, tipo (`before`, `after`, `daily`, `preview`, `import`) e contagens do axe |
| `axe_violations` | Violações detalhadas do axe-core ligadas a `captures.id` com gravidade (`critical`, `serious`, `moderate`, `minor`) |
| `automation_runs` | Execuções das automações do `astrofy.toml`, origem (`schedule`, `manual`, `catchup`, `deploy`), `delayed_seconds` e resultado |
| `builder_revisions` | Gravações de cada clique em Salvar no construtor, com `diff_json` e `committed_sha` após o commit |
| `reviews` | Aprovações humanas item a item (`page`, `landing`, `widget-story`, `theme`, `layout`, `content`), nunca feitas por agente |
| `comments` | Comentários presos a um `node_id` na prévia com aparelho, captura e possível conversão em SITEPEC |
| `leads` | Caixa de leads opcional gravada pelo Worker do site, com consentimento LGPD, `is_test` e `expires_at` |
| `client_requests` | Pedidos abertos pelo cliente na área dele, sujeitos à triagem da equipe antes de virar SITEPEC |
| `suggestions` | Fila de sugestões geradas por regras fixas (`rule`) ou pelo agente de análise semanal (`agent`) |
| `chart_annotations` | Marcas verticais nos gráficos e na cápsula do tempo (`deploy`, `task`, `landing`, `import`, `manual`) |
| `alerts` | Alertas com gravidade (`info`, `warning`, `critical`), público (`team` ou `all`) e canais entregues |
| `test_runs` | Histórico das execuções da suíte de testes e do portão de qualidade (`unit`, `component`, `e2e`, `links`, `axe`, `visual-regression`, `pagespeed`, `quality-gate`) |
| `monthly_reports` | Índice dos relatórios mensais em PDF e HTML gravados no R2 com `share_token_hash` |

### Fronteira Git x D1

O schema `d1-site.schema.json` recusa nomes de tabela que representem specs,
conteúdo, layout ou guia de design (`pagespec`, `landingspec`, `sitepec`,
`content`, `layout`, `design_md`, `shared_contents`, `templates`, `widgets`).
Nunca armazene a fonte da verdade de uma página ou tarefa no D1. As specs
guardam apenas resumos consolidados (`qualityGate` e `measurement.result`),
enquanto séries diárias e logs permanecem no D1.

## Segredos e credenciais

Secrets do Cloudflare Workers não podem ser lidos de volta pela API. Por isso,
no Astrofy 1.0:

- `astrofy.toml` guarda apenas liga/desliga e identificadores públicos
  (`d1Database`, `d1DatabaseId`, `r2Bucket`, `locationCode`, `siteUserId`,
  `ga4PropertyId`, `searchConsoleSiteUrl`, `measurementId`, `siteKey`). Qualquer
  campo de segredo é recusado pelo schema.
- As chaves de DataForSEO, Composio, PageSpeed Insights, Resend, Turnstile e IA
  ficam cifradas no D1 da suíte (uma entrada por site e uma da agência).
- A chave mestra de cifragem fica na VPS, fora das pastas dos sites, com backup
  separado orientado na configuração inicial.
- A credencial Cloudflare da conta do dono do site fica como token no cofre da
  VPS (ou login do `cf`).
- O painel mostra apenas se cada chave existe e quando foi testada; nunca exibe
  o valor nem despeja credenciais em logs, specs ou relatórios. Todo uso de
  chave entra na trilha de auditoria do D1 da suíte.

## Backup e restauração pelo Time Travel

O Astrofy não implementa backup paralelo do D1. A recuperação usa o Time Travel
nativo do Cloudflare D1:

- Plano Workers Paid: até 30 dias de pontos de restauração (recomendado).
- Plano gratuito: até 7 dias.

Ao documentar operação de banco ou recuperação de incidente, registre o
timestamp exato anterior à alteração indesejada e siga o procedimento de
restauração do Time Travel da conta do dono, conferindo a integridade das
tabelas após o retorno.
