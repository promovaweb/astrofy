# Roteiro de PAGESPEC: Home

Use para a página inicial do site (`route: "/"`, `pageType: "standard"`). A
Home apresenta identidade, prioridade atual e destinos para as rotas
internas, sem copiar integralmente o conteúdo delas.

## Perguntas próprias da Home

Pergunte uma coisa por vez, só para o que o projeto não responde:

1. **Papel do site e ação principal:** qual é a primeira ação que o
   visitante deve entender e executar logo na abertura.
2. **Públicos e destinos:** quem chega à Home e para qual rota existente ou
   planejada cada público deve seguir.
3. **Ordem de prioridade:** como ordenar produtos, serviços, conteúdos e
   contato conforme o foco atual.
4. **Prova e conteúdo dinâmico:** quais depoimentos, números ou listas de
   coleções (como artigos recentes) entram na Home e como tratar estado
   vazio quando a coleção não tiver itens publicáveis.
5. **Modelos globais:** confirmar `templates.headerId` e
   `templates.footerId` usados pela Home.

## Três arquiteturas de `expectedSections`

Apresente as três opções à pessoa (recomendada primeiro) e grave a escolha
em `expectedSections`:

1. **Uma prioridade (recomendada quando há um percurso dominante):**
   `hero`, `features`, `pricing` (ou `cta` para a oferta principal),
   `testimonials`, `collection-list` (opcional), `faq` e `cta`.
2. **Distribuição por público:**
   `hero`, `portal-grid` (entradas por público ou área), `features`,
   `testimonials`, `collection-list` (opcional) e `cta`.
3. **Ecossistema de áreas independentes:**
   `hero`, `portal-grid`, `stats` ou `logos`, `features`,
   `collection-list`, `author` ou `testimonials` e `cta`.

## Mapeamento na PAGESPEC

- `content.sharedRefs`: planos, depoimentos, FAQ e autores reutilizados da
  biblioteca `src/content/shared/`.
- `seo.<idioma>.internalLinks`: registre como `outbound` cada rota interna
  prioritária apontada pelo hero e pelos cartões.
- `seo.<idioma>.structuredDataTypes`: `WebSite`, `Organization` e, quando
  houver seções correspondentes no conteúdo visível, `ItemList` ou
  `FAQPage`.
- `notes`: registre públicos, destinos prioritários, política de seleção e
  estado vazio de cada coleção exibida, e o que ficou pendente para a etapa
  de conteúdo.

## Regras de prontidão

- O hero precisa apontar uma prioridade real e um destino existente (ou
  registrado em tarefa aberta).
- Não duplique na Home o texto completo das páginas internas: resuma e
  encaminhe.
- Coleções dinâmicas exibem apenas itens publicáveis (sem rascunho nem data
  futura) e têm estado vazio previsto.
- Encaminhe para `astrofy-copy` (se faltar direção textual),
  `astrofy-content` e `astrofy-layout`, e sinalize `astrofy-images` para a
  mídia principal da primeira dobra.
