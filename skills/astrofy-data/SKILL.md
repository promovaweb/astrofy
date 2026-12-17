---
name: astrofy-data
description: Opera o banco Cloudflare D1 do site, chamadas brutas e métricas extraídas, integrações de dados (DataForSEO, Search Console e GA4 via Composio), capturas no R2 com índice no D1, catálogo de eventos e consentimento LGPD (src/content/events.json), caixa de leads com retenção, monitoramento de produção com alertas e a medição de efeito na SITEPEC (bloco measurement). Use ao configurar eventos e consentimento, planejar coletas, registrar medições antes e depois ou consultar e auditar dados operacionais de um site Astro com Astrofy.
---

# Astrofy data

Dona da camada de dados, medição, eventos, consentimento LGPD, leads, capturas
e monitoramento de produção no Astrofy 1.0. Toda a operação respeita a
fronteira entre Git (o que descreve o site) e Cloudflare D1 e R2 (o que nasce
com o tempo), sem jamais gravar segredos em arquivos do repositório.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| D1 do site, fronteira Git x D1, segredos e Time Travel | [references/d1-e-fronteira-dados.md](references/d1-e-fronteira-dados.md) |
| DataForSEO, Composio (GA4 e Search Console), chamadas brutas e métricas | [references/integracoes-e-metricas.md](references/integracoes-e-metricas.md) |
| Catálogo de eventos (`events.json`), consentimento LGPD e caixa de leads | [references/eventos-consentimento-e-leads.md](references/eventos-consentimento-e-leads.md) |
| Capturas no R2, monitoramento de produção, alertas e `measurement` da SITEPEC | [references/capturas-monitoramento-e-medicao.md](references/capturas-monitoramento-e-medicao.md) |

Modelos validados em `assets/`:

- [events-catalogo-exemplo.json](assets/events-catalogo-exemplo.json) (`events`)
- [sitepec-medicao-exemplo.json](assets/sitepec-medicao-exemplo.json) (`sitepec`)

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes de
   gravar qualquer arquivo. Com o Studio, valide com `astrofy check`. Sem ele,
   valide `src/content/events.json`, `astrofy.toml` e `specs/tasks/*.json` com
   `../astrofy/scripts/validar-contrato.mjs`.
2. **Fronteira Git x D1.** Specs, conteúdo JSON, layout, `DESIGN.md`,
   `src/content/events.json` e `astrofy.toml` vivem no Git. O D1 do site guarda
   apenas o que é gerado com o tempo (chamadas brutas, métricas, índice de
   capturas, violações de axe, leads, revisões, aprovações, alertas, testes e
   execuções). O D1 nunca vira fonte de uma spec.
3. **Zero segredos em arquivo.** `astrofy.toml`, specs e código nunca recebem
   chaves de API, senhas, tokens ou webhooks. Chaves de DataForSEO, Composio,
   PageSpeed, Resend, Turnstile e IA ficam cifradas no D1 da suíte, com a chave
   mestra fora das pastas dos sites na VPS; o token Cloudflare do dono fica no
   cofre da VPS.
4. **Opt-in LGPD obrigatório.** Em `src/content/events.json`, `necessary` é
   `granted` e não dispara eventos ao GA4; `analytics` e `marketing` começam em
   `denied`. Todo evento exige `waitForConsent: true` e todo parâmetro declara
   `personalData: false`.
5. **Medição sem A/B na 1.0.** Experimentos de página, landing ou SEO são
   medidos como antes e depois por período no bloco `measurement` da SITEPEC,
   sem divisão de tráfego. A tarefa só fecha em `done` após `status: "measured"`
   com `result` preenchido.
6. **Custo transparente e confirmação em produção.** Chamadas pagas ao
   DataForSEO exigem escolha explícita entre sandbox e produção; o custo de
   cada chamada é registrado em `integration_calls.cost_usd`, sem teto
   automático no Astrofy.

## Passos

### 1. Conferir o Studio e mapear o escopo de dados

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml` para verificar
`cloudflare.d1Database`, `cloudflare.r2Bucket`, `preferences.leadRetentionDays`,
`integrations` (DataForSEO, PageSpeed, Composio, GA4, Turnstile) e
`automations`.

### 2. Estruturar eventos, consentimento e leads

Quando o pedido envolver medição de ações do visitante ou formulários, siga
[references/eventos-consentimento-e-leads.md](references/eventos-consentimento-e-leads.md):

- Crie ou atualize `src/content/events.json` seguindo `events.schema.json`.
- Confira que toda conversão declarada em LANDINGSPEC e todo formulário nos
  layouts possui evento correspondente no catálogo.
- Quando houver cópia opcional de leads no D1, valide o registro de
  consentimento LGPD, o campo `is_test`, o reenvio por webhook e o prazo em
  `preferences.leadRetentionDays`.

### 3. Planejar coletas, integrações e monitoramento

Quando o pedido envolver DataForSEO, Search Console, GA4 ou monitoramento de
produção, siga [references/integracoes-e-metricas.md](references/integracoes-e-metricas.md)
e [references/capturas-monitoramento-e-medicao.md](references/capturas-monitoramento-e-medicao.md):

- Congele parâmetros de consulta (termo, localização, idioma, mecanismo,
  dispositivo e profundidade) e preserve respostas brutas em
  `integration_calls` antes de extrair séries em `metrics`.
- Configure automações de coleta e monitoramento em `astrofy.toml` e confira a
  entrega de alertas com `audience` correta (`team` para alertas técnicos,
  `all` para alertas visíveis ao cliente).

### 4. Conduzir capturas e medição na SITEPEC

- Para comparações visuais e de HTML/DOM antes e depois, siga o fluxo de
  capturas no R2 com índice em `captures` e `axe_violations` no D1.
- Para experimentos e mudanças medidas, preencha o bloco `measurement` da
  SITEPEC (`status`, `metric`, `baseline`, `window`, `expectedEffect` e, ao
  encerrar a janela, `result`) e registre marcos relevantes em
  `chart_annotations`.

### 5. Validar contratos e conferências cruzadas

- Com o Studio: rode `astrofy check` e consulte os comandos de dados listados
  em `astrofy --help`.
- Sem o Studio: valide `src/content/events.json`, `astrofy.toml` e
  `specs/tasks/*.json` com `../astrofy/scripts/validar-contrato.mjs`, confira
  cruzamentos entre eventos, LANDINGSPECs e layouts, e liste na saída o que
  depende do D1, do R2 ou de credenciais na VPS.

## Saída

O relato traz: a linha do Studio, os arquivos de contrato alterados
(`src/content/events.json`, `astrofy.toml`, SITEPEC), o resumo das integrações
e tabelas do D1 envolvidas, os parâmetros de coleta ou medição (`baseline`,
`window`, `result`), o resultado das validações e o que ficou sem conferir
(como consultas reais ao D1, upload ao R2 ou chamadas autenticadas a
fornecedores).
