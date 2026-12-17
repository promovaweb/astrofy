---
name: astrofy-performance
description: Mede e corrige o desempenho de um site Astro com Astrofy 1.0 depois do deploy. Roda o PageSpeed Insights nas páginas alteradas, compara com a medição anterior e com o orçamento da página (LCP, CLS, INP e TBT), separa laboratório de dados de campo, monta o plano de correções para Astro (imagens, fontes, ilhas, scripts de terceiros, CSS e entrega) e registra o efeito no bloco measurement da SITEPEC. Desempenho não entra no portão de qualidade antes do merge. Use ao medir uma página publicada, investigar queda de Core Web Vitals, planejar correções de velocidade ou acompanhar o efeito de uma correção.
---

# Astrofy performance

Dona do desempenho medido do site no Astrofy 1.0. A prévia não tem endereço
público, então o desempenho é medido só depois do deploy (item 178): o
PageSpeed Insights roda nas páginas alteradas, compara com a medição
anterior, e a queda vira alerta e tarefa de correção. Nada aqui trava o
merge.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Medir depois do deploy, laboratório e campo, comparação | [references/medicao-pos-deploy.md](references/medicao-pos-deploy.md) |
| Orçamento por tipo de página e onde ele fica | [references/orcamento-por-pagina.md](references/orcamento-por-pagina.md) |
| Correções em Astro por auditoria | [references/correcoes-astro.md](references/correcoes-astro.md) |
| Plano, autorização, tarefa e bloco `measurement` | [references/plano-e-registro.md](references/plano-e-registro.md) |

Modelos em `assets/`:
[sitepec-desempenho-lcp.json](assets/sitepec-desempenho-lcp.json)
(tarefa de correção com medição, validada contra `sitepec`) e
[plano-de-correcoes.md](assets/plano-de-correcoes.md).
Script portátil em `scripts/`:
[medir-pagespeed.mjs](scripts/medir-pagespeed.mjs).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md`. Com o
   Studio, a medição pós-deploy roda sozinha e grava no D1 do site; use os
   comandos que o `--help` listar. Sem ele, meça com
   `scripts/medir-pagespeed.mjs` e guarde o JSON da medição.
2. **Só URL pública.** O PageSpeed Insights roda nos servidores do Google e
   não alcança `localhost`, IP privado nem a prévia do painel. Sem URL
   publicada, entregue o plano e deixe a medição para depois do deploy.
3. **Depois do deploy, nunca no merge.** Desempenho não é verificação do
   portão de qualidade (`qualityGate` da SITEPEC não tem esse item). Queda
   vira alerta e tarefa sugerida.
4. **Uma página por vez, mediana de três.** Meça a URL nas estratégias do
   `astrofy.toml` (`[integrations.pagespeed] strategy`), com três amostras,
   e compare métricas, não só a nota. Diferença de até 5 pontos na nota é
   ruído.
5. **Laboratório não é campo.** Nota e métricas de laboratório mostram o
   efeito no dia; o CrUX (p75 de 28 dias de usuários reais) confirma
   semanas depois.
6. **Plano antes de editar.** Mostre o plano de correções e espere a
   autorização da pessoa antes de alterar o projeto, mesmo em sessão
   automática. Sem tirar conteúdo, consentimento ou analytics para ganhar
   nota.
7. **Correção pela skill da área.** Imagem é da `astrofy-images`, layout e
   movimento da `astrofy-layout`, ilha da `astrofy-widgets`, tema e fontes
   da `astrofy-theme`, build e cabeçalhos da `astrofy-deploy`. Esta skill
   mede, diagnostica e confere.
8. **Chave fora do site.** A chave da API fica cifrada na suíte; sem o
   Studio, só na variável `PAGESPEED_API_KEY` do ambiente. Nunca em arquivo,
   argumento de comando ou chat.

## Passos

### 1. Conferir o Studio e escolher as páginas

Siga `../astrofy/references/studio.md`. As páginas são as rotas alteradas
pelo deploy (`scope.pageRoutes` da SITEPEC entregue) ou a URL que a pessoa
indicar. Mais de uma URL pedida: meça uma de cada vez, na ordem combinada.

### 2. Medir e comparar

Siga [references/medicao-pos-deploy.md](references/medicao-pos-deploy.md):
três amostras por estratégia, comparação com a medição anterior e com o
orçamento de
[references/orcamento-por-pagina.md](references/orcamento-por-pagina.md).

### 3. Diagnosticar no código

Localize a rota, o layout e os widgets que geram o elemento de LCP, os
deslocamentos e o JavaScript longo. Use
[references/correcoes-astro.md](references/correcoes-astro.md). Nesta etapa,
só leia.

### 4. Montar o plano e pedir autorização

Siga [references/plano-e-registro.md](references/plano-e-registro.md) com o
modelo [assets/plano-de-correcoes.md](assets/plano-de-correcoes.md). Mostre
o plano inteiro e pergunte se pode aplicar.

### 5. Abrir a tarefa e encaminhar a correção

Correção autorizada vira SITEPEC pela `astrofy-tasks`, com o bloco
`measurement` quando o efeito for medido (modelo
[assets/sitepec-desempenho-lcp.json](assets/sitepec-desempenho-lcp.json)).
A skill da área aplica; valide a SITEPEC com `astrofy check` ou com
`../astrofy/scripts/validar-contrato.mjs`.

### 6. Medir de novo depois do deploy

Repita o passo 2 com `--comparar` contra a linha de base. Atualize o
`measurement` (`collecting` até o fim da janela, `measured` com `result`) e
avise a `astrofy-data` quando a série vier do D1.

## Saída

O relato segue `../astrofy/assets/relato-final.md` e traz: a linha do
Studio, URL, estratégias e data de cada medição, nota e métricas antes e
depois, dados de campo (página ou origem, ou sem CrUX), o elemento de LCP, o
plano com o estado de cada linha, a SITEPEC aberta ou atualizada, e o que
ficou sem conferir (medição sem URL pública, campo ainda na janela de 28
dias, ajustes fora do código).
