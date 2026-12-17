# Fontes e contexto

A copy só é tão boa quanto o material confirmado que a sustenta. Antes de
escrever uma linha, junte as fontes, separe fato de hipótese e anote o que
falta.

## Onde procurar

| Fonte | O que traz | Quem mantém |
| --- | --- | --- |
| `brand/` | `brand/estrategia.md` (posicionamento, público, provas), `brand/voz.md` (voz, tom, amostras) e `brand/termos.md` (termos fixos e proibidos) | `astrofy-brand` |
| `copy/` | `copy/institucional.md` e `copy/ofertas/<slug>.md`: fatos de empresa e oferta (entrega, preço, condição, garantia) | `astrofy-brand` |
| spec da rota | objetivo, seções esperadas (página), oferta, tráfego, conversão e argumento (landing), consultas-alvo por idioma | `astrofy-pages`, `astrofy-landings` |
| `src/content/shared/` | planos, preços, depoimentos autorizados, FAQ, autores | `astrofy-content` |
| conteúdo atual da rota | texto já aprovado e chaves usadas pelo layout | `astrofy-content` |
| a pessoa | o que nenhum arquivo responde | |

Leia `brand/estrategia.md`, `brand/voz.md` e `brand/termos.md` na primeira
vez da sessão, junto com `copy/institucional.md` e `copy/ofertas/<slug>.md`
quando houver oferta. Esses nomes são fixados pela `astrofy-brand`.

## Fato, hipótese e lacuna

| Classe | Exemplo | Uso na copy |
| --- | --- | --- |
| fato confirmado | preço em `copy/`, depoimento com autorização | entra como está |
| opinião da equipe | "nosso suporte é o melhor" | só reescrita como fato verificável, ou fica de fora |
| hipótese | "o público mais engajado são donos de loja" | orienta o ângulo, não vira afirmação |
| lacuna | número de clientes desconhecido | pendência no relato, nunca texto provisório |

## Perguntas de diagnóstico

Responda com as fontes; pergunte à pessoa, uma por vez, só o que faltar.

1. Qual ação única a página deve provocar? (Na landing, é a conversão da
   spec.)
2. Qual o nível de consciência de quem chega: não sabe do problema, sabe
   do problema, conhece soluções, conhece o produto ou está pronta para
   agir?
3. De onde vem o tráfego e o que a origem prometeu?
4. Qual objeção mais segura a ação hoje?
5. Que prova real existe: número com data, depoimento autorizado, caso,
   demonstração, credencial?
6. Que palavras a pessoa usa para descrever o problema?

## Sem base de marca

Se `brand/` está vazio ou não fala de voz e público:

1. Pergunte, uma vez, como a marca fala (três opções de tom descritas, a
   recomendada primeiro, com base no que o site já publica).
2. Pergunte quem chega à página (situação, não demografia).
3. Registre as duas respostas no relato como base provisória e indique a
   `astrofy-brand` para gravar em `brand/`.

## Copy existente

Reescrever não apaga o que funciona. Leia o conteúdo atual e separe:

- o que está aprovado e deve ficar;
- o que tem fato sem fonte;
- o que é genérico ou confuso (passada de [anti-slop.md](anti-slop.md) em
  modo auditoria);
- o que a pessoa pediu para mudar.

Mude só o que o pedido cobre e o que a auditoria apontou com a concordância
da pessoa.
