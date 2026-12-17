# Build reproduzível, publicação só da `main` e `publishAt`

O build do site precisa ser determinístico, respeitar o contrato de status e
data de publicação e gerar os arquivos derivados das specs sem intervenção
manual.

## Preparação e build limpo

1. **Versões e compatibilidade:** leia `engines` e `peerDependencies` do Astro,
   das integrações e do adaptador no `package.json` e no lockfile. Compare com
   o Node local, do CI e do provedor de hospedagem, e registre as versões
   exatas no relato.
2. **Classificação de rotas por prerender:** `output: "static"` pode conter
   rotas sob demanda quando há adaptador e `export const prerender = false`;
   `output: "server"` apenas inverte o padrão.
3. **Instalação e build limpo:** instale dependências respeitando o lockfile do
   gerenciador adotado e gere uma saída nova. Um build com erro nunca autoriza
   reaproveitar `dist/` antigo.
4. **Diretório publicável e entrypoint:** identifique a saída exata do
   adaptador. Em sites com SSR ou middleware, nunca publique apenas
   `dist/client`; o runtime do hospedeiro precisa do entrypoint do servidor
   (por exemplo, `dist/server/entry.mjs` em Node standalone ou o bundle do
   Worker no Cloudflare).
5. **Tempo limite:** respeite `limits.maxBuildMinutes` configurado em
   `astrofy.toml`.

## Publicação somente da `main` e `publishAt`

No Astrofy 1.0, toda publicação em produção parte exclusivamente da
`cloudflare.hosting.productionBranch` (`main`):

- Cada página (`PAGESPEC`) e landing (`LANDINGSPEC`) declara `publication.status`
  (`draft`, `review`, `approved`, `published`) e pode declarar `publishAt`
  (data/hora ISO 8601 com fuso).
- O build de produção inclui apenas itens com status `approved` ou `published`
  cujo `publishAt` (quando presente) já tenha vencido.
- **Agendamento (`scheduled-publish`):** uma automação no `astrofy.toml`
  dispara o deploy da `main` na data de `publishAt`, publicando o conteúdo que
  já passou pela revisão humana e pelo merge.
- **Conteúdo fora da `main` ou sem aprovação:** se a data de `publishAt` chegar
  enquanto a página ainda está numa branch de tarefa ou sem aprovação humana,
  ela fica fora do build e gera um alerta (`alerts`) para o dono e o revisor.

## Arquivos gerados pelas specs no build

A integração Astro do Astrofy lê `specs/pages/` e `specs/landings/` no momento
do build e produz automaticamente:

| Arquivo gerado | Regra de geração |
| --- | --- |
| `sitemap*.xml` | Apenas rotas publicadas e com `seo.<idioma>.indexable: true` |
| `llms.txt` | Resumo estruturado apenas de conteúdo publicado |
| `robots.txt` | Diretivas coerentes com produção e referência ao sitemap |
| `_redirects` | Regras 301 e 410 vindas das landings vencidas e das importações |

Não edite esses arquivos à mão quando a integração estiver ativa; altere a spec
ou a configuração de origem e regenere pelo build.

## Conferência pré-publicação no runtime

Antes de publicar, teste o artefato gerado no `astro preview` ou no runtime do
adaptador (`cf dev` / `wrangler dev`) cobrindo quatro casos mínimos:

1. Uma rota prerenderizada (status `200`, HTML completo e cabeçalhos).
2. Uma rota sob demanda ou endpoint, quando existir.
3. Um ativo estático (CSS, JS ou imagem otimizada).
4. Uma URL inexistente (status `404` real, sem redirecionar para a home).
