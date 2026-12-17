# O `astrofy.toml`

Configuração na raiz de cada site, validada pelo contrato
`astrofy-toml.schema.json` depois da leitura do TOML. Todos os blocos são
fechados: campo desconhecido é recusado. Nenhum campo de segredo é aceito
(`token`, `secret`, `apiKey`, `password`).

Parta de [../assets/astrofy.toml](../assets/astrofy.toml). Ele já passa no
schema; troque os valores pelo que o site usa.

## Obrigatórios

`contractVersion`, `[site]`, `[paths]`, `[cloudflare]`, `[images]`,
`[preferences]` e `[integrations]`. Os demais (`[features]`, `[agents]`,
`[[automations]]`, `[limits]`, `notes`) são opcionais.

`contractVersion` é sempre `"1.0.0"` na linha 1.0.

### Campos da raiz antes das seções

`contractVersion` e `notes` são campos da raiz. Em TOML, todo campo escrito
depois de um cabeçalho de seção (`[site]`, `[limits]`) pertence àquela
seção. Por isso eles ficam no topo do arquivo, antes da primeira seção. Um
`notes` no fim do arquivo vira `limits.notes` e o schema recusa
(`/limits: must NOT have additional properties`). Para texto longo, use
string de várias linhas (`notes = """ ... """`).

## Bloco a bloco

### `[site]`

| Campo | Obrigatório | Como preencher |
| --- | --- | --- |
| `id` | sim | kebab-case estável; inferir nesta ordem: `projectId` de `.astrofy/config/project.json`, nome do repositório no remoto do Git, nome da pasta do site; o `name` do `package.json` só por último |
| `name` | sim | nome público; inferir do `<title>` da home ou do `package.json` |
| `domain` | sim | domínio sem protocolo; inferir de `site` no `astro.config.*`. Domínio provisório (`.test`, `.local`, `localhost`, `example.com`, `exemplo.*`) pode ser gravado para o arquivo validar, com a pendência em `notes` e no relato; pergunte o domínio definitivo antes do deploy |
| `url` | sim | `https://` + domínio; precisa usar o `domain` |
| `defaultLocale` | sim | código curto (`pt-BR`, `en`); precisa constar em `locales` |
| `locales` | sim | lista sem repetição, ao menos um idioma |
| `trailingSlash` | não | `always`, `never` ou `ignore`; igual ao `astro.config.*`, e `ignore` quando o `astro.config.*` não declara (padrão do Astro) |
| `kit` | não | nome da pasta do kit em `kits/` do starter, em kebab-case |

### `[paths]`

`specs`, `content`, `design` e `brand` são obrigatórios; `shared`,
`templates`, `events` e `imagesManifest` são opcionais. Todos são caminhos
relativos, sem `..` e sem barra inicial. Use os padrões de
[estrutura.md](estrutura.md) e só mude quando o site já usa o caminho para
outra coisa.

### `[cloudflare]`

| Campo | Obrigatório | Como preencher |
| --- | --- | --- |
| `d1Database` | sim | nome do D1 do site, minúsculas, números, `_` e `-` |
| `d1DatabaseId` | não | UUID público devolvido na criação do D1 |
| `r2Bucket` | sim | nome do bucket, 3 a 63 caracteres, minúsculas, números e `-` |
| `r2PublicUrl` | não | `https://` do domínio público de mídia, quando houver |
| `[cloudflare.hosting]` `provider` | sim | `cloudflare-workers`, `cloudflare-pages`, `netlify`, `vercel` ou `vps-static` |
| `[cloudflare.hosting]` `projectName` | não | nome do projeto ou Worker no provedor |
| `[cloudflare.hosting]` `productionBranch` | não | branch publicada; padrão `main` |

D1 e R2 são exigidos mesmo quando o site é hospedado fora do Cloudflare.
Sugestão de nomes: `<site.id>-site` para o D1 e `<site.id>-media` para o
R2. O roteiro de criação está em [cloudflare.md](cloudflare.md).

### `[images]`

- `originals = "r2"`, fixo: as originais ficam sempre no R2 do dono.
- `variants`: `local` (build pelo `astro:assets`, padrão recomendado), `r2`
  ou `both`.
