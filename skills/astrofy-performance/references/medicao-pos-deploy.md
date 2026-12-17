# Medir depois do deploy

## Por que depois do deploy

O portão de qualidade roda antes do merge, sobre a prévia do painel, que não
tem endereço público. O PageSpeed Insights precisa de URL pública. Por isso o
desempenho é medido logo depois de cada deploy, nas páginas alteradas, e
comparado com a medição anterior da mesma página (item 178). Uma queda vira
alerta no painel e tarefa de correção sugerida, com a marca do deploy no
gráfico da página.

## Com o Studio

O Studio mede sozinho depois de cada deploy e grava a série no D1 do site. A
skill lê o resultado pelo comando ou pela tool que o `--help` do Studio
listar e trabalha do passo de diagnóstico em diante. A leitura da série
histórica e dos alertas fica com a `astrofy-data`.

## Sem o Studio

Use o script portátil desta skill, a partir da raiz do site:

```bash
node <pasta-da-skill-astrofy-performance>/scripts/medir-pagespeed.mjs \
  https://exemplo.com/planos/ --estrategia both --amostras 3 \
  --saida .astrofy/medicoes/planos-2027-01-20.json \
  --comparar .astrofy/medicoes/planos-2027-01-06.json
```

- `--estrategia` segue `[integrations.pagespeed] strategy` do
  `astrofy.toml` (`mobile`, `desktop` ou `both`).
- `--saida` guarda a mediana das amostras, com as métricas de laboratório,
  o CrUX da página e da origem, o elemento de LCP e as auditorias com
  economia estimada.
- `--comparar` aponta para a medição anterior da mesma página.
- `--orcamento` troca os limites padrão pelos da página (veja
  [orcamento-por-pagina.md](orcamento-por-pagina.md)).
- `--de-arquivo` relê uma medição guardada sem chamar a API.

Códigos de saída: 0 sem queda e dentro do orçamento, 1 queda ou orçamento
estourado, 2 uso incorreto, 3 falha da API ou da rede (cota, chave recusada,
URL inacessível). Em 3, relate a mensagem e pare; não repita em laço.

A chave vem só de `PAGESPEED_API_KEY`. Sem ela a API funciona com cota
anônima pequena, que acaba rápido em ambiente compartilhado.

As medições guardadas em `.astrofy/medicoes/` são locais e não substituem a
série do D1. Quando o Studio entrar, elas servem só de linha de base.

## O que ler na medição

| Dado | Origem | Uso |
| --- | --- | --- |
| Nota de desempenho | laboratório | visão geral; varia alguns pontos entre leituras |
| LCP, CLS, TBT, FCP, SI | laboratório | efeito imediato de uma correção |
| LCP, INP e CLS no p75 | campo (CrUX), página ou origem | o que os visitantes vivem; 28 dias de janela |
| Elemento de LCP | laboratório | o que otimizar primeiro |
| Auditorias com economia | laboratório | linhas do plano de correções |
| URL final diferente da pedida | laboratório | redirect a corrigir no link ou no `trailingSlash` |

INP só existe no campo. No laboratório, TBT é o sinal mais próximo de
interação lenta.

Sem CrUX da página (pouco tráfego), use o da origem e diga isso no relato.
Sem CrUX nenhum, trabalhe só com laboratório.

## Comparar

- Mesma URL, mesma estratégia, três amostras de cada lado.
- Queda: nota 6 pontos ou mais abaixo, ou métrica de laboratório 10% ou
  mais acima da anterior e acima do orçamento.
- Melhora confirmada no laboratório ainda precisa da janela de campo. Marque
  a data de leitura do campo 28 dias depois do deploy.
- Mudança em componente compartilhado alcança outras páginas: meça também
  uma página de cada tipo que usa o componente.

## O que não fazer

- Medir a prévia, `localhost` ou URL com autenticação.
- Tirar conclusão de uma leitura só.
- Comparar mobile com desktop ou URLs diferentes.
- Prometer nota ou posição em buscador.
