# Contrato da SITEPEC

Referência operacional de `contracts/schemas/sitepec.schema.json`. A SITEPEC
mora em `specs/tasks/<id>-<slug>.json` e é o único contrato da tarefa no
Astrofy 1.0.

## Campos da raiz

| Campo | Obrigatório | Formato e uso |
| --- | --- | --- |
| `$schema` | não | Caminho ou URI do schema para o editor |
| `contractVersion` | sim | Sempre `"1.0.0"` |
| `id` | sim | Quatro dígitos (`^[0-9]{4}$`), como `"0042"` |
| `slug` | sim | Kebab-case estável (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) |
| `title` | sim | Título curto (1 a 160 caracteres) |
| `summary` | sim | Resultado esperado ou entregue em uma ou duas frases (1 a 500 caracteres) |
| `status` | sim | `draft`, `queued`, `in-progress`, `review`, `measuring`, `done`, `cancelled` |
| `priority` | não | `low`, `medium` ou `high` |
| `tags` | não | Lista única de etiquetas em kebab-case |
| `dependsOn` | não | Lista única de ids de quatro dígitos de outras SITEPECs |
| `createdAt` | sim | ISO 8601 com fuso (`date-time`) |
| `updatedAt` | sim | ISO 8601 com fuso; nunca anterior a `createdAt` |
| `completedAt` | condicional | Obrigatório em `done`; proibido nos demais estados |
| `cancelledReason` | condicional | Obrigatório em `cancelled` (1 a 400 caracteres); proibido nos demais estados |
| `queue` | condicional | Obrigatório em `queued`; proibido nos demais estados |
| `scope` | sim | `workTypes` (obrigatório), `pageRoutes`, `landingRoutes`, `files`, `notes` |
| `git` | condicional | Obrigatório em `in-progress` e `review`; opcional em `measuring`, `done` e `cancelled` |
| `checklist` | sim | Pelo menos um item com `id`, `text`, `status` e `notes` opcional |
| `measurement` | condicional | Obrigatório em `measuring`; opcional nos demais estados |
| `qualityGate` | não | Resumo da última execução do portão de qualidade |
| `timeSummary` | não | Resumo de horas (`humanMinutes`, `agentMinutes`, `estimatedMinutes`, `updatedAt`) |
| `externalRef` | não | Vínculo com gestor externo (`provider`, `url`, `id`, `label`), sem credenciais |
| `notes` | não | Observações em Markdown |

A raiz tem `additionalProperties: false`: não invente campos fora desta
tabela.

## Regras condicionais por estado

| `status` | Exigido | Proibido |
| --- | --- | --- |
| `draft` | campos base | `queue`, `completedAt`, `cancelledReason` |
| `queued` | `queue` (`queuedAt`) | `completedAt`, `cancelledReason` |
| `in-progress` | `git` (`branch`) | `queue`, `completedAt`, `cancelledReason` |
| `review` | `git` (`branch`) | `queue`, `completedAt`, `cancelledReason` |
| `measuring` | `measurement` | `queue`, `completedAt`, `cancelledReason` |
| `done` | `completedAt`; se houver `measurement`, exige `measurement.status: "measured"` e `measurement.result` | `queue`, `cancelledReason` |
| `cancelled` | `cancelledReason` | `queue`, `completedAt` |

Regras internas adicionais:

- Em `git.pullRequest`: `provider` é sempre `"github"`. `url` segue
  `https://github.com/<org>/<repo>/pull/<numero>`. `mergedAt` é obrigatório
  quando `status` é `"merged"` e proibido em `draft`, `open` e `closed`.
- Em `measurement`: `result` é obrigatório quando `status` é `"measured"` e
  proibido em `planned` e `collecting`.
- Em `checklist`: cada item tem `id` único dentro da tarefa, no padrão
  `^[a-z0-9][a-z0-9-]{1,31}$`.

## O arquivo `.md` de leitura

O Astrofy 1.0 permite um arquivo `.md` gerado a partir do JSON para leitura
no Git e em gestores externos. Esse `.md` não é contrato e nunca substitui o
JSON.

- **Com o Studio:** rode o comando de renderização ou geração do `.md` que
  `astrofy --help` listar depois de alterar o JSON.
- **Sem o Studio:** não escreva o `.md` à mão. Mantenha apenas o
  `specs/tasks/<id>-<slug>.json` validado e registre na seção "Sem conferir"
  do relato que o `.md` de leitura depende do Studio.

## Resumo de horas e vínculo externo

- `timeSummary`: guarda só totais consolidados (`humanMinutes`,
  `agentMinutes`, `estimatedMinutes`, `updatedAt`). Lançamentos individuais,
  cronômetro, sessões de agentes e tokens moram no D1 da suíte. Sem o
  Studio, preencha só quando a pessoa fornecer os minutos ou omita o bloco.
- `externalRef`: aceita `provider` (`clickup`, `linear`, `jira`,
  `github-issue`, `other`), `url` pública, `id` e `label`. Nunca coloque
  token, chave ou parâmetro secreto na URL.

## Conferências cruzadas sem o Studio

Além do validador de schema, confira lendo o projeto:

1. Nenhum `id` de tarefa se repete em `specs/tasks/`.
2. Só uma tarefa do site está em `in-progress`.
3. `updatedAt` não é anterior a `createdAt`.
4. Os ids dentro de `checklist` não se repetem.
5. Todo `id` em `dependsOn` e `queue.waitingOnTaskId` existe em
   `specs/tasks/`.
6. Cada rota em `scope.pageRoutes` e `scope.landingRoutes` segue o formato
   com barra no início e no fim e bate com `specs/pages/` ou
   `specs/landings/` (quando a spec já existir).