- `[images.profiles.<nome>]`: ao menos um perfil. Cada um exige `widths`,
  `formats` (`avif`, `webp`), `quality` e `maxBytes`; `aspectRatio` e
  `fit` são opcionais. O modelo traz `hero`, `card`, `thumb`, `avatar` e
  `og`. Nome de perfil não pode lembrar segredo (`token`, `secret`,
  `password` e afins).

### `[preferences]`

- `landingNavigation`: `focus` (padrão, landing com marca sem menu) ou
  `full`.
- `approvalRoles`, `leadRetentionDays`, `auditRetentionDays` e
  `discordAlertChannel`: opcionais. O canal é só o nome público, nunca a
  URL do webhook.

### `[integrations]`

Obrigatórios: `dataforseo`, `pagespeed`, `composio`, `ga4`, `resend` e
`turnstile`, cada um com `enabled`. `unsplash` e `aiImages` são opcionais.
Aqui entram só identificadores públicos (`measurementId` do GA4,
`siteKey` do Turnstile, `fromDomain` do Resend). As chaves ficam cifradas no
Studio, nunca no arquivo. Sem o Studio, deixe tudo `enabled = false`, exceto
o que o site já usa e só precisa de identificador público.

### Opcionais

- `[features]`: recursos ativáveis (`search`, `newsletter`,
  `floatingWhatsapp`, `consentBanner`, `timedNotices`, `statusPage`,
  `structuredFaq`, `localBusinessMap`, `testimonials`, `gallery`), todos
  booleanos. Recursos de um `features.json` antigo sem campo aqui (como
  `blog`, `react`, `i18n` e `forms`) não viram campo novo: entram em
  `notes`. Blog vira coleção (`astrofy-collections`), idiomas vão para
  `[site]` e formulários são widgets do layout.
- `[agents.routes.<tipo>]`: agente (`claude`, `codex`, `agy`, `opencode`),
  `model` e `effort` por tipo de tarefa (`design`, `content`, `code`,
  `seo`, `analysis`, `translation`, `speed`, `brand`, `copy`,
  `migration`).
- `[[automations]]`: `id`, `kind`, `schedule` (cron de cinco campos) e
  `enabled`. Rodam no Studio.
- `[limits]`: `maxConcurrentAgents` é sempre `1` (uma tarefa ativa por
  site); `maxConcurrentCaptures` e `maxBuildMinutes` são livres.

## O que inferir e o que perguntar

Infira primeiro, nesta ordem: `astro.config.*` (domínio, barra final,
idiomas), `package.json` (nome), remoto do Git (id), arquivos de hospedagem
(provedor e projeto). Pergunte só o que sobrar, uma pergunta por vez, e
grave cada resposta no arquivo antes da próxima.

As perguntas mais comuns, já com três opções:

```text
Pergunta: onde o site vai ser publicado?

1. Cloudflare Workers (recomendada): mesmo lugar do D1 e do R2, deploy pelo cf.
2. Cloudflare Pages: build estático no Cloudflare, sem Worker.
3. Netlify ou Vercel: mantém o provedor atual; D1 e R2 continuam no Cloudflare.

Ou descreva outra resposta (por exemplo, VPS com build estático).
```

```text
Pergunta: em quais idiomas o site sai?

1. Só português do Brasil (recomendada para começar): pt-BR como padrão.
2. Português e inglês: pt-BR padrão, en com JSON de conteúdo próprio.
3. Inglês como padrão: en padrão, outros idiomas depois.

Ou descreva outra resposta.
```

```text
Pergunta: onde ficam as versões otimizadas das imagens?

1. No build do site (recomendada): variants = "local", pelo astro:assets.
2. No R2: variants = "r2", com r2PublicUrl de mídia.
3. Nos dois: variants = "both".

Ou descreva outra resposta.
```

## Validar

Com o Studio, `astrofy check`. Sem ele, pelo validador da skill `astrofy`:

```bash
node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs astrofy.toml
```

O schema não confere tudo. Confira à mão: `defaultLocale` está em
`locales`, `url` usa o `domain`, e o `measurementId` do GA4 combina com o
catálogo de eventos quando ele existir.
