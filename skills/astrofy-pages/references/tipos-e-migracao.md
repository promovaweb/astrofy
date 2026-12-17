# Tipos arquiteturais, modelos e migração de `.astro`

Como classificar a rota, ligar modelos por condição de rota e migrar páginas
`.astro` existentes para o formato 1.0 na primeira tarefa.

## 1. PAGESPEC ou LANDINGSPEC?

Antes de criar a spec, confirme a fronteira:

- **Use `astrofy-pages` (PAGESPEC):** páginas permanentes do site. Inclui
  Home, Sobre, Contato, Preços, Produto, Serviço, página permanente de
  oferta/vendas, home de portal e modelos de coleção (blog, docs, eventos,
  produtos).
- **Encaminhe para `astrofy-landings` (LANDINGSPEC):** destino de campanha
  (anúncio, e-mail, post, parceiro) com uma conversão medida e prazo de
  término com redirect 301 ou HTTP 410 no fim da campanha.

## 2. Os três `pageType` da PAGESPEC

| `pageType` | Quando usar | Regras próprias |
| --- | --- | --- |
| `standard` | Página permanente comum (`/`, `/sobre/`, `/precos/`, `/contato/`, `/produto/`) | `route` fixa, `seo.<idioma>.canonical`, sem `collection` |
| `portal-home` | Home de um portal temático ou de ferramenta (`/ferramenta/`, `/portal/`) que organiza subpáginas e hubs | `route` fixa, `seo.<idioma>.canonical`, sem `collection`, costuma usar `portal-grid` em `expectedSections` e cabeçalho próprio em `templates.headerId` |
| `collection-template` | Modelo que renderiza os itens de uma Content Collection (`/blog/[...id]/`, `/docs/[...slug]/`, `/eventos/[slug]/`) | `route` dinâmica com `[param]` ou `[...param]`, `collection` obrigatório (`name`, `kind`, `contentFormat`), `seo.<idioma>.canonicalPattern`, colchetes mantidos em `content.files` e `content.layout` |

Em `collection-template`:

- Os itens da coleção continuam em Markdown, MDX ou JSON na própria coleção
  do Astro.
- O arquivo `src/content/pages/<rota-dinamica>.<idioma>.json` guarda apenas
  os textos fixos do modelo (rótulos, título de relacionados, CTA padrão).
- O corpo do item entra como widget no layout (`article-body` em
  `expectedSections`).

## 3. Modelos por condição de rota (`templates`)

Cabeçalho, rodapé e modelos de página seguem condições de rota (site
inteiro, prefixo como `/docs/*`, coleção ou páginas específicas; a condição
mais específica vence).

A PAGESPEC registra o resultado para esta rota pelo id de cada modelo:

```json
"templates": {
  "headerId": "header-site-principal",
  "footerId": "footer-site-principal",
  "pageTemplateId": "template-blog-post",
  "notes": "Aplicado por condição de coleção blog."
}
```

- `headerId` e `footerId` são obrigatórios.
- `pageTemplateId` é opcional: use quando a rota compartilha um modelo de
  página (comum em `portal-home` e `collection-template`).
- Confirme os ids em `src/content/templates/` ou nas PAGESPECs existentes do
  site para não inventar nomes paralelos.

### Site sem modelos salvos

`headerId` e `footerId` são obrigatórios mesmo quando
`src/content/templates/` está vazio e nenhuma PAGESPEC cita modelos. Nesse
caso:

1. Grave os ids dos modelos iniciais da `astrofy-widgets`
   (`header-site-principal` e `footer-site-principal`, de
   `assets/template-cabecalho.json` e `assets/template-rodape.json` daquela
   skill). Não crie nomes próprios.
2. Escreva em `templates.notes`: `Modelos reservados; ainda não existem em
   src/content/templates/. Criar pela astrofy-widgets.`
3. Inclua na SITEPEC ativa um item para a `astrofy-widgets` criar os dois
   modelos antes do layout (por exemplo, `wg01`), e registre no relato que
   a existência dos modelos ficou sem conferir.
4. Não omita `pageTemplateId` por falta de modelo: ele é opcional e só
   entra quando a rota usa um modelo de página compartilhado.

Sem pessoa para responder, essa é a opção recomendada; não faça pergunta
sobre modelos que ainda não existem.

## 4. Migração de página `.astro` na primeira tarefa

Num site Astro que adotou o Astrofy 1.0, as páginas existentes em
`src/pages/*.astro` não são convertidas todas de uma vez. Uma página ganha
PAGESPEC, conteúdo JSON e `<rota>.layout.json` quando a primeira SITEPEC
mexe nela.

Ciclo de `migration` na PAGESPEC:

| `migration.status` | Quando usar | `legacySource` |
| --- | --- | --- |
| `native` | Página criada já no Astrofy 1.0 | proibido |
| `pending` | Página `.astro` catalogada aguardando a primeira tarefa de conversão | obrigatório (ex.: `src/pages/sobre.astro`) |
| `in-progress` | Conversão em andamento numa SITEPEC ativa (`workTypes` inclui `"migration"`) | obrigatório + `taskId` da SITEPEC |
| `migrated` | Conteúdo em JSON e layout criados e conferidos contra a página anterior | obrigatório + `taskId` + `history.migratedAt` |

Roteiro na primeira tarefa de uma página `.astro`:

1. Leia o arquivo `.astro` original e extraia fatos reais: rota, idiomas,
   seções visíveis, dados estruturados, links internos e fontes de dados.
2. Crie a PAGESPEC com `migration.status: "in-progress"`,
   `migration.legacySource` apontando para o `.astro` e `migration.taskId`
   com o `id` da SITEPEC ativa.
3. Valide a PAGESPEC e encaminhe para `astrofy-content` (levar os textos do
   `.astro` para `src/content/pages/<rota>.<idioma>.json`) e `astrofy-layout`
   (montar `<rota>.layout.json` equivalente).
4. Só mude `migration.status` para `"migrated"` e preencha
   `history.migratedAt` depois da conferência visual antes e depois (no
   Studio pelas capturas, ou localmente comparando a página antiga e a nova).
