# Criar e planejar uma SITEPEC

Como transformar um pedido, uma PAGESPEC ou uma LANDINGSPEC aprovada numa
SITEPEC executável em `specs/tasks/<id>-<slug>.json`.

## 1. Ler o estado antes de criar

1. Leia `astrofy.toml` para confirmar o caminho das specs (`paths.specs`,
   padrão `specs`). As tarefas ficam sempre em `<paths.specs>/tasks/`: o
   contrato `astrofy-toml` não tem `paths.tasks`, e o bloco `[paths]`
   recusa campo desconhecido.
2. Liste todos os arquivos `specs/tasks/*.json`:
   - Confira se já existe tarefa aberta (`draft`, `queued`, `in-progress`,
     `review` ou `measuring`) com o mesmo objetivo ou para a mesma rota. Se
     existir, aponte a tarefa e retome, sem criar duplicata.
   - Anote qual tarefa está em `in-progress`, se houver.
   - Calcule o próximo `id` livre: pegue o maior prefixo numérico de quatro
     dígitos existente e some 1, mantendo zeros à esquerda (se não houver
     nenhuma tarefa, comece em `"0001"`).
3. Leia o material de origem do pedido: mensagem da pessoa, issue, PAGESPEC
   em `specs/pages/` ou LANDINGSPEC em `specs/landings/`.

## 2. Escolher `slug` e `scope`

- `slug`: curto, descritivo, em kebab-case, sem acentos, estável para não
  mudar o nome do arquivo depois (por exemplo `home-novo-hero`,
  `blog-migracao-template`, `seo-redirects-v2`).
- `scope.workTypes`: marque só os tipos que a tarefa realmente executa:
  - `page`: criar ou alterar página permanente (PAGESPEC);
  - `landing`: criar ou alterar página de campanha (LANDINGSPEC);
  - `content`: criar, revisar ou traduzir conteúdo JSON ou coleções;
  - `site-seo`: sitemap, robots, redirects, migração de URLs ou SEO global;
  - `design`: tema, layout, componentes visuais, movimento;
  - `code`: scripts, integrações, formulários, configuração, correção técnica;
  - `migration`: levar página `.astro` existente para conteúdo JSON e
    PAGESPEC (ou migrar do 0.14).
- `scope.pageRoutes`: rotas de PAGESPEC tocadas (`/`, `/planos/`,
  `/blog/[...id]/`).
- `scope.landingRoutes`: rotas de LANDINGSPEC tocadas (sempre rotas fixas).
- `scope.files`: arquivos ou pastas reais do repositório que a tarefa toca.

## 3. Perguntar só o que falta, uma pergunta por vez

Antes de perguntar, leia `astrofy.toml`, `DESIGN.md`, `brand/`, as specs da
rota e os arquivos do repositório. Se objetivo, rotas, arquivos e condição
de pronto já estiverem claros, não faça perguntas: crie a tarefa direto.

Quando faltar uma definição que muda o escopo ou a checklist, faça uma
pergunta por vez neste formato:

```text
Pergunta: <uma definição só>

1. <opção recomendada> (recomendada): <o que entra na tarefa>
2. <opção>: <o que entra na tarefa>
3. <opção>: <o que entra na tarefa>

Ou descreva outra resposta.
```

Grave a resposta no JSON da SITEPEC (no campo próprio ou em `notes`) antes
de passar para a pergunta seguinte. Sem pessoa para responder, grave a opção
recomendada e acrescente a `notes` a linha
`Sem confirmação de pessoa: <pergunta> -> <opção recomendada>`.

Diferente da PAGESPEC e da LANDINGSPEC, a SITEPEC nasce completa: todos os
campos obrigatórios do schema (`contractVersion`, `id`, `slug`, `title`,
`summary`, `status`, `createdAt`, `updatedAt`, `scope` e `checklist`) são
conhecidos na criação. Parta de
[../assets/sitepec-padrao.json](../assets/sitepec-padrao.json) e valide
desde a primeira gravação; uma resposta posterior só ajusta campos já
existentes. Se ainda faltar o escopo, a tarefa nasce em `draft` com a
checklist mínima que o pedido já define.

## 4. Decompor a checklist

A checklist lista passos verificáveis, na ordem de execução. Cada item tem:

- `id`: curto e estável (`^[a-z0-9][a-z0-9-]{1,31}$`), como `pg01`, `ct01`,
  `ly01`, `qg01`. Não reutilize nem troque o `id` depois de criado.
- `text`: o que precisa existir ou passar, nomeando a rota, a região ou a
  verificação.
- `status`: começa em `"pending"`.

Boas práticas de decomposição:

- **Sem itens genéricos.** Em vez de "fazer responsivo", escreva "Conferir
  layout de `/planos/` em desktop, tablet e celular sem corte de tabela".
- **Alinhar às skills de área.** Se a tarefa cria uma página nova, a
  checklist segue o encadeamento: PAGESPEC (`astrofy-pages`), conteúdo por
  idioma (`astrofy-content`), layout (`astrofy-layout`), SEO e dados
  estruturados (`astrofy-seo` e `astrofy-structured-data`), imagens
  (`astrofy-images`), acessibilidade e portão de qualidade
  (`astrofy-accessibility` e `astrofy-quality`).
- **A partir de PAGESPEC ou LANDINGSPEC aprovada.** Só decomponha em itens
  de implementação depois que a spec da página tiver rota, idiomas, seções
  esperadas e modelos definidos. Se houver pendência opcional registrada na
  spec, preserve-a como nota na tarefa, sem inventar texto.
- **Um item por entrega verificável.** Não quebre uma única mudança e uma
  única validação em cinco itens artificiais.
- **Medição na checklist.** Quando a tarefa tiver `measurement`, inclua um
  item final explícito para consolidar o resultado após a janela.

## 5. Dependências e prioridade

- `dependsOn`: liste os ids de quatro dígitos de outras SITEPECs que
  precisam terminar antes desta começar. Confira que cada `id` existe em
  `specs/tasks/`.
- `priority`: preencha `low`, `medium` ou `high` quando a ordem de fila
  importar; sem informação, use `medium` ou omita.

## 6. Salvar o rascunho inicial

Comece com `status: "draft"` (ou já `queued` se a pessoa pediu para colocar
na fila enquanto outra tarefa roda), `createdAt` e `updatedAt` iguais ao
momento atual com fuso horário explícito. Valide o arquivo contra o schema
`sitepec` antes de avançar para execução.
