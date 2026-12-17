# Bloco `design` na PAGESPEC e na LANDINGSPEC

No Astrofy 1.0, o bloco `design` das specs guarda **exclusivamente a
intenção de design** escrita à mão. O mapa de containers, widgets e estilos
não entra na spec porque `<rota>.layout.json` já é a fonte única da
estrutura renderizada.

## Campos do contrato (`core.schema.json#/$defs/designIntent`)

| Campo | Obrigatório | Tipo e formato | Papel |
| --- | --- | --- | --- |
| `rules` | sim | array de `designRuleId` únicos (`^[a-z][a-z0-9]*(?:[-.][a-z0-9]+)*$`) | Ids das regras do `DESIGN.md` que esta página ou landing precisa seguir |
| `mood` | sim | string (1 a 2 frases) | Clima visual da rota (ex.: "sóbrio e técnico" ou "vivo e comercial") |
| `motion` | sim | objeto `{ level, reducedMotion, notes? }` | Intenção de movimento (`level`: `none`, `subtle` ou `rich`; `reducedMotion`: `static` ou `reduced`) |
| `references` | sim | array de `{ label, url? , path?, notes? }` (pode ser `[]`) | Referências visuais externas ou arquivos do repositório (cada item precisa de `url` ou `path`) |
| `approved` | sim | array de `reviewApproval` (pode ser `[]`) | Registro cronológico apenas dos itens já aprovados por uma pessoa |
| `notes` | não | Markdown | Observações livres, justificativa de desvios de regras do `DESIGN.md` |

## Exemplo válido

```json
"design": {
  "rules": ["cor-01", "tipo-01", "comp-01", "mov-01", "resp-01", "a11y-01"],
  "mood": "Direto e comercial, com alto contraste nas chamadas e respiro generoso ao redor da oferta.",
  "motion": {
    "level": "rich",
    "reducedMotion": "static",
    "notes": "Entrada no hero, revelação de seções ao rolar e hover nos cartões de prova."
  },
  "references": [
    {
      "label": "Referência de hero dividido",
      "path": "brand/referencias/hero-split.png",
      "notes": "Proporção 55/45 entre texto à esquerda e captura real à direita."
    }
  ],
  "approved": []
}
```

## O que nunca entra no bloco `design`

- Mapa de seções para componentes `.astro` ou React;
- Lista de widgets, props, colunas, breakpoints ou estilos CSS;
- Comentários de revisão ou reprovações (esses moram no D1 do Studio ou no
  relatório de revisão);
- Aprovação preenchida pelo agente sem confirmação explícita da pessoa.

## Escopos de `design.approved`

Cada item aprovado em `design.approved` segue `core.schema.json#/$defs/reviewApproval`:

- `scope`: `layout`, `theme`, `content`, `page` ou `motion`;
- `approvedAt`: data e hora ISO 8601 com fuso;
- `approvedBy`: nome ou papel da pessoa que aprovou;
- `locale` (opcional): quando a aprovação cobre só um idioma de `content`;
- `taskId` (opcional): id de quatro dígitos da SITEPEC;
- `captureKey` (opcional): chave da captura no R2 usada na aprovação;
- `notes` (opcional): observação curta.

## Validação

1. **Com o Studio:** rode `astrofy check`. Ele valida o JSON contra o
   schema e confere se todos os ids em `design.rules` existem no
   `DESIGN.md`.
2. **Sem o Studio:** rode o validador portátil na spec inteira:

   ```bash
   node ../astrofy/scripts/validar-contrato.mjs --contrato pagespec specs/pages/<rota>.json
   ```

   (ou `--contrato landingspec` para `specs/landings/<rota>.json`) e confira
   manualmente se cada id em `design.rules` consta como `{#id}` no
   `DESIGN.md`.
