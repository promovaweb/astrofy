# Portão de qualidade, `qualityGate` e desempenho pós-deploy

O portão de qualidade reúne todas as verificações automáticas que precedem o
merge de uma tarefa na `main`, separando erros graves de avisos e preservando
o limite entre o que roda antes e depois do deploy.

## As seis verificações pré-merge

O schema `sitepec.schema.json` define exatamente seis chaves em
`qualityGate.checks`:

| Chave | O que verifica | Trava o merge? |
| --- | --- | --- |
| `astro-check` | Tipos TypeScript, componentes `.astro` e schemas de Content Collections (`npx astro check`) | Sim, qualquer erro |
| `astrofy-check` | Contratos JSON/TOML, eventos, marcação de campos, termos proibidos, referências compartilhadas e landings vencidas | Sim, erro de contrato ou regra grave |
| `build` | Compilação limpa do site Astro e geração de sitemap, `llms.txt`, `robots.txt` e `_redirects` | Sim, qualquer erro |
| `internal-links` | Links internos, âncoras e redirects sem ciclos ou destinos quebrados | Sim, link ou redirect quebrado |
| `axe` | Acessibilidade pelo axe-core no Playwright sobre as páginas alteradas | Sim apenas para `critical` e `serious`; `moderate` e `minor` viram `warn` |
| `visual-regression` | Comparação de capturas antes e depois por aparelho e tema | Sim, diferença não aprovada pela revisão humana |

### Valores de `status` por verificação

- `passed`: nenhum erro nem aviso relevante.
- `warn`: apenas avisos que seguem para a tela de revisão sem travar o merge.
- `failed`: erro grave encontrado; impede o merge até a correção.
- `skipped`: verificação não aplicável ao escopo (por exemplo, `visual-regression`
  numa tarefa que só altera um script interno de build).

O `qualityGate.status` consolidado da SITEPEC só pode ser `passed` quando
nenhuma verificação aplicável estiver em `failed` e o conjunto mínimo da tarefa
tiver sido executado.

## Disciplina de execução e leitura de resultado

- **Distinção de estados:** separe sempre falha avaliada (regra quebrada),
  execução incompleta (prévia indisponível, dependência ausente, comando
  interrompido) e revisão humana pendente. Execução incompleta nunca conta como
  `passed`.
- **Artefato atual:** um build que falhou nunca permite reaproveitar o `dist/`
  anterior como comprovação de HTML, links ou captura.
- **Escopo explícito:** se uma rodada cobriu apenas rotas alteradas, registre
  essa delimitação; não apresente amostra parcial como aprovação do site
  inteiro.
- **Revisão humana item a item:** além do portão automático, o Astrofy 1.0
  exige aprovação humana na tabela `reviews` (páginas, landings, stories de
  widgets, tema, layout e texto). Agente nunca aprova revisão humana.
- **Dispensa não é aprovação:** quando uma pessoa registra dispensa para um
  aviso, o resultado técnico continua registrado como aviso; apenas a política
  de liberação muda.

## Com Studio x sem Studio

- **Com o Studio:** `astrofy check` executa o conjunto completo, grava o
  histórico detalhado em `test_runs` no D1 do site (com `suite_kind = 'quality-gate'`)
  e atualiza o resumo de `qualityGate` na SITEPEC e no PR do GitHub.
- **Sem o Studio:** rode `npx astro check`, valide cada arquivo de contrato com
  `../astrofy/scripts/validar-contrato.mjs` e aplique as conferências cruzadas
  de `../astrofy/references/validacao.md`, execute o build limpo e os scripts
  locais de links/testes disponíveis. Registre em `qualityGate` apenas o que
  foi efetivamente executado e liste o restante em "Sem conferir".

## Desempenho medido só depois do deploy

No Astrofy 1.0, o PageSpeed Insights **não** faz parte do portão pré-merge,
porque a prévia do site roda no painel sem endereço público acessível ao
serviço externo:

1. Logo após o deploy da `main` em produção, a automação `pagespeed-check`
   mede as páginas alteradas (conforme `[integrations.pagespeed]` em
   `astrofy.toml`) e grava o resultado em `integration_calls`, `metrics` e
   `test_runs` (`suite_kind = 'pagespeed'`).
2. O resultado é comparado à medição anterior da mesma rota e estratégia
   (`mobile` ou `desktop`), com uma marca vertical do deploy em
   `chart_annotations`.
3. Uma queda relevante gera alerta (`alerts` com `kind = 'pagespeed-drop'` e
   `audience = 'team'`) e uma tarefa sugerida de correção, conduzida por
   `astrofy-performance`.
