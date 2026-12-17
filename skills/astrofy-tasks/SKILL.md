---
name: astrofy-tasks
description: Conduz a SITEPEC do Astrofy 1.0 de ponta a ponta em specs/tasks/<id>-<slug>.json. Cria a tarefa com id de quatro dígitos, escopo e checklist de ids estáveis, entrevista uma pergunta por vez só para o que faltar, respeita a fila única por site, trabalha na branch dedicada e no pull request do GitHub, marca a checklist item a item, acompanha o bloco measurement antes de fechar quando há efeito a medir, registra o resumo do portão de qualidade e encerra ou cancela a tarefa. Funciona com e sem o Astrofy Studio. Use para abrir, planejar, enfileirar, retomar, executar, medir ou encerrar qualquer tarefa num site Astro com Astrofy.
---

# Astrofy tasks

Dona do ciclo de vida da SITEPEC em `specs/tasks/<id>-<slug>.json`. Toda
mudança num site Astrofy passa por uma tarefa registrada aqui: páginas novas,
landings, ajustes de conteúdo, SEO de site inteiro, design, código e migração
de páginas `.astro`.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Campos e regras do schema `sitepec` | [references/contrato-sitepec.md](references/contrato-sitepec.md) |
| Criar, decompor e entrevistar | [references/criar-e-planejar.md](references/criar-e-planejar.md) |
| Fila única do site, branch e PR | [references/fila-e-git.md](references/fila-e-git.md) |
| Executar item a item, portão e fechamento | [references/implementar-e-fechar.md](references/implementar-e-fechar.md) |
| Medir efeito antes e depois (`measurement`) | [references/medicao.md](references/medicao.md) |

Modelos validados em `assets/`:
[sitepec-padrao.json](assets/sitepec-padrao.json) e
[sitepec-com-medicao.json](assets/sitepec-com-medicao.json).

## Regras

1. **Studio conferido antes.** Rode o procedimento de
   `../astrofy/references/studio.md` antes de gravar qualquer tarefa. Com o
   Studio, use `astrofy check` e os comandos que `astrofy --help` listar. Sem
   ele, valide com `../astrofy/scripts/validar-contrato.mjs`.
2. **Uma tarefa ativa por site.** Só uma SITEPEC fica em `in-progress` por
   vez no site. Se já existe tarefa ativa, a nova entra em `queued` com o
   bloco `queue` preenchido.
3. **Sem duplicidade.** Leia `specs/tasks/` antes de criar. Se já existe
   tarefa aberta para o mesmo objetivo e rota, retome a existente.
4. **Uma pergunta por vez.** Inferir antes de perguntar. Quando faltar algo
   que muda o escopo ou a checklist, faça uma pergunta por vez, com três
   opções descritas (a recomendada primeiro) e espaço para resposta livre, e
   grave a resposta no JSON antes da próxima pergunta.
5. **Checklist atualizada na hora.** Marque cada item assim que ele termina,
   atualizando `updatedAt`, sem mudar o `id` nem apagar histórico.
6. **Sem logs nem segredos no JSON.** `qualityGate`, `timeSummary` e
   `externalRef` guardam só resumo e endereço público. Logs completos,
   sessões de agentes e tokens ficam fora do repositório.
7. **`.md` derivado só pelo Studio.** O JSON é o contrato único. Com o
   Studio, o comando dele gera o `.md` de leitura a partir do JSON. Sem o
   Studio, não escreva o `.md` à mão: deixe a lacuna registrada no relato.
8. **Medição fecha antes da tarefa.** Se a SITEPEC tem bloco `measurement`,
   ela só passa para `done` depois que `measurement.status` for `measured` e
   `measurement.result` estiver preenchido.

## Passos

### 1. Conferir o Studio e ler `specs/tasks/`

Siga `../astrofy/references/studio.md`. Depois liste `specs/tasks/*.json`,
confira se há tarefa em `in-progress` e anote o maior `id` numérico para
calcular o próximo `id` de quatro dígitos.

### 2. Criar ou retomar a tarefa

- **Tarefa nova:** siga [references/criar-e-planejar.md](references/criar-e-planejar.md).
  Defina `id`, `slug`, `title`, `summary`, `scope` (`workTypes`, rotas e
  arquivos), `checklist` com ids estáveis e `dependsOn` quando houver. Se a
  tarefa vai medir efeito após o deploy, inclua `measurement` com
  `status: "planned"`.
- **Tarefa existente:** leia o JSON inteiro, confira `status`, `dependsOn` e
  o próximo item pendente da checklist.

### 3. Definir fila e branch

Siga [references/fila-e-git.md](references/fila-e-git.md):

- Com outra tarefa em `in-progress`, salve a nova como `queued` com `queue`.
- Sem tarefa ativa e sem dependência pendente, crie a branch dedicada
  (`task/<id>-<slug>`), preencha `git` e mude `status` para `in-progress`.
- Repositório ainda sem commits (a `main` não existe): siga
  [references/fila-e-git.md](references/fila-e-git.md#repositório-sem-commits).

### 4. Executar item a item

Siga [references/implementar-e-fechar.md](references/implementar-e-fechar.md).
Percorra a checklist na ordem, acionando a skill da área de cada etapa
(`astrofy-pages`, `astrofy-landings`, `astrofy-content`, `astrofy-layout`,
`astrofy-seo` e demais). Ao concluir cada item, marque `done`, atualize
`updatedAt` e valide os arquivos gravados.

### 5. Passar pelo portão de qualidade e revisão

Rode as verificações cabíveis (`astro check`, `astrofy check` ou validador
portátil, build, links internos, acessibilidade e conferência visual).
Grave o resumo em `qualityGate`, mude `status` para `review` e, quando
autorizado pela pessoa, prepare commit, push e pull request no GitHub.

### 6. Medir ou encerrar

- **Sem `measurement`:** com todos os itens da checklist concluídos ou
  dispensados com nota e a revisão aprovada, mude `status` para `done` e
  grave `completedAt`.
- **Com `measurement`:** siga [references/medicao.md](references/medicao.md).
  Após a entrada no ar, passe a tarefa para `measuring` com
  `measurement.status: "collecting"`. Ao fim da janela, consolide `result`,
  mude `measurement.status` para `measured` e só então encerre em `done` com
  `completedAt`.
- **Cancelamento:** mude `status` para `cancelled`, preencha
  `cancelledReason` e remova `queue` se estava na fila.

### 7. Validar e relatar

Valide o JSON da SITEPEC (`astrofy check` com o Studio, ou
`node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs <arquivo>` sem
ele) e entregue o relato no modelo de `../astrofy/assets/relato-final.md`.

## Saída

O relato traz: a linha do Studio, o caminho e o `id` da SITEPEC, o `status`
atual e a posição na fila (se `queued`), a branch e o PR (quando houver), o
progresso da checklist, o resumo do `qualityGate` e do `measurement` (se
presentes), o resultado da validação e o que ficou sem conferir.
