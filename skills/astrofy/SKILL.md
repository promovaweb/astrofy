---
name: astrofy
description: Orquestradora do Astrofy 1.0 para sites Astro. Lê o pedido, confere se o Astrofy Studio está instalado, escolhe a skill da área (setup, tarefas, páginas, landings, conteúdo, copy, marca, design, tema, layout, widgets, coleções, SEO, dados estruturados, imagens, desempenho, acessibilidade, dados, qualidade, deploy) e encadeia as etapas até a entrega validada contra os contratos. Use quando a pessoa pedir qualquer trabalho num site Astro com Astrofy (astrofy.toml, specs/, PAGESPEC, LANDINGSPEC, SITEPEC, layout.json), citar Astrofy ou Astrofy Studio, ou pedir para começar um site Astro novo.
---

# Astrofy

Skill de entrada do Astrofy 1.0. Ela não faz o trabalho de área: entende o
pedido, confere o ambiente, escolhe a skill certa e garante que tudo o que
for gravado no site passe pelos contratos de `contracts/schemas/`.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio e decidir o modo de trabalho | [references/studio.md](references/studio.md) |
| Classificar o pedido | [references/leitura-do-pedido.md](references/leitura-do-pedido.md) |
| Escolher a skill da área | [references/roteamento.md](references/roteamento.md) |
| Encadear as etapas comuns | [references/encadeamentos.md](references/encadeamentos.md) |
| Entender a estrutura de um site Astrofy 1.0 | [references/arquitetura.md](references/arquitetura.md) |
| Validar um arquivo sem o Studio | [references/validacao.md](references/validacao.md) |
| Fechar e relatar | [references/entrega.md](references/entrega.md) |

Modelo de relato em [assets/relato-final.md](assets/relato-final.md).
Validador portátil em [scripts/validar-contrato.mjs](scripts/validar-contrato.mjs).

## Regras

1. **Studio conferido primeiro.** Antes de qualquer gravação, rode o
   procedimento de [references/studio.md](references/studio.md) e anote o
   resultado. As skills de área citam esse procedimento em vez de repeti-lo.
2. **Contratos como fonte.** Todo arquivo de spec, layout, registro,
   conteúdo compartilhado ou configuração gravado no site é validado contra
   o schema do contrato antes da entrega: pelo `astrofy check` com o Studio,
   ou pelo [validador portátil](references/validacao.md) sem ele.
3. **Texto no conteúdo, nunca no layout.** Frases, links e mídia ficam no
   JSON de conteúdo por idioma ou na biblioteca compartilhada. O layout guarda
   estrutura, estilo e ligações.
4. **Git descreve, D1 mede.** Specs, conteúdo, layout, `DESIGN.md` e
   `brand/` ficam no Git. O D1 do site guarda só o que nasce com o tempo:
   métricas, capturas, revisões, comentários e leads. Nenhuma spec sai do D1.
5. **Uma tarefa ativa por site.** Trabalho que muda o site entra por uma
   SITEPEC em `specs/tasks/`. Com outra tarefa em andamento, a nova fica na
   fila (`status: queued`).
6. **Uma pergunta por vez.** Quando faltar informação que o projeto não
   responde, pergunte uma coisa por vez, com três opções descritas (a
   recomendada primeiro) e espaço para resposta livre. Grave a resposta no
   arquivo antes da próxima pergunta.
7. **Skill ausente não é inventada.** Se a skill da área não estiver
   instalada, diga isso à pessoa, siga só o que o contrato da área define e
   registre na entrega o que ficou sem a orientação da skill.
8. **Nada de segredo em arquivo.** Tokens, chaves e senhas nunca entram no
   `astrofy.toml`, em specs, conteúdo, `.env` versionado ou relato.
9. **Quatro agentes.** Os comandos destas skills usam shell, Git, Node e
   npm, e funcionam igual em Claude Code, Codex, Antigravity e OpenCode.

## Passos

### 1. Conferir o Studio

Siga [references/studio.md](references/studio.md). O resultado é uma de três
linhas, repetida no relato final:

- `Studio: presente, versão 1.x.y`;
- `Studio: ausente`;
- `Studio: ausente (encontrado o CLI comunitário 0.14.x)`.

### 2. Ler o projeto

Procure `astrofy.toml` na raiz do site (em monorepo, no pacote que tem
`astro` nas dependências). Sem ele, o primeiro passo é a `astrofy-setup`.
Com ele, leia `site`, `paths` e os idiomas, e confira as pastas de
[references/arquitetura.md](references/arquitetura.md). Encontrou
`.astrofy/config/`, `.sitespec/` ou `VIEWSPEC.md` sem `astrofy.toml`: é um
projeto do Astrofy 0.14, e a `astrofy-setup` conduz a migração.

### 3. Classificar o pedido

Use [references/leitura-do-pedido.md](references/leitura-do-pedido.md) para
chegar ao tipo de trabalho (os `workTypes` da SITEPEC), às rotas tocadas e à
skill principal.

### 4. Escolher e encadear

Escolha a skill em [references/roteamento.md](references/roteamento.md) e a
sequência em [references/encadeamentos.md](references/encadeamentos.md).
Mostre à pessoa a sequência em poucas linhas e siga.

### 5. Executar

Uma skill por vez, na ordem do encadeamento. Cada skill de área grava os
arquivos do seu contrato e marca os itens da checklist da SITEPEC que
concluiu. Entre uma skill e outra, valide o que foi gravado.

### 6. Validar

Com o Studio, `astrofy check`. Sem ele, o validador portátil em todos os
arquivos tocados e as conferências cruzadas manuais de
[references/validacao.md](references/validacao.md).

### 7. Entregar

Siga [references/entrega.md](references/entrega.md) e o modelo de
[assets/relato-final.md](assets/relato-final.md).

## Saída

O relato informa: a linha do Studio, a SITEPEC (caminho e `id`), as skills
chamadas na ordem, os arquivos gravados, o resultado da validação por
arquivo, o que ficou sem conferir e por quê, e as lacunas que a pessoa
precisa preencher.
