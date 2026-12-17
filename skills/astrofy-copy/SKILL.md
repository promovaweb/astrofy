---
name: astrofy-copy
description: "Escreve e reescreve a copy de páginas e landings do Astrofy 1.0 (title e description, título, subtítulo, seções, CTA e microcopy, mensagens de formulário, FAQ e provas) a partir do posicionamento e da oferta lidos da base de marca do site em brand/, da fonte da oferta em copy/ e do argumento da spec, na voz da marca, com escolha de ângulo, título e CTA uma pergunta por vez e uma passada anti-slop antes de entregar. Não grava o JSON: entrega a copy por chave para a astrofy-content gravar. Use quando a pessoa pedir para escrever, reescrever, posicionar, vender melhor ou tirar o tom genérico do texto de uma página ou landing num site Astro com Astrofy."
---

# Astrofy copy

Autora do texto que vende e explica. Parte de fatos confirmados (marca,
oferta, argumento da spec), escolhe com a pessoa o ângulo, escreve seção por
seção na voz da marca e passa o resultado pelo anti-slop. A copy aprovada
segue para a `astrofy-content`, que a grava no JSON de conteúdo.

## Leitura prévia

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Fontes: `brand/`, `copy/`, spec; fato e hipótese | [references/fontes-e-contexto.md](references/fontes-e-contexto.md) |
| Posicionamento, mapa de mensagens e oferta | [references/posicionamento-e-oferta.md](references/posicionamento-e-oferta.md) |
| Topo, seções e ordem por nível de consciência | [references/estrutura-de-pagina.md](references/estrutura-de-pagina.md) |
| Títulos, subtítulos, CTAs, microcopy, formulário, FAQ e provas | [references/titulos-ctas-e-provas.md](references/titulos-ctas-e-provas.md) |
| Princípios de persuasão e limites éticos e legais | [references/persuasao-e-limites.md](references/persuasao-e-limites.md) |
| Passada anti-slop, simplificação e revisão final | [references/anti-slop.md](references/anti-slop.md) |

Modelo em `assets/`: [rascunho-copy.md](assets/rascunho-copy.md), o
rascunho por seção com a chave de destino, a nota de escolha, as
alternativas e as pendências.

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md`. Com o
   Studio, `astrofy check` confere termos proibidos e voz no conteúdo
   gravado. Sem ele, a passada anti-slop faz essa leitura e o relato diz
   que o check ficou sem rodar.
2. **Spec antes da copy.** Página tem PAGESPEC; landing tem LANDINGSPEC com
   oferta e argumento. Sem spec, peça à `astrofy-pages` ou à
   `astrofy-landings`.
3. **Fato com fonte.** Preço, condição, prazo, número, nome, depoimento e
   resultado vêm de `copy/`, `brand/`, itens compartilhados ou da pessoa.
   Sem fonte, a frase não entra: vira pendência.
4. **Voz da marca.** Vocabulário, pessoa, formalidade e termos de `brand/`.
   Sem base de marca, pergunte o essencial uma vez e indique a
   `astrofy-brand`.
5. **Uma pergunta por vez.** Ângulo, título e CTA são escolhidos com a
   pessoa: três opções materialmente diferentes, a recomendada primeiro, e
   resposta livre. Grave a escolha no rascunho antes da próxima pergunta.
6. **Uma ação principal.** Um CTA principal por bloco, o mesmo destino da
   conversão da spec. Ação secundária vira link discreto.
7. **Promessa da origem.** Em landing, o topo repete a promessa da origem do
   tráfego (`traffic.sources[].notes`).
8. **Anti-slop antes de entregar.** Toda copy passa pela passada de
   [references/anti-slop.md](references/anti-slop.md). Peça longa passa
   também depois da abertura e da primeira seção, antes de escrever o resto.
9. **Sem layout.** A copy não define cor, coluna, ícone nem componente. Ela
   segue as seções da spec e a ordem de `argument.notes`.
10. **Copy aprovada é preservada.** Reescrever o que a pessoa aprovou só com
    pedido. Rodar a skill de novo não troca título ou CTA já escolhidos.

## Passos

### 1. Conferir o Studio e reunir as fontes

Siga `../astrofy/references/studio.md` e
[references/fontes-e-contexto.md](references/fontes-e-contexto.md): spec da
rota, `brand/`, arquivo da oferta em `copy/`, itens compartilhados, conteúdo
atual quando é reescrita. Liste o que é fato, o que é hipótese e o que
falta.

### 2. Fechar o posicionamento da peça

Com [references/posicionamento-e-oferta.md](references/posicionamento-e-oferta.md):
para quem é, contra qual alternativa, qual diferença com prova e qual
mensagem central. Se `brand/` já responde, só confirme.

### 3. Escolher o ângulo

Apresente três ângulos diferentes (por exemplo: pelo problema, pelo
resultado, pela diferença frente à alternativa), a recomendada primeiro.
Grave a escolha no rascunho.

### 4. Montar a arquitetura

Com [references/estrutura-de-pagina.md](references/estrutura-de-pagina.md):
o que vai no topo e a ordem das seções, alinhada a `expectedSections` (página)
ou a `argument.notes` (landing). Cada seção ganha a função e a chave de
destino no JSON.

### 5. Título e CTA

Com [references/titulos-ctas-e-provas.md](references/titulos-ctas-e-provas.md):
três a cinco opções de título e de CTA. Pergunte uma coisa por vez.

### 6. Escrever

Seção por seção, na voz da marca, com os limites de
[references/persuasao-e-limites.md](references/persuasao-e-limites.md). Em
peça longa, pare depois da abertura e da primeira seção, rode o anti-slop e
mostre à pessoa antes de seguir. Inclua title, description, microcopy,
mensagens de formulário, FAQ e `alt` sugerido quando a seção tem imagem.

### 7. Anti-slop e entrega

Rode [references/anti-slop.md](references/anti-slop.md) no texto inteiro,
corrija e releia. Entregue o rascunho com a copy por chave à
`astrofy-content`, que grava, valida e cuida da tradução.

## Saída

O relato traz: a linha do Studio, a rota e o idioma, as fontes usadas
(`brand/`, `copy/`, spec, itens compartilhados), o ângulo, o título e o CTA
escolhidos com as alternativas, a copy por chave com a nota de cada seção, o
resultado da passada anti-slop (achados corrigidos e preservados), as
pendências de fato com quem confirma e o encaminhamento para a
`astrofy-content`.
