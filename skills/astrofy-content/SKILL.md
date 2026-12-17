---
name: astrofy-content
description: "Escreve e mantém o conteúdo JSON do Astrofy 1.0 por idioma em src/content/pages/ e src/content/landings/ (title, description, textos, links e mídia de cada seção), a biblioteca compartilhada em src/content/shared/ (planos, preços, depoimentos, FAQ, CTA, autores, navegação, parceiros), o objeto de imagem com alt, a tradução a partir do idioma padrão, os status de publicação e a revisão editorial em modo auditoria ou edição. O conteúdo nunca leva nada visual: o layout liga a ele por caminho. Use para criar, migrar de .astro, traduzir, corrigir ou revisar o texto de qualquer página ou landing num site Astro com Astrofy."
---

# Astrofy content

Dona do texto do site. Grava o JSON de conteúdo de cada rota e idioma e os
itens da biblioteca compartilhada, nos caminhos que a spec aponta. Recebe a
copy da `astrofy-copy` e o texto que a pessoa fornece; não inventa fato e não
decide estilo.

## Leitura prévia

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Caminhos, forma do JSON, ligação com o layout, migração de `.astro` | [references/arquivos-de-conteudo.md](references/arquivos-de-conteudo.md) |
| Biblioteca compartilhada: tipos, ids, idiomas, consentimento | [references/biblioteca-compartilhada.md](references/biblioteca-compartilhada.md) |
| Objeto de imagem, `alt`, perfil, origem e crédito | [references/imagens.md](references/imagens.md) |
| Tradução a partir do idioma padrão e estado de cada idioma | [references/traducao.md](references/traducao.md) |
| Status de publicação, data agendada e aprovação | [references/status-e-aprovacao.md](references/status-e-aprovacao.md) |
| Revisão editorial: auditoria ou edição | [references/revisao-editorial.md](references/revisao-editorial.md) |

Modelos em `assets/`:
[conteudo-landing.pt-BR.json](assets/conteudo-landing.pt-BR.json) (conteúdo
da landing de exemplo da `astrofy-landings`),
[shared-faq.pt-BR.json](assets/shared-faq.pt-BR.json),
[shared-depoimento.pt-BR.json](assets/shared-depoimento.pt-BR.json) e
[shared-cta.pt-BR.json](assets/shared-cta.pt-BR.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md`. Com o
   Studio, `astrofy check` confere ligações, idiomas e referências. Sem ele,
   valide os itens compartilhados com
   `../astrofy/scripts/validar-contrato.mjs` e o conteúdo da rota com as
   Content Collections do site (`astro check`).
2. **Spec antes do texto.** O caminho de cada arquivo vem de
   `content.files` da PAGESPEC ou da LANDINGSPEC. Sem spec, peça à
   `astrofy-pages` ou à `astrofy-landings`.
3. **Nada visual no conteúdo.** Texto, links, mídia com `alt`, title e
   description. Cor, tamanho, coluna, ícone decorativo, classe e ordem
   visual ficam no layout.
4. **Chaves estáveis.** O layout liga por caminho (`hero.title`). Renomear
   ou mover uma chave quebra a ligação: procure o caminho no
   `<rota>.layout.json` antes e avise a `astrofy-layout` na mesma tarefa.
5. **Mesma forma em todos os idiomas.** Cada idioma tem o seu arquivo, com
   as mesmas chaves. Só o texto muda.
6. **Repetido vai para a biblioteca.** Plano, preço, depoimento, FAQ, CTA ou
   autor que aparece em mais de uma rota vira item de `src/content/shared/`
   e entra em `content.sharedRefs` da spec.
7. **Imagem com `alt`.** Todo objeto de imagem aponta para a original no R2
   pela chave, declara o perfil e tem `alt`. Vazio só com
   `decorative: true`.
8. **Fato com fonte.** Preço, data, número, nome, depoimento e prazo vêm da
   oferta em `copy/`, da base em `brand/` ou da pessoa. O que faltar fica
   como pendência no relato, nunca como texto provisório publicado.
9. **Texto aprovado é preservado.** Corrigir não é reescrever. Mudança fora
   do pedido pede confirmação.
10. **Status na spec.** `publication` da spec diz se a rota está em
    rascunho, revisão, aprovada ou publicada. Texto novo numa rota publicada
    volta para revisão até a aprovação.

## Passos

### 1. Conferir o Studio e ler o contexto

Siga `../astrofy/references/studio.md`. Leia a spec da rota, o
`<rota>.layout.json` (quando já existe), o conteúdo atual de cada idioma,
`brand/` (voz, termos) e os itens de `src/content/shared/` citados.

### 2. Montar ou ajustar a forma do JSON

Com [references/arquivos-de-conteudo.md](references/arquivos-de-conteudo.md):
uma chave por seção, `title` e `description` na raiz, chaves que o layout
já usa preservadas. Itens repetidos vão para a biblioteca, com
[references/biblioteca-compartilhada.md](references/biblioteca-compartilhada.md).

### 3. Gravar o texto do idioma padrão

O texto vem da `astrofy-copy`, da pessoa ou do `.astro` em migração. Imagens
com [references/imagens.md](references/imagens.md). Valide os itens
compartilhados e rode o `astro check`.

### 4. Revisar

Passe a revisão editorial de
[references/revisao-editorial.md](references/revisao-editorial.md) no modo
que o pedido indicar. Na auditoria, não edite.

### 5. Traduzir

Para cada idioma além do padrão, siga
[references/traducao.md](references/traducao.md).

### 6. Status e encaminhamento

Atualize `publication` da spec e `history.updatedAt`, como em
[references/status-e-aprovacao.md](references/status-e-aprovacao.md).
Marque o item na SITEPEC. Encaminhe para `astrofy-layout` quando houver
chave nova ou mudada, e para `astrofy-images` quando houver imagem nova sem
original no R2.

## Saída

O relato traz: a linha do Studio, os arquivos gravados por idioma, as chaves
criadas, mudadas ou removidas (com o efeito no layout), os itens
compartilhados criados ou alterados e as specs que os citam, as imagens com
o perfil, o estado de cada idioma, o resultado da revisão editorial, as
pendências de fato, o `publication.status` resultante, o resultado da
validação e a lista "Sem conferir" quando o Studio faltou.
