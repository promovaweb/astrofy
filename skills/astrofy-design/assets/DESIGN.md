# Guia de design: {Nome do site}

Atualizado em: {AAAA-MM-DD}
Tema: `{src/styles/theme.css}`
Marca: `brand/identidade.md`

Este arquivo concentra as regras visuais conferíveis do site. A `PAGESPEC` e
a `LANDINGSPEC` citam os identificadores `{#id}` abaixo no campo
`design.rules`, e o `astrofy check` confere se todos existem aqui. Os
valores de cor, tipografia, raio e espaçamento moram no arquivo de tema.

## Visão geral

- **Personalidade:** {ex.: direta, clara, técnica} `@pessoa` {#visao-01}
- **Densidade:** {arejada / equilibrada / compacta} para leitura e conversão no site público. `@pessoa` {#visao-02}

## Cores e contraste

- Cores de fundo, texto, borda e ação saem dos tokens declarados no `@theme` do site; uso de valor livre no construtor é exceção documentada. `@agente` {#cor-01}
- O papel `primary` marca ação principal, link, foco e estado ativo; nunca pinta fundos inteiros de seção sem regra própria. `@agente` {#cor-02}
- Todo par de texto e fundo entrega contraste mínimo de 4.5:1 (3:1 para texto grande, ícones e bordas de controle) nos modos claro e escuro. `@agente` {#cor-03}

## Tipografia

- Um único `h1` por página com a promessa principal; seções usam `h2` e subseções `h3`, sem pular níveis. `@agente` {#tipo-01}
- Famílias tipográficas servidas localmente pelo próprio site, usando os papéis `--font-heading`, `--font-sans` e `--font-mono`. `@agente` {#tipo-02}
- Largura de leitura de texto corrido limitada a 65–75 caracteres por linha; números comparativos usam `tabular-nums`. `@agente` {#tipo-03}

## Layout e ritmo

- Container centralizado com largura máxima pelo token `--container-max`; as margens crescem, a grade não. `@agente` {#layout-01}
- Seções vizinhas alternam fundo ou estrutura para manter ritmo visual ao longo da rolagem. `@agente` {#layout-02}
- Toda seção tem massa visual real; bloco de título com duas linhas soltas se junta à seção vizinha. `@agente` {#layout-03}

## Fundos, formas e ícones

- Raios e sombras seguem os tokens `--radius-*` e `--shadow-*` do tema; cartões ficam limpos e sombras fortes ficam para sobreposições. `@agente` {#forma-01}
- Ícones usam uma única biblioteca e peso de traço consistente em todo o site. `@agente` {#forma-02}
- Fundos com padrão gráfico atrás de texto aplicam suavização para preservar a legibilidade. `@agente` {#fundo-01}

## Composição e primeira dobra

- Em 1280 x 800 e 390 x 844, o título, a frase de apoio, a ação principal e o foco visual do hero aparecem na primeira dobra. `@agente` {#comp-01}
- Apenas uma ação principal com papel `primary` por bloco; ação secundária usa contorno ou link discreto. `@agente` {#comp-02}
- Sem rótulo decorativo repetido em caixa alta acima de cada título de seção. `@agente` {#comp-03}

## Movimento

- Toda página com rolagem prevista como `rich` ou `subtle` aplica movimento com função (entrada no hero, revelação de seções, hover) e oferece versão parada em `prefers-reduced-motion`. `@agente` {#mov-01}
- Animações usam apenas `transform` e `opacity`, sem `transition: all`. `@agente` {#mov-02}

## Responsivo e acessibilidade

- Nenhuma página apresenta rolagem horizontal indesejada entre 320 px e 1920 px. `@agente` {#resp-01}
- Controles interativos mantêm alvo de toque mínimo de 44 x 44 px no celular. `@agente` {#resp-02}
- Todo elemento interativo exibe foco visível sem atraso e toda imagem informativa tem `alt` descritivo. `@agente` {#a11y-01}

## Faça e não faça

- Nunca publicar texto de amostra, número inventado, depoimento sem autorização ou logo sem permissão. `@agente` {#nao-01}
- Nunca esconder estouro horizontal com `overflow-x: hidden` no `body` sem corrigir o elemento causador. `@agente` {#nao-02}

## Aprendizados

| Data | Origem | Registro | Destino |
| --- | --- | --- | --- |
| {AAAA-MM-DD} | `@agente` | Guia inicial criado a partir da marca e do tema do site. | `visao-01` a `nao-02` |
