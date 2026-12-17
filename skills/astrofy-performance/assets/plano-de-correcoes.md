# Plano de correções: {url}

- Medição: {mobile e desktop}, {AAAA-MM-DD HH:MM}, {três amostras}
- Arquivo da medição: `{.astrofy/medicoes/<rota>-<data>.json ou série do D1}`
- Medição anterior: {data, ou "primeira medição"}
- Rota no projeto: `{src/content/pages/<rota>.layout.json}`
- Widgets e componentes envolvidos: `{arquivos}`

## Situação

| Estratégia | Nota | LCP | CLS | TBT | INP (campo) |
| --- | --- | --- | --- | --- | --- |
| Celular | {nota} | {s} | {valor} | {ms} | {ms ou sem CrUX} |
| Desktop | {nota} | {s} | {valor} | {ms} | {ms ou sem CrUX} |

Orçamento da página: {padrão ou regra do DESIGN.md ou nota da spec}.
Campo (CrUX): {página, origem ou sem dados}.
Comparação: {queda, estável ou melhora, com os números}.
Elemento de LCP: `{seletor}`.

## Correções propostas

| # | Auditoria | Estratégias | Escopo | Arquivo | Correção | Skill da área | Efeito esperado | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `{id}` | {celular, desktop} | {Página} | `{arquivo}` | {correção} | `{astrofy-images}` | {número da medição} | pendente |

### 1. `{id}`

- Itens da medição: {URLs, seletores, bytes ou ms evitáveis}.
- Mudança: {antes e depois resumidos}.

## Componentes compartilhados

{componente} também aparece em: {rotas}.

## Pendências sem correção

- {auditoria}: {motivo}.

## Autorização

- Estado: aguardando autorização.
- Data:
- Linhas autorizadas:
- Ajustes pedidos:
- SITEPEC aberta:

## Resultado depois do deploy

| Estratégia | Nota antes | Nota depois | LCP antes | LCP depois |
| --- | --- | --- | --- | --- |
| Celular | | | | |

Leitura do campo prevista para: {data do deploy mais 28 dias}.
