# Arquivos de conteúdo

## Caminhos

O caminho vem de `content.files` da spec. Ele segue a rota sem as barras das
pontas, com o idioma antes de `.json`. A home usa `index`. Rota dinâmica de
coleção mantém os colchetes.

| Rota | Tipo | Conteúdo do idioma |
| --- | --- | --- |
| `/` | página | `src/content/pages/index.pt-BR.json` |
| `/precos/` | página | `src/content/pages/precos.pt-BR.json` |
| `/blog/[...id]/` | modelo de coleção | `src/content/pages/blog/[...id].pt-BR.json` |
| `/aula-aberta/` | landing | `src/content/landings/aula-aberta.pt-BR.json` |

O layout fica ao lado (`<rota>.layout.json`) e serve a todos os idiomas.

Num modelo de coleção, o JSON guarda só o texto fixo do modelo (rótulos,
chamada final, texto de estado vazio). O texto de cada post ou documento
fica na coleção em Markdown ou MDX, com a `astrofy-collections`.

## Forma

```json
{
  "title": "Title da página, como aparece na busca",
  "description": "Description da página, uma ou duas frases.",
  "hero": {
    "title": "Título visível",
    "text": "Subtítulo.",
    "primaryButton": {"label": "Ver os planos", "href": "#planos"}
  },
  "faq": {
    "title": "Dúvidas frequentes"
  }
}
```

- `title` e `description` na raiz, sempre. São do SEO da página; a
  `astrofy-seo` revisa o texto, mas eles moram aqui.
- Uma chave por seção, em `camelCase` ou kebab-case conforme o site já usa.
  O nome diz a função (`hero`, `plans`, `faq`, `form`), não a aparência
  (`blueBox`, `twoColumns`).
- Dentro da seção, campos com nome de função: `title`, `text`, `items`,
  `primaryButton`, `note`.
- Listas em arrays de objetos, cada item com os mesmos campos.
- Link com `label` e `href`. `href` é rota do site (`/planos/`), âncora
  (`#planos`) ou URL absoluta. Link para parceiro pago leva `rel:
  "sponsored"`.
- Texto com ênfase usa o Markdown curto que o site aceita (`**ao vivo**`).
  HTML solto não entra.
- Mídia usa o objeto de imagem de [imagens.md](imagens.md).

## O que nunca entra

| Fora do conteúdo | Vai para |
| --- | --- |
| cor, tamanho, espaço, coluna, classe, variante | `<rota>.layout.json` |
| nome de componente ou widget | `<rota>.layout.json` |
| ícone puramente decorativo | layout (ícone com sentido, como o de um item de lista, pode ser um id em texto) |
| item repetido em várias rotas | `src/content/shared/` |
| intenção, consultas-alvo, canonical | spec |
| caminho local de imagem (`public/`, `src/assets/`) | original no R2, pelo objeto de imagem |
| texto provisório ("Lorem", "Em breve", "Título aqui") | nada: a pendência vai para o relato |

## Ligação com o layout

O layout liga cada prop a um caminho do conteúdo, em notação de pontos:

```json
"bindings": {
  "title": {"source": "content", "path": "hero.title"},
  "items": {"source": "content", "path": "hero.board.entries"},
  "faq": {"source": "shared", "ref": "faq-home"}
}
```

Consequências para quem escreve conteúdo:

- Todo caminho citado pelo layout existe em todos os idiomas.
- Renomear `hero.title` para `hero.heading` quebra a ligação. Se a mudança
  for necessária, ajuste o conteúdo de todos os idiomas e peça à
  `astrofy-layout` a troca do caminho na mesma tarefa.
- Remover uma chave que o layout usa só com a seção saindo do layout.
- Chave nova sem ligação não aparece na página: avise a `astrofy-layout`.

Para achar quem usa uma chave:

```bash
grep -rn '"path": "hero.title"' src/content/pages/index.layout.json
```

## Validação

O JSON de conteúdo não tem schema em `contracts/`. Ele é validado pelas
Content Collections do site (Zod, um schema por tipo de seção):

```bash
npx astro check
```

Sem schema de seção no site, confira à mão: JSON válido, mesmas chaves nos
idiomas, `title` e `description` presentes, objetos de imagem completos,
`href` em formato aceito. Registre a conferência manual no relato.

## Migração de página `.astro`

Quando a spec tem `migration.status: "in-progress"` e `legacySource`:

1. Leia o `.astro` e anote cada texto visível, link, imagem e `alt`, na
   ordem da página, inclusive mensagens de formulário e nomes acessíveis.
2. Crie uma chave por seção e mova o texto como está. Migrar não é
   reescrever: correção de texto é outra etapa, com aprovação.
3. Imagens de `public/` ou `src/assets/` viram objetos de imagem com
   `origin.source: "upload"` e `importedFrom` com o caminho antigo; a
   original sobe para o R2 com a `astrofy-images`.
4. Itens repetidos em outras páginas (FAQ, planos, depoimentos) vão para a
   biblioteca compartilhada.
5. Title e description saem do `<head>` ou do layout antigo.
6. A `astrofy-layout` monta o layout equivalente; a conferência visual antes
   e depois fecha a migração.
