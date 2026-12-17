# Descoberta por IA (GEO), `llms.txt` e `llms-full.txt`

Regras para manter o conteúdo legível sem JavaScript, separar fatos de
hipóteses sobre plataformas de IA e sincronizar `public/llms.txt` e
`public/llms-full.txt` a partir da mesma fonte das páginas canônicas.

## Conteúdo acessível no HTML inicial

1. **Renderização sem JavaScript:** no Astro, mantenha o conteúdo principal
   (título, texto, tabelas, perguntas frequentes, autoria, datas e fontes) no
   HTML inicial da rota. Não coloque informação essencial dentro de
   `client:only` nem dependente de requisição remota após clique.
2. **Comparação de resposta:** diferencie o que chega no HTML inicial, o que
   aparece após hidratação e o que exige interação. Um acordeão cujo texto já
   está no DOM inicial é legível sem clique; um botão que busca texto via API
   não é.
3. **Acesso público real:** um teste local retornando 200 não confirma acesso
   público em produção. Confira CDN, WAF, autenticação e desafios de navegador
   no host publicado. Simular `User-Agent` ajuda a comparar respostas, mas não
   autentica o crawler oficial da plataforma.

## Autoria, datas e fontes

- Identifique autoria, escopo e fontes das afirmações verificáveis diretamente
  no texto visível da página. Dados estruturados complementam o texto, sem
  substituí-lo.
- Diferencie data de publicação, data de revisão editorial e data técnica do
  build. Nunca sobrescreva a data editorial a cada build para simular
  atualização inexistente.
- Separe busca, consulta pontual, apresentação de fontes e treinamento na
  documentação da plataforma avaliada. Uma regra de acesso para treinamento não
  se aplica automaticamente a busca.
- Para recursos de busca com IA (como AI Overviews e AI Mode), siga os
  fundamentos de SEO e clareza do conteúdo; não trate `llms.txt` ou marcação
  especial como requisito obrigatório desses recursos quando a documentação
  oficial não exigir.

## `public/llms.txt` e `public/llms-full.txt`

Não imponha esses arquivos a todo site; quando o projeto optar por publicá-los:

- **`public/llms.txt`:** resumo estruturado do site com nome, descrição curta,
  links principais usando URLs absolutas do domínio de produção e apontamento
  para `/llms-full.txt` quando o conteúdo integral existir.
- **`public/llms-full.txt`:** compilado integral derivado da mesma fonte das
  páginas canônicas e das coleções publicadas, com a URL absoluta de cada seção.

Regras obrigatórias:

1. **Somente conteúdo publicado:** exclua rascunhos, datas futuras, conteúdo
   privado, rotas `indexable: false`, credenciais e dados pessoais não
   publicados.
2. **URLs absolutas:** links relativos reprovam a conferência de `llms.txt` e
   `llms-full.txt`.
3. **Sincronia entre resumo e integral:** se `llms.txt` aponta para
   `llms-full.txt`, o arquivo integral precisa existir e estar atualizado; se o
   projeto escolher não publicar o integral, remova o apontamento do resumo e
   registre a escolha.
4. **Geração determinística:** gere os dois arquivos por script versionado com
   ordenação estável e modo `--check` que falha quando o arquivo no disco
   diverge do esperado. Nunca edite o arquivo gerado à mão para corrigir texto:
   corrija a página ou a coleção de origem e regenere.
5. **Revisão humana do integral:** antes de publicar, confirme por leitura que
   `llms-full.txt` não contradiz as páginas canônicas nem expõe texto de
   rascunho.

## Limites de observação

Nenhuma alteração técnica ou editorial garante citação por um sistema externo
de IA. Quando registrar uma observação num produto externo, anote consulta,
data, produto, idioma e URL citada; ausência de citação não comprova falha de
rastreamento.
