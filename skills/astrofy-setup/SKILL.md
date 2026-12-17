---
name: astrofy-setup
description: Prepara um site Astro para o Astrofy 1.0. Cria um site novo pelo astrofy-starter-kit ou adota o Astrofy num site Astro que já existe, escreve o astrofy.toml validado pelo contrato com uma pergunta por vez, monta a estrutura de pastas (specs/, src/content/, DESIGN.md, brand/), cria o D1 e o R2 do site na conta Cloudflare do dono sem gravar segredo, define idiomas e rotas de base, e migra projetos do Astrofy 0.14 (.astrofy/, .sitespec/, VIEWSPEC.md). Use quando o site ainda não tem astrofy.toml, quando a pessoa pedir para começar, configurar ou migrar um site com Astrofy, ou para mudar idiomas, Cloudflare ou caminhos do astrofy.toml.
---

# Astrofy setup

Deixa o site pronto para as outras skills: `astrofy.toml` válido, pastas do
1.0, Cloudflare do dono e idiomas definidos. Não cria páginas nem muda o
visual do site.

## Leitura prévia

| Situação | Referência |
| --- | --- |
| Site novo | [references/projeto-novo.md](references/projeto-novo.md) |
| Site Astro que já existe | [references/projeto-existente.md](references/projeto-existente.md) |
| Projeto do Astrofy 0.14 | [references/migracao-014.md](references/migracao-014.md) |
| Escrever ou alterar o `astrofy.toml` | [references/astrofy-toml.md](references/astrofy-toml.md) |
| Pastas e `.gitignore` | [references/estrutura.md](references/estrutura.md) |
| D1, R2 e hospedagem | [references/cloudflare.md](references/cloudflare.md) |
| Idiomas e rotas de base | [references/idiomas-e-rotas.md](references/idiomas-e-rotas.md) |

Modelos em `assets/`: [astrofy.toml](assets/astrofy.toml) e
[DESIGN.md](assets/DESIGN.md).

## Regras

1. **Studio conferido.** Rode antes a conferência do Studio da skill
   `astrofy` (`references/studio.md` da orquestradora). Com o Studio, prefira
   `astrofy create`, `astrofy setup` e `astrofy migrate` quando o `--help`
   listar esses comandos. Sem ele, siga os roteiros destas referências.
2. **Adotar não é reescrever.** Num site existente, nenhuma página,
   componente, estilo ou dependência muda nesta skill. Ela só acrescenta
   arquivos e pastas.
3. **Inferir antes de perguntar.** Leia `package.json`, `astro.config.*`,
   o remoto do Git e a hospedagem atual. Pergunte só o que sobrar, uma
   pergunta por vez, com três opções e a recomendada primeiro.
4. **Nenhum segredo em arquivo.** Token do Cloudflare, chaves de API e
   senhas ficam fora do `astrofy.toml`, do `.env` versionado e do relato. O
   schema recusa campos de segredo.
5. **Validar o que escreveu.** O `astrofy.toml` passa pelo schema
   `astrofy-toml` antes da entrega.
6. **Gravar resposta antes da próxima pergunta.** Cada resposta entra no
   `astrofy.toml` (ou nas notas da migração) assim que chega.

## Passos

### 1. Reconhecer o projeto

- Sem `package.json` com `astro`: site novo.
- Com Astro e sem `astrofy.toml`: projeto existente. É um projeto do 0.14
  só se houver trabalho no formato antigo: `.sitespec/`, `VIEWSPEC.md`,
  `viewspec/`, `designfy.json`, `.astrofy/pages/` ou
  `.astrofy/setup-state.json`. A pasta `.astrofy/config/` sozinha é
  gravada pelo `astrofy init` e pelo `skills install` da linha 0.15: o site
  é adotado, não migrado, e `project.json` e `paths.json` servem de fonte
  para `[site]` e `[paths]`
  ([migracao-014.md](references/migracao-014.md#como-reconhecer-o-014)).
- Com `astrofy.toml`: o pedido é ajuste de configuração; vá direto ao
  bloco pedido em [references/astrofy-toml.md](references/astrofy-toml.md).

Em monorepo, a raiz do site é o pacote que tem `astro` nas dependências e
o `astro.config.*`, não a pasta do lockfile.

### 2. Criar ou adotar

Siga [projeto-novo.md](references/projeto-novo.md),
[projeto-existente.md](references/projeto-existente.md) ou
[migracao-014.md](references/migracao-014.md).

### 3. Escrever o `astrofy.toml`

Parta de [assets/astrofy.toml](assets/astrofy.toml) e preencha bloco a bloco
com [references/astrofy-toml.md](references/astrofy-toml.md).

### 4. Montar as pastas

Crie o que faltar de [references/estrutura.md](references/estrutura.md),
sem apagar nada que já exista.

### 5. Cloudflare

Crie ou ligue o D1 e o R2 do site, aplique o SQL do D1 e registre os nomes
públicos, pelo roteiro de [references/cloudflare.md](references/cloudflare.md).
Se a pessoa ainda não tem acesso à conta, deixe os nomes escolhidos no
`astrofy.toml` e registre a pendência. Quando o pedido é só planejar, esta
etapa fica sempre para depois, pelo setup mínimo da orquestradora
(`../astrofy/SKILL.md`, passo 2.1).

### 6. Idiomas e rotas

Defina idioma padrão, idiomas e barra final com
[references/idiomas-e-rotas.md](references/idiomas-e-rotas.md) e confira o
`astro.config.*` do site.

### 7. Validar e relatar

Valide o `astrofy.toml` (`astrofy check` ou o validador portátil da skill
`astrofy`), confira o `git status` e relate com o modelo da orquestradora.

## Saída

A linha do Studio, o tipo de projeto (novo, adotado ou migrado do 0.14;
site com só `.astrofy/config/` conta como adotado), se o setup foi mínimo
(pedido só de planejamento) ou completo,
o `astrofy.toml` validado, as pastas criadas, os nomes do D1 e do R2 (e se
foram criados ou só reservados), os idiomas, as pendências com a pessoa e,
na migração, a lista do que foi convertido e do que ficou para a primeira
tarefa de cada página.
