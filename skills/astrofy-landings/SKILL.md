---
name: astrofy-landings
description: "Cria e atualiza a LANDINGSPEC do Astrofy 1.0 em specs/landings/<rota>.json com entrevista uma pergunta por vez (três opções descritas, recomendada primeiro, resposta livre e gravação antes da próxima). Cobre oferta com fonte em copy/, tráfego com UTMs, uma conversão com evento e destino (formulário externo, clique externo, caixa de leads no D1), argumento (dor, promessa, prova, objeções), experimentos como antes e depois por período, sem A/B, fim de campanha com 301 ou 410, navegação focus ou full justificada e modelos por condição de rota. Não escreve copy nem layout: entrega a spec validada e encaminha para astrofy-copy, astrofy-content e astrofy-layout. Use para planejar, revisar, medir ou encerrar qualquer landing de campanha num site Astro com Astrofy."
---

# Astrofy landings

Dona da LANDINGSPEC em `specs/landings/<rota>.json`: a spec de um destino de
campanha (anúncio, email, post, parceiro) com uma ação de conversão medida e
prazo. Ela conduz a entrevista, grava e valida a spec e encaminha texto e
layout para as skills de execução.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Campos e regras do schema `landingspec` | [references/contrato-landingspec.md](references/contrato-landingspec.md) |
| Ordem e formato da entrevista | [references/entrevista.md](references/entrevista.md) |
| Oferta, fonte em `copy/`, preço, garantia e urgência | [references/oferta-e-fonte.md](references/oferta-e-fonte.md) |
| Tráfego, UTMs, conversão, destino, evento e caixa de leads | [references/trafego-e-conversao.md](references/trafego-e-conversao.md) |
| Argumento: dor, promessa, prova, objeções e ordem da página | [references/argumento.md](references/argumento.md) |
| Experimentos, fim de campanha, navegação e modelos | [references/experimentos-e-fim.md](references/experimentos-e-fim.md) |

Modelos em `assets/`:
[landingspec-formulario.json](assets/landingspec-formulario.json) (envio de
formulário com caixa de leads, navegação `focus`, fim em 301),
[landingspec-clique-externo.json](assets/landingspec-clique-externo.json)
(clique para serviço externo, experimento medido, fim em 410) e
[copy-oferta.md](assets/copy-oferta.md) (arquivo de fonte da oferta em
`copy/`).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Valide com `astrofy check` (com o Studio) ou com
   `../astrofy/scripts/validar-contrato.mjs --contrato landingspec` (sem
   ele).
2. **Landing ou página?** Landing tem campanha, prazo e uma conversão
   medida. Home, página de planos e página de produto são PAGESPEC, mesmo
   vendendo: encaminhe para `astrofy-pages` antes de perguntar qualquer
   coisa.
3. **Uma pergunta por vez.** Infira o que o projeto já responde. Para o
   resto, uma pergunta por vez, com três opções descritas (a recomendada
   primeiro) e resposta livre. Grave cada resposta na LANDINGSPEC antes da
   próxima pergunta.
4. **Oferta com fonte.** Preço, condição e entrega saem de um arquivo
   Markdown em `copy/` do site, citado em `offer.source`. Sem fonte, nada de
   valor inventado: a skill cria o arquivo com os fatos que a pessoa
   confirmar.
5. **Uma conversão por landing.** Uma ação, um evento em `snake_case`, um
   destino. A spec registra o destino e mede a ação; o lead nunca entra na
   spec nem no Git.
6. **Sem A/B.** Experimento é antes e depois por período, com a página
   inteira mudando numa data. Nada de variantes nem divisão de tráfego.
7. **Fim declarado.** Toda landing tem `lifecycle.endsAt` e `onEnd`: 301
   para a página equivalente ou 410 quando não há equivalente. Nunca 301
   para a home sem conteúdo equivalente, nem para a própria rota.
8. **Navegação `focus` por padrão.** `full` só com justificativa em
   `navigation.notes`.
9. **Sem copy nem layout na spec.** Os campos do argumento são frases curtas
   de planejamento. Título, texto, botões e seções ficam no conteúdo e no
   layout.
10. **Sem segredo.** URL de destino é pública. Chave, token e endereço de
    webhook ficam fora da spec.

## Passos

### 1. Conferir o Studio e reconhecer o projeto

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml` (`site.url`,
idiomas, `paths`), `brand/`, `copy/`, `DESIGN.md`, `src/content/events.json`,
`src/content/templates/` e as specs de `specs/landings/` e `specs/pages/`.
Confira se a SITEPEC ativa tem `workTypes` com `landing`; sem ela, peça à
`astrofy-tasks` que abra a tarefa.

### 2. Confirmar que é landing e criar a spec

Aplique a regra 2. Confirmada a rota, crie `specs/landings/<rota>.json` com
identidade, `content` derivado da rota, `publication.status: "draft"` e
`history`, como em [references/entrevista.md](references/entrevista.md).

### 3. Entrevistar, um bloco por vez

Na ordem de [references/entrevista.md](references/entrevista.md), só o que
faltar: oferta e fonte, tráfego, conversão, argumento, ciclo de vida,
navegação e modelos, design, SEO, publicação. Valide o arquivo depois de
cada bloco gravado.

### 4. Revisar e validar

Mostre o resumo da spec. Valide pelo schema e rode as conferências cruzadas
de [references/contrato-landingspec.md](references/contrato-landingspec.md):
evento no catálogo, destino do 301 existente, datas coerentes.

### 5. Encaminhar

Marque o item na checklist da SITEPEC e encaminhe:

- `astrofy-copy`: copy a partir da oferta e do argumento;
- `astrofy-content`: `src/content/landings/<rota>.<idioma>.json`;
- `astrofy-layout`: `src/content/landings/<rota>.layout.json`, com os
  modelos da navegação escolhida;
- `astrofy-data`: o evento da conversão em `src/content/events.json`,
  quando ainda não existe.

Experimento novo numa landing publicada volta a esta skill e à
`astrofy-tasks` (bloco `measurement`), como em
[references/experimentos-e-fim.md](references/experimentos-e-fim.md).

## Saída

O relato traz: a linha do Studio, o caminho da LANDINGSPEC, a rota, a fonte
da oferta e o modelo de preço, a campanha e as origens com UTMs, a ação de
conversão com evento e destino, a caixa de leads (ligada ou não), as datas e
o destino do fim de campanha, a navegação, os experimentos registrados, as
pendências em `notes`, o resultado da validação, a lista "Sem conferir"
quando o Studio faltou e o encaminhamento para `astrofy-copy`,
`astrofy-content` e `astrofy-layout`.
