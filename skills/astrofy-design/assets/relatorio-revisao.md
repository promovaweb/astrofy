# Relatório de revisão visual: {rota ou widget}

Data: {AAAA-MM-DD}
Rodada: {1 / 2 / 3}
Escopo: {layout / theme / content / page / motion / widget}
Studio: {presente, versão X.Y.Z / ausente}

## Capturas e catálogo conferidos

| Superfície | Largura / estado | Tema | Movimento | Status |
| --- | --- | --- | --- | --- |
| Celular | 320 px e 390 px | claro / escuro | normal / reduzido | {conferido / pendente} |
| Tablet | 768 px | claro / escuro | normal | {conferido / pendente} |
| Desktop (dobra e inteira) | 1280 x 800 e 1440 px | claro / escuro | normal / reduzido | {conferido / pendente} |
| Catálogo (Container API) | variantes e estados dos widgets | claro / escuro | normal | {conferido / pendente} |

## Itens graves (travam o merge)

| # | Captura / região | O que foi visto | Regra ferida | Dona | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | {ex.: mobile 390px, formulário} | {botão sem nome acessível / texto ilegível / estouro horizontal} | {`a11y-01` / axe grave} | {`astrofy-accessibility`} | {aberto / resolvido} |

## Avisos (não travam a edição nem o merge)

| # | Captura / região | O que foi visto | Regra ou nota | Dona | Ação sugerida |
| --- | --- | --- | --- | --- | --- |
| 1 | {ex.: desktop, seção preços} | {valor livre em padding fora do token} | {`cor-01` / aviso} | {`astrofy-layout`} | {manter ou trocar por `--spacing-8`} |

## Aprendizados para `DESIGN.md`

- {regra nova `@revisão` proposta para evitar repetição, se houver}

## Pronto para aprovação humana

- **Veredito técnico:** {sem graves abertos / travado por N graves}
- **Ação da pessoa:** aprovar (gravando em `design.approved`), pedir revisão com comentário ou reprovar.
- **Sem conferir (quando o Studio ou o navegador faltou):** {listar cada item não verificado}
