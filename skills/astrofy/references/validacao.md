# Validar sem o Studio

Como conferir um arquivo do site contra o schema do contrato quando o
Astrofy Studio não está instalado. O procedimento usa só Node.js e npm, e
roda igual nos quatro agentes.

## 1. Obter os contratos

Os JSON Schemas do 1.0 ficam no repositório público do Astrofy, em
`contracts/schemas/`. Copie a pasta `contracts/` para `.astrofy/contracts/`
do site, sem trazer o resto do repositório:

```bash
tmp=".astrofy/cache/contratos-clone"
mkdir -p .astrofy/cache
rm -rf "$tmp"
git clone --depth 1 --filter=blob:none --sparse https://github.com/promovaweb/astrofy.git "$tmp/astrofy"
git -C "$tmp/astrofy" sparse-checkout set contracts
rm -rf .astrofy/contracts
cp -R "$tmp/astrofy/contracts" .astrofy/contracts
git -C "$tmp/astrofy" rev-parse HEAD > .astrofy/contracts/ORIGEM
rm -rf "$tmp"
```

A pasta temporária fica dentro do site, em `.astrofy/cache/`, que o
`.astrofy/.gitignore` gravado pelo `astrofy init` já ignora. Assim nada é
escrito fora da raiz do site. Sem esse `.gitignore`, acrescente
`.astrofy/cache/` às linhas do passo 3.

`ORIGEM` guarda o commit copiado, para saber depois de qual versão vieram
os schemas. Para fixar uma versão, troque o clone por
`git clone --depth 1 --branch <tag> ...`.

Os schemas se referenciam pelo `$id`
(`https://astrofy.promovaweb.com/contracts/1.0/...`). O validador registra
todos os arquivos da pasta antes de validar, então nada é buscado na rede.

## 2. Ter as dependências

O validador usa `ajv`, `ajv-formats` e `smol-toml` (para o
`astrofy.toml`). Ele procura os pacotes, nesta ordem, no próprio site, em
`.astrofy/tools/` e ao lado do script. Se o site não tem esses pacotes,
instale numa pasta de ferramentas, sem mexer no `package.json` do site:

```bash
npm install --prefix .astrofy/tools ajv@8 ajv-formats@3 smol-toml@1
```

## 3. Ignorar as cópias no Git

`.astrofy/contracts/` e `.astrofy/tools/` são cópias locais. Acrescente ao
`.gitignore` do site, se ainda não estiverem:

```text
.astrofy/contracts/
.astrofy/tools/
.astrofy/cache/
```

O resto de `.astrofy/` (como o manifesto de imagens) continua no Git.

## 4. Rodar o validador

O script fica em `scripts/validar-contrato.mjs` desta skill. Rode a partir
da raiz do site, com o caminho da skill instalada no seu agente:

```bash
node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs astrofy.toml specs/pages/index.json
```

O contrato de cada arquivo sai do caminho:

| Caminho | Contrato |
| --- | --- |
| `astrofy.toml` (qualquer `.toml`) | `astrofy-toml` |
| `specs/pages/**.json` | `pagespec` |
| `specs/landings/**.json` | `landingspec` |
| `specs/tasks/<id>-<slug>.json` | `sitepec` |
| `**/*.layout.json` | `layout` |
| `**/*.widget.json` | `widget` |
| `src/content/templates/*.json` | `template` |
| `src/content/shared/**.json` | `shared` |
| `src/content/structured-data/*.json` | `structured-data` |
| `src/content/events.json` | `events` |
| `.astrofy/images.json` | `image` |

Para outro caminho, force com `--contrato <nome>`. Para outra pasta de
schemas, use `--schemas <pasta>` ou a variável `ASTROFY_CONTRACTS`. Com
`--json`, a saída vem em `{ ok, schemas, results }`.

| Código de saída | Significado |
| --- | --- |
| 0 | todos os arquivos válidos |
| 1 | algum arquivo inválido ou sem contrato |
| 2 | uso incorreto |
| 3 | dependência ou pasta de schemas ausente |

O JSON de conteúdo das páginas (`src/content/pages/<rota>.<idioma>.json`)
não tem schema em `contracts/`: ele é validado pelas Content Collections do
próprio site, com o `astro check` ou o `astro build`.

## 5. Sem Node no ambiente

Se o ambiente não tem Node, leia o schema do contrato e confira à mão os
campos de `required`, os `enum` e os `pattern` do arquivo gravado. Registre
no relato que a validação foi manual.

## Conferências cruzadas

O JSON Schema não compara valores entre arquivos. Sem o Studio, faça as
conferências abaixo lendo o projeto. As que pedem build, banco ou captura
ficam para o Studio e entram em "Sem conferir".

### Dá para conferir lendo o projeto

- `site.defaultLocale` consta em `site.locales`, e `site.url` usa o
  `site.domain`.
- Cada spec tem em `content.files` e em `seo` exatamente os idiomas de
  `locales`.
- Os caminhos de conteúdo e de layout seguem a rota: `/planos/` vira
  `src/content/pages/planos.<idioma>.json` e `planos.layout.json`; a home
  usa `index`; rota dinâmica mantém os colchetes.
- Toda ligação `content` do layout existe no JSON de conteúdo de cada
  idioma.
- Todo item `shared` citado no layout consta em `content.sharedRefs` da
  spec e existe em `src/content/shared/<tipo>/<id>.<idioma>.json`.
- Os ids dos nós do layout e da checklist da SITEPEC não se repetem.
- Cada seção obrigatória da PAGESPEC tem um container com o seu
  `sectionType`.
- Todo `widget.id` e `template.id` do layout existe no registro.
- Na LANDINGSPEC, o 301 do fim de campanha não aponta para a própria rota,
  e o evento da conversão consta em `src/content/events.json`.
- Na SITEPEC, `updatedAt` não é anterior a `createdAt`.

### Fica para o Studio

- Mapa seção para componente extraído do `.astro`.
- Versões semver compatíveis entre layout e registros.
- Manifesto de imagens contra o peso real das variantes.
- JSON-LD montado contra os `structuredDataTypes` da spec.
- SQL do D1 contra os manifestos de tabelas.
- Landing vencida no ar, capturas, axe e métricas.
