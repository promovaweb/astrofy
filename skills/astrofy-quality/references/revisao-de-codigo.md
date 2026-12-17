# Revisão de código, tipos e dependências

A revisão de código no Astrofy 1.0 protege contratos, manutenibilidade e
portabilidade entre ambiente local, VPS e CI, mantendo correções delimitadas ao
escopo da SITEPEC.

## Diferença entre verificadores

Não confunda a cobertura de cada comando:

- `npx astro check`: checa arquivos `.astro`, TypeScript referenciado por eles
  e tipos gerados de Content Collections.
- `tsc --noEmit`: checa o grafo TypeScript de `tsconfig.json`, mas não analisa
  templates `.astro`.
- Linter de código e Markdown: confere estilo, imports e regras estáticas sem
  garantir contratos de runtime.
- `astro build`: valida resolução de módulos, empacotamento, prerender e
  integrações.

Rode as verificações pertinentes ao que mudou e informe no relato o que cada
uma cobriu.

## Pontos de revisão obrigatórios

1. **Causa na definição compartilhada:** corrija tipos fracos (`any`, casts
   desnecessários, propriedades opcionais mascaradas) na origem do contrato ou
   helper compartilhado. Qualquer supressão local (`@ts-expect-error` ou
   desativação de regra de lint) exige justificativa curta no comentário ao
   lado.
2. **Imports e código sem uso:** antes de remover um arquivo, export ou função
   aparentemente sem uso, verifique imports dinâmicos (`import.meta.glob`),
   Content Collections, rotas em `src/pages/`, registro de widgets e scripts do
   `package.json`.
3. **Sensibilidade a maiúsculas (Linux):** um import com caixa divergente do
   nome real do arquivo pode passar em macOS ou Windows e falhar na VPS Linux e
   no CI. Confira o nome exato rastreado pelo Git.
4. **Saída gerada intocada:** nunca edite manualmente `.astro/`, `dist/`,
   `.cloudflare/` ou artefatos gerados de schemas; corrija sempre a fonte que
   os gera.
5. **Aliases e APIs públicas:** ao eliminar duplicação entre componentes ou
   helpers, preserve aliases configurados em `tsconfig.json` e assinaturas já
   consumidas por outros widgets e páginas.
6. **Limites de análise automática:** achados de complexidade, acoplamento ou
   legibilidade sem medição determinística devem ser registrados explicitamente
   como revisão humana.

## Dependências e atualizações

No Astrofy 1.0, uma automação semanal (`kind = "dependency-audit"` em
`astrofy.toml`) verifica versões novas e vulnerabilidades (`npm audit` e avisos
do GitHub):

- **Correções (patch e minor compatíveis):** abrem uma SITEPEC própria com
  branch dedicada; após atualizar o lockfile, o portão de qualidade completo
  roda antes do PR.
- **Versão major (como nova major do Astro ou adaptador):** exige escopo
  próprio, leitura prévia do guia de migração da versão e teste das rotas
  representativas. Nunca misture atualização major com entrega de conteúdo ou
  layout.
- **Vulnerabilidade grave:** dispara alerta em `alerts` com `audience = 'team'`
  para priorização imediata.
