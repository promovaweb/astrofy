# Estrutura de pastas do 1.0

As pastas que o setup garante. Os caminhos são os padrões de `[paths]` do
`astrofy.toml`; se o site usa outros, siga o `astrofy.toml`.

```text
astrofy.toml
DESIGN.md
brand/
└── README.md
specs/
├── pages/
├── landings/
└── tasks/
src/content/
├── pages/
├── landings/
├── shared/
└── templates/
```

## Como criar

Crie só o que falta. Pastas vazias levam um `.gitkeep` para entrar no Git.

```bash
for d in specs/pages specs/landings specs/tasks \
         src/content/pages src/content/landings src/content/shared src/content/templates \
         brand; do
  mkdir -p "$d"
  [ -z "$(ls -A "$d")" ] && touch "$d/.gitkeep"
done
[ -f DESIGN.md ] || cp <pasta-da-skill-astrofy-setup>/assets/DESIGN.md DESIGN.md
```

`brand/README.md` explica em duas linhas que a pasta guarda a base da marca
(voz, termos, logo e cores) e que a `astrofy-brand` a preenche.

## O que cada pasta recebe

| Pasta | Recebe | Skill dona |
| --- | --- | --- |
| `specs/pages/` | PAGESPEC por rota | `astrofy-pages` |
| `specs/landings/` | LANDINGSPEC por campanha | `astrofy-landings` |
| `specs/tasks/` | SITEPEC por tarefa, com `.md` de leitura gerado pelo Studio | `astrofy-tasks` |
| `src/content/pages/` | conteúdo por idioma e layout das páginas | `astrofy-content`, `astrofy-layout` |
| `src/content/landings/` | conteúdo por idioma e layout das landings | `astrofy-content`, `astrofy-layout` |
| `src/content/shared/` | biblioteca compartilhada por tipo e idioma | `astrofy-content` |
| `src/content/templates/` | templates do construtor | `astrofy-layout` |
| `DESIGN.md` | guia de design com ids de regra | `astrofy-design` |
| `brand/` | base da marca | `astrofy-brand` |

`src/content/events.json`, `src/content/structured-data/` e
`.astrofy/images.json` nascem com as skills de dados, JSON-LD e imagens,
não no setup.

## Conflito com o que já existe

Se `src/content/pages/` já guarda uma coleção do site (Markdown, por
exemplo), não mova nada. Escolha outro caminho em `[paths]`, como
`src/content/astrofy-pages`, e registre no relato. O mesmo vale para
`specs/` e `brand/`.

## `.gitignore`

Acrescente, se não estiverem:

```text
.astrofy/contracts/
.astrofy/tools/
.dev.vars
.env
.env.*
!.env.example
```

O resto de `.astrofy/` fica no Git. `.dev.vars` e `.env` guardam valores
locais e nunca são versionados.
