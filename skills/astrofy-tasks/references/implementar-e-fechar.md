# Implementar item a item, portão de qualidade e fechamento

Como conduzir a execução da SITEPEC depois que ela entra em `in-progress`
até o encerramento.

## 1. Executar item a item

1. Leia o JSON da SITEPEC por completo: `summary`, `scope`, `checklist`,
   `measurement` (se houver) e `notes`.
2. Percorra a `checklist` na ordem. Antes de trabalhar num item, mude o
   `status` dele para `"in-progress"` e atualize `updatedAt`.
3. Acione a skill da área responsável pelo item (`astrofy-pages`,
   `astrofy-content`, `astrofy-layout`, `astrofy-seo`, `astrofy-images`,
   entre outras).
4. Assim que o item terminar e os arquivos dele passarem na validação:
   - mude o `status` do item para `"done"` (ou `"skipped"`, registrando o
     motivo em `item.notes`);
   - não altere o `id` nem reescreva o `text` de itens já concluídos;
   - atualize `updatedAt` da SITEPEC.
5. Registre em `notes` da tarefa uma linha datada para qualquer escolha
   relevante, desvio de escopo ou impedimento encontrado. Não escreva nota
   para itens concluídos sem novidade.

Se precisar refazer um item já marcado como `done`, volte o `status` dele
para `in-progress` e registre o motivo em `item.notes` ou `notes`.

## 2. Quando a tarefa encontra impedimento

O contrato 1.0 não usa o antigo estado `blocked`. Quando faltar credencial,
aprovação externa ou recurso que impede avançar:

1. Mantenha os itens concluídos como `done` e o item parado como `pending`
   ou `in-progress`.
2. Registre a causa objetiva e o que falta em `notes` (e em `item.notes`).
3. Se outra tarefa precisar rodar no site enquanto esta espera, devolva esta
   tarefa para `status: "queued"` com `queue.queuedAt` e `queue.notes`
   explicando a espera, para liberar a fila única do site.
4. Não force nem simule os itens restantes.

## 3. Portão de qualidade (`qualityGate`)

Antes de pedir merge e publicar, rode as verificações do portão e registre
só o resumo em `qualityGate` (nunca despeje logs no JSON).

Verificações aceitas no schema (`qualityGate.checks`):

| Verificação | O que confere | Com o Studio | Sem o Studio |
| --- | --- | --- | --- |
| `astro-check` | Tipos, componentes e Content Collections | `astro check` no portão | `npx astro check` |
| `astrofy-check` | Schemas, referências cruzadas e termos | `astrofy check` | validador portátil + conferências cruzadas |
| `build` | Build completo do site | `astro build` no portão | `npm run build` (se autorizado no projeto) |
| `internal-links` | Destinos internos e redirects | conferência automática | conferência manual das rotas alteradas |
| `axe` | Acessibilidade automatizada | capturas com axe | `skipped` (registrar em "Sem conferir") |
| `visual-regression` | Regressão visual por aparelho | capturas antes e depois | `skipped` (registrar em "Sem conferir") |

Regras do portão:

- **Desempenho não entra aqui.** O PageSpeed Insights roda só depois do
  deploy em produção, fora do `qualityGate` da tarefa.
- **Trava só o grave.** Erro grave (falha de schema, erro de `astro check`,
  violação grave do `axe` como texto ilegível, controle sem nome ou imagem
  sem `alt`) marca a verificação como `failed` e o `qualityGate.status` como
  `failed`. Aviso leve marca `warn` e não trava o merge.
- **Revisão item a item.** No Studio, a tela de revisão aprova conteúdo,
  layout, tema e capturas antes do merge. Sem o Studio, apresente o diff e o
  resumo das mudanças para a aprovação da pessoa.

Preencha `qualityGate` com `status` (`pending`, `passed` ou `failed`),
`checkedAt` e o mapa `checks`, cada entrada com `status` (`passed`, `warn`,
`failed` ou `skipped`), `errors`, `warnings` e `summary` curto quando útil.

## 4. Transição para revisão e fechamento

1. Com a checklist executada e `qualityGate.status: "passed"`, mude a
   SITEPEC para `status: "review"`, abra ou atualize o PR no GitHub (quando
   autorizado) e aguarde a revisão.
2. Após a revisão aprovada e o merge na `main`:
   - **Sem bloco `measurement`:** confira que todo item da `checklist` está
     em `done` ou `skipped` com justificativa. Mude `status` para `"done"`,
     grave `completedAt` e `updatedAt`.
   - **Com bloco `measurement`:** não mude para `done` ainda. Passe a tarefa
     para `status: "measuring"` e siga [medicao.md](medicao.md).
3. **Cancelamento:** se a tarefa deixou de fazer sentido (duplicada ou
   descartada), mude `status` para `"cancelled"`, preencha `cancelledReason`
   com o motivo, remova `queue` e `completedAt` se existirem e atualize
   `updatedAt`.
