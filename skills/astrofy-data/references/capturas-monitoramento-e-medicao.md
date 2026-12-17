# Capturas no R2, monitoramento de produção e medição da SITEPEC

Esta referência cobre as três rotinas contínuas que alimentam o D1 do site e
fecham o ciclo de verificação após o trabalho em páginas e tarefas.

## Capturas no R2 e índice no D1

Capturas do Playwright são gravadas no bucket R2 do dono (PNG, HTML de origem e
resumo de DOM) e indexadas na tabela `captures` do D1 do site, acompanhadas das
violações do axe-core em `axe_violations`.

### Tipos de captura (`captures.kind`)

| Tipo | Quando ocorre | Uso principal |
| --- | --- | --- |
| `before` | Antes de alterar uma rota numa SITEPEC | Linha de base visual, de HTML/DOM e de acessibilidade |
| `after` | Depois da alteração na branch da tarefa | Comparação lado a lado e portão de qualidade |
| `daily` | Print diário de páginas alteradas | Cápsula do tempo por aparelho |
| `preview` | Revisão no construtor ou comentário preso a nó | Registro visual do estado comentado |
| `import` | Rastreamento de site externo na importação | Conferência visual entre site antigo e página convertida |

### Disciplina de comparação antes e depois

1. Capture sempre nos aparelhos acordados (`desktop`, `tablet`, `mobile`), no
   mesmo idioma (`locale`) e no mesmo tema.
2. Compare título, `H1`, links principais, status HTTP, cadeia de redirects,
   diretivas `robots`, resumo de DOM e contagens de `axe_violations` (`critical`,
   `serious`, `moderate`, `minor`).
3. Associe as capturas `before` e `after` ao `task_id` da SITEPEC e, quando
   houver publicação, ao `deploy_id`.
4. Campos que não existem em uma das capturas devem ser registrados como
   ausentes, sem inferir equivalência.

## Monitoramento de produção e alertas

As automações do servidor da suíte monitoram o site em produção e gravam cada
execução em `automation_runs`:

- **Disponibilidade (`uptime-check`):** confere o ar a cada 5 minutos e grava
  pontos em `metrics` (`source = 'uptime'`).
- **Varredura de links (`link-scan`):** confere semanalmente links internos e
  externos quebrados.
- **Certificado, domínio e deploy:** verifica validade do certificado TLS, do
  domínio e se a produção corresponde ao último deploy publicado.
- **Teste de formulários:** envia submissão marcada com `is_test = 1` para
  conferir se o destino externo e a caixa de leads respondem.
- **Recuperação após reinício:** quando a VPS reinicia, automações atrasadas
  rodam uma vez com `trigger_source = 'catchup'` e `delayed_seconds` registrado;
  fins de campanha de landing são sempre aplicados.

### Alertas (`alerts`)

Quedas de posição ou PageSpeed, landing vencendo, falha de automação, violação
grave de axe, indisponibilidade e pendência de aprovação viram registros em
`alerts`:

- `severity`: `info`, `warning` ou `critical`.
- `audience`:
  - `team`: alertas técnicos (uptime, falha de automação, queda de PageSpeed,
    axe grave, vulnerabilidade) visíveis apenas para a equipe.
  - `all`: alertas de aprovação pendente, relatório mensal e leads, também
    visíveis na área do cliente.
- `channels_sent_json`: registra por quais canais o alerta saiu (`panel`, `os`,
  `browser`, `discord`).

## Medição na SITEPEC (`measurement`)

No Astrofy 1.0 não existe SEOSPEC e não há teste A/B com divisão de tráfego.
Mudanças com efeito esperado em busca, tráfego, conversão ou desempenho usam o
bloco opcional `measurement` da SITEPEC (`sitepec.schema.json`):

1. **Antes da entrega (`status: "planned"`):**
   - `metric`: `name`, `source` (`gsc`, `ga4`, `dataforseo`, `pagespeed`,
     `events` ou `other`) e `unit`.
   - `baseline`: `start`, `end` (ISO 8601 com fuso) e `value` consolidado lido
     do D1 do site antes da mudança.
   - `window`: `start`, `end` e `durationDays` previstos após a entrada no ar.
   - `expectedEffect`: frase curta e verificável do efeito esperado.
   - O campo `result` fica proibido enquanto `status` não for `measured`.
2. **Após o deploy (`status: "collecting"`):**
   - A tarefa passa para `status: "measuring"` na raiz da SITEPEC.
   - Um marco é gravado em `chart_annotations` (`kind: "deploy"` ou `"task"`)
     para marcar a data da troca nos gráficos.
   - O aceite técnico do merge pode estar concluído enquanto a janela de
     medição segue aberta.
3. **Fim da janela (`status: "measured"`):**
   - Consolide a série do D1 do site para o intervalo de `window`.
   - Preencha `result` (`measuredAt`, `value`, `effect`: `positive`, `neutral`
     ou `negative`, e `summary` com os números principais).
   - Só então feche a SITEPEC em `status: "done"` com `completedAt`.

Para landings, o bloco `experiments` da LANDINGSPEC aponta `taskId` para a
SITEPEC que conduz o `measurement`, preservando a história da página sem
duplicar a série diária do D1.
