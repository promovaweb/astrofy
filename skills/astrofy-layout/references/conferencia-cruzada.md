# Conferência cruzada

O JSON Schema valida cada arquivo sozinho. A conferência cruzada compara o
layout com a spec, com o conteúdo de cada idioma e com o registro de
widgets e templates. Com o Studio, `astrofy check` faz tudo. Sem ele, rode
as duas etapas abaixo e registre o resultado no relato.

## 1. Schema

Com o validador da orquestradora, da raiz do site (os schemas em
`.astrofy/contracts/schemas`, como em `../../astrofy/references/validacao.md`):

```bash
node <pasta-das-skills>/astrofy/scripts/validar-contrato.mjs \
  src/content/pages/precos.layout.json \
  src/content/templates/template-bloco-cta.json \
  src/components/widgets/PriceCard.widget.json
```

O contrato sai do caminho (`*.layout.json`, `*.widget.json`,
`src/content/templates/*.json`). Fora desses caminhos, force com
`--contrato layout`, `--contrato widget` ou `--contrato template`.

## 2. Conferência cruzada portátil

[scripts/conferir-layout.mjs](../scripts/conferir-layout.mjs) usa só Node,
sem dependências. Da raiz do site:

```bash
node <pasta-das-skills>/astrofy-layout/scripts/conferir-layout.mjs
```

Sem argumentos, ele confere todos os `*.layout.json` de `src/content`,
acha a spec de cada um pelo `content.layout` em `specs/pages/` e
`specs/landings/`, lê o conteúdo de cada idioma de `content.files` e
carrega os registros de `src/**/*.widget.json` e
`src/content/templates/*.json`.

| Opção | Uso |
| --- | --- |
| `<layout.json>` | confere só os layouts citados |
| `--raiz <pasta>` | raiz do site, quando não é a pasta atual |
| `--spec <arquivo>` | spec de um layout fora da estrutura do site |
| `--conteudo <idioma>=<arquivo>` | conteúdo de um idioma, repetível, com `--spec` |
| `--specs <pasta>` | outra pasta de specs, repetível |
| `--widgets <pasta>` | outra pasta de registros, repetível; use para os widgets de fábrica do pacote do starter |
| `--templates <pasta>` | outra pasta de templates, repetível |
| `--json` | saída em `{ ok, problems, warnings, checked }` |

Saída 0 sem problemas, 1 com algum problema, 2 com uso incorreto. Os
caminhos de `--spec`, `--conteudo`, `--specs`, `--widgets` e `--templates`
são relativos à pasta atual.

Os widgets de fábrica moram no pacote do starter. Se o site não tem os
arquivos `.widget.json` deles, aponte `--widgets` para a pasta do pacote em
`node_modules`; sem nenhum registro, o script avisa e pula a parte do
registro, que vai para "Sem conferir".

## O que é conferido

No layout contra a spec e o conteúdo:

- `route` e `kind` iguais aos da spec;
- ids únicos na árvore, inclusive nos cartões de Loop;
- prop em `props` e em `bindings` ao mesmo tempo;
- ligação `content` presente no conteúdo de todos os idiomas;
- ligação `shared` com o id em `content.sharedRefs` da spec;
- ligação `item` só dentro de cartão de Loop e `entry` só em rota dinâmica;
- na PAGESPEC: toda seção obrigatória tem um container com o seu
  `sectionType`, e nenhum `sectionType` fica fora das `expectedSections`;
- na LANDINGSPEC: o formulário usa o `conversion.eventName` da spec;
- no formulário: `showIf` e `step` apontam para campo e etapa existentes;
- na instância com `contentBase`: cada ligação `content` do template existe
  sob o prefixo, em todos os idiomas.

No registro:

- todo widget e template citado existe, com versão compatível (mesma
  versão maior; na série 0, mesma versão menor);
- props só da aba Estilo, com tipo certo e palavra-chave dentro de
  `options`; ligações só em props da aba Conteúdo;
- cartão de Loop por template aponta para um `loop-card`;
- em cada widget: nenhuma prop nas duas abas, padrão dentro das opções,
  exemplos com id único e só com props das abas, ao menos um exemplo;
- em cada template: ids únicos e `sampleContent` com todos os caminhos
  ligados.

## Sem Node no ambiente

Faça a mesma lista à mão, nó por nó, com o conteúdo de cada idioma aberto
ao lado, e escreva no relato que a conferência foi manual.

## Fica para o Studio

- evento do formulário presente em `src/content/events.json` (confira à
  mão lendo o arquivo);
- rota interna citada nos links existente no build;
- tela de rolagem sem movimento;
- capturas por aparelho, contraste e axe;
- mapa de qual template vale em cada rota pelas condições.
