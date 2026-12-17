# Cloudflare Workers, Pages e adaptadores de hospedagem

No Astrofy 1.0, Cloudflare Workers ou Pages é a hospedagem padrão e sugerida,
enquanto o D1 e o R2 na conta Cloudflare do dono seguem exigidos mesmo quando o
site usa outro provedor.

## Configuração em `astrofy.toml`

O bloco `[cloudflare.hosting]` declara o destino sem segredos:

```toml
[cloudflare.hosting]
provider = "cloudflare-workers"
projectName = "site-exemplo"
productionBranch = "main"
```

Provedores aceitos pelo contrato `astrofy-toml.schema.json`:

| `provider` | Uso típico |
| --- | --- |
| `cloudflare-workers` | Padrão para sites estáticos ou com rotas sob demanda via `@astrojs/cloudflare` |
| `cloudflare-pages` | Projetos já hospedados no Cloudflare Pages |
| `netlify` | Adaptador Netlify quando a conta já opera lá |
| `vercel` | Adaptador Vercel quando a conta já opera lá |
| `vps-static` | Build estático servido diretamente pelo proxy da VPS |

## Classificação do projeto Cloudflare

Antes de alterar arquivos, classifique o estado atual do repositório:

1. **Sem adaptador:** site totalmente estático; a publicação envia ativos
   gerados.
2. **Com `@astrojs/cloudflare`:** rotas com `prerender = false` rodam em
   Cloudflare Workers.
3. **Com `wrangler.jsonc`, `wrangler.json` ou `wrangler.toml` sem
   `cloudflare.config.ts`:** o projeto ainda usa Wrangler; rode `cf migrate`
   antes de qualquer comando `cf` de build, ou mantenha o caminho Wrangler.

### Caminho `cf` x caminho Wrangler

- **Pré-requisitos do `cf` (em beta):** Node.js 22.18 ou posterior,
  `"type": "module"` no `package.json` e `cf` instalado como dependência de
  desenvolvimento. Bun não é suportado para carregar `cloudflare.config.ts`.
- **Compatibilidade com a versão do Astro:** se o `cf deploy --dry-run` recusar
  a versão instalada do Astro (como Astro 6+ durante o beta do `cf`), adote e
  registre o caminho `astro build` seguido de `wrangler deploy`.
- **Nunca misture sem migrar:** não rode `cf init .`, `cf dev`, `cf build` nem
  `cf deploy` num projeto que tem apenas `wrangler.*` sem `cloudflare.config.ts`.

### Comandos e modo de build

| Caminho | Desenvolvimento | Build | Validação pré-deploy | Publicação autorizada |
| --- | --- | --- | --- | --- |
| `cf` | `cf dev` | `cf build` | `cf deploy --dry-run` e `cf workers check` | `cf deploy --prebuilt --mode production` |
| Wrangler | `astro dev` | `astro build` | `wrangler deploy --dry-run` | `wrangler deploy` |

Pontos de atenção:

- `cf build` não executa o script `build` do `package.json`; etapas extras
  entram encadeadas antes dele (por exemplo, `astro check && cf build`).
- Um build `--prebuilt` exige o mesmo `--mode` gerado pelo build (`production`
  para `cf build`). Confira o Build Output em `.cloudflare/output/v0/config.json`.
- `cf deploy --dry-run` mostra Worker, bindings e modo sem enviar requisição à
  API nem exigir credenciais.
- `cf workers check` mede tamanho do bundle e tempo de inicialização no
  ambiente local.

## Arquivos, `.gitignore` e variáveis de CI

- **`cloudflare.config.ts` (quando usar `cf`):** `defineConfig`, `worker.name`,
  `compatibilityDate`, `entrypoint`, `accountId` (quando necessário), bindings
  de D1/R2 e triggers conforme o uso real.
- **`tsconfig.json`:** inclua `cloudflare.config.ts` e `.cloudflare/types`
  quando o caminho for `cf`.
- **`.gitignore`:** garanta `.cloudflare/`, `.wrangler`, `.dev.vars*` e `.env*`.
- **CI:** use `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` vindos do cofre
  do CI, um único build por execução publicado com `--prebuilt`, e desative
  telemetria com `CF_SEND_TELEMETRY=false`.
- **Segredos de runtime:** envie por `--secrets-file` a partir de arquivo não
  versionado; registre nos relatos apenas o nome do binding, nunca o valor.
- **Sem prévia por branch:** não habilite nem dependa de `cf previews deploy`
  ou URLs de preview do Cloudflare Pages para revisão de cliente; toda revisão
  e aprovação ocorre na prévia do painel.
