# Idiomas e rotas de base

O setup define a base: idioma padrão, idiomas do site, barra final e a
coerência entre o `astrofy.toml` e o `astro.config.*`. Tradução de texto e
SEO por idioma ficam com `astrofy-content` e `astrofy-seo`.

## Idiomas no Astrofy 1.0

- Um JSON de conteúdo por idioma: `<rota>.pt-BR.json`, `<rota>.en.json`.
- Uma spec só por página, com `locales`, `content.files` e `seo` por
  idioma.
- Um layout só por página, servindo a todos os idiomas.
- Códigos curtos no formato BCP 47: `pt-BR`, `en`, `es`.

## Passos

1. **Leia o que o site já faz.** No `astro.config.*`, procure `i18n`
   (`locales`, `defaultLocale`, `routing`, `fallback`) e `trailingSlash`.
2. **Escreva no `astrofy.toml`.** `site.defaultLocale`, `site.locales` e
   `site.trailingSlash` repetem o que o Astro usa. Divergência entre os dois
   é corrigida no `astrofy.toml`, nunca mudando URLs publicadas.
3. **Site novo com mais de um idioma.** Configure o `i18n` do Astro com os
   mesmos códigos. O padrão sugerido mantém o idioma padrão sem prefixo e
   os outros com prefixo (`/en/...`).
4. **Site existente.** Preserve a política de prefixos atual. Mudar de
   "padrão sem prefixo" para "todos com prefixo" muda URLs e vira tarefa de
   SEO, com redirects, nunca parte do setup.

## Regras de rota que valem para todo o site

- **Formato do contrato.** Rotas com barra no início e no fim, minúsculas,
  números e hífens: `/planos/`, `/blog/[...id]/`. A home é `/`.
- **Arquivo pela rota.** O nome do conteúdo e do layout segue a rota sem as
  barras das pontas; a home usa `index`.
- **`site`, `base` e `trailingSlash`** participam das URLs públicas, do
  canonical e do sitemap. Alterar qualquer um deles é tarefa de SEO, com
  conferência das rotas no build.
- **Rotas dinâmicas.** `[slug]` captura um segmento e `[...slug]` vários.
  Em página pré-renderizada, `getStaticPaths` gera só as combinações que
  existem; em rota sob demanda, valide os parâmetros antes de consultar.
- **Colisão.** Dois conteúdos com o mesmo slug na mesma rota precisam ser
  recusados ou resolvidos à mão, nunca sobrescritos.
- **Tradução ausente** não gera link para 404. Sem tradução, o seletor de
  idioma não oferece aquele idioma para a página.
- **Identidade da tradução.** A equivalência entre idiomas vem do mesmo
  arquivo de spec, não de trocar `/pt/` por `/en/` na URL.

## Conferência

- `site.defaultLocale` consta em `site.locales`.
- Os códigos do `astrofy.toml` são os mesmos do `i18n` do `astro.config.*`.
- `site.trailingSlash` é o mesmo do `astro.config.*` (ausente no Astro
  equivale a `ignore`).
- Nenhuma URL publicada mudou: compare a lista de rotas de `src/pages/`
  antes e depois.
