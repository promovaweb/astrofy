# Site novo

Um site novo nasce do `astrofy-starter-kit`, o repositório template público
com a base do Astrofy 1.0 e os kits por tipo de site.

## O que a base traz

- layout, home e o vocabulário base de containers e widgets;
- `specs/` vazio, com `pages/`, `landings/` e `tasks/`;
- `src/content/` com `pages/`, `landings/`, `shared/` e `templates/`;
- `DESIGN.md` inicial e `brand/`;
- Cloudflare configurado para o `cf`.

Os kits ficam em `kits/` do starter e acrescentam o que cada tipo de site
usa: institucional, SaaS ou produto, infoproduto com landings, blog e
documentação.

## Com o Studio

Se o `astrofy --help` listar `create`, use o Studio: ele copia o starter,
aplica o kit e já grava o `astrofy.toml`.

```bash
astrofy create --help
```

Siga as opções que a versão instalada mostrar e depois confira o
`astrofy.toml` com [astrofy-toml.md](astrofy-toml.md).

## Sem o Studio

### 1. Criar o repositório pelo template

Com a CLI do GitHub:

```bash
gh repo create <dono>/<site> --template promovaweb/astrofy-starter-kit --private --clone
```

Sem a CLI do GitHub, pelo `create astro`:

```bash
npm create astro@latest <pasta-do-site> -- --template promovaweb/astrofy-starter-kit
```

### 2. Escolher o kit

Pergunte, uma vez, qual kit aplicar:

```text
Pergunta: que tipo de site é este?

1. Institucional (recomendada para empresa ou serviço): home, sobre, serviços e contato.
2. SaaS ou produto: home de produto, recursos, planos e documentação.
3. Infoproduto com landings: páginas de campanha com conversão e fim de campanha.

Ou descreva outra resposta (blog, documentação, ou nenhum kit).
```

Aplique o kit copiando a pasta de `kits/<kit>/` para a raiz do site, como o
README do starter descrever, e grave o id do kit em `site.kit`.

### 3. Instalar e conferir

```bash
npm install
npx astro check
```

Registre o resultado do `astro check` antes de seguir. Erro que já vem do
template vai para o relato, não é corrigido nesta skill.

## Template ainda indisponível

Se o `astrofy-starter-kit` não estiver publicado ou não responder, crie um
Astro mínimo e monte as pastas à mão:

```bash
npm create astro@latest <pasta-do-site> -- --template minimal
```

Depois siga [estrutura.md](estrutura.md) e use os modelos de `assets/`.
Registre no relato que o site não veio do starter e que os kits não foram
aplicados.

## Depois de criar

Volte ao passo 3 do `SKILL.md`: `astrofy.toml`, pastas, Cloudflare e
idiomas.
