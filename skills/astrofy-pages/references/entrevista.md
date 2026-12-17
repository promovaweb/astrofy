# Entrevista de PAGESPEC (uma pergunta por vez)

A entrevista da `astrofy-pages` coleta só o que o projeto ainda não
responde, grava cada resposta na PAGESPEC antes de seguir e evita texto
inventado.

## Antes de perguntar

Leia o repositório primeiro:

1. `astrofy.toml`: `site.url`, `site.defaultLocale`, `site.locales`, `paths`.
2. `DESIGN.md`: ids de regra disponíveis para `design.rules` e direção de
   movimento.
3. `brand/`: voz, público e termos do site (quando existir).
4. `src/content/templates/` e `specs/pages/`: ids de cabeçalho e rodapé já
   usados no site (`headerId`, `footerId`) e rotas existentes para
   `internalLinks`.
5. `src/pages/`: se a rota já existe em `.astro`, anote o caminho para
   `migration.legacySource`.

Não pergunte nada que esses arquivos ou o pedido inicial já responderam.

## Formato obrigatório de cada pergunta

Faça **uma pergunta por vez**, com três opções descritas (a recomendada
primeiro) e espaço para resposta livre:

```text
Pergunta: <um ponto específico da PAGESPEC>

1. <opção recomendada> (recomendada): <efeito prático na página>
2. <segunda opção>: <efeito prático na página>
3. <terceira opção>: <efeito prático na página>

Ou descreva outra resposta.
```

Assim que a pessoa responder:

1. Grave a resposta no campo correspondente de `specs/pages/<rota>.json`
   (atualizando `history.updatedAt`).
2. Só depois formule a próxima pergunta.

## Ordem dos blocos da entrevista

Pule qualquer bloco que já esteja definido pelo projeto ou pelo pedido.

### 1. Rota, `pageType` e roteiro editorial

Confirme a rota, se a página é permanente (não landing de campanha), o
`pageType` (`standard`, `portal-home` ou `collection-template`) e, quando
for página editorial ou comercial, qual roteiro em `references/tipo-*.md`
orienta as perguntas.

Com a rota e os idiomas confirmados, crie o arquivo inicial
`specs/pages/<rota>.json` já com `contractVersion`, `kind: "page"`, `route`,
`defaultLocale`, `locales`, `pageType`, `content` (caminhos derivados da
rota), `migration`, `publication: { "status": "draft" }` e `history`.

#### Arquivo em construção

O schema `pagespec` exige também `design`, `seo`, `templates` e
`expectedSections`, que só chegam com as respostas. Até o fim da entrevista
o arquivo é um rascunho em construção e **não passa no schema**. Isso é
esperado. Não preencha esses blocos com valores provisórios só para
validar: valor que ninguém escolheu vira resposta inventada.

Durante a entrevista:

1. Depois de cada gravação, rode o validador. Os únicos erros aceitos são
   `must have required property` dos blocos ainda não respondidos
   (`design`, `seo`, `templates`, `expectedSections`). Qualquer outro erro
   (campo a mais, `enum`, `pattern`, tipo) é corrigido na hora.
2. Não encaminhe a spec, não marque o item da SITEPEC e não rode as
   conferências cruzadas enquanto o validador acusar falta de bloco.
3. A validação que conta é a da revisão final, com o arquivo inteiro.

### 2. Arquitetura de seções (`expectedSections`)

Apresente três composições materialmente diferentes para o tipo de página
(usando os roteiros de `references/tipo-*.md`), com a recomendada primeiro.
Cada composição mostra a sequência de `sectionType` e o papel (`purpose`)
de cada seção. Grave as seções aprovadas em `expectedSections`, marcando
`required: true` para as essenciais e `false` para as opcionais.

### 3. Modelos por condição de rota (`templates`)

