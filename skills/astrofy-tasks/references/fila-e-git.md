# Fila única do site, branch e pull request

O Astrofy 1.0 executa uma tarefa por vez em cada site. Agentes, painel e
construtor trabalham na mesma branch ativa, e as demais tarefas esperam na
fila do site.

## 1. Fila única por site

Antes de mudar uma tarefa para `in-progress`, confira todas as SITEPECs em
`specs/tasks/`:

- **Existe outra tarefa em `in-progress`:** não inicie esta. Mude ou crie
  esta tarefa com `status: "queued"` e preencha o bloco `queue`:
  - `queuedAt`: data e hora atuais (ISO 8601 com fuso);
  - `position`: próxima posição livre (1 se não houver outra em `queued`);
  - `waitingOnTaskId`: `id` da tarefa atualmente em `in-progress` ou da
    tarefa anterior na fila;
  - `notes`: opcional, quando houver contexto sobre a espera.
- **Existe dependência pendente em `dependsOn`:** se alguma tarefa citada em
  `dependsOn` ainda não está em `done` (ou `cancelled` com dispensa
  confirmada), mantenha esta tarefa em `draft` ou `queued` apontando
  `waitingOnTaskId` para a dependência. Só avance mesmo assim se a pessoa
  confirmar explicitamente, registrando a autorização em `notes`.
- **Nenhuma tarefa em `in-progress` e dependências resolvidas:** a tarefa
  pode sair da fila. Remova o bloco `queue` inteiro (o schema proíbe `queue`
  fora de `queued`), preencha `git` e mude `status` para `in-progress`.

Ao promover uma tarefa que estava em `queued`, renumere `queue.position` das
tarefas restantes na fila quando fizer sentido.

## 2. Branch dedicada da tarefa

Toda tarefa em `in-progress` ou `review` exige o bloco `git` com `branch`.

1. Confira o estado atual do Git (`git status` e `git branch --show-current`).
   Não descarte trabalho local sem autorização.
2. Crie a branch a partir da branch base (em geral `main`):

   ```bash
   git checkout -b task/<id>-<slug>
   ```

3. Registre no JSON:

   ```json
   "git": {
     "branch": "task/0042-pagina-precos",
     "baseBranch": "main"
   }
   ```

## 3. Salvar no disco x commit na revisão

- Durante a execução, as alterações em specs, conteúdo, layout e código são
  gravadas no disco na branch da tarefa. No Studio, cada salvamento no
  construtor vira uma revisão no D1 do site.
- O commit sai quando a tarefa está pronta para ir a `review` (ou quando a
  pessoa pedir um marco intermediário). Nunca faça `git add`, commit ou push
  sem autorização da pessoa para a operação Git.
- A prévia da branch acontece no painel do Studio (ou localmente em
  `astro dev`), sem link público de preview por branch.

## 4. Pull request no GitHub

Na versão 1.0, o único provedor de pull request aceito no contrato é
`github`.

Quando a pessoa autorizar a abertura do PR (pelo `gh pr create` ou pelo
painel do Studio):

1. Registre `git.pullRequest` com:
   - `provider`: `"github"`;
   - `number`: número inteiro do PR;
   - `url`: `https://github.com/<org>/<repo>/pull/<numero>`;
   - `status`: `"draft"` ou `"open"`.
2. Mude `status` da SITEPEC para `"review"` e atualize `updatedAt`.
3. Só publique o que chegou à `main`. Conteúdo ainda numa branch ou sem
   aprovação não entra em produção na data agendada.
4. Depois do merge confirmado na `main`, atualize:
   - `git.commitSha`: SHA do commit de merge ou principal (7 a 40 hex);
   - `git.pullRequest.status`: `"merged"`;
   - `git.pullRequest.mergedAt`: data e hora do merge (obrigatório em
     `merged`, proibido nos demais estados).
