# Coleções e Content Layer no Astro

Regras para configurar `src/content.config.ts`, loaders, schemas Zod e a
seleção única de itens publicáveis no Astrofy 1.0.

## Quando usar Markdown/MDX e quando usar JSON

No Astrofy 1.0, páginas institucionais e landings montadas por seções vivem em
JSON (`src/content/pages/` e `src/content/landings/`). Coleções editoriais e
seriadas continuam em Markdown ou MDX:

- blog (`kind: "posts"`);
- documentação, guias e referências (`kind: "docs"`);
- eventos com data, horário e fuso (`kind: "events"`);
- glossário, changelogs, notas de versão e coleções próprias (`kind: "custom"`).

O formato `json` em `collection.contentFormat` serve para catálogos de dados
estruturados (por exemplo, `kind: "products"` ou fichas técnicas geradas por
integração) que não têm corpo em prosa longa.

## Definição na Content Layer

Antes de escrever código, confira a versão instalada do `astro` no `package.json`
e no lockfile. Na Content Layer do Astro, as coleções vivem em
`src/content.config.ts`, com `defineCollection` de `astro:content`, loaders de
`astro/loaders` e validação Zod de `astro/zod`:

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    author: z.string().min(1),
    tags: z.array(z.string().min(1)).default([]),
    image: z.string().min(1).optional(),
    canonical: z.string().url().optional(),
  }),
});

export const collections = { blog };
```

Regras para o loader e a renderização:

- Use `glob()` quando cada entrada for um arquivo `.md` ou `.mdx`.
- Use `file()` quando várias entradas viverem num único arquivo JSON, YAML ou
  TOML.
- Consulte entradas com `getCollection('<nome>')` e `getEntry('<nome>', id)`.
- Renderize o corpo com `const { Content, headings } = await render(entry)`
  importado de `astro:content`. Não use o método legado `entry.render()`.
- Tipifique props com `CollectionEntry<'<nome>'>` para manter o contrato entre
  schema e template.
- Após alterar o schema, sincronize a Content Layer ou reinicie o servidor de
  desenvolvimento antes de validar tipos com `astro check`.

## Coleção build-time x coleção live

- **Build-time (padrão):** carrega arquivos locais ou fontes sincronizadas no
  momento do build. Suporta MDX, otimização de imagens e geração estática com
  `getStaticPaths()`.
- **Live (sob requisição):** consulta a fonte externa a cada requisição. Não
  renderiza MDX, não otimiza imagens em runtime e não persiste no data store.
  Registre o motivo na `notes` da PAGESPEC sempre que escolher uma coleção live
  e documente como publicações futuras e retiradas chegam ao ar.

## Seleção única de entradas publicáveis

Centralize o filtro de publicação num módulo único (por exemplo,
`src/lib/collections/<coleção>.ts`) e reutilize a mesma função em:

1. geração de rotas individuais (`getStaticPaths`);
2. arquivos paginados (listagem principal);
3. páginas de taxonomia (tags, categorias, autores);
4. sitemap, feed RSS e `llms-full.txt`.

Regras da seleção:

- Exclua entradas com `draft: true` (ou status diferente de publicado) em builds
  de produção.
- Compare `pubDate` com um relógio explícito e fuso definido no projeto. Em
  testes automatizados, injete o instante de referência para que o resultado não
  dependa do relógio da máquina.
- Ordene por data decrescente (ou campo explícito de ordem em `docs`) com
  desempate estável por `entry.id`:

```ts
export function sortEntries<T extends { id: string; data: { pubDate: Date } }>(
  entries: T[],
): T[] {
  return [...entries].sort((a, b) => {
    const diff = b.data.pubDate.getTime() - a.data.pubDate.getTime();
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}
```

## Coleções grandes e mapa do Studio

No Astrofy Studio, coleções grandes (blog, docs, glossário, changelogs) são
agrupadas num único nó do mapa de páginas, com contagem, estado resumido e lista
paginada sob demanda. Para que isso funcione bem:

- Mantenha nomes de arquivo e `id` em kebab-case previsível, sem misturar
  coleções distintas na mesma pasta.
- Quando uma coleção tiver múltiplos idiomas, adote uma convenção única
  (prefixo de pasta `<idioma>/<slug>.md` ou campo `locale` no frontmatter) e
  documente-a em `collection.notes` na PAGESPEC.
- Evite duplicar o mesmo texto em arquivos paralelos: toda tradução aponta para
  a mesma chave lógica de entrada quando o site oferece troca de idioma.

## Alteração de coleção existente

Ao ajustar o schema de uma coleção que já tem conteúdo publicado:

1. Compare campos legados e atuais antes de renomear qualquer chave.
2. Preserve datas factuais (`pubDate`) e slugs publicados.
3. Teste a validação com uma entrada real existente e com uma entrada inválida
   proposital para confirmar que o erro aponta arquivo e campo.
4. Se algum slug precisar mudar, registre os redirecionamentos 301 em
   `_redirects` pela skill `astrofy-seo`.
