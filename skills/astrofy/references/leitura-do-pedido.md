# Leitura do pedido

Antes de escolher a skill, transforme o pedido em quatro respostas.

## 1. Que tipo de trabalho é?

Use os `workTypes` da SITEPEC. Um pedido pode ter mais de um.

| `workType` | Sinais no pedido |
| --- | --- |
| `page` | página nova, refazer uma página, seção de uma página permanente |
| `landing` | campanha, anúncio, inscrição, oferta com prazo, página de evento |
| `content` | trocar texto, traduzir, corrigir informação, atualizar preço |
| `site-seo` | sitemap, robots, redirects, mudança de URLs, indexação do site |
| `design` | cores, tipografia, espaçamento, movimento, aparência de uma área |
| `code` | componente, integração, formulário, script, correção técnica |
| `migration` | levar uma página `.astro` para conteúdo em JSON, migrar do 0.14 |

Pedido sem mudança no site (uma pergunta, uma análise, um relatório) não
abre tarefa: responda e, se aparecer trabalho a fazer, proponha a tarefa.

## 2. Quais rotas?

Liste as rotas tocadas no formato do contrato: barra no início e no fim,
minúsculas e hífens (`/planos/`, `/blog/[...id]/`). A home é `/`. Confira
em `specs/pages/` e `specs/landings/` se a rota já tem spec.

## 3. O que já existe?

- Spec da rota: existe, falta ou a página ainda está só em `.astro`.
- Conteúdo: arquivos por idioma em `src/content/pages/` ou
  `src/content/landings/`.
- Layout: `<rota>.layout.json` ao lado do conteúdo.
- Tarefa: SITEPEC aberta em `specs/tasks/` para a mesma rota.

Se já existe tarefa aberta para a rota, retome a tarefa em vez de abrir
outra.

## 4. O que falta para começar?

Só pergunte o que o projeto não responde. Antes de perguntar, procure em
`astrofy.toml`, `DESIGN.md`, `brand/`, nas specs e no conteúdo. Quando
precisar perguntar, siga a regra da pergunta por vez:

```text
Pergunta: <uma coisa só>

1. <opção recomendada> (recomendada): <o que muda no site>
2. <opção>: <o que muda no site>
3. <opção>: <o que muda no site>

Ou descreva outra resposta.
```

Grave a resposta no arquivo da spec antes da pergunta seguinte.
