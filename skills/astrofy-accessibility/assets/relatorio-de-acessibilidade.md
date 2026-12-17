# Acessibilidade: {rota ou conjunto de rotas}

- Data: {AAAA-MM-DD}
- SITEPEC: `specs/tasks/{id}-{slug}.json`
- Studio: {presente, versão 1.x.y, ou ausente}
- Alvo: WCAG 2.2 AA
- Auditado: {URLs}, {celular 390 px e desktop 1440 px}, {claro e escuro},
  {com e sem movimento reduzido}

## Estado para o portão

| Verificação | Estado | Graves | Avisos |
| --- | --- | --- | --- |
| axe | {passed, warn ou failed} | {n} | {n} |

## Graves (travam o merge)

| Rota | Elemento | Regra | O que acontece | Correção | Skill da área | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| `{rota}` | `{seletor}` | `{regra}` | {quem fica de fora e por quê} | {correção} | `{astrofy-content}` | {aberto ou resolvido} |

## Avisos (vão para a revisão)

| Rota | Elemento | Regra ou item da WCAG | Correção sugerida |
| --- | --- | --- | --- |
| `{rota}` | `{seletor}` | `{regra}` | {correção} |

## Conferido à mão

- Teclado: {percurso feito em desktop e 390 px, camadas abertas e fechadas,
  o que falhou}.
- Leitor de tela: {leitor e navegador, partes ouvidas, o que falhou}.
- Contraste fora do axe: {texto sobre imagem, valores livres, hover}.
- Movimento: {captura com movimento reduzido, faixas pausadas, página sem
  JavaScript}.

## Sem avaliar

- {item}: {motivo}.
