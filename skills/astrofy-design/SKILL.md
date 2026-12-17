---
name: astrofy-design
description: Mantém o guia de design DESIGN.md na raiz do site (regras verificáveis com ids citados pelas specs), preenche e valida o bloco design (só intenção, sem mapa de layout) na PAGESPEC e na LANDINGSPEC, conduz o roteiro de revisão do catálogo de widgets pela Container API do Astro e conduz a revisão item a item com capturas e aprovação exclusiva de pessoa, separando avisos discretos do que é grave e trava o merge. Use para criar ou atualizar DESIGN.md, definir a intenção de design de uma página ou landing, revisar componentes no catálogo ou auditar e aprovar entregas visuais num site Astro com Astrofy.
---

# Astrofy design

Cuida da direção visual verificável do site em `DESIGN.md`, da intenção de
design nas specs (`PAGESPEC` e `LANDINGSPEC`), do roteiro de revisão do
catálogo de widgets pela Container API e da revisão item a item de tudo o
que aparece na tela.

A revisão aponta, classifica e devolve à skill dona; a aprovação final é
sempre de uma pessoa, nunca de um agente.

## Modos de trabalho

| Modo | Quando usar | Entrega |
| --- | --- | --- |
| Guia (`DESIGN.md`) | O site ainda não tem `DESIGN.md` ou uma regra precisa entrar ou mudar | `DESIGN.md` na raiz com regras conferíveis e ids estáveis |
| Intenção na spec | Uma PAGESPEC ou LANDINGSPEC precisa do bloco `design` | Bloco `design` válido contra `core.schema.json` (só intenção) |
| Catálogo de widgets | Revisar componentes e blocos renderizados pela Container API | Roteiro conferido por variante, estado e aparelho |
| Revisão item a item | Conferir layout, tema, conteúdo, movimento ou página com capturas | Relatório por gravidade, itens devolvidos e resumo para aprovação humana |

## Leitura prévia

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar specs sem o Studio | `../astrofy/references/validacao.md` |
| Criar e manter `DESIGN.md` com ids de regra | [references/guia-design-md.md](references/guia-design-md.md) |
| Bloco `design` (só intenção) na PAGESPEC e na LANDINGSPEC | [references/intencao-na-spec.md](references/intencao-na-spec.md) |
| Princípios de composição e vícios de página gerada | [references/composicao-e-vicios.md](references/composicao-e-vicios.md) |
| Catálogo de widgets pela Container API como roteiro de revisão | [references/catalogo-container-api.md](references/catalogo-container-api.md) |
| Revisão item a item, aprovação humana e aviso x trava grave | [references/revisao-item-a-item.md](references/revisao-item-a-item.md) |

Modelos em `assets/`:
[DESIGN.md](assets/DESIGN.md) (guia inicial com ids no padrão do contrato) e
[relatorio-revisao.md](assets/relatorio-revisao.md) (relatório de revisão
item a item).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Com o Studio, `astrofy check` confere os ids de `DESIGN.md`
   citados nas specs e o catálogo renderiza os widgets pela Container API.
   Sem ele, valide a spec com
   `../astrofy/scripts/validar-contrato.mjs` e confira os ids por leitura.
2. **`DESIGN.md` antes da primeira página.** Sem `DESIGN.md` na raiz do
   site, crie o guia primeiro a partir de `brand/identidade.md`, do tema e
   da entrevista curta.
3. **Valores moram no tema, regras moram no `DESIGN.md`.** O guia descreve
   papéis, proporções e usos verificáveis; valores de cor e fonte ficam no
   arquivo de tema da `astrofy-theme`.
4. **Bloco `design` só com intenção.** Na PAGESPEC e na LANDINGSPEC, o
   bloco `design` guarda `rules`, `mood`, `motion`, `references`, `approved`
   e `notes`. Nunca coloque mapa de containers, widgets ou estilos na spec:
   a fonte da estrutura é `<rota>.layout.json`.
