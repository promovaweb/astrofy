---
name: astrofy-accessibility
description: Confere e corrige a acessibilidade de um site Astro com Astrofy 1.0 pela WCAG 2.2 nível AA. Roda o axe no portão de qualidade com a separação do item 182 (imagem sem alt, controle sem nome e texto ilegível travam o merge; o resto vira aviso), mede o contraste dos tokens e dos valores livres do layout, confere foco, teclado, leitores de tela, formulários, mídia e a aba Movimento com versão reduzida e pausa. Use ao revisar acessibilidade, a11y, WCAG, contraste, foco, teclado, ARIA ou leitor de tela, ao preencher o axe do qualityGate da SITEPEC ou quando outra skill sinalizar uma conferência de acessibilidade.
---

# Astrofy accessibility

Dona da acessibilidade do site no Astrofy 1.0, pela WCAG 2.2 AA. Durante a
edição, o construtor marca contraste insuficiente e texto pequeno no próprio
elemento, sem impedir. No portão de qualidade, só a violação grave do axe
trava o merge; o resto vira aviso na tela de revisão (item 182). Teclado e
leitor de tela se conferem à mão: o axe acha só parte dos problemas.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| O que é grave e o que é aviso, axe e `qualityGate` | [references/grave-e-aviso.md](references/grave-e-aviso.md) |
| WCAG 2.2 AA na prática, por exigência | [references/wcag-22-aa.md](references/wcag-22-aa.md) |
| Contraste dos tokens, dos valores livres e sobre imagem | [references/contraste.md](references/contraste.md) |
| Teclado, foco, estrutura, nomes e leitores de tela | [references/teclado-foco-e-leitores.md](references/teclado-foco-e-leitores.md) |
| Formulários, mídia e Movimento | [references/formularios-midia-e-movimento.md](references/formularios-midia-e-movimento.md) |
| Regras da aba Movimento | `../astrofy-layout/references/movimento.md` |
| Pares do tema e modo escuro | `../astrofy-theme/references/contraste-e-modo-escuro.md` |

Modelos em `assets/`:
[sitepec-qualidade-axe.json](assets/sitepec-qualidade-axe.json)
(`qualityGate` com o axe em aviso, validado contra `sitepec`) e
[relatorio-de-acessibilidade.md](assets/relatorio-de-acessibilidade.md).
Script portátil em `scripts/`: [axe-paginas.mjs](scripts/axe-paginas.mjs).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md`. Com o
   Studio, o axe roda em toda captura e no portão. Sem ele, rode
   `scripts/axe-paginas.mjs` contra o `astro dev` ou o `astro preview` do
   site e registre o resultado.
2. **Grave trava, o resto avisa.** Imagem sem `alt`, controle sem nome e
   texto ilegível (contraste abaixo de 3:1) travam o merge. As demais
   violações do axe, inclusive contraste entre 3:1 e o mínimo da WCAG, são
   aviso e entram na revisão.
3. **HTML nativo primeiro.** `button`, `a`, `input`, `select`, `dialog`,
   `details` e `table` antes de ARIA.
4. **Tudo o que o ponteiro faz, o teclado faz**, com foco visível de 3:1,
   ordem igual à visual e foco nunca encoberto por barra fixa.
5. **Todo controle tem nome** que contém o texto visível.
6. **Contraste medido nos dois modos**: 4.5:1 para texto, 3:1 para texto
   grande, ícone com função, borda de campo e foco.
7. **Movimento com freio.** Todo bloco `motion` tem `reducedMotion`; todo
   loop tem `pauseControl: true`; nada pisca mais de três vezes por
   segundo; conteúdo visível sem JavaScript.
8. **Formulário com rótulo, erro e ajuda ligados ao campo.**
9. **Scanner não declara conformidade.** O relato separa axe, teclado e
   leitor de tela, e diz o que ficou sem avaliar.

## Passos

### 1. Conferir o Studio e o escopo

Siga `../astrofy/references/studio.md`. Liste as rotas da tarefa
(`scope.pageRoutes` da SITEPEC), os aparelhos e os modos de tema.

### 2. Ler o layout antes da página

Nos `<rota>.layout.json`: valores livres de `color` e `background` sem
token, tamanho de fonte livre, blocos `motion` sem `reducedMotion` ou loop
sem `pauseControl`, campos de formulário sem `label`, imagens do conteúdo
sem `alt`. Use [references/contraste.md](references/contraste.md) e
[references/formularios-midia-e-movimento.md](references/formularios-midia-e-movimento.md).

### 3. Rodar o axe

Siga [references/grave-e-aviso.md](references/grave-e-aviso.md): celular e
desktop, claro e escuro, e uma passada com movimento reduzido.

### 4. Percorrer com teclado e ouvir

Roteiro de [references/teclado-foco-e-leitores.md](references/teclado-foco-e-leitores.md).

### 5. Corrigir pela skill da área

Conteúdo (`alt`, rótulos, mensagens): `astrofy-content`. Estilo, movimento e
formulário do layout: `astrofy-layout`. Tokens: `astrofy-theme`.
Componentes e ilhas: `astrofy-widgets`. Imagem: `astrofy-images`. Rode o axe
de novo depois de cada correção grave.

### 6. Registrar

Preencha `qualityGate.checks.axe` da SITEPEC (`passed`, `warn` ou `failed`,
com `errors`, `warnings` e `summary`) quando o Studio não fizer, valide a
SITEPEC e escreva o relatório com
[assets/relatorio-de-acessibilidade.md](assets/relatorio-de-acessibilidade.md).

## Saída

O relato segue `../astrofy/assets/relato-final.md` e traz: a linha do
Studio, as rotas, aparelhos e modos auditados, o estado do axe para o portão
com os graves e os avisos, o que o teclado e o leitor de tela mostraram, as
correções feitas por skill da área, e o que ficou sem avaliar (leitor de
tela não usado, estados não abertos, captura sem o Studio).
