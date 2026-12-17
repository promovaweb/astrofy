# Astrofy Design na prática

Uma página pode ter o conteúdo aprovado e ainda precisar de ajustes na
composição. O título ocupa espaço demais no celular, as seções parecem iguais
ou o botão principal perde destaque. A skill `astrofy-design` cuida da direção
visual do site em regras que podem ser conferidas: ela escreve o guia
`DESIGN.md`, registra a intenção de design de cada página na spec e conduz a
revisão do que aparece na tela.

Os valores visuais (cores, fontes, espaçamentos) não moram nela: ficam no tema
do Tailwind 4, mantido pela `astrofy-theme`. A estrutura da página fica no
`<rota>.layout.json`, mantido pela `astrofy-layout`. O `astrofy-design` diz o
que deve valer; as outras skills aplicam.

A skill trabalha em quatro modos. Você não precisa nomear o modo: descreva o
trabalho e o agente escolhe.

## Guia (`DESIGN.md`)

O `DESIGN.md` fica na raiz do site e reúne as regras de design com um id
estável cada, como `cor-01` ou `hero.dobra`. Cada regra traz a origem
(`@pessoa`, `@agente` ou `@revisão`) e uma ação que dá para conferir numa
captura ou no código. Regra registrada por você só muda com o seu aceite.

Num site novo, o guia nasce antes da primeira página, a partir de `brand/`,
do tema e de no máximo três perguntas sobre personalidade, densidade e nível
de movimento. Num site que já existe, ele descreve o que o site já faz, sem
mudar nada.

Uma instrução possível: “Crie o DESIGN.md deste site a partir da marca e do
tema atual. Pergunte só o que não estiver nos arquivos.”

## Intenção na spec

Cada PAGESPEC e LANDINGSPEC tem um bloco `design` com a intenção da página:
os ids de regra do `DESIGN.md` que valem para ela, o clima (`mood`), o nível
de movimento com a versão reduzida e as referências visuais. O bloco nunca
guarda mapa de containers ou estilos; isso é papel do layout.

Uma instrução possível: “Defina a intenção de design da página de preços:
pouca animação, foco na tabela de planos e as regras de cor do guia.”

## Catálogo de widgets

Com o Astrofy Studio, os widgets do site são renderizados isolados pela
Container API do Astro, em cada variante, estado e aparelho. O agente usa
esse catálogo como roteiro: confere se cada widget da página tem exemplos
completos e revisa cada exemplo antes de levar à sua aprovação.

## Revisão item a item

A revisão olha capturas reais: celular primeiro, depois desktop e tablet,
modo escuro e movimento reduzido. Cada achado sai com endereço (captura,
região e regra ferida), gravidade e a skill que vai corrigir. A revisão não
edita a interface; ela devolve o item à skill dona e confere de novo na
rodada seguinte, em no máximo três rodadas por tela.

Só o grave trava o merge: texto ilegível, controle sem nome acessível,
imagem sem `alt`, erro de script ou estouro horizontal severo. O resto vira
aviso. A aprovação final é sempre sua; o agente prepara o relatório e
registra a aprovação depois que você confirmar.

Uma instrução possível: “Revise a página de produto no celular e no modo
escuro. Liste o que trava e o que é aviso, sem editar os arquivos.”

## O que conferir na entrega

O relato do agente traz o modo executado, o caminho do `DESIGN.md` ou da spec
atualizada, os ids de regra criados ou citados, o veredito da revisão (graves,
avisos, itens devolvidos e itens prontos para aprovação) e a lista “Sem
conferir” quando o Studio não estava instalado. Achado que pode se repetir em
outras páginas vira regra nova no guia, com origem `@revisão`.

## Classificação

| Campo | Valor |
| --- | --- |
| Natureza | Normativo |
| Escopo | Uso da skill `astrofy-design` |
| Autoridade | `skills/astrofy-design/` e o contrato `core.schema.json` |
