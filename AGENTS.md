# Instruções do projeto

## Skills

As skills distribuídas ficam em `skills/`: a orquestradora `astrofy` e 20
skills por área (setup, tasks, pages, landings, content, copy, brand, design,
theme, layout, widgets, collections, seo, structured-data, images,
performance, accessibility, data, quality e deploy). O catálogo é
`skills/catalog.json`, o encadeamento é `skills/astrofy/references/workflow.json`
e `.agents/skills/` e `.claude/skills/` têm um link por skill. O mapa e a
correspondência com as skills do 0.14 estão em `docs/skills.md`. Depois de
alterar uma skill, rode `npm test` e `npm run skills:matrix:check`.

## Status das tarefas no ClickUp

Após cada commit bem-sucedido, marque como `pronto` a tarefa ou subtarefa vinculada à entrega. Após o push bem-sucedido desse commit, marque-a como `publicado`. Registre repositório, SHA e destino do push na tarefa e confirme o status pelo ClickUpfy.

| Status | Quando usar |
| --- | --- |
| `nao iniciado` | Demanda registrada que ainda não foi priorizada. |
| `triagem` | Esclareça o pedido, confira duplicidades e identifique o responsável. |
| `proxima etapa` | Trabalho priorizado que já tem próxima ação e condição de aceite. |
| `em andamento` | Há alguém executando a tarefa, com plano e cronômetro. |
| `refazer` | A revisão pediu ajustes. Registre o que corrigir e retome em `em andamento` ao começar. |
| `revisar` | A entrega está disponível e validada para revisão. Registre como conferi-la. |
| `pronto` | O commit da entrega foi criado. Registre o repositório e o SHA. |
| `publicado` | O push do commit foi confirmado. Registre remoto, branch e versão ou release quando aplicável. |
| `concluido` | Encerramento por orientação do usuário após conferir a entrega em produção ou o aceite da entrega interna. |
