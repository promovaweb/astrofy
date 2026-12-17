---
name: astrofy-widgets
description: Transforma componentes .astro e ilhas React de um site Astro com Astrofy 1.0 em widgets do construtor, gravando o <Componente>.widget.json ao lado do componente (props nas abas Conteúdo e Estilo, capacidades, origem, hidratação e exemplos para o catálogo pela Container API), e cria os templates salvos em src/content/templates/ (bloco, cabeçalho, rodapé, modelo de página e cartão de Loop) com condições de rota e conteúdo de exemplo. Inclui o roteiro para registrar os componentes que o site já tem e a regra de que todo widget tem exemplo. Use quando a pessoa pedir para criar ou ajustar um componente, transformar um componente em widget, documentar props, criar uma ilha React, montar o catálogo de componentes, salvar um bloco, cabeçalho ou rodapé como template, ou quando a astrofy-layout encontrar widget ou template ausente.
---

# Astrofy widgets

Dona do registro do construtor: os arquivos `<Componente>.widget.json` ao
lado de cada componente que vira widget e os templates salvos em
`src/content/templates/<id>.json`. O componente continua sendo código
`.astro` ou React; o registro diz ao construtor quais props ele aceita,
onde cada uma aparece e como mostrar o componente no catálogo. Montar a
página com eles é da `astrofy-layout`.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Campos do `<Componente>.widget.json` | [references/contrato-widget.md](references/contrato-widget.md) |
| Componente `.astro` que vira widget: props, slots, estados | [references/componente-para-widget.md](references/componente-para-widget.md) |
| Ilha React: quando usar, hidratação, props serializáveis | [references/ilhas-react.md](references/ilhas-react.md) |
| Exemplos e catálogo pela Container API | [references/exemplos-e-catalogo.md](references/exemplos-e-catalogo.md) |
| Templates salvos: bloco, cabeçalho, rodapé, página, cartão | [references/templates-salvos.md](references/templates-salvos.md) |
| Registrar os componentes que o site já tem e versionar | [references/registro-do-site.md](references/registro-do-site.md) |

Modelos validados em `assets/`:
[price-card.widget.json](assets/price-card.widget.json) (componente
Astro), [countdown.widget.json](assets/countdown.widget.json) (ilha
React), [template-bloco-cta.json](assets/template-bloco-cta.json),
[template-cabecalho.json](assets/template-cabecalho.json),
[template-rodape.json](assets/template-rodape.json) e
[template-cartao-loop.json](assets/template-cartao-loop.json).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Valide com `astrofy check` ou, sem o Studio, com
   `../astrofy/scripts/validar-contrato.mjs` e a conferência cruzada
   `../astrofy-layout/scripts/conferir-layout.mjs`.
2. **Reaproveite antes de criar.** Procure nesta ordem: widget de fábrica
   do starter, widget de kit instalado, componente do site já registrado,
   componente do site ainda sem registro. Só então escreva um componente
   novo.
3. **Texto na aba Conteúdo, configuração na aba Estilo.** Frase, link,
   mídia, lista e objeto vêm por ligação (aba Conteúdo). A aba Estilo só
   tem booleano, número e palavra-chave com lista fechada de opções.
   Nenhuma prop nas duas abas.
4. **Todo widget tem exemplo.** Pelo menos um em `examples`, com os
   estados que o componente tem de verdade. O `check` acusa widget sem
   exemplo.
5. **Mídia com alt obrigatório.** Prop `media` leva `requireAlt: true`.
6. **Ilha só quando há interação.** `runtime: "react-island"` exige
   `hydration` e `interactiveIsland: true`; componente estático é `astro`,
   sem hidratação.
7. **Componente lê o tema.** Cor, fonte, raio e sombra pelos papéis do
   tema Tailwind 4 do site (`astrofy-theme`); nada de cor literal no
   componente.
8. **Versão semântica do registro.** Mudança que quebra layout gravado
   sobe a versão maior; prop nova opcional sobe a menor; ajuste de texto
   de ajuda sobe a correção.
9. **Template global avisa quem muda.** Antes de salvar um template global,
   liste as páginas que o referenciam e mostre à pessoa.
10. **Widgets especiais têm id fixo.** `special: "loop"`, `"form"` e
    `"video"` só nos widgets `loop`, `form` e `video`, que vêm do starter.

## Passos

### 1. Conferir o Studio e o pedido

Siga `../astrofy/references/studio.md`. Classifique: widget novo, registro
de componente existente, ilha React, template salvo, ou registro do site
inteiro ([references/registro-do-site.md](references/registro-do-site.md)).

### 2. Ler o componente e os consumidores

Props, valores padrão, slots, variantes, estados, dependências e pelo
menos dois usos reais. Em ilha, o que precisa de estado no navegador.

### 3. Desenhar as props

Com [references/componente-para-widget.md](references/componente-para-widget.md):
cada prop vai para Conteúdo ou Estilo, com tipo, rótulo, ajuda e padrão.
Ajuste o componente quando ele aceitar texto livre onde deveria haver lista
fechada.

### 4. Gravar o registro

`<Componente>.widget.json` ao lado do componente, com os campos de
[references/contrato-widget.md](references/contrato-widget.md) e os
exemplos de [references/exemplos-e-catalogo.md](references/exemplos-e-catalogo.md).

### 5. Templates, quando pedido

Com [references/templates-salvos.md](references/templates-salvos.md):
árvore no formato do layout, `kind`, `global`, condições de rota para
cabeçalho, rodapé e modelo de página, `sampleContent` para os blocos da
gaveta.

### 6. Conferir

Valide cada arquivo pelo schema e rode a conferência cruzada com os layouts
que usam o widget ou o template. Atualize os layouts afetados por mudança
de versão maior pela `astrofy-layout`.

### 7. Encaminhar

`astrofy-design` revisa o catálogo item a item; `astrofy-accessibility`
confere foco, nome acessível e alt; `astrofy-layout` usa o widget ou o
template na página.

## Saída

O relato traz: a linha do Studio, cada registro e template gravado (caminho,
id, versão, origem, runtime), as props por aba, os exemplos por estado e
aparelho, os layouts afetados por mudança de versão, o resultado do schema
e da conferência cruzada, e o que ficou sem conferir (catálogo e capturas
sem o Studio).
