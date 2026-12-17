# Estrutura de página

A copy segue as seções que a spec já planejou: `expectedSections` na
PAGESPEC e a ordem de `argument.notes` na LANDINGSPEC. Esta referência ajuda
a decidir o que cada seção diz e a propor ajustes de ordem, que voltam à
spec antes de virar texto.

## O topo

O topo responde em poucos segundos: o que é, para quem é, o que fazer agora.

| Elemento | Função | Regra |
| --- | --- | --- |
| Título | nomear o resultado ou o problema | curto, com objeto concreto; em landing, repete a promessa da origem |
| Subtítulo | explicar o mecanismo ou para quem é | uma ou duas frases; responde "como?" |
| CTA principal | a ação única | verbo e objeto; um botão |
| Microcopy do CTA | reduzir o receio do último segundo | só condição real |
| Prova rápida | confiança imediata | número com data, nota com fonte, logo autorizado |
| Imagem | mostrar o produto ou o resultado | o `alt` é escrito aqui; a escolha visual é do layout |

## Seções e a pergunta que cada uma responde

| Seção (`sectionType` comum) | Pergunta de quem lê | Quando |
| --- | --- | --- |
| problema (`content`) | "Vocês entendem a minha situação?" | sabe do problema, ainda não compara |
| como funciona (`features`) | "Como isso resolve?" | mecanismo pouco óbvio |
| benefícios por uso (`features`) | "O que muda na minha rotina?" | mais de uma funcionalidade relevante |
| prova (`testimonials`, `stats`, `logos`) | "Quem já usou?" | só com depoimento autorizado ou número com fonte |
| comparação (`comparison`) | "Por que não a alternativa?" | público que conhece soluções |
| oferta e preço (`pricing`) | "Quanto custa e o que vem junto?" | público pronto para agir |
| garantia (`content`) | "E se não der certo?" | garantia registrada na fonte |
| perguntas (`faq`) | "E aquela dúvida específica?" | objeções secundárias |
| CTA final (`cta`) | "Como começo?" | sempre; repete a ação do topo |

## Ordem pelo nível de consciência

| Nível | Ordem sugerida |
| --- | --- |
| Não sabe do problema | situação ou dado que revela o problema, consequência, como funciona, prova, ação |
| Sabe do problema | problema, consequência, como funciona, benefícios, prova, ação |
| Conhece soluções | resultado, diferença frente às alternativas, como funciona, prova, oferta, ação |
| Conhece o produto | prova, oferta, garantia, perguntas, ação |
| Pronto para agir | oferta, preço, pagamento, ação, perguntas |

Quanto mais consciente, mais curta a página e mais cedo a oferta.

## Por tipo de rota

- **Home:** proposta central no topo e caminhos por público logo abaixo. A
  home distribui; as páginas internas detalham.
- **Landing de campanha:** uma oferta, uma ação, navegação reduzida. O
  título repete a promessa do anúncio, email ou post.
- **Produto ou serviço:** recurso, vantagem e benefício por seção, com a tela
  ou o resultado do uso e o próximo passo.
- **Preços:** planos lado a lado com o recomendado destacado, diferenças em
  linguagem de uso, formas de pagamento e cancelamento; FAQ de cobrança.
- **Sobre:** responde "por que confiar?" com fatos da empresa e das pessoas,
  sem missão genérica.

## Da arquitetura para as chaves

Cada seção do rascunho leva a chave do JSON de conteúdo que vai recebê-la
(`hero`, `problem`, `faq`). Se o conteúdo já existe, use as chaves atuais:
o layout liga por elas. Chave nova é combinada com a `astrofy-content` e a
`astrofy-layout`.

## Falhas a evitar

- Dois CTAs de mesmo peso no topo.
- Prova antes de a pessoa entender o que é a oferta.
- FAQ escondendo condição que deveria estar na oferta.
- Todas as seções com a mesma forma (tese, três benefícios, chamada).
