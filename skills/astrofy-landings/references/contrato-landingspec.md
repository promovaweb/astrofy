# Contrato da LANDINGSPEC

Referência operacional de `contracts/schemas/landingspec.schema.json`, que
compõe o núcleo de `contracts/schemas/core.schema.json`. A LANDINGSPEC mora
em `specs/landings/<rota>.json` e fecha a raiz com
`unevaluatedProperties: false`: campo fora da lista recusa o arquivo.

## Caminhos pela rota

Landing usa só rota comum, nunca colchetes.

| Rota | LANDINGSPEC | Conteúdo por idioma | Layout |
| --- | --- | --- | --- |
| `/webinar/` | `specs/landings/webinar.json` | `src/content/landings/webinar.<idioma>.json` | `src/content/landings/webinar.layout.json` |
| `/campanhas/lancamento/` | `specs/landings/campanhas/lancamento.json` | `src/content/landings/campanhas/lancamento.<idioma>.json` | `src/content/landings/campanhas/lancamento.layout.json` |

A rota começa e termina com barra e usa minúsculas, números e hífens.

## Campos da raiz

| Campo | Obrigatório | Formato e regra |
| --- | --- | --- |
| `$schema` | não | endereço ou caminho do schema |
| `contractVersion` | sim | sempre `"1.0.0"` |
| `kind` | sim | sempre `"landing"` |
| `route` | sim | rota comum |
| `defaultLocale` | sim | BCP 47 curto, presente em `locales` |
| `locales` | sim | lista única de idiomas |
| `offer` | sim | `source`, `summary`, `pricing` |
| `traffic` | sim | `campaign` e `sources` (uma ou mais) |
| `conversion` | sim | `action`, `label`, `eventName`, `destination` |
| `argument` | sim | `pain`, `promise`, `proof`, `objections`, `notes` |
| `experiments` | sim | lista, vazia até a primeira mudança medida |
| `lifecycle` | sim | `startsAt`, `endsAt`, `onEnd` |
| `navigation` | sim | `mode` (`focus` ou `full`) |
| `templates` | não | `headerId`, `footerId`, `pageTemplateId`, `notes` |
| `content` | sim | `files` e `layout` em `src/content/landings/`, `sharedRefs` opcional |
| `design` | sim | só intenção: `rules`, `mood`, `motion`, `references`, `approved` |
| `seo` | sim | um bloco por idioma, com `canonical` |
| `publication` | sim | `status`, `publishAt`, `publishedAt` |
| `history` | sim | `createdAt`, `updatedAt`, `lastTaskId`, `lastCaptures` |
| `notes` | não | Markdown livre |

A LANDINGSPEC não tem `expectedSections`: a ordem dos blocos da página fica
em `argument.notes`, e a `astrofy-layout` a segue.

## Regras condicionais

1. **`offer.pricing`:**
   - `free` proíbe `amount` e `billingPeriod`;
   - `paid` exige `amount`, `currency` e `billingPeriod` (`once`, `month`
     ou `year`);
   - `conditional` exige `condition`, uma frase de até 280 caracteres.
2. **`offer.source` e `offer.extraSources`:** caminho de Markdown em
   `copy/`, em kebab-case, com âncora opcional (`copy/ofertas/curso.md#preco`).
3. **`traffic`:** valores de UTM em minúsculas, com números, hífen,
   sublinhado ou ponto. `utm_campaign` é comum e fica em `traffic.campaign`;
   cada origem tem `utm.source` e `utm.medium`.
4. **`conversion`:**
   - `eventName` em `snake_case`, até 40 caracteres;
   - `outbound-click` exige `destination.url` e proíbe `leadInbox`.
5. **`conversion.leadInbox`:** `enabled: true` exige `retentionDays`;
   `enabled: false` proíbe `retentionDays` e `forwardWebhook`.
6. **`experiments[]`:** `status: "measured"` exige `result`; `planned` e
   `running` proíbem `result`.
7. **`lifecycle.onEnd`:** `301` exige `targetRoute`; `410` a proíbe.
8. **`navigation`:** `full` exige `notes`.
9. **`publication`:** `published` exige `publishedAt`; `draft` e `review` a
   proíbem.
10. **`design.references`:** cada item com `label` e `url` ou `path`.

## Limites de texto

`summary` até 400 caracteres; `pain`, `promise`, cada prova, cada objeção e
cada resposta até 280; `conversion.label` até 120; `platform` e `service`
até 80. Os limites existem porque a spec planeja: o texto da página fica no
conteúdo.

## Conferências cruzadas

O schema não compara arquivos. Faça estas leituras depois de validar:

- `offer.source` e cada `extraSources` existem no repositório (sem a
  âncora); a âncora, quando citada, corresponde a um título do arquivo.
- `conversion.eventName` existe em `src/content/events.json` com
  `conversion: true` e a mesma `trigger.action`. Sem o evento, encaminhe à
  `astrofy-data`.
- `lifecycle.onEnd.targetRoute` não é a própria rota e aponta para página
  publicada ou planejada em `specs/pages/`.
- `destination.thankYouRoute`, quando existe, tem página ou landing
  própria.
- `startsAt` vem antes de `endsAt`; `publishAt`, quando existe, não passa
  de `endsAt`; `validUntil` do preço não passa de `endsAt`.
- Em cada experimento, `before.end` não passa de `changedAt` e
  `after.start` não vem antes dele; `taskId` existe em `specs/tasks/`.
- `content.files` e `seo` têm exatamente os idiomas de `locales`.
- `offer.sharedRef` e `content.sharedRefs` existem em
  `src/content/shared/<tipo>/<id>.<idioma>.json`.
- `templates.headerId` e `footerId` existem em `src/content/templates/`.

Ficam para o Studio: landing vencida ainda no ar, geração do redirect no
fim, disparo real do evento e capturas.

## O que nunca entra na LANDINGSPEC

- Copy final: título, subtítulo, texto de botão, perguntas do FAQ.
- Lista de widgets, componentes ou estilos.
- Lead, email, telefone ou qualquer dado pessoal.
- Chave, token, endereço de webhook ou id privado de formulário.
- Série de medições: fica no D1, e a spec guarda só o resumo do resultado.