Se o site tiver mais de um cabeçalho, rodapé ou modelo de página, confirme
`headerId`, `footerId` e `pageTemplateId` (quando aplicável). Se houver um
único cabeçalho e rodapé padrão no site, assuma-os e apenas confirme no
resumo final. Se o site ainda não tem nenhum modelo salvo, siga
[tipos-e-migracao.md](tipos-e-migracao.md#site-sem-modelos-salvos): ids
reservados dos modelos iniciais e encaminhamento para a `astrofy-widgets`.

A `SKILL.md` da `astrofy-pages` segue esta mesma ordem: seções primeiro,
modelos depois.

### 4. Intenção de design (`design`)

Colete o que não vier pronto do `DESIGN.md`:

- `rules`: quais regras do `DESIGN.md` se aplicam à rota;
- `mood`: clima da página em uma ou duas frases;
- `motion`: `level` (`none`, `subtle` ou `rich`) e `reducedMotion`
  (`static` ou `reduced`);
- `references`: links ou arquivos do repositório citados como referência
  visual (pode começar como `[]`).

Lembrete: nunca grave lista de widgets nem componentes em `design`.

### 5. SEO por idioma (`seo.<idioma>`)

Para cada idioma em `locales`:

- `targetQueries`: consulta principal (`priority: "primary"`) e consultas de
  apoio (`secondary`);
- `searchIntent`: `informational`, `navigational`, `commercial` ou
  `transactional`;
- `canonical` (ou `canonicalPattern` em `collection-template`), montado a
  partir de `site.url` + `route`;
- `indexable`: `true` por padrão para páginas permanentes;
- `structuredDataTypes`: tipos do schema.org que o conteúdo visível vai
  sustentar (como `FAQPage`, `BreadcrumbList`, `Product`, `Service`,
  `Organization`, `BlogPosting`);
- `internalLinks`: rotas `outbound` e `inbound` esperadas. Só entram rotas
  que já existem em `src/pages/` ou têm spec em `specs/`. Destino que ainda
  não existe (uma página de contato a criar, por exemplo) fica em `notes`
  como pendência, sem rota inventada no `internalLinks`.

### 6. Conteúdo compartilhado e publicação

- `content.sharedRefs`: ids de itens de `src/content/shared/` que a página
  vai referenciar (planos, depoimentos, FAQ, autores), quando já existirem.
- `publication`: `status` inicial (`draft`) e `publishAt` se houver data
  agendada.
- `notes`: registre em separado fatos confirmados pela pessoa, fontes
  citadas e pendências que a etapa de `astrofy-content` precisará coletar.

## Separação entre fato e pendência

- Nunca invente preço, data, número, depoimento, caso ou credencial.
- Nunca preencha um campo ausente com texto vazio ou genérico para "fechar"
  a entrevista.
- Registre lacunas em `notes` (na raiz ou na seção específica de
  `expectedSections`) para que `astrofy-copy` e `astrofy-content` saibam o
  que ainda precisa de confirmação.

## Revisão final da spec

Antes de encerrar a skill:

1. Mostre à pessoa o resumo da PAGESPEC na ordem de leitura das seções.
2. Valide `specs/pages/<rota>.json` com `astrofy check` ou com o validador
   portátil.
3. Aguarde a confirmação da pessoa antes de encaminhar para
   `astrofy-content` (ou `astrofy-copy`) e `astrofy-layout`.

## Sem pessoa para responder

Em modo de ensaio ou execução automática, ninguém responde às perguntas.
Mesmo assim, a entrevista segue uma pergunta por vez:

1. Escolha a opção recomendada e grave no campo dela, atualizando
   `history.updatedAt`, antes de passar à próxima pergunta.
2. Acrescente às `notes` da raiz uma linha por escolha:
   `Sem confirmação de pessoa: <pergunta> -> <opção recomendada>`.
3. Quando o roteiro não traz opção recomendada, monte as três a partir do
   que o projeto mostra e registre isso na mesma linha.
4. Na revisão final, o resumo vai para o relato em vez de esperar a
   confirmação. O item da PAGESPEC na SITEPEC pode ficar `done`, mas o
   encaminhamento para `astrofy-content`, `astrofy-copy` e `astrofy-layout`
   fica só registrado na checklist, sem executar, e a página continua com
   `publication.status: "draft"`.
