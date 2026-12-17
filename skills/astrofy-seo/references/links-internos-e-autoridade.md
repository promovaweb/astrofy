# Links internos, fragmentos e autoridade

Como manter os links internos declarados nas specs, revisar destinos e
fragmentos preservando Markdown/MDX e conduzir análises de autoridade e
concorrência com recorte claro.

## Links internos esperados na spec

Cada idioma do bloco `seo` da PAGESPEC e da LANDINGSPEC traz `internalLinks`,
com itens no formato:

```json
{
  "route": "/precos/",
  "direction": "outbound",
  "anchorHint": "Ver planos e valores"
}
```

- `outbound`: a página atual precisa conter um link para `route`.
- `inbound`: a página `route` precisa apontar para a página atual.
- `anchorHint`: sugestão opcional de texto âncora contextual.

Com o Studio, `astrofy check` confere os links declarados contra o HTML gerado.
Sem o Studio, confira manualmente os arquivos de conteúdo, as coleções e o HTML
do build (quando existir), anotando na entrega o que dependeu de conferência
manual.

## Revisão e inserção de links internos

1. **Contexto real antes do link:** leia o parágrafo de origem e a seção de
   destino antes de propor uma âncora. Título semelhante ou tag comum ajudam a
   achar candidatos, mas não justificam um link fora de contexto.
2. **Proposta rastreável:** ao planejar alterações em lote, liste rota de origem,
   arquivo-fonte, trecho atual, âncora sugerida, URL de destino (com `#fragmento`
   quando aplicável) e motivo contextual.
3. **Sem excesso nem repetição:** evite repetir o mesmo destino no mesmo
   parágrafo e nunca crie link dentro de outro link.
4. **Preservação de sintaxe:** em Markdown e MDX, faça edições delimitadas que
   preservem frontmatter, imports, componentes JSX, blocos de código e fatos. Se
   a mesma URL aparecer no texto visível ou em código, altere apenas o destino
   do link desejado.
5. **Fragmentos e links de referência:**
   - Ao renomear um heading, confira todos os links internos que apontam para o
     fragmento antigo (inclusive headings repetidos que recebem sufixo numérico).
   - Antes de editar uma definição de link de referência Markdown (`[id]: url`),
     confira todos os trechos que a consomem.
6. **Diferencie tipos de destino:** separe rota estática, rota SSR, redirect
   declarado em `_redirects` e arquivo não HTML (PDF, `.ics`, imagem). Destinos
   que dependem de regra do host exigem conferência em produção.

## Autoridade, backlinks e concorrência

Quando a tarefa incluir análise de backlinks, domínios de referência ou termos
concorrentes (em conjunto com `astrofy-data` quando houver DataForSEO ou outra
fonte configurada):

1. **Delimite o recorte:** defina os domínios comparáveis, o país, o idioma, o
   setor e a janela temporal antes de consultar dados.
2. **Página x domínio:** separe sempre links apontando para uma página
   específica de links apontando para a home ou para o domínio inteiro.
3. **Valide amostras na origem:** antes de usar um backlink ou uma lacuna
   concorrente como justificativa editorial, confira uma amostra real das URLs
   de origem, dos textos âncora e do status HTTP dos destinos. Trate a data de
   descoberta do fornecedor como observação daquela base, não como data exata de
   publicação do link.
4. **Transforme achados em ação concreta:** registre links ativos relevantes,
   URLs quebradas com links externos que pedem 301 para destino equivalente e
   oportunidades editoriais ligadas às rotas ou coleções do site.
