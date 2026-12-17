# Migrar um projeto do Astrofy 0.14

Roteiro para levar um site do Astrofy 0.14 ao formato do 1.0. A migração
converte configuração, tarefas e guia de design. As páginas não são
convertidas todas de uma vez: cada uma migra na primeira tarefa que mexer
nela.

## Como reconhecer o 0.14

O sinal do 0.14 é trabalho feito no formato antigo. Basta um destes
arquivos, sem `astrofy.toml`, para o roteiro desta página valer:

| Arquivo do 0.14 | O que é |
| --- | --- |
| `.sitespec/<id>-<slug>/SITEPEC.md` | tarefa com front matter YAML |
| `VIEWSPEC.md` na raiz | guia de design do Designfy |
| `viewspec/<id>-<slug>/VIEWSPEC.md` | especificação de uma tela |
| `designfy.json` | configuração do Designfy |
| `.astrofy/pages/<slug>/interview.json` e `page-spec.json` | entrevista e conteúdo aprovado de uma página |
| `.astrofy/setup-state.json` | estado da coordenação do setup antigo |

A pasta `.astrofy/config/` sozinha **não** indica o 0.14. O `astrofy init`
e o `astrofy skills install` da linha 0.15 também a gravam
(`project.json`, `paths.json`, `installed-<agente>.json` e afins), com
`schemaVersion` `1.0.0`. Um site com `.astrofy/config/` e nenhum arquivo da
tabela é um site recém-preparado: siga
[projeto-existente.md](projeto-existente.md) (adoção), aproveitando
`project.json` e `paths.json` como fonte para `[site]` e `[paths]`, e não
registre migração no relato.

| Arquivo de apoio | O que é | Uso na adoção ou na migração |
| --- | --- | --- |
| `.astrofy/config/*.json` | projeto, caminhos, recursos, políticas e manifestos de skills instaladas | fonte para `[site]` e `[paths]`; os manifestos `installed-*.json` ficam como estão |
| `.astrofy/docs/` | documentação gerada pelas skills antigas | só leitura |

## Com o Studio

Se o `astrofy --help` listar `migrate`, rode primeiro em modo de ensaio e
leia o relatório antes de gravar:

```bash
astrofy migrate --dry-run
```

O comando converte `.sitespec/` em `specs/tasks/`, `VIEWSPEC.md` em
`DESIGN.md`, `viewspec/` em PAGESPEC e `designfy.json` em `astrofy.toml`.
Confira o resultado com `astrofy check` e siga para "Depois da migração".

## Sem o Studio

Faça na ordem. Nada do 0.14 é apagado nesta etapa: os arquivos antigos
ficam até a pessoa aprovar o resultado.

### 1. Ler o projeto antigo

Se o CLI comunitário (0.x) estiver instalado, `astrofy sitespec list --json`
devolve as tarefas já validadas pelo contrato antigo, com id, estado e
dependências. Sem ele, leia o front matter de cada `SITEPEC.md`.

### 2. `astrofy.toml`

Escreva com [astrofy-toml.md](astrofy-toml.md), aproveitando:

| Origem no 0.14 | Destino |
| --- | --- |
| `.astrofy/config/project.json` (nome, domínio) | `[site]` |
| `.astrofy/config/paths.json` | `[paths]`, só no que ainda se aplica |
| `.astrofy/config/features.json` | `[features]`, para os recursos que existem no 1.0 |
| `.astrofy/config/integrations.json` | `[integrations]`, só identificadores públicos |
| `designfy.json` | regras de tema vão para o `DESIGN.md`, não para o `astrofy.toml` |

Valores sem destino no 1.0 entram em `notes` do `astrofy.toml` ou no
relato, nunca em campo inventado.

### 3. Tarefas: `.sitespec/` para `specs/tasks/`

Cada `.sitespec/<id>-<slug>/SITEPEC.md` vira
`specs/tasks/<id>-<slug>.json`, com o mesmo `id` e `slug`.

| Front matter do 0.14 | SITEPEC 1.0 |
| --- | --- |
| `schemaVersion` | `contractVersion = "1.0.0"` |
| `id`, `slug`, `title`, `summary` | iguais |
| `createdAt`, `updatedAt` | iguais |
| `priority`, `tags`, `dependsOn` | iguais |
| `relatedFiles` | `scope.files` |
| `primarySkill` | `scope.workTypes`, pelo assunto da skill (página, conteúdo, design, código, SEO) |
| `page` | `scope.pageRoutes`, com a rota da página |
| corpo com checklist `- [ ] texto {#abcd}` | `checklist[]` com `id` igual à âncora, `text` e `status` |
| `reviewSkills`, `estimateMinutes`, `estimateBasis`, `source` | `notes` |

Estados:

| 0.14 | 1.0 |
| --- | --- |
| `draft` | `draft` |
| `in_progress` | `in-progress`, com o bloco `git` (branch da tarefa) obrigatório |
| `blocked` | `queued`, com `queue.queuedAt` e o motivo em `queue.notes` |
| `done` | `done`, com `completedAt` |
| `archived` | `cancelled`, com o motivo em `cancelledReason` |

Itens marcados `[x]` viram `done`; os demais, `pending`. O texto livre do
corpo vai para `notes`. Valide cada arquivo pelo contrato `sitepec`.

O `.md` de leitura de cada tarefa é gerado pelo Studio. Sem ele, a tarefa
fica só em JSON, e isso entra no relato.

### 4. Guia de design: `VIEWSPEC.md` para `DESIGN.md`

Copie as regras do `VIEWSPEC.md` para o `DESIGN.md`, uma regra por linha,
cada uma com a origem e o id no formato `{#id}` do guia
(`... @agente {#cor-01}`), o mesmo da `astrofy-design`. Preserve os ids que
o guia antigo já tinha, convertidos para minúsculas com hífens ou pontos.
Mantenha as seções de aprendizados. A `astrofy-design` revisa o guia depois.

### 5. Páginas: só na primeira tarefa

Não converta todas as páginas agora. Para cada página:

- com `.astrofy/pages/<slug>/page-spec.json` ou `viewspec/` próprio:
  registre no relato que existe material para a PAGESPEC;
- sem nada: registre como página `.astro` a migrar.

Quando uma tarefa tocar a página, a `astrofy-pages` cria a PAGESPEC com
`migration.status: in-progress` e `legacySource` apontando para o `.astro`,
aproveitando o `page-spec.json` e o viewspec antigos, e a `astrofy-content`
leva o texto para o JSON de conteúdo.

### 6. Estrutura, Cloudflare e idiomas

Siga [estrutura.md](estrutura.md), [cloudflare.md](cloudflare.md) e
[idiomas-e-rotas.md](idiomas-e-rotas.md), como num projeto existente.

## Depois da migração

1. Valide o `astrofy.toml` e todas as SITEPECs convertidas.
2. Mostre à pessoa a tabela de conversão (tarefas, estados, regras do
   guia) e a lista de páginas a migrar.
3. Com a aprovação dela, os arquivos antigos (`.sitespec/`,
   `VIEWSPEC.md`, `viewspec/`, `.astrofy/pages/`, `designfy.json`) podem
   sair numa tarefa própria. Até lá, ficam. `.astrofy/config/` fica sempre:
   o instalador de skills grava ali os manifestos `installed-*.json`.
