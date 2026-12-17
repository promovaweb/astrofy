---
name: astrofy-deploy
description: Conduz configuração de hospedagem, build reproduzível e publicação de sites Astro no Astrofy 1.0. Cobre Cloudflare Workers ou Pages como padrão (via cf ou Wrangler) e adaptadores aceitos (Netlify, Vercel, VPS estática), publicação estrita da branch main com agendamento por publishAt, geração de _redirects a partir das specs, encerramento de campanhas de LANDINGSPEC (HTTP 301 ou 410), pull requests no GitHub e verificações pós-merge e pós-deploy. Use ao configurar hospedagem, preparar build, gerar redirects, encerrar landings ou publicar uma entrega aprovada.
---

# Astrofy deploy

Dona do build, da hospedagem, dos redirects gerados, do encerramento de
campanhas das landings e da publicação no Astrofy 1.0. Garante que só o que
está aprovado e mesclado na `main` vá para o ar, sem publicar sem autorização
explícita e sem criar prévia por branch fora do painel.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Cloudflare Workers ou Pages, `cf`, Wrangler e adaptadores | [references/cloudflare-e-hospedagem.md](references/cloudflare-e-hospedagem.md) |
| Build reproduzível, publicação só da `main` e `publishAt` | [references/build-e-publicacao-main.md](references/build-e-publicacao-main.md) |
| `_redirects` gerados e fim de campanha das landings (301 ou 410) | [references/redirects-e-fim-de-campanha.md](references/redirects-e-fim-de-campanha.md) |
| PR no GitHub, pós-merge, conferência em produção e restauração | [references/github-pr-e-pos-merge.md](references/github-pr-e-pos-merge.md) |

Modelos validados em `assets/`:

- [astrofy-deploy-exemplo.toml](assets/astrofy-deploy-exemplo.toml) (`astrofy-toml`)
- [landingspec-fim-campanha-exemplo.json](assets/landingspec-fim-campanha-exemplo.json) (`landingspec`)

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes de
   alterar configuração ou preparar publicação. Com o Studio, rode
   `astrofy check` antes do deploy. Sem ele, valide `astrofy.toml` e as specs
   com `../astrofy/scripts/validar-contrato.mjs`.
2. **Só publica o que está na `main`.** A publicação em produção e a
   publicação agendada (`publishAt`) só incluem conteúdo aprovado e já mesclado
   na `productionBranch` (`main`). Conteúdo ainda em branch ou sem aprovação
   fica fora do build e dispara alerta.
3. **Sem prévia por branch.** Revisão e aprovação acontecem na prévia do
   painel, nunca por link de preview do Cloudflare Pages nem por deploy de
   branch.
4. **Sem publicação sem autorização.** Rode `dry-run`, conferência de bundle e
   testes locais primeiro. Nunca execute deploy real em produção nem merge de
   PR sem ordem explícita da pessoa ou automação autorizada.
5. **Cloudflare como padrão, provedor preservado.** Cloudflare Workers ou Pages
   é o destino padrão configurado em `cloudflare.hosting` no `astrofy.toml`.
   Preserve o provedor, o adaptador e o modo existentes; qualquer migração
   (Wrangler para `cf`, Pages para Workers ou troca de adaptador) exige tarefa
   própria.
6. **Zero segredos versionados.** Tokens de CI (`CLOUDFLARE_API_TOKEN`,
   `CLOUDFLARE_ACCOUNT_ID`), arquivos `.dev.vars*` e `.env*` nunca entram no
   Git nem nos relatórios.

## Passos

### 1. Conferir o Studio e classificar o ambiente

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml`
(`cloudflare.hosting`, `automations`, `limits.maxBuildMinutes`), `package.json`
(`engines`, scripts, adaptador), lockfile, `astro.config.*` e `cloudflare.config.ts`
ou `wrangler.*`.

### 2. Configurar ou validar a hospedagem

Siga [references/cloudflare-e-hospedagem.md](references/cloudflare-e-hospedagem.md):

- Classifique o alvo (estático, `@astrojs/cloudflare` em Workers, Wrangler
  legado ou adaptador externo aceito).
- Escolha e registre o caminho de build (`cf` ou `astro build` + `wrangler deploy`)
  respeitando a versão instalada do Astro e do Node.
- Valide com `--dry-run` e `cf workers check` (quando o caminho for `cf`) sem
  enviar requisições à API.

### 3. Preparar build limpo, `publishAt` e `_redirects`

Siga [references/build-e-publicacao-main.md](references/build-e-publicacao-main.md)
e [references/redirects-e-fim-de-campanha.md](references/redirects-e-fim-de-campanha.md):

- Execute build limpo com o lockfile adotado e confira diretório publicável e
  entrypoint do adaptador.
- Confira que só páginas e landings aprovadas/publicadas com `publishAt`
  vencido entram no build, e que sitemap, `llms.txt`, `robots.txt` e
  `_redirects` refletem as specs.
- Confira landings vencidas (`lifecycle.endsAt`) e valide que `onEnd` gera 301
  para `targetRoute` diferente da própria rota ou 410 sem `targetRoute`.

### 4. Conduzir PR no GitHub e ações pós-merge

Siga [references/github-pr-e-pos-merge.md](references/github-pr-e-pos-merge.md):

- Confirme que o portão de qualidade (`astrofy-quality`) e a revisão humana
  item a item estão concluídos antes do merge na `main`.
- Em publicação autorizada, associe o artefato ao SHA do commit, guarde o
  identificador da implantação anterior para restauração e confira a URL
  pública (rota prerenderizada, rota sob demanda, ativo, 404 e redirects com
  status e cabeçalhos).
- Registre a marca de deploy em `chart_annotations` e encaminhe a medição
  pós-deploy de PageSpeed (`astrofy-performance`) e a janela `measurement`
  (`astrofy-data`).

## Saída

O relato traz: a linha do Studio, provedor e caminho de build escolhidos,
versões exatas (Node, Astro, adaptador, `cf` ou Wrangler), estado do build
limpo e do `--dry-run`, redirects e fins de campanha conferidos, PR/commit e
identificador da versão publicada (e da anterior para restauração), rotas
testadas com status HTTP e o que ficou sem conferir.
