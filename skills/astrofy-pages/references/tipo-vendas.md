# Roteiro de PAGESPEC: Vendas (página permanente)

Use quando a página é permanente no site, apresenta uma oferta comercial e
conduz para compra, assinatura, inscrição ou conversa comercial
(`pageType: "standard"`).

Antes de entrevistar, confirme a fronteira: se a página for destino de
campanha com prazo de encerramento e redirect 301 ou HTTP 410 no final, ela
é uma **LANDINGSPEC** e deve seguir para `astrofy-landings`, não para esta
skill.

## Perguntas próprias de Vendas

Pergunte uma coisa por vez, só para o que o projeto não responde:

1. **Oferta e público:** qual é a oferta, para quem ela serve, qual
   situação resolve e qual ação final fecha a página.
2. **Entregáveis e limites:** o que a pessoa recebe na prática, formato,
   duração, acesso, suporte e o que fica fora da oferta.
3. **Condições comerciais:** preço, moeda, recorrência, parcelamento,
   impostos, teste, garantia (duração, cobertura e procedimento),
   cancelamento e disponibilidade. Campo desconhecido fica pendente.
4. **Prova com origem:** depoimentos autorizados (com identificação
   permitida), casos reais, demonstrações, números verificáveis ou
   credenciais publicadas.
5. **Objeções reais:** dúvidas recorrentes que impedem a compra e respostas
   autorizadas.
6. **Conversão:** checkout externo, formulário ou contato, com URL real,
   retorno esperado e comportamento em erro.

## Três arquiteturas de `expectedSections`

Apresente as três opções (recomendada primeiro) e grave a escolha em
`expectedSections`:

1. **Conversão direta (recomendada para oferta conhecida e escolha rápida):**
   `hero`, `content` (situação e proposta), `features` (o que está
   incluído), `testimonials` (prova), `pricing`, `faq` e `cta`.
2. **Explicação guiada (quando a pessoa precisa entender como funciona):**
   `hero`, `content` (problema e mecanismo), `features` (processo e
   entregas), `testimonials`, `pricing`, `faq` e `cta`.
3. **Escolha entre planos (quando há múltiplas faixas confirmadas):**
   `hero`, `pricing`, `comparison`, `testimonials`, `faq` e `cta`.

## Mapeamento na PAGESPEC

- `content.sharedRefs`: planos, preços, depoimentos e FAQs em
  `src/content/shared/`.
- `seo.<idioma>.searchIntent`: `"commercial"` ou `"transactional"`.
- `seo.<idioma>.structuredDataTypes`: `Product`, `Offer`, `FAQPage` (apenas
  o que o conteúdo visível sustenta).
- `notes`: registre a fonte comercial dos valores, as provas autorizadas e
  sua origem, as objeções listadas, o destino real do checkout e as
  pendências para `astrofy-copy` e `astrofy-content`.

## Regras de prontidão

- Nunca fabrique urgência, escassez, garantia, depoimento, comparação ou
  resultado sem fonte autorizada.
- Preço pode ficar fora da página apenas quando o modelo for sob orçamento,
  com isso declarado de forma explícita.
- Encaminhe para `astrofy-copy` quando faltar posicionamento ou argumento
  de oferta, depois para `astrofy-content` e `astrofy-layout`, e sinalize
  `astrofy-data` para o evento de conversão do checkout ou formulário.
