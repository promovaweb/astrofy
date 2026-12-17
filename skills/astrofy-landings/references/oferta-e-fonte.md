# Oferta e fonte

O bloco `offer` resume o que a landing oferece e aponta para a fonte. A fonte
é um arquivo Markdown em `copy/` do repositório do site; preço e condições
valem como estão lá. A spec não decora a oferta: ela registra o pacote para
que copy, conteúdo e JSON-LD usem os mesmos números.

## A fonte em `copy/`

1. Procure em `copy/` o arquivo do produto, evento ou plano. Se existir,
   grave o caminho em `offer.source` e os arquivos de apoio em
   `offer.extraSources`.
2. Se não existir, chame a `astrofy-brand` (dona de `brand/` e `copy/` no
   site) para criar `copy/ofertas/<slug>.md` com os fatos confirmados pela
   pessoa. O arquivo guarda fatos (o que é entregue, para quem, preço,
   condição, prazo, garantia, limites), não texto de venda.
3. A âncora (`#preco`) aponta para um título do arquivo quando a oferta
   ocupa só uma parte dele.
4. Preço que diverge entre `copy/`, a biblioteca compartilhada e o pedido
   não é escolhido por você: mostre a divergência e espere a pessoa
   confirmar qual vale. Depois, corrija a fonte e registre em
   `offer.notes`.

## Resumo

`offer.summary`: uma ou duas frases com o que é oferecido, o formato e a
data quando houver. É texto de planejamento, não título da página.

## Preço

| Situação | `pricing` |
| --- | --- |
| Inscrição ou material gratuito | `{"model": "free"}`, com `condition` se houver regra (vagas, envio da gravação) |
| Valor fixo | `{"model": "paid", "amount": 497, "currency": "BRL", "billingPeriod": "once"}` |
| Assinatura | `paid` com `billingPeriod` `month` ou `year` |
| Lote, vagas ou condição sem valor fixo | `{"model": "conditional", "condition": "<uma frase>"}` |
| Preço com validade menor que a campanha | acrescente `validUntil` |

Quando o preço aparece em mais de uma página, ele mora na biblioteca
compartilhada (`src/content/shared/plan/` ou `price/`) e `offer.sharedRef`
aponta para o item. A `astrofy-content` cria ou atualiza o item.

## Oferta que se sustenta

Antes de gravar, confira com a pessoa os pontos que mudam a página:

| Ponto | Pergunta | Onde fica |
| --- | --- | --- |
| Resultado | O que a pessoa recebe e quando percebe o primeiro sinal dele? | `offer.summary`, `argument.promise` |
| Mecanismo | O que ela recebe, faz e consegue observar? | fonte em `copy/` |
| Escopo | O que está incluso e o que não está? | fonte em `copy/` |
| Esforço | Quanto trabalho a pessoa coloca para chegar ao resultado? | `argument.objections` |
| Garantia | O que a empresa faz se não der certo, em quanto tempo, como pedir? | fonte em `copy/` |
| Limite real | Vagas, lote, data de fim de turma, reajuste anunciado? | `pricing.condition` ou `validUntil` |

### Garantia

- Uma frase com o que acontece se não der certo, o prazo e como pedir.
- Garantia de resultado só quando a empresa controla o resultado.
- Em venda pela internet no Brasil, os 7 dias de arrependimento do Código de
  Defesa do Consumidor (art. 49) são direito, não benefício: garantia
  comercial só agrega quando vai além deles.

### Bônus

Bônus entra quando remove um obstáculo entre a compra e o resultado (modelo
pronto, sessão de configuração). Valor de referência de bônus só quando o
item é vendido separado por esse valor.

### Urgência e escassez

Só entram quando são reais: data de fim de inscrição, vagas contadas,
reajuste com data, lote numerado. A pergunta de controle: se alguém comprar
depois do prazo, a condição muda mesmo? Se não muda, ela fica fora da
spec e da página. Contador na página precisa corresponder a
`lifecycle.endsAt` ou a `pricing.validUntil`.

## Público e voz

A persona e a voz vêm de `brand/estrategia.md` e `brand/voz.md` (mantidos
pela `astrofy-brand`). Se `brand/estrategia.md` ainda não tem público
definido, pergunte quem chega pela campanha (situação, não demografia) e
registre em `offer.notes`; a base fica para a `astrofy-brand`.

## Exemplos

Oferta gratuita com regra:

```json
"offer": {
  "source": "copy/eventos/aula-aberta.md",
  "summary": "Aula aberta de 90 minutos, ao vivo, sobre organizar o caixa de uma loja pequena.",
  "pricing": {"model": "free", "condition": "Gravação enviada por email a quem se inscrever."}
}
```

Curso pago com preço na biblioteca:

```json
"offer": {
  "source": "copy/ofertas/curso-caixa.md",
  "extraSources": ["copy/ofertas/garantia.md"],
  "summary": "Curso gravado com oito módulos e planilha de fechamento de caixa.",
  "sharedRef": "preco-curso-caixa",
  "pricing": {"model": "paid", "amount": 297, "currency": "BRL", "billingPeriod": "once", "validUntil": "2027-03-31T23:59:59-03:00"}
}
```
