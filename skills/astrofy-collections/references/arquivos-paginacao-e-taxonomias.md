# Arquivos paginados, taxonomias, RSS e eventos

Regras para páginas de listagem de coleção, paginação no Astro, taxonomias
normalizadas, feeds e ciclo de vida de coleções de eventos.

## Paginação determinística

Use `paginate()` dentro de `getStaticPaths()` sempre a partir da seleção única
e já ordenada da coleção:

```ts
export async function getStaticPaths({ paginate }) {
  const entries = await getPublishedBlogPosts();
  return paginate(entries, { pageSize: 12 });
}
```

Regras da paginação:

1. **Mesma seleção e ordenação.** A listagem nunca filtra ou ordena por conta
   própria; chama a função centralizada da coleção.
2. **`pageSize` fixo e explícito.** Aplique o mesmo `pageSize` (ou documente a
   diferença) na listagem principal e nas páginas de tag, categoria e autor.
3. **`[...page].astro` vs `[page].astro`:**
   - `[...page].astro` gera `/blog/` para a página 1 e `/blog/2/` para a página
     2. Prefira este padrão para evitar página 1 duplicada em `/blog/1/`.
   - `[page].astro` exige número em todas as páginas (`/blog/1/`, `/blog/2/`).
     Só use quando o projeto já publica esse formato.
4. **Canônica e metadados por página.** A página 2 (`/blog/2/`) tem sua própria
   URL canônica (`/blog/2/`), nunca apontando para `/blog/`, e título que
   indica a página (`Blog - Página 2`).
5. **Navegação segura.** Renderize links para `page.url.prev` e `page.url.next`
   somente quando definidos.
6. **Estado vazio utilizável.** Quando a coleção ainda não tem entradas
   publicadas, a página inicial da listagem continua respondendo com orientação
   clara em vez de erro de build ou tela em branco.

Conferência de integridade:

- Com 3 entradas publicáveis e `pageSize: 2`, o build deve gerar exatamente 2
  páginas e a união dos IDs listados deve conter os 3 IDs, sem repetição e sem
  perda.
- Rascunhos e entradas com data futura não entram em nenhuma página.

## Taxonomias (tags, categorias e autores)

- Normalize slugs de tags e categorias numa função única (minúsculas, sem
  acentos, espaços convertidos em hífen) antes de gerar rotas. Evite rotas
  duplicadas como `/blog/tag/SEO/` e `/blog/tag/seo/`.
- Reutilize a mesma função de seleção publicável para coletar as taxonomias
  ativas. Tag que só existe em rascunho não gera página pública.
- Para autores, leia nome, bio, avatar e links do item compartilhado em
  `src/content/shared/author/<id>.<idioma>.json` em vez de repetir texto em cada
  artigo.
- Evite proliferar páginas rasas de taxonomia com um único item sem conteúdo
  próprio: avalie na arquitetura com `astrofy-seo` se a taxonomia merece rota
  própria ou filtro dentro do hub.

## Feed RSS

Quando a coleção oferecer feed RSS:

- Consuma a mesma seleção publicável e a mesma ordenação determinística da
  listagem.
- Documente o limite de itens no feed (por exemplo, os 20 mais recentes) e use
  URLs absolutas derivadas do `site.url` de `astrofy.toml`.
- Não exponha rascunhos, datas futuras nem conteúdo privado no XML.

## Coleção de eventos

Para coleções com `collection.kind: "events"`:

1. **Campos mínimos no frontmatter:** `title`, `description`, `startDate` e
   `endDate` em ISO 8601 com fuso (por exemplo `2026-12-20T19:00:00-03:00`),
   `mode` (`online`, `in-person` ou `hybrid`), local ou link de acesso,
   `registrationUrl` (inscrição externa, como Luma ou Sympla) e `status`
   (`scheduled`, `cancelled`, `postponed`).
2. **Listagem ativa:** eventos encerrados (`endDate` anterior ao instante de
   referência) saem automaticamente da listagem de próximos eventos. Se o site
   mantiver histórico de edições passadas, separe-o numa seção ou aba distinta.
3. **Página do evento passado:** continua acessível informando com clareza que o
   evento terminou (e indicando gravação ou próxima edição, se houver), sem
   botão ativo de inscrição. Quando o evento for substituído por uma nova edição
   permanente, configure redirecionamento 301 pela skill `astrofy-seo`.
4. **Arquivo `.ics`:** gere um arquivo `.ics` por evento (por exemplo em
   `/eventos/<slug>.ics`) com `UID` estável, `DTSTART`, `DTEND` em UTC ou com
   `TZID`, `SUMMARY`, `DESCRIPTION` e `URL` canônica, para que a pessoa adicione
   o encontro ao calendário.
5. **Dados estruturados:** ligue o frontmatter à regra `Event` em
   `src/content/structured-data/eventos.json` pela skill
   `astrofy-structured-data`.
