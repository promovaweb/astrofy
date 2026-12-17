# Bases factuais de oferta em `copy/`

A pasta `copy/` do site guarda os fatos confirmados da empresa
(`copy/institucional.md`) e de cada oferta (`copy/ofertas/<slug>.md`). A
LANDINGSPEC aponta `offer.source` para um arquivo em `copy/`, e a
`astrofy-copy` lê esses arquivos para escrever sem inventar número, preço ou
garantia.

## Quando criar ou atualizar

- Quando a pessoa pede para cadastrar um produto, serviço, plano, curso ou
  evento do site.
- Quando a `astrofy-landings` precisa de `offer.source` e o arquivo ainda
  não existe.
- Quando preço, condição, prazo, escopo ou garantia mudam.

## Regras da base factual

1. **Fatos, não texto de venda.** Escreva afirmações diretas e verificáveis.
   Títulos persuasivos e argumentos ficam para a `astrofy-copy`.
2. **Nada inventado.** Se a pessoa não informou preço, prazo, carga horária
   ou garantia, registre como pendência aberta em vez de preencher com valor
   provisório.
3. **Fonte única de preço.** Quando o mesmo preço também existe em
   `src/content/shared/` (por exemplo, `plan/` ou `price/`), os valores
   precisam bater. Se houver divergência entre `copy/`, `src/content/shared/`
   e o pedido atual, mostre a divergência à pessoa antes de editar e
   atualize o que ela confirmar.
4. **Âncoras estáveis.** Use títulos previsíveis (`## Preço e condições`,
   `## O que está incluso`, `## Garantia`) para que `offer.source` possa
   apontar para uma seção específica (`copy/ofertas/curso-caixa.md#preco`).

## Campos obrigatórios de `copy/ofertas/<slug>.md`

Use o modelo [../assets/copy-oferta.md](../assets/copy-oferta.md):

| Bloco | O que registra |
| --- | --- |
| Resumo | O que é oferecido, formato e resultado observável |
| Para quem é / Não é | Situação de quem aproveita a oferta e quem não deve comprar |
| O que está incluso | Entregas concretas, quantidade, formato, acesso e suporte |
| O que não está incluso | Limites explícitos para evitar promessa ambígua |
| Preço e condições | Valor, moeda, periodicidade, parcelamento, validade e referência em `src/content/shared/` (quando houver) |
| Garantia | O que a empresa faz se não der certo, prazo e como pedir (lembrando que 7 dias do CDC art. 49 em venda online no Brasil são direito legal, não diferencial comercial) |
| Bônus | Só itens reais que removem obstáculo; valor de referência só se vendido separado |
| Limite real | Vagas contadas, lote numerado, data de encerramento ou reajuste real |
| Provas | Números com data, casos e depoimentos autorizados |
| Pendências | O que ainda falta confirmar e quem confirma |

## `copy/institucional.md`

Guarda os fatos estáveis da empresa para páginas Sobre, Contato, Termos e
dados estruturados:

- nome comercial e razão social (quando pública);
- ano de fundação e resumo factual da trajetória;
- endereço, áreas atendidas e canais oficiais de contato;
- políticas padrão de atendimento, privacidade e reembolso;
- credenciais, prêmios ou parcerias confirmadas.
