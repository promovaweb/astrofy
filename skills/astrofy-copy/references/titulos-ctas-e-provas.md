# Títulos, CTAs, microcopy e provas

Fórmula é ponto de partida. A versão final tem objeto real, fonte e a voz da
marca.

## Título

| Foco | Molde | Exemplo ilustrativo |
| --- | --- | --- |
| Resultado | {resultado} sem {esforço que a pessoa evita} | Feche o caixa sem abrir três relatórios |
| Resultado com prazo | {resultado} em {prazo confirmado} | Sua loja no ar em 10 dias úteis |
| Problema | Pare de {problema concreto} | Pare de perder agendamento no fim de semana |
| Público | {oferta} para {público} que {situação} | Controle de estoque para lojas com até três vendedores |
| Diferença | {categoria} que {diferença verificável} | Agenda online que confirma o horário por mensagem |
| Prova | {número com data} {público} já {resultado} | 1.200 lojas fecham o caixa com o roteiro |
| Pergunta da busca | {pergunta que a pessoa digita} | Como fechar o caixa de uma loja pequena? |

Apresente três a cinco opções, a recomendada primeiro. Para escolher:

1. Repete a promessa da origem do tráfego?
2. Quem não conhece a empresa entende sem contexto?
3. Tem objeto concreto (tela, prazo, número, situação)?
4. A fonte confirma tudo o que está escrito?
5. Soa como a voz de `brand/`?

As que não forem escolhidas ficam no rascunho como alternativas: servem para
um experimento de antes e depois, nunca para A/B.

## Subtítulo

Responde "como?" ou "para quem?" e carrega o mecanismo que não coube no
título. Uma ou duas frases, sem repetir as palavras do título.

## Title e description

- `title`: o assunto da página com a consulta principal do idioma
  (`seo.<idioma>.targetQueries`), sem enfeite. O sufixo da marca segue o
  padrão do site.
- `description`: uma ou duas frases com o que a pessoa encontra e o que pode
  fazer. Não repete o título.
- A `astrofy-seo` revisa os dois; a copy entrega a primeira versão.

## CTA

| Regra | Fraco | Melhor |
| --- | --- | --- |
| verbo que descreve a ação | Enviar | Receber o orçamento |
| diz o que acontece depois | Saiba mais | Ver os planos e preços |
| primeira pessoa quando a voz aceita | Comece agora | Quero minha vaga |
| canal explícito quando a conversa sai do site | Fale conosco | Chamar no WhatsApp |
| compromisso proporcional ao momento | Comprar agora (em artigo) | Baixar o roteiro |

Um CTA principal por bloco, com o mesmo destino da conversão da spec. O
secundário é link de texto para quem ainda não está pronto.

## Microcopy

A frase ao lado do botão responde ao último receio. Só condição que existe
na fonte:

| Receio | Exemplo ilustrativo |
| --- | --- |
| cobrança | Sem cartão no período de teste. |
| sair | Cancele pelo painel, sem multa. |
| demora | Resposta em até 2 horas úteis. |
| dados | O email serve só para enviar o link da aula. |
| pagamento | Pix ou até 6x no cartão. |

## Formulário

- Rótulo pelo que a pessoa sabe responder ("Celular com DDD").
- Finalidade do dado ao lado do campo quando não é óbvia.
- Consentimento com o que a pessoa vai receber; a caixa começa desmarcada.
- Erro diz como corrigir ("Digite o CNPJ com 14 números") e os dados ficam
  no formulário.
- Pendente diz que está enviando.
- Sucesso diz o que aconteceu, o próximo passo e o prazo; descreve o estado
  confirmado, não o esperado.

Os textos vão para a seção do formulário no conteúdo (`form.fields`,
`form.submit`, `form.success`, `form.error`).

## FAQ

- Perguntas como a pessoa faria, uma dúvida por pergunta.
- Respostas diretas, que não escondem condição da oferta.
- Objeções principais ficam no corpo da página; a FAQ trata as secundárias.
- FAQ que aparece em mais de uma rota vai para a biblioteca compartilhada.

## Provas

| Tipo | Entra quando |
| --- | --- |
| número | tem data, origem e definição ("1.200 lojas ativas em janeiro de 2027, pelo painel") |
| depoimento | existe item `testimonial` com `consentRecordedAt`; o texto não é editado |
| caso | a empresa autorizou o nome e os números |
| demonstração | a tela ou o fluxo é real |
| credencial | registro, certificação ou tempo de atuação com fonte |
| logo de cliente | com autorização |

Prova sem fonte não é suavizada para caber: sai, e a falta vira pendência.

## Texto alternativo

Quando a seção tem imagem, a copy sugere o `alt`: o que a imagem mostra e
por que está ali. A regra completa está na `astrofy-content`.
