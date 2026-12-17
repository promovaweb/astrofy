# Grave e aviso: o axe no portão de qualidade

## Onde o axe roda

| Momento | Quem roda | O que acontece |
| --- | --- | --- |
| Edição no construtor | Studio | marca contraste insuficiente e texto pequeno no próprio elemento, sem impedir |
| Cada captura (antes e depois de tarefa, importação, prévia) | Studio, com Playwright | grava as violações junto da captura |
| Portão de qualidade, antes do merge | Studio na VPS | grave trava; o resto vira aviso na tela de revisão |
| Sem o Studio | `scripts/axe-paginas.mjs` | mesma separação, saída pronta para a SITEPEC |

## O que é grave

O item 182 fecha a lista do que trava o merge. O script e esta skill traduzem
para as regras do axe:

| Grave | Regras do axe |
| --- | --- |
| imagem sem alternativa | `image-alt`, `input-image-alt`, `role-img-alt`, `svg-img-alt`, `area-alt`, `object-alt` |
| controle sem nome | `button-name`, `link-name`, `label`, `select-name`, `input-button-name`, `aria-command-name`, `aria-input-field-name`, `aria-toggle-field-name`, `frame-title` |
| texto ilegível | `color-contrast` com razão abaixo de 3:1 |

Todo o resto é aviso: contraste entre 3:1 e 4.5:1 em texto normal, ordem de
títulos, marcos ausentes, ARIA inválido, `id` repetido, alvo pequeno e as
demais regras WCAG 2.2 A e AA. Aviso não some: entra na revisão item a item,
com elemento, regra e correção sugerida, e a pessoa aprova, pede ajuste ou
abre tarefa.

## Rodar sem o Studio

Instale as dependências fora do `package.json` do site, como o validador
portátil:

```bash
npm install --prefix .astrofy/tools playwright @axe-core/playwright
npx --prefix .astrofy/tools playwright install chromium
```

Com o site rodando (`astro dev` ou `astro preview`):

```bash
node <pasta-da-skill-astrofy-accessibility>/scripts/axe-paginas.mjs \
  http://localhost:4321/ http://localhost:4321/planos/
node <pasta-da-skill-astrofy-accessibility>/scripts/axe-paginas.mjs \
  http://localhost:4321/planos/ --movimento-reduzido --json
```

- Padrão: celular (390 px) e desktop (1440 px), modos claro e escuro.
- `--movimento-reduzido` abre a página com `prefers-reduced-motion: reduce`.
- `--json` devolve `status`, `errors`, `warnings` e `summary`, os campos de
  `qualityGate.checks.axe`.
- Saída 0 sem grave, 1 com grave ou página que não abriu, 2 uso incorreto
  ou pacote ausente.

## Registrar na SITEPEC

```json
"qualityGate": {
  "status": "passed",
  "checkedAt": "2027-01-20T14:10:00-03:00",
  "checks": {
    "axe": {
      "status": "warn",
      "errors": 0,
      "warnings": 3,
      "summary": "8 execuções do axe: 0 graves, 3 avisos (heading-order em /planos/)."
    }
  }
}
```

- `failed` com `errors` maior que zero trava o merge.
- `warn` passa o portão; os avisos vão para a revisão.
- Sem o Studio, o portão completo não roda: preencha só `axe`, deixe as
  demais verificações para o `astrofy-quality` e registre a lacuna.

Modelo validado: [../assets/sitepec-qualidade-axe.json](../assets/sitepec-qualidade-axe.json).

## O que o axe não vê

Se o nome faz sentido, se o `alt` descreve a imagem, ordem de foco,
armadilha de foco, operação de componente próprio, contraste sobre imagem ou
gradiente, anúncio de mudanças, qualidade das mensagens de erro e
movimento. Esses itens saem do roteiro de
[teclado-foco-e-leitores.md](teclado-foco-e-leitores.md) e de
[formularios-midia-e-movimento.md](formularios-midia-e-movimento.md).