5. **Regra conferível e id estável.** Toda regra do `DESIGN.md` tem id no
   padrão `^[a-z][a-z0-9]*(?:[-.][a-z0-9]+)*$` (por exemplo `cor-01` ou
   `hero.dobra`), origem (`@pessoa`, `@agente` ou `@revisão`) e ação
   verificável numa captura ou no código. Regra `@pessoa` só muda com
   aceite da pessoa.
6. **Aprovação é sempre de pessoa.** Um agente pode preparar o relatório,
   apontar defeitos e registrar a aprovação depois que a pessoa confirmar no
   painel ou na conversa, mas nunca aprova um item por conta própria.
7. **Aviso discreto no construtor, trava só para o grave.** Contraste
   insuficiente fora do grave, texto pequeno ou estilo livre fora de token
   geram aviso sem impedir edição. No portão de qualidade, só violação grave
   (texto ilegível, controle sem nome acessível, imagem sem `alt`, erro de
   script ou estouro horizontal severo) trava o merge.
8. **Olhe as capturas reais.** Revisão visual exige abrir as imagens em
   celular, tablet e desktop, nos modos claro e escuro e com movimento
   reduzido. Leitura de HTML sem imagem não aprova visual.
9. **A revisão não edita a interface.** Aponta o achado com endereço
   (captura, região, regra ferida), classifica a gravidade e devolve à skill
   dona (`astrofy-theme`, `astrofy-layout`, `astrofy-widgets`,
   `astrofy-content`, `astrofy-accessibility`).
10. **No máximo três rodadas por tela.** Se depois da terceira rodada ainda
    houver item grave aberto, pare e leve o impasse à pessoa.

## Passos

### 1. Conferir o Studio e ler o contexto

Siga `../astrofy/references/studio.md`. Leia `DESIGN.md` (se existir),
`brand/identidade.md`, `brand/voz.md`, o arquivo de tema Tailwind 4 e a spec
da rota em trabalho.

### 2. Criar ou atualizar `DESIGN.md` (modo guia)

Siga [references/guia-design-md.md](references/guia-design-md.md). Faça no
máximo três perguntas (uma por vez, três opções com a recomendada primeiro)
só para o que `brand/` e o código não respondem (personalidade, densidade,
nível de movimento). Grave `DESIGN.md` com ids estáveis e entradas em
`## Aprendizados`.

### 3. Preencher o bloco `design` da spec (modo intenção)

Siga [references/intencao-na-spec.md](references/intencao-na-spec.md):
selecione os ids de `DESIGN.md` que valem para a rota, descreva `mood`,
defina `motion` (`level` e `reducedMotion`), registre `references` quando
houver e mantenha `approved` apenas com aprovações humanas confirmadas.
Valide a spec contra o schema.

### 4. Revisar widgets no catálogo (modo catálogo)

Siga [references/catalogo-container-api.md](references/catalogo-container-api.md):
confira se cada widget usado na rota tem `examples` completos no
`<Componente>.widget.json` (variantes, estados e aparelhos) e revise cada
exemplo antes de levar à aprovação.

### 5. Executar a revisão item a item (modo revisão)

Siga [references/revisao-item-a-item.md](references/revisao-item-a-item.md)
e [references/composicao-e-vicios.md](references/composicao-e-vicios.md):
inspecione capturas em celular primeiro, depois desktop, tablet, modo escuro
e movimento reduzido. Separe o que é grave (trava) do que é aviso, devolva
à skill dona, reconfira na rodada seguinte e entregue o resumo para a
aprovação da pessoa.

### 6. Registrar aprendizados

Achado que pode se repetir em outras páginas vira regra nova em `DESIGN.md`
com origem `@revisão` e entrada datada em `## Aprendizados`.

## Saída

O relato traz: a linha do Studio, o modo executado, o caminho de
`DESIGN.md` ou da spec atualizada, os ids de regra criados ou citados, o
resultado do catálogo de widgets, o veredito da revisão item a item
(graves que travam, avisos que não travam, itens devolvidos e itens prontos
para aprovação humana), a validação executada e a lista "Sem conferir"
quando o Studio faltou.
