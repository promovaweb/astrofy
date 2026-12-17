---
name: astrofy-layout
description: Monta e altera o <rota>.layout.json do Astrofy 1.0 de páginas, landings e modelos de coleção, no vocabulário do Elementor. Cobre containers (linha, coluna, flex, grid) com tipo de seção, widgets com props curtas e ligações ao conteúdo, estilo por aparelho com token do tema ou valor livre, templates globais por referência, cabeçalho, rodapé e modelos de página com condições de rota, widget Loop, Formulário com Turnstile e evento de conversão, aba Movimento com versão reduzida e pausa, vídeo só por incorporação, conversão de página .astro feita à mão e a conferência cruzada (ids, ligações, sectionType, registro). Use quando a pessoa pedir para montar, reorganizar ou ajustar o layout de uma página ou landing, mexer em seção, coluna, grade, espaçamento, responsivo, cabeçalho, rodapé, menu, formulário, Loop, vídeo ou animação num site Astro com Astrofy.
---

# Astrofy layout

Dona do `<rota>.layout.json`: a árvore de containers, widgets e templates
de cada rota, com o estilo por aparelho e o movimento. O texto fica no
conteúdo de cada idioma (`astrofy-content`); o layout guarda estrutura,
estilo e ligações, e serve a todos os idiomas. Componentes que viram widget
e templates salvos são da `astrofy-widgets`.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Raiz, nós, containers, widgets e instâncias de template | [references/contrato-layout.md](references/contrato-layout.md) |
| Ligações `content`, `shared`, `item` e `entry` | [references/ligacoes.md](references/ligacoes.md) |
| Estilo por aparelho, tokens, valor livre e responsivo | [references/estilo-e-responsivo.md](references/estilo-e-responsivo.md) |
| Cabeçalho, rodapé, modelos de página e navegação | [references/modelos-por-rota.md](references/modelos-por-rota.md) |
| Loop, modelo de coleção, corpo em Markdown e vídeo | [references/loop-colecoes-e-video.md](references/loop-colecoes-e-video.md) |
| Formulário, Turnstile e evento de conversão | [references/formulario.md](references/formulario.md) |
| Aba Movimento, versão reduzida e pausa | [references/movimento.md](references/movimento.md) |
| Conferência cruzada com e sem o Studio | [references/conferencia-cruzada.md](references/conferencia-cruzada.md) |
| Página `.astro` feita à mão que vira layout | [references/migracao-de-astro.md](references/migracao-de-astro.md) |

Modelos validados em `assets/`:
[precos.layout.json](assets/precos.layout.json) com
[precos.pt-BR.json](assets/precos.pt-BR.json) (página da PAGESPEC de
exemplo da `astrofy-pages`) e
[aula-aberta.layout.json](assets/aula-aberta.layout.json) (landing com
formulário da LANDINGSPEC de exemplo da `astrofy-landings`).
Conferência cruzada portátil em
[scripts/conferir-layout.mjs](scripts/conferir-layout.mjs).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Com o Studio, `astrofy check`. Sem ele,
   `../astrofy/scripts/validar-contrato.mjs` e
   [scripts/conferir-layout.mjs](scripts/conferir-layout.mjs).
2. **Spec antes do layout.** O layout atende a uma PAGESPEC ou LANDINGSPEC
   que já existe e aponta para ele em `content.layout`. Sem spec, encaminhe
   para `astrofy-pages` ou `astrofy-landings`.
3. **Texto no conteúdo, nunca no layout.** Frase, link e caminho de mídia
   entram por ligação. `props` só guarda booleano, número ou palavra-chave
   curta. Uma prop fica em `props` ou em `bindings`, nunca nos dois.
4. **Primeiro nível só com containers e templates.** Widget mora dentro de
   container. Cada seção da spec é um container com o seu `sectionType`.
5. **Ids estáveis e únicos.** O `id` de um nó não muda quando ele é
   movido ou editado: trava por página, revisões, comentários e capturas
   dependem dele.
6. **Desktop é a base, tablet e mobile só guardam o que muda.** Token do
   tema quando existe; valor livre quando a pessoa pede. Nada de CSS bruto,
   `url()` nem declaração dentro de um valor.
7. **Widget e template só do registro.** Todo `widget.id` e `template.id`
   existe no registro, com versão compatível. Falta o widget: encaminhe
   para `astrofy-widgets` antes de usar.
8. **Movimento com versão reduzida e pausa.** Todo bloco `motion` declara
   `reducedMotion`; todo loop tem `pauseControl: true`. Tela de rolagem sem
   nada em movimento é aviso do `check`.
9. **Formulário com Turnstile, isca e evento.** Chaves só por nome de
   segredo. O evento é o `conversion.eventName` da spec e consta em
   `src/content/events.json`. O destino do envio fica na spec.
10. **Vídeo só por incorporação** (YouTube ou Vimeo), nunca arquivo.
11. **Um layout por tarefa, uma tarefa por vez.** A alteração entra pela
    SITEPEC ativa; a página travada por outra pessoa no construtor espera.

## Passos

### 1. Conferir o Studio e ler a spec

Siga `../astrofy/references/studio.md`. Leia a spec da rota
(`expectedSections`, `templates`, `design`, `content.files`,
`content.sharedRefs`, e na landing `conversion` e `navigation`), o
`DESIGN.md`, o tema (`astrofy-theme`) e o conteúdo de cada idioma.

### 2. Levantar o registro

Liste os widgets (`**/*.widget.json`, mais os de fábrica do starter) e os
templates (`src/content/templates/`). Confirme que cada bloco pedido tem
widget ou template. O que faltar vai para `astrofy-widgets`.

### 3. Montar a árvore

Com [references/contrato-layout.md](references/contrato-layout.md): um
container por seção da spec, na ordem de leitura, com `htmlTag` semântica e
`sectionType`. Dentro, containers de linha, coluna, flex ou grade e os
widgets. Template global entra por referência
([references/modelos-por-rota.md](references/modelos-por-rota.md)).

### 4. Ligar ao conteúdo

Com [references/ligacoes.md](references/ligacoes.md). Caminho que ainda não
existe no conteúdo vai para `astrofy-content` antes da entrega, em todos os
idiomas.

### 5. Estilo, responsivo e movimento

Com [references/estilo-e-responsivo.md](references/estilo-e-responsivo.md)
e [references/movimento.md](references/movimento.md). Loop, Formulário e
Vídeo seguem as referências próprias.

### 6. Conferir

Valide o schema e rode a conferência cruzada de
[references/conferencia-cruzada.md](references/conferencia-cruzada.md).
Corrija tudo o que aparecer antes de marcar o item da SITEPEC.

### 7. Encaminhar

`astrofy-design` revisa contra o `DESIGN.md` e a intenção da spec;
`astrofy-accessibility` confere foco, contraste e movimento reduzido;
`astrofy-seo` e `astrofy-structured-data` leem os `sectionType`.

## Saída

O relato traz: a linha do Studio, o caminho do layout e da spec, os
containers por `sectionType`, os widgets e templates usados com versão, as
ligações novas pedidas ao conteúdo, o resultado do schema e da conferência
cruzada (arquivo por arquivo), o que ficou sem conferir e por quê, e o item
marcado na SITEPEC.
