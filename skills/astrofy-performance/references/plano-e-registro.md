# Plano, autorização e registro na SITEPEC

## Plano de correções

Monte o plano com [../assets/plano-de-correcoes.md](../assets/plano-de-correcoes.md):

- uma linha por auditoria com economia, na ordem do relatório;
- estratégias afetadas, escopo, arquivo, correção, skill da área e efeito
  esperado;
- efeito esperado tirado de `metricSavings`, `wastedBytes` ou `wastedMs` da
  medição; sem número no relatório, descreva o efeito sem inventar valor;
- escopo global sempre com o diff resumido;
- componentes compartilhados com as rotas alcançadas.

Com o Studio, o plano entra como descrição da tarefa sugerida. Sem ele,
grave o plano junto da medição (`.astrofy/medicoes/<rota>-<data>.plano.md`).

## Autorização

Mostre o plano inteiro no chat, não só o caminho do arquivo, e termine com a
pergunta: "Posso abrir as tarefas e aplicar as correções deste plano?"

Pare e espere. A pessoa pode autorizar tudo, só algumas linhas ou só alguns
escopos, ou pedir ajuste no plano. Registre a resposta na seção
"Autorização" do plano, com data e linhas autorizadas. Correção nova que
surgir durante o trabalho entra no plano e volta para autorização.

## Tarefa

Cada grupo de linhas autorizadas que sai junto vira uma SITEPEC pela
`astrofy-tasks`:

- `scope.workTypes`: `code` para ilhas, scripts e configuração; `design`
  para layout, tema e movimento; `content` quando a correção é trocar uma
  imagem do conteúdo;
- `scope.pageRoutes` com as rotas alcançadas;
- checklist com uma linha por correção e uma linha final de medição depois
  do deploy;
- `priority: "high"` para queda nova trazida por um deploy.

## Bloco `measurement`

Quando o efeito vale acompanhar, a SITEPEC leva o bloco `measurement`:

| Campo | Valor para desempenho |
| --- | --- |
| `metric.name` | `lcp_p75`, `inp_p75`, `cls_p75` (campo) ou `lcp_lab`, `tbt_lab`, `performance_score` (laboratório) |
| `metric.source` | `pagespeed` |
| `metric.unit` | `ms` para tempos, `score` para CLS e nota |
| `baseline` | período das medições antes da correção e o valor consolidado (mediana) |
| `window` | início no dia do deploy; 7 dias para métrica de laboratório, 28 dias para campo |
| `expectedEffect` | uma frase com o alvo, como "LCP do celular abaixo de 2,5 s no p75" |

Estados: `planned` antes da entrega, `collecting` durante a janela,
`measured` com `result` (`measuredAt`, `value`, `effect` e `summary`) ao
fim. A tarefa só fecha em `done` depois de `measured`. A leitura da série no
D1 e o lembrete do fim da janela ficam com a `astrofy-data`.

Modelo validado:
[../assets/sitepec-desempenho-lcp.json](../assets/sitepec-desempenho-lcp.json).

## Fechamento

1. Medição depois do deploy com `--comparar` contra a linha de base.
2. Plano atualizado: cada linha como `aplicada`, `não aplicada` (com o
   motivo) ou `fora do código`.
3. `measurement` atualizado e a SITEPEC validada.
4. Relato com antes e depois por estratégia e a data de leitura do campo.
