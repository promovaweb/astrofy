# Cabeçalho, rodapé, modelos de página e navegação

Cabeçalho, rodapé e modelo de página são templates salvos com condições de
rota, como no Theme Builder do Elementor. Eles não entram na árvore do
layout da página: o renderizador escolhe o template que vale para a rota e
o monta em volta do layout. Criar e versionar o arquivo do template é da
`astrofy-widgets`; aqui fica a escolha de qual vale onde.

## Condições de exibição

Bloco `displayConditions` do template (`kind` `header`, `footer` ou
`page`):

| Regra | Alcance |
| --- | --- |
| `{ "type": "entire-site" }` | o site inteiro |
| `{ "type": "route-prefix", "prefix": "/docs/*" }` | toda rota sob o prefixo (termina em `/*`) |
| `{ "type": "collection", "collection": "blog" }` | toda rota de uma Content Collection |
| `{ "type": "landings" }` | todas as landings |
| `{ "type": "routes", "routes": ["/precos/", "/contato/"] }` | rotas escolhidas |

`include` lista onde o template entra; `exclude` tira rotas mesmo quando
um `include` casa. A condição mais específica vence (rotas escolhidas,
depois coleção e prefixo, depois landings, depois o site inteiro), e
`priority` desempata do maior para o menor.

## Como escolher

1. **Um cabeçalho e um rodapé para o site inteiro**, com `exclude` das
   landings. É o padrão de quase todo site.
2. **Landing usa o cabeçalho reduzido.** Com `navigation.mode: "focus"` na
   LANDINGSPEC, a landing mostra a marca sem menu e um rodapé só com
   termos, privacidade e contato. Os templates dela usam
   `{ "type": "landings" }`. Navegação completa numa landing só com
   `mode: "full"` e o motivo em `notes` da spec.
3. **Área com navegação própria** (documentação, central de ajuda) ganha
   cabeçalho ou rodapé com `route-prefix`, e o principal ganha o `exclude`
   do mesmo prefixo.
4. **Modelo de página** (`kind: "page"`) serve a coleções e grupos de
   rotas com a mesma moldura, como todos os posts. O conteúdo de cada
   entrada entra pelas ligações `entry`
   ([loop-colecoes-e-video.md](loop-colecoes-e-video.md)).
5. **A spec cita o que espera.** `templates.headerId`, `footerId` e
   `pageTemplateId` da PAGESPEC ou LANDINGSPEC dizem qual template a rota
   deve receber. Confira que as condições levam a esse template; se não
   levam, ajuste as condições, não a spec.

Antes de mudar a condição de um template global, liste as rotas afetadas
(specs em `specs/pages/` e `specs/landings/`, coleções e prefixos) e mostre
à pessoa. Com o Studio, o construtor mostra qual modelo vale em cada
página.

## Template global dentro da página

Bloco reutilizado em várias páginas (faixa de parceiro, chamada final,
bento de links) entra como instância por referência, dentro de um
container com o `sectionType` da seção:

```json
{
  "nodeType": "container",
  "id": "chamada-final",
  "sectionType": "cta",
  "layout": { "kind": "column", "contentWidth": "boxed", "desktop": { "align": "stretch" } },
  "children": [
    { "nodeType": "template", "id": "chamada-final-bloco", "template": { "id": "template-bloco-cta" }, "contentBase": "cta" }
  ]
}
```

Texto repetido igual em todas as páginas fica na biblioteca compartilhada e
o template liga `shared`; texto que muda por página fica no conteúdo da
rota e o template liga `content` com o `contentBase` da instância.

## Navegação, cabeçalho e rodapé que funcionam

O componente do widget de menu, de logo e de ação resolve o comportamento;
o layout e o conteúdo precisam permitir isso. Confira na prévia:

- **Menu** em `nav`, destinos como links, botão só para abrir e fechar o
  painel, com `aria-expanded` e `aria-controls`. Escape fecha e devolve o
  foco ao botão; menu fechado não recebe foco por Tab; o destino atual tem
  `aria-current="page"`.
- **Cabeçalho fixo** (`motion.scroll.effect: "sticky"`) não cobre o destino
  de âncora nem o elemento com foco. Confira com zoom de 200%, no celular e
  depois de navegar com `ClientRouter`, quando o site usa transições.
- **Ação principal do cabeçalho** escondida no celular (`hiddenOn`) só se o
  painel do menu a oferece.
- **Rodapé** com `htmlTag: "footer"` só no rodapé global, grupos de links
  pela finalidade, grupo vazio não renderizado, e dados legais (razão
  social, documento, endereço) com fonte em `copy/institucional.md`.
- **Links** do menu e do rodapé vêm do item compartilhado de navegação, por
  idioma. Rota interna citada precisa existir; link quebrado é erro.
