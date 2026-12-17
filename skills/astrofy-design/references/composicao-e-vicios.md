# Composição visual e vícios de página gerada

Estas diretrizes orientam o `DESIGN.md`, o bloco `design` e a revisão de
páginas públicas e landings. A implementação em containers e widgets fica
com a `astrofy-layout`, mas a `astrofy-design` verifica se o resultado
sustenta a leitura e a conversão.

## Princípios de composição

1. **Ordem de leitura antes da grade.** Defina landmarks (`header`, `main`,
   `footer`), um único `h1` e a sequência lógica dos blocos antes de ajustar
   colunas ou efeitos visuais.
2. **Primeira dobra fechada.** Em desktop (1280 x 800) e celular
   (390 x 844), o título, a explicação curta, a ação principal e o elemento
   visual principal aparecem sem precisar rolar.
3. **Uma ideia por tela.** Evite empilhar três mensagens concorrentes na
   mesma dobra. O hero carrega título, frase de apoio, ações e um foco
   visual real (captura do produto, demonstração ou quadro útil).
4. **Massa visual real em cada seção.** Uma seção que tem apenas um título
   e duas linhas soltas se junta à vizinha. Cada seção precisa de substância
   (visual relevante, grade com conteúdo real, tabela comparativa ou prova).
5. **Ritmo entre seções vizinhas.** Alterne fundo (superfície base, faixa
   tingida, destaque), alinhamento e estrutura entre seções seguidas. Duas
   grades idênticas em sequência viram um bloco só.
6. **Sem rótulo decorativo repetido acima de todo título.** O título já diz
   o assunto; não repita pequenos rótulos em caixa alta acima de cada `h2`.
7. **Uma ação principal coerente.** O botão principal usa o papel `primary`
   com o mesmo rótulo e destino ao longo da página; ações secundárias usam
   menor peso visual.
8. **Conteúdo real, nunca texto de amostra.** Texto provisório, número
   inventado, depoimento sem autoria e imagem genérica de banco de imagens
   sem relação com o produto são defeitos graves na revisão.
9. **Movimento com função e versão parada.** Quando `design.motion.level`
   for `rich` ou `subtle`, o movimento acompanha a rolagem com propósito
   (entrada no hero, revelação de seções, resposta ao hover), sem travar a
   leitura e respeitando `prefers-reduced-motion`.

## Vícios de página gerada (slop visual)

Procure estes sinais durante a revisão de capturas:

| Vício | Como aparece na captura | Como corrigir |
| --- | --- | --- |
| Molde genérico | Hero centralizado + três cartões de ícone iguais + chamada final sem ritmo | Reordenar pelo argumento da spec e variar composição e fundo |
| Excesso de cartões | Toda frase vira cartão com borda e sombra | Usar texto direto, listas limpas ou uma tabela quando comparar |
| Altura fixa cortando texto | Título longo ou tradução desaparece ou sobrepõe o bloco abaixo | Remover altura fixa e testar com texto 30% maior |
| Estouro escondido | `overflow-x: hidden` no body mascarando elemento largo demais | Corrigir a largura do elemento que ultrapassa a viewport |
| Acento em excesso | Cor primária pintando fundos inteiros e competindo com o botão | Reservar `primary` para ação, foco, link e estado ativo |
| Falso modo escuro | Cores simplesmente invertidas, com brilho excessivo ou borda invisível | Derivar superfícies e contrastes próprios no tema (`astrofy-theme`) |
