# Validação dos procedimentos das skills

A orquestradora `astrofy` e as 20 skills por área usam os contratos de
`contracts/`, arquivos do projeto e resultados observáveis para orientar a
execução. A validação combina inspeção das instruções, conferência dos
modelos pelo schema, instalação em agentes e execução de cenários locais.
Nenhum teste garante funcionamento em todos os projetos ou substitui a revisão
humana dos itens manuais.

## Cenários automatizados

Execute a partir da raiz do repositório Astrofy:

```bash
npm test
```

`tests/skill-library.test.mjs` confere a biblioteca:

- **Catálogo:** `skills/catalog.json` traz as 21 skills, na mesma lista das
  pastas de `skills/`, com título igual ao `h1` e descrição igual à do
  frontmatter.
- **Frontmatter:** YAML válido pelo parser estrito, `name` igual à pasta e
  descrição com até 1024 caracteres.
- **Links:** todo link local das skills resolve dentro do pacote da própria
  skill, com âncoras existentes, para que a instalação individual funcione.
- **Termos vetados:** nenhuma linha de `skills/` usa os termos vetados pelas
  regras de escrita das skills nem travessão como pontuação.
- **Modelos:** todo JSON e TOML de `assets/` passa no validador da
  orquestradora (`skills/astrofy/scripts/validar-contrato.mjs`) contra
  `contracts/schemas`; conteúdo de página sem schema próprio precisa ser JSON
  válido.

`tests/skill-workflows.test.mjs` e `tests/skills.test.mjs` exercitam:

- **Adoção:** dry-run sem escrita, segunda execução sem recriação, preservação
  de página e nota local e recusa de configuração inválida sem substituição.
- **Tokens:** validação, dry-run, geração, ciclo de aliases recusado com CSS
  anterior preservado e geração determinística após corrigir a entrada.
- **Check-up:** status sem escrita, regra manual sem aprovação automática e
  exportação Markdown com as flags aceitas pelo CLI.
- **Instalação:** as 21 skills instaladas nos diretórios Codex e Claude, com
  links e âncoras resolvidos, IDs de regras e categorias citados conferidos
  contra o catálogo, reexecução sem reescrita e recusa de sobrescrever
  arquivo personalizado.
- **Setup:** grafo de `skills/astrofy/references/workflow.json` completo e
  sem ciclos, entrada na orquestradora, estado retomável, preservação de
  marcos e detecção de arquivos alterados.
- **Roteamento:** `skills/astrofy/references/roteamento.md` cita todas as
  skills de área e `astrofy-pages` traz os sete roteiros por tipo de página.

Esses testes executam os comandos e contratos descritos pelas skills; eles
não simulam uma avaliação independente do raciocínio de outro agente.

## Build e navegador

Prepare as dependências conforme o
[guia das fixtures](../fixtures/compatibility/README.md). Depois execute:

```bash
node fixtures/compatibility/verify-skills.mjs
```

O script usa cópias descartáveis de Astro 5, 6 e 7, com dependências locais já
instaladas. Requer Chromium do Playwright e permissões locais para criar
servidores HTTP. Não publica sites nem envia formulários externos.

| Procedimento | Entrada ou alteração | Resultado exigido |
| --- | --- | --- |
| Arquitetura | Duas páginas usam o layout extraído | Título próprio, UTF-8 e conteúdo do slot em cada rota |
| Componentes | Link com href, variante e slot | Atributos corretos, foco e navegação funcional |
| Diagnóstico de build | Import de componente ausente | Build falha antes de aceitar a saída |
| Recuperação de build | Import corrigido | As duas rotas voltam a compilar |
| Hidratação ausente | Counter sem diretiva client | HTML existe, mas clicar não incrementa |
| Hidratação corrigida | Counter com client:load | O nome do botão muda após o clique |
| Design system | Consumidor de bg-surface | Cor computada corresponde aos modos light e dark |

O resultado local deve registrar a quantidade devolvida por `npm test` e os
três projetos aprovados nos cenários acima, em Linux com Node e Chromium.
Isso não comprova as mesmas combinações em Windows ou macOS,
nem todas as versões de Astro dentro da faixa aceita pelo framework.

## Conferência especializada em Astro 7

Astro 7.3.3, React 6.0.6 e MDX 8.0.1 possuem fixture, manifesto e lockfile
versionados. Além do runner comum, execute:

```bash
node fixtures/compatibility/verify-domains.mjs
```

O teste abre Chromium contra um servidor local e confere Actions com validação
de formulário, endpoint SSR com autorização por cookie, Content Layer e MDX,
paginação determinística, pares i18n e o ciclo de navegação do `ClientRouter`.

Essa execução amplia a comprovação para a combinação instalada, sem afirmar
cobertura de todas as APIs Astro 7 ou de todos os procedimentos das skills.
A fixture permanente permite repetir a mesma combinação sem reconstruir um
projeto temporário manualmente.

## Correções obtidas durante os exercícios

A extração inicial de layout omitia a declaração de codificação e um título
acentuado foi decodificado incorretamente. O exemplo passou a preservar
meta charset e a conferir o título no navegador.

O caminho fixo astro/astro.js funcionou em Astro 5, mas estava ausente na
fixture Astro 6. O runner passou a consultar o campo bin do package.json
instalado. Scripts reais do projeto continuam sendo a primeira opção para
executar o build.

A revisão técnica também conferiu os estados reais da checklist e as flags
de exportação. `warning` é uma severidade, não um status da checklist;
`report --markdown` exige `--output`.

A instrução antiga de i18n usava uma categoria inexistente. O comando foi
corrigido para routing, com indicação explícita de que lang, hreflang,
traduções e fallback exigem conferência própria. O catálogo não tem uma
categoria i18n.

O lint específico das skills e dos documentos alterados passou. A execução
global `npm run validar:markdown` do Hub encontrou erros MD033 e MD038 nos
arquivos não alterados `ebooks-check-diagnostico.md` e `ebooks-check-plan.md`.
Esses erros ficam fora desta alteração.

## Conferência das instruções

Na raiz do repositório Astrofy, além do `npm test`:

```bash
npm run skills:matrix:check
npx markdownlint-cli2 "skills/**/*.md" "docs/**/*.md"
```

O primeiro comando confere se a [matriz](skill-matrix.md) acompanha o
workflow. O segundo confere Markdown. Essas verificações estruturais não
comprovam que uma implementação de site funciona.

Para ampliar a cobertura, use os modelos de `assets/` da skill numa cópia de
teste, aplique a skill, valide os arquivos gravados com o validador da
orquestradora e registre ambiente, arquivos e interação. Formulários,
provedores de deploy, conteúdo editorial e acessibilidade completa exigem
verificações próprias do projeto consumidor.
