# Guia de design do site

Regras de design do site. Cada regra termina com a origem (`@pessoa`,
`@agente` ou `@revisão`) e um id no formato `{#id}`, em minúsculas, com
hífens ou pontos (padrão `designRuleId` do contrato). As specs citam os ids
no bloco `design.rules`, e o `astrofy check` confere que todo id citado
existe aqui.

A skill `astrofy-design` completa este guia com o mesmo formato. Até lá,
ele guarda só o que já se sabe do site.

## Identidade

- A origem da marca é a pasta `brand/`; sem arquivos nela, a marca fica
  pendente para a `astrofy-brand`. `@agente` {#visao-01}

## Cores e tema

- Cores, fontes e espaçamentos vêm dos tokens do tema do Tailwind. Valor
  livre no layout é exceção e leva o motivo nas notas da spec. `@agente`
  {#cor-01}

## Tipografia

<!-- Pares de fonte, escala e pesos. -->

## Layout

<!-- Larguras, grade, espaçamento entre seções. -->

## Movimento

- Todo movimento tem versão parada em `prefers-reduced-motion`. `@agente`
  {#mov-01}

## Componentes

<!-- Regras por widget ou template. -->

## Acessibilidade

- Texto e fundo atendem ao contraste do WCAG 2.2 AA. `@agente` {#a11y-01}

## Aprendizados

<!-- Preferências da pessoa e achados de revisão, com a data. -->
