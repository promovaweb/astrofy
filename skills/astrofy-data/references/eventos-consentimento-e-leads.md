# Catálogo de eventos, consentimento LGPD e caixa de leads

O site Astro no Astrofy 1.0 declara todos os eventos de medição e as regras de
consentimento em `src/content/events.json`, validado por `events.schema.json`.
Dados pessoais nunca entram nos eventos: quando o site precisa guardar leads,
eles vão para o destino externo e, opcionalmente, para a tabela `leads` do D1.

## Estrutura de `src/content/events.json`

Campos obrigatórios na raiz:

- `contractVersion`: versão do contrato (`1.0.0`).
- `ga4`: destino de envio (`via: "gtag"` com id `G-...` ou `via: "gtm"` com id
  `GTM-...`, além de `consentMode` booleano). O id é público e não é segredo.
- `consent`: configuração do banner LGPD:
  - `policyRoute`: rota da política de privacidade (por exemplo `/privacidade/`).
  - `renewAfterDays`: dias até pedir nova confirmação (1 a 730).
  - `categories`: sempre com as três chaves:
    - `necessary`: `default: "granted"`; cobre funcionamento essencial (tema,
      escolha de consentimento) e não envia eventos ao GA4.
    - `analytics`: `default: "denied"` (opt-in obrigatório).
    - `marketing`: `default: "denied"` (opt-in obrigatório).
- `events`: lista não vazia de eventos com nomes únicos.

### Regras de cada evento

- `name`: `snake_case` com até 40 caracteres (mesmo padrão de
  `conversion.eventName` na LANDINGSPEC e no widget de formulário).
- `trigger`: um dos cinco gatilhos aceitos pelo contrato:
  - `form-submit`: envio confirmado de formulário cujo `conversion.eventName`
    bate com o nome do evento.
  - `outbound-click`: clique externo em lista de `hosts` (domínio sem protocolo).
  - `click`: clique interno identificado por atributo `data-`
    (`[data-evento="..."]`), nunca por classe CSS de estilo.
  - `scroll-depth`: lista de `thresholds` inteiros de 1 a 100.
  - `video-progress`: lista de `thresholds` inteiros de 0 a 100 para o widget
    de vídeo.
- `params`: até 25 parâmetros por evento. Nomes em `snake_case` (até 40
  caracteres, sem prefixos reservados `ga_`, `google_` ou `firebase_`). Todo
  parâmetro exige `personalData: false` e informa `type` (`string`, `number`,
  `integer` ou `boolean`), `required` e `source` (`route`, `link-url`,
  `link-host`, `form-id`, `campaign`, `percent`, `element` ou `fixed`).
- `destinations`: na linha 1.0, `["ga4"]`.
- `consent`: `category` (`analytics` ou `marketing`) e `waitForConsent: true`
  obrigatório. Sem aceite da categoria, o evento é retido e descartado na
  recusa.
- `conversion`: `true` quando representa conversão declarada em spec.

### Conferências cruzadas obrigatórias

Mesmo sem o Studio, confira lendo o projeto:

1. Todo `conversion.eventName` de qualquer LANDINGSPEC existe em
   `src/content/events.json` com `conversion: true`.
2. Todo widget de formulário nos arquivos `*.layout.json` aponta para um evento
   existente com `trigger.action: "form-submit"`.
3. `consent.policyRoute` corresponde a uma rota real do site.
4. `ga4.via` e `ga4.id` batem com `[integrations.ga4]` no `astrofy.toml`.
5. Nenhum nome de evento ou parâmetro se repete.

## Formulários e caixa de leads no D1

Por padrão, formulários enviam direto para o destino externo declarado na spec
(ferramenta de eventos, CRM, n8n ou webhook), e o site mede o envio sem reter o
lead. Quando o site ativa a caixa de leads opcional no D1 do dono (tabela
`leads`):

- Um Worker do site grava uma cópia no D1 junto ao envio externo, registrando
  `route`, `form_id`, `event_name`, UTMs (`utm_campaign`, `utm_source`,
  `utm_medium`), `payload_json` e `external_status`.
- **Consentimento LGPD:** exige `consent_granted = 1` e `consent_recorded_at`
  em ISO 8601.
- **Anti-spam:** formulários combinam Cloudflare Turnstile (`integrations.turnstile.siteKey`
  público no `astrofy.toml`, chave secreta cifrada no D1 da suíte) e campo isca.
- **Envios de teste do monitoramento:** o monitoramento periódico testa o
  destino dos formulários marcando `is_test = 1`, para não poluir relatórios de
  conversão nem alertas de lead real.
- **Retenção configurável:** `preferences.leadRetentionDays` no `astrofy.toml`
  (padrão 180 dias na definição da tabela) calcula `expires_at` na gravação; a
  limpeza descarta registros vencidos automaticamente.
- **Operação:** leads podem ser filtrados por rota e campanha, exportados em
  CSV (ação registrada na trilha de auditoria) e reenviados por webhook
  (`webhook_sent_at`).
