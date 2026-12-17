# Argumento

O bloco `argument` é a linha de raciocínio da landing: de onde a pessoa
parte, o que ganha ao converter, o que a convence e o que a segura. Cada
campo é uma frase curta de planejamento. A `astrofy-copy` transforma o
argumento em texto; a `astrofy-layout` segue a ordem dos blocos de `notes`.

## Nível de consciência

Pergunte primeiro o ponto de partida de quem vem pela campanha. A resposta
define a ordem e o tamanho da página.

| Nível | A pessoa | Ordem sugerida dos blocos |
| --- | --- | --- |
| Não sabe do problema | não reconhece a dor | situação ou dado que revela o problema, consequência, como funciona, prova, ação |
| Sabe do problema | sente a dor, não conhece saída | problema, consequência, como funciona, benefícios, prova, ação |
| Conhece soluções | compara alternativas | resultado, diferença frente às alternativas, como funciona, prova, oferta, ação |
| Conhece o produto | avalia se confia | prova, oferta, garantia, perguntas, ação |
| Pronta para agir | quer a condição | oferta, preço, forma de pagamento, ação, perguntas |

Quanto mais consciente, mais curta a página e mais cedo a oferta. Origem de
email da base costuma chegar mais consciente que anúncio para público frio.

## Campos

### `pain`

A situação de quem chega, em uma frase, com objeto concreto. Use as palavras
que a pessoa usa (pesquisa, conversas, perguntas recebidas), quando a base de
`brand/` as registra.

### `promise`

O que a pessoa ganha ao converter, em uma frase. Promete só o que a oferta
entrega e a empresa controla. Repete a promessa da origem do tráfego.

### `proof`

Uma frase por prova, cada uma com fonte que a pessoa confirmou: número com
data e origem, depoimento com autorização registrada, demonstração, caso,
credencial. Depoimento vira item `testimonial` da biblioteca compartilhada,
com `consentRecordedAt`. Prova sem fonte não entra na lista.

### `objections`

As dúvidas que seguram a ação, cada uma com a resposta curta que a página dá.
A resposta usa informação, prova, garantia ou transparência sobre o limite.
Objeção que só tem resposta inventada fica como pendência em `notes`.

### `notes`

A ordem dos blocos da página e o motivo de cada posição, em Markdown curto.
É daqui que a `astrofy-layout` tira a sequência de containers.

## Topo da página

O topo responde em poucos segundos: o que é, para quem é, o que fazer agora.
Registre em `notes` o que precisa estar no topo:

- a promessa da origem do tráfego;
- o mecanismo ou o público, em uma linha;
- a ação única, com a condição que reduz o receio (sem cartão, data,
  gravação enviada);
- uma prova rápida, quando há.

## Falhas a evitar

- Duas ações de mesmo peso no topo. Uma é a conversão; a outra vira link
  discreto ou sai.
- Prova antes de a pessoa entender o que é a oferta.
- Perguntas frequentes escondendo condição que deveria estar na oferta.
- Menu completo levando a pessoa para fora antes da ação (ver
  [experimentos-e-fim.md](experimentos-e-fim.md)).
- Benefício sem o mecanismo que o sustenta.

## Teste ético

Antes de gravar, cada elemento persuasivo passa por quatro perguntas:

1. A pessoa faria a mesma escolha se soubesse tudo o que a empresa sabe?
2. A empresa ficaria confortável se o método fosse explicado em público?
3. O fato usado é verdadeiro e tem fonte?
4. A pessoa consegue desistir ou voltar atrás com facilidade?

Um "não" tira o elemento da spec. Escassez inventada, preço "de" que nunca
foi praticado, cronômetro que reinicia e caixa de consentimento já marcada
nunca entram.

## Exemplo

```json
"argument": {
  "pain": "O caixa da loja fecha diferente do sistema toda semana e ninguém sabe onde está o erro.",
  "promise": "Sair da aula com o roteiro de fechamento diário e a planilha pronta para usar no dia seguinte.",
  "proof": [
    "Demonstração ao vivo do fechamento com dados de uma loja de exemplo.",
    "Planilha usada pela própria equipe desde 2024, enviada aos inscritos."
  ],
  "objections": [
    {"objection": "Não consigo assistir no horário.", "answer": "A gravação vai por email a quem se inscrever."},
    {"objection": "Meu sistema de vendas é outro.", "answer": "O roteiro parte do relatório de vendas que todo sistema exporta."}
  ],
  "notes": "Público sabe do problema. Topo com promessa, data e formulário lado a lado. Depois, o problema em uma seção curta, o roteiro da aula, a demonstração como prova, as duas objeções e a ação repetida."
}
```
