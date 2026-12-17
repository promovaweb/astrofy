# Medição de efeito (`measurement`)

No Astrofy 1.0 não existe SEOSPEC separada nem teste A/B com divisão de
tráfego. Todo experimento de SEO, conteúdo ou conversão é medido antes e
depois por período dentro do bloco opcional `measurement` da SITEPEC.

## Quando usar `measurement`

Inclua `measurement` quando a tarefa busca um efeito mensurável após entrar
no ar, por exemplo:

- reorganização de SEO ou redirects de uma área;
- mudança de títulos, estrutura ou links internos visando cliques orgânicos;
- alteração de copy ou layout visando taxa de conversão ou envios de
  formulário;
- otimização de desempenho acompanhada no PageSpeed após o deploy.

Tarefas puramente estruturais, correções de bug ou sincronizações de rotina
não precisam de `measurement`: elas fecham direto em `done` na entrega.

## Estrutura do bloco

```json
"measurement": {
  "status": "planned",
  "metric": {
    "name": "organic_clicks",
    "source": "gsc",
    "unit": "count"
  },
  "baseline": {
    "start": "2026-11-01T00:00:00-03:00",
    "end": "2026-11-15T23:59:59-03:00",
    "value": 310
  },
  "window": {
    "start": "2026-11-17T00:00:00-03:00",
    "end": "2026-12-01T23:59:59-03:00",
    "durationDays": 15
  },
  "expectedEffect": "Aumentar os cliques orgânicos na rota /precos/ em pelo menos 15% nos 15 dias após a publicação."
}
```

Fontes aceitas em `metric.source`:

- `gsc`: Google Search Console;
- `ga4`: Google Analytics 4;
- `dataforseo`: DataForSEO;
- `pagespeed`: PageSpeed Insights (depois do deploy);
- `events`: camada de eventos do próprio site;
- `other`: outra fonte declarada em `notes`.

Unidades comuns em `metric.unit`: `count`, `percent`, `ms`, `score`.

## Ciclo de estados da medição

| Momento | `sitepec.status` | `measurement.status` | `measurement.result` |
| --- | --- | --- | --- |
| Tarefa criada ou em execução | `draft`, `queued`, `in-progress`, `review` | `planned` | proibido |
| Mudança no ar, janela aberta | `measuring` | `collecting` | proibido |
| Janela encerrada, resultado consolidado | `done` (com `completedAt`) | `measured` | obrigatório |

Regras aplicadas pelo schema:

- `result` só pode existir quando `measurement.status` é `"measured"`.
- A SITEPEC só pode passar para `status: "done"` quando
  `measurement.status` for `"measured"` e `measurement.result` estiver
  preenchido.

## Como fechar a medição

1. Espere o fim de `window.end`.
2. Leia o valor consolidado da mesma métrica e da mesma fonte usadas em
   `baseline`:
   - **Com o Studio:** consulte a série consolidada no D1 do site (a série
     diária permanece no D1; a SITEPEC guarda só o resumo).
   - **Sem o Studio:** peça à pessoa o valor consolidado na ferramenta de
     origem (GSC, GA4, PageSpeed ou painel de eventos) e registre a origem
     da consulta em `measurement.notes`.
3. Preencha `measurement.result`:
   - `measuredAt`: data e hora da consolidação;
   - `value`: número consolidado na janela;
   - `effect`: `"positive"`, `"neutral"` ou `"negative"`, comparado à
     `baseline.value`;
   - `summary`: uma ou duas frases com os números de antes e depois.
4. Mude `measurement.status` para `"measured"`, marque o item de medição da
   checklist como `"done"`, mude `sitepec.status` para `"done"` e grave
   `completedAt` e `updatedAt`.
5. Valide a SITEPEC com `astrofy check` ou com o validador portátil.
