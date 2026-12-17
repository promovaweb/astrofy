---
name: astrofy-quality
description: Conduz o portão de qualidade antes do merge no Astrofy 1.0 (astro check, astrofy check ou validação de contratos sem Studio, build, links internos, axe e regressão visual), organiza testes gerados pelas specs e testes próprios (Vitest e Playwright), conduz revisão de código e de fronteiras de segurança, trata o desempenho medido depois do deploy pelo PageSpeed Insights e grava o resumo consolidado no bloco qualityGate da SITEPEC. Use antes de abrir ou aprovar PR, ao investigar falhas de teste, ao revisar código e segurança ou ao fechar o portão de qualidade de uma tarefa Astrofy.
---

# Astrofy quality

Dona do portão de qualidade pré-merge, da suíte de testes, da revisão de código
e das fronteiras de segurança no Astrofy 1.0. Garante que toda entrega passe
pelas verificações obrigatórias antes do merge, que avisos sejam separados de
erros graves e que o resultado fique resumido no bloco `qualityGate` da
SITEPEC, sem despejar logs no Git.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Portão de qualidade, `qualityGate` na SITEPEC e desempenho pós-deploy | [references/portao-de-qualidade.md](references/portao-de-qualidade.md) |
| Testes gerados pelas specs, Vitest, Playwright e cobertura | [references/testes-e-cobertura.md](references/testes-e-cobertura.md) |
| Revisão de código, tipos, imports e dependências | [references/revisao-de-codigo.md](references/revisao-de-codigo.md) |
| Segurança, fronteiras de execução, segredos e isolamento da VPS | [references/seguranca-e-fronteiras.md](references/seguranca-e-fronteiras.md) |

Modelo validado em `assets/`:
[sitepec-quality-gate-exemplo.json](assets/sitepec-quality-gate-exemplo.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes de
   executar o portão. Com o Studio, rode `astrofy check` e consulte `test_runs`
   no D1. Sem ele, rode `npx astro check`, valide contratos com
   `../astrofy/scripts/validar-contrato.mjs`, rode o build e os scripts de
   teste do projeto e liste em "Sem conferir" o que depende do Studio.
2. **Trava só no grave.** No portão de qualidade, erro grave (tipo quebrado,
   contrato inválido, build quebrado, link interno morto, violação crítica ou
   grave de axe, regressão visual sem aprovação) recebe `failed` e impede o
   merge. Avisos leves (contraste menor fora do grave, observações de estilo)
   recebem `warn` e seguem para a revisão humana.
3. **Sem aprovação falsa.** Nunca reutilize saída de build antigo após erro,
   nunca trate execução incompleta ou amostra parcial como cobertura integral e
   nunca registre aprovação humana de revisão item a item por conta de um
   agente.
4. **Desempenho só depois do deploy.** O PageSpeed Insights não entra no portão
   pré-merge porque a prévia não tem endereço público. Ele roda logo após o
   deploy em produção e compara com a medição anterior; queda vira alerta e
   tarefa sugerida.
5. **Resumo na SITEPEC, logs no D1.** O bloco `qualityGate` da SITEPEC guarda
   apenas o estado consolidado (`status`, `checkedAt`, `checks`) com contagens
   e resumos curtos. Execuções detalhadas e histórico ficam em `test_runs` no
   D1 do site.
6. **Segurança sem expor segredos.** Toda entrada externa é rastreada até o
   ponto de renderização; segredos nunca entram em `PUBLIC_`, bundle cliente,
   specs ou relatórios.

## Passos

### 1. Conferir o Studio e delimitar o escopo da tarefa

Siga `../astrofy/references/studio.md`. Leia a SITEPEC ativa em `specs/tasks/`
(`scope.workTypes`, `pageRoutes`, `landingRoutes`, `files`) e os scripts
declarados no `package.json` do site.

### 2. Executar as verificações do portão pré-merge

Siga [references/portao-de-qualidade.md](references/portao-de-qualidade.md) na
ordem:

1. `astro-check`: `npx astro check` com `0 errors`.
2. `astrofy-check`: `astrofy check` (com o Studio) ou validação de contratos e
   conferências cruzadas de `../astrofy/references/validacao.md` (sem ele).
3. `build`: build limpo do projeto, sem reutilizar `dist/` antigo.
4. `internal-links`: links internos, fragmentos e redirects gerados.
5. `axe`: acessibilidade via Playwright + axe-core (grave ou crítico trava).
6. `visual-regression`: capturas antes e depois por aparelho e tema.

### 3. Executar e ampliar testes

Siga [references/testes-e-cobertura.md](references/testes-e-cobertura.md):

- Rode os testes gerados pelas specs (carregamento de rotas, disparo de eventos
  após consentimento, envio de formulários, links, axe e regressão visual) e os
  testes específicos em Vitest ou Playwright.
- Ao corrigir um defeito, adicione caso de regressão que falhe antes da
  correção e passe depois.

### 4. Revisar código e fronteiras de segurança

- Quando houver mudança em `.astro`, `.ts`, `.js`, `.css` ou dependências,
  aplique [references/revisao-de-codigo.md](references/revisao-de-codigo.md).
- Quando houver entrada externa, `set:html`, MDX, JSON-LD, formulários,
  endpoints, Actions ou variáveis de ambiente, aplique
  [references/seguranca-e-fronteiras.md](references/seguranca-e-fronteiras.md).

### 5. Gravar `qualityGate` na SITEPEC e encaminhar

- Atualize o bloco `qualityGate` da SITEPEC com `status` (`passed`, `failed` ou
  `pending`), `checkedAt` e os resultados por verificação.
- Valide a SITEPEC alterada com `astrofy check` (com o Studio) ou
  `../astrofy/scripts/validar-contrato.mjs` (sem ele).
- Com o portão aprovado e revisão humana concluída, encaminhe o merge e o
  deploy para `astrofy-deploy`; após o deploy, a medição de PageSpeed segue com
  `astrofy-performance` e `astrofy-data`.

## Saída

O relato traz: a linha do Studio, a SITEPEC atualizada, a tabela de resultados
das seis verificações do portão (`passed`, `warn`, `failed`, `skipped`) com
contagens, testes executados e ambiente (Node, Astro, navegador, viewport,
tema), achados de código ou segurança corrigidos, cobertura efetiva e tudo que
ficou sem conferir.
