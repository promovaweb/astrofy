# Cloudflare do dono do site

Cada site tem um D1 e um bucket R2 próprios, na conta Cloudflare do dono do
site, a mesma que hospeda o site quando a hospedagem é no Cloudflare. O D1
guarda o que nasce com o tempo (métricas, capturas, revisões, comentários,
leads); o R2 guarda as imagens originais, as capturas e os relatórios.

## Segredos

- O acesso ao Cloudflare vem do login do `cf` ou do Wrangler, guardado pelo
  próprio CLI fora do repositório, ou de `CLOUDFLARE_API_TOKEN` exportado
  só na sessão do terminal.
- Nunca grave token, chave ou senha no `astrofy.toml`, em spec, em
  `wrangler.*`, em `.env` versionado, em log ou no relato.
- As chaves das integrações (DataForSEO, PageSpeed, Composio, Resend, IA)
  são cadastradas no Astrofy Studio, que as guarda cifradas. Sem o Studio,
  elas simplesmente não são configuradas nesta etapa.
- Se a pessoa colar um token na conversa, use só na sessão e avise que ele
  não foi gravado.

## Com o Studio

Se o `astrofy --help` listar `setup`, ele cria o D1 e o R2, aplica o SQL e
grava `d1DatabaseId` no `astrofy.toml`. Confira o resultado com
`astrofy check`.

## Sem o Studio

O roteiro abaixo usa o Wrangler, que roda nos quatro agentes por `npx`.
Com o `cf` instalado, use os comandos equivalentes que `cf --help` listar
(`cf auth login`, `cf auth whoami` e os grupos de D1 e R2).

### 1. Conferir o acesso

```bash
npx wrangler whoami
```

Sem login, peça à pessoa para rodar `npx wrangler login` no próprio
terminal. Confirme que a conta mostrada é a do dono do site.

### 2. Criar o D1

```bash
npx wrangler d1 create <d1Database>
```

A saída traz o `database_id`. Grave em `cloudflare.d1DatabaseId` do
`astrofy.toml`. Ele é público, não é segredo.

Se o banco já existe (`npx wrangler d1 list`), não crie outro: use o
existente e confira o nome.

### 3. Aplicar o SQL do site

O SQL vem dos contratos, em `contracts/d1/site.sql` (a cópia em
`.astrofy/contracts/d1/site.sql`, descrita na referência de validação da
skill `astrofy`). Ele é gerado a partir de `site.tables.json` e usa
`CREATE TABLE IF NOT EXISTS`, então pode ser aplicado de novo sem perder
dados.

```bash
npx wrangler d1 execute <d1Database> --remote --file .astrofy/contracts/d1/site.sql
```

Confira as tabelas criadas:

```bash
npx wrangler d1 execute <d1Database> --remote --command "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
```

O SQL de `contracts/d1/suite.sql` pertence ao D1 da suíte, na conta da
agência, e não é aplicado no D1 do site.

### 4. Criar o R2

```bash
npx wrangler r2 bucket create <r2Bucket>
```

Se o bucket já existe (`npx wrangler r2 bucket list`), use o existente.
Domínio público de mídia é opcional: só configure quando
`images.variants` for `r2` ou `both`, e grave o endereço em
`cloudflare.r2PublicUrl`.

### 5. Hospedagem

`[cloudflare.hosting]` registra onde o site é publicado. Cloudflare Workers
é o padrão sugerido. Netlify, Vercel e build estático em VPS também são
aceitos; nesses casos, D1 e R2 continuam no Cloudflare. A configuração do
deploy em si fica com a `astrofy-deploy`.

## Sem acesso à conta agora

Grave `d1Database` e `r2Bucket` com os nomes combinados, deixe
`d1DatabaseId` de fora e registre a pendência no relato: "D1 e R2 com nome
reservado, ainda não criados". O schema aceita o arquivo assim.
