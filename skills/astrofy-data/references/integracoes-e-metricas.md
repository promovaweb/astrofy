# Integrações de dados, chamadas brutas e métricas

Todas as integrações de medição do Astrofy 1.0 seguem o mesmo fluxo em duas
camadas no D1 do site: primeiro gravam a resposta completa do fornecedor em
`integration_calls` e depois extraem os números normalizados para `metrics`.

## Fluxo bruto para métrica

1. **Chamada bruta (`integration_calls`):** registra `source`, `endpoint`,
   `request_hash` (hash apenas dos parâmetros públicos, sem credenciais),
   `status_code`, `cost_usd`, `payload_json`, `duration_ms` e `called_at`.
2. **Extração (`metrics`):** grava cada ponto com `call_id`, `metric_date`
   (`AAAA-MM-DD`), `route` (nulo quando a métrica é do site inteiro), `query`,
   `device` (`desktop`, `tablet`, `mobile` ou nulo), `source`, `metric_name`,
   `metric_value` e `unit`.

Preservar `payload_json` permite reprocessar extrações futuras sem pagar de novo
pela consulta ao fornecedor.

## DataForSEO

Configuração pública em `astrofy.toml`:

```toml
[integrations.dataforseo]
enabled = true
locationCode = 2076
languageCode = "pt"
```

A credencial (`API Login` e `API Password` gerada no painel do fornecedor, que
não é a senha da conta e cujo login não aceita dois-pontos) fica cifrada no D1
da suíte e usa autenticação HTTP Basic. O teste de validação consulta
`GET /v3/appendix/user_data` sem cobrança e só confirma a credencial quando o
fornecedor devolve `status_code` `20000`.

### Disciplina de consulta e séries

- **Escolha de modo:** defina se a consulta precisa de resposta imediata
  (`Live`) ou tarefa assíncrona (`Standard`, recolhendo o resultado com
  `task_get`).
- **Sandbox antes de produção:** use sandbox para validar formato de entrada e
  saída. Toda consulta paga em produção exige confirmação explícita da pessoa
  antes do envio.
- **Em caso de falha após envio:** consulte as tarefas já recebidas no painel
  do fornecedor antes de reenviar, para evitar cobrança duplicada.
- **Custo só registrado:** o Astrofy grava `cost_usd` em `integration_calls` e
  exibe o acumulado no painel, sem impor teto automático; o controle de
  orçamento fica na conta do fornecedor.
- **Parâmetros congelados em séries:** ao agendar monitoramento de buscas
  (`kind = "seo-collect"` em `automations`), mantenha fixos termo, localização
  (`locationCode`), idioma (`languageCode`), mecanismo, dispositivo e
  profundidade. Calcule o volume esperado de chamadas por dia antes de ativar e
  pause a automação ao fim do período.
- **Dado censurado:** quando a URL do site não aparece dentro da profundidade
  consultada (por exemplo, top 10 ou top 100), trate como ausência naquela
  profundidade, nunca como posição zero nem como remoção do índice.

## Google Analytics 4 e Search Console via Composio

No Astrofy 1.0, a agência mantém uma única conta Composio (com a chave cifrada
no D1 da suíte). Cada site recebe um identificador de usuário próprio dentro
dessa conta, e o dono do site autoriza o Google dele por um link enviado pela
suíte, sem criar conta no Composio.

Configuração pública em `astrofy.toml`:

```toml
[integrations.composio]
enabled = true
siteUserId = "site-exemplo"
ga4PropertyId = "123456789"
searchConsoleSiteUrl = "sc-domain:exemplo.com"
```

- **Search Console:** fornece cliques (`clicks`), impressões (`impressions`),
  CTR e posição média por data, rota, consulta e aparelho. Serve como fonte
  canônica para confirmar indexação e medir efeitos orgânicos em `measurement`.
- **GA4:** fornece sessões (`sessions`), usuários e conversões (`conversions`)
  por rota e campanha, alimentados pelos eventos declarados em
  `src/content/events.json` somente após o consentimento LGPD.

## PageSpeed Insights e outras fontes

- **PageSpeed Insights (`integrations.pagespeed`):** usa `strategy` (`mobile`,
  `desktop` ou `both`) e grava LCP, INP, CLS e pontuação em `metrics` com
  `source = 'pagespeed'`. Pela regra do Astrofy 1.0, roda sempre depois do
  deploy em produção, nunca no portão pré-merge (detalhado em `astrofy-quality`
  e `astrofy-performance`).
- **Unsplash e geração de imagens por IA:** quando ativadas em `astrofy.toml`,
  também registram chamadas e custos em `integration_calls`, mantendo o
  controle financeiro centralizado no D1 do site.

## Uso sem o Studio

Sem o binário do Studio instalado:

- Valide as seções `[integrations.*]` e `[[automations]]` do `astrofy.toml` com
  `../astrofy/scripts/validar-contrato.mjs`.
- Confira que nenhum campo de segredo entrou no TOML.
- Deixe registrado em "Sem conferir" que as conexões reais ao D1, Composio e
  DataForSEO não foram executadas.
