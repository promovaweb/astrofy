# Entrevista da LANDINGSPEC

A entrevista coleta só o que o projeto ainda não responde, grava cada
resposta antes de seguir e não preenche lacuna com suposição.

## Antes de perguntar

Leia nesta ordem e anote o que já está respondido:

1. O pedido: campanha, rota sugerida, datas, canais citados.
2. `astrofy.toml`: `site.url`, `site.defaultLocale`, `site.locales` e
   `paths`.
3. `copy/`: `copy/ofertas/<slug>.md` e `copy/institucional.md` (mantidos
   pela `astrofy-brand`) como fonte da oferta.
4. `brand/`: `brand/estrategia.md`, `brand/voz.md` e `brand/termos.md`
   (mantidos pela `astrofy-brand`).
5. `src/content/events.json`: eventos de conversão que já existem.
6. `src/content/templates/`: cabeçalho reduzido e rodapé legal de landing.
7. `specs/landings/` e `specs/pages/`: rotas em uso e possíveis destinos do
   301.
8. `DESIGN.md`: regras com id para `design.rules`.

## Formato de cada pergunta

```text
Pergunta: <um ponto da LANDINGSPEC>

1. <opção recomendada> (recomendada): <efeito prático na landing>
2. <segunda opção>: <efeito prático>
3. <terceira opção>: <efeito prático>

Ou descreva outra resposta.
```

As três opções são diferentes de verdade, não variações da mesma escolha.
Quando o projeto só sustenta uma resposta (por exemplo, um único destino de
formulário), apresente-a como confirmação e não invente as outras duas.

Depois da resposta:

1. Grave o campo em `specs/landings/<rota>.json` e atualize
   `history.updatedAt`.
2. Valide o arquivo quando o bloco estiver completo.
3. Só então faça a próxima pergunta.

## Arquivo inicial

Com a rota e os idiomas confirmados, crie a spec com o que já é certo e
deixe os blocos obrigatórios para a entrevista. Até o fim da entrevista o
arquivo é um rascunho em construção e não passa no schema, o que é
esperado. Não preencha blocos com valores provisórios só para validar.

Depois de cada gravação, rode o validador. Os únicos erros aceitos são
`must have required property` dos blocos ainda não respondidos (`offer`,
`traffic`, `conversion`, `argument`, `lifecycle`, `design` e `seo`).
Qualquer outro erro (campo a mais, `enum`, `pattern`, tipo)
é corrigido na hora. Só encaminhe a spec quando ela passar inteira.

```json
{
  "$schema": "https://astrofy.promovaweb.com/contracts/1.0/landingspec.schema.json",
  "contractVersion": "1.0.0",
  "kind": "landing",
  "route": "/<rota>/",
  "defaultLocale": "pt-BR",
  "locales": ["pt-BR"],
  "content": {
    "files": {"pt-BR": "src/content/landings/<rota>.pt-BR.json"},
    "layout": "src/content/landings/<rota>.layout.json"
  },
  "experiments": [],
  "navigation": {"mode": "focus"},
  "publication": {"status": "draft"},
  "history": {"createdAt": "<agora>", "updatedAt": "<agora>", "lastTaskId": "<id da SITEPEC>"}
}
```

## Ordem dos blocos

Pule o que o projeto ou o pedido já respondeu.

### 1. Landing ou página

Pergunte só se houver dúvida. Sinais de landing: origem paga ou de email,
prazo, uma ação, oferta de campanha. Sinais de página: endereço permanente,
vários públicos, navegação do site. Página vai para `astrofy-pages`.

### 2. Oferta e fonte

Siga [oferta-e-fonte.md](oferta-e-fonte.md). Perguntas típicas: qual arquivo
de `copy/` sustenta a oferta; o modelo de preço; a condição; o item
compartilhado que exibe o preço.

### 3. Tráfego

Siga [trafego-e-conversao.md](trafego-e-conversao.md). Uma pergunta para o
valor de `utm_campaign` e uma por origem nova (canal, plataforma, `source`,
`medium`, `content`).

### 4. Conversão

Ainda em [trafego-e-conversao.md](trafego-e-conversao.md): a ação
(`form-submit` ou `outbound-click`), o destino, o nome do evento, a rota de
agradecimento e a caixa de leads.

### 5. Argumento

Siga [argumento.md](argumento.md): nível de consciência de quem chega, dor,
promessa, provas com fonte, objeções e a ordem dos blocos em `notes`.

### 6. Ciclo de vida, navegação e modelos

Siga [experimentos-e-fim.md](experimentos-e-fim.md): início, fim, 301 ou
410, navegação e ids de modelos.

### 7. Intenção de design

`design.rules` do `DESIGN.md`, `mood` em uma ou duas frases, `motion`
(`level` e `reducedMotion`), `references` (pode começar vazia) e `approved`
vazio. Nada de widget ou componente.

### 8. SEO por idioma

Para cada idioma: `targetQueries`, `searchIntent` (landing costuma ser
`transactional` ou `commercial`), `canonical` montado com `site.url` e a
rota, `indexable`, `structuredDataTypes` e `internalLinks`. Landing de
anúncio pago fora da busca pode ficar indexável: decida com a pessoa e
registre o motivo em `seo.<idioma>.notes`. O detalhe é da `astrofy-seo`.

### 9. Publicação

`publication.status` começa em `draft`. Pergunte se há `publishAt`, que não
passa de `lifecycle.endsAt`.

## Fato e pendência

- Preço, data, número, depoimento, vaga e prazo só entram com fonte. O que
  faltar vai para `notes` do bloco, como pendência com responsável.
- Prova sem fonte não entra em `argument.proof`: fica em `argument.notes`
  como prova a confirmar.
- Antes de encaminhar, mostre o resumo da spec na ordem da página e espere a
  confirmação da pessoa.
