# Markdown, MDX, segurança e documentação do acervo

Regras para formatar Markdown sem quebrar conteúdo, configurar MDX com origem
confiável e estruturar coleções de documentação, glossário e changelogs.

## Markdown x MDX

- **Markdown (`.md`):** texto estruturado sem execução de código. Use por padrão
  em blog, glossário, changelogs e eventos.
- **MDX (`.mdx`):** Markdown com importação de componentes e JSX executável.
  Use apenas quando o conteúdo realmente precisar de componentes interativos ou
  blocos visuais próprios (por exemplo, abas de comandos, callouts ou exemplos
  vivos em documentação).

## Configuração e segurança do MDX

1. **Integração obrigatória:** o loader `glob()` encontrar arquivos `.mdx` não
   substitui a integração `@astrojs/mdx` em `astro.config.*`. Confira a versão
   compatível com o Astro instalado antes de adicionar ou atualizar.
2. **Origem controlada:** como MDX executa código no build, aceite arquivos
   `.mdx` apenas de autores confiáveis e do pipeline controlado do repositório.
   Conteúdo enviado por terceiros nunca entra como MDX: trate como Markdown sem
   execução e sanitize HTML conforme a política do site.
3. **Componentes aprovados:** documente a lista de componentes permitidos para
   uso em MDX (por exemplo `Callout`, `CodeTabs`, `Steps`). Ao alterar a API de
   um componente usado em MDX, busque todos os imports no acervo e valide ao
   menos um consumidor real com `astro check` ou build.
4. **Leitura responsiva:** garanta largura de leitura confortável e rolagem
   horizontal contida para tabelas largas e blocos de código no celular.

## Formatação e lint de Markdown

1. Use primeiro o script de lint já configurado no `package.json` do projeto
   (como `markdownlint-cli2` ou `markdownlint-cli`).
2. Se o projeto ainda não tiver linter, instale como dependência de
   desenvolvimento usando o gerenciador do lockfile e exclua `node_modules`,
   `.git`, `dist` e arquivos gerados.
3. Nunca enfraqueça ou substitua uma configuração existente do projeto apenas
   para calar diagnósticos.
4. Rode a verificação antes de corrigir. Se usar `--fix`, aplique somente ao
   escopo pedido, leia o diff inteiro e corrija manualmente o que restar.
5. **Preservação obrigatória:**
   - não altere valores de frontmatter, destinos de links nem indentação de
     blocos de código;
   - ao renomear um heading, procure todos os links com `#fragmento` que
     apontam para ele e atualize-os;
   - confira tabelas após formatar para garantir que nenhuma virou parágrafo;
   - repita o linter sem `--fix` ao final. Lint verde não substitui revisão
     factual nem editorial.

## Coleções de documentação, glossário e changelogs

- **Separe papéis:** em portais de documentação (`kind: "docs"`), separe guia
  de uso, arquitetura, referência de comandos/APIs e operação. Exemplos de
  comando precisam indicar o diretório de execução e a saída esperada.
- **Índice coerente com o disco:** mantenha o índice e a navegação lateral
  alinhados aos arquivos reais da coleção, sem listar pastas de cache ou build.
- **Links relativos e fragmentos:** ao mover ou renomear um documento, atualize
  o índice, os links internos relativos e eventuais redirecionamentos 301 para
  a URL pública anterior.
- **Glossário (`kind: "custom"`):** um arquivo por verbete, com definição curta
  no primeiro parágrafo (aproveitável em snippets e `description`), termo
  relacionado por slug verificado e sem páginas vazias para letras sem verbetes.
- **Changelogs (`kind: "custom"`):** um arquivo por versão ou período, data
  factual em ISO 8601, ordenação por data/versão com desempate por id e links
  para a documentação afetada.
