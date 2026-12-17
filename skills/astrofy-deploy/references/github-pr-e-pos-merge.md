# Pull request no GitHub, pós-merge e operação em produção

O fluxo Git do Astrofy 1.0 trabalha com uma tarefa ativa por vez por site e
usa exclusivamente o GitHub para pull requests e checks na versão 1.0.

## Branch por tarefa e PR no GitHub

1. **Branch dedicada:** cada SITEPEC trabalha em sua própria branch
   (`git.branch`, como `task/0044-deploy-landing-outubro`) a partir de
   `git.baseBranch` (`main`). Outras tarefas do mesmo site aguardam na fila.
2. **Salvar x commit:** durante a edição no construtor, cada Salvar grava no
   disco na branch da tarefa e cria uma entrada em `builder_revisions` no D1.
   O commit sai quando a tarefa vai para revisão, consolidando o resumo das
   revisões; depois disso, o histórico segue pelo Git.
3. **PR no GitHub (`git.pullRequest`):** na 1.0, `provider` é sempre `"github"`.
   O PR pode ser aberto pelo painel ou pelo agente (via `gh` ou API do GitHub),
   carregando o resumo da SITEPEC e o resultado do portão de qualidade
   (`qualityGate`).

### Pré-requisitos para o merge na `main`

- Portão de qualidade (`astrofy-quality`) com `qualityGate.status: "passed"` e
  zero erros graves nas verificações aplicáveis.
- Revisão humana item a item concluída na tabela `reviews` do D1 (nunca
  aprovada por agente).
- Autorização explícita de dono ou desenvolvedor para executar o merge.

## Depois do merge: deploy e conferência

1. **Identificador de restauração:** antes de trocar a versão em produção,
   registre o identificador da implantação anterior e o SHA do commit atual
   para permitir volta imediata se a saúde falhar.
2. **Publicação autorizada:** execute o comando de deploy validado no `dry-run`
   a partir da `main` (ou acompanhe a automação `scheduled-publish` quando a
   entrega depender de `publishAt`).
3. **Conferência pós-deploy na URL pública:**
   - rota principal e páginas alteradas pela SITEPEC (status `200` e conteúdo
     atualizado);
   - rota sob demanda ou formulário, quando houver;
   - um ativo estático principal (CSS/imagem);
   - uma URL inexistente retornando `404`;
   - cada regra de `_redirects` alterada ou fim de campanha (status `301`/`410`
     e `Location`).
4. **Atualização da SITEPEC e do D1:**
   - Atualize `git.commitSha` e `git.pullRequest` (`status: "merged"`,
     `mergedAt`) na SITEPEC.
   - Registre uma marca em `chart_annotations` (`kind: "deploy"`) no D1 do
     site.
5. **Disparos pós-deploy:**
   - **Desempenho (`pagespeed-check`):** o PageSpeed Insights roda nas páginas
     alteradas logo após o deploy e compara com a medição anterior; queda vira
     alerta e tarefa sugerida (`astrofy-performance`).
   - **Medição (`measurement`):** se a SITEPEC tiver bloco `measurement`, passe
     a tarefa para `status: "measuring"` e `measurement.status: "collecting"`,
     encaminhando o acompanhamento para `astrofy-data`. Caso contrário, feche a
     SITEPEC em `status: "done"` com `completedAt`.
