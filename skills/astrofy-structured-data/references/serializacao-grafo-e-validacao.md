# Grafo `@graph`, `@id`, serialização segura e validações

Como o Astro monta e serializa o JSON-LD no HTML sem vulnerabilidades de script
e como separar as quatro conferências necessárias antes de publicar.

## Identidade das entidades (`@id` e `@graph`)

1. **Um grafo por página:** agrupe os nós da página em `@graph` com
   `"@context": "https://schema.org"`. Isso permite que `BlogPosting` aponte
   para `Person` e `Organization` por `@id` sem duplicar objetos.
2. **`@id` estáveis para entidades globais:** `Organization` e `WebSite` usam
   identificadores estáveis no domínio (por exemplo
   `https://exemplo.com/#organization` e `https://exemplo.com/#website`). Não
   crie uma nova organização por artigo mudando o `@id` para a canônica do post.
3. **`@id` por página para entidades da rota:** nós próprios da rota usam a URL
   canônica seguida do `id` do nó como fragmento (por exemplo
   `https://exemplo.com/blog/meu-post/#artigo`).
4. **Sem duplicação conflitante:** se mais de um componente emitir
   `<script type="application/ld+json">`, compare os objetos por `@id` e
   reconcilie na fonte. Preserve `@id` já publicados ao centralizar marcação.
5. **URLs públicas e absolutas:** `url`, `image` e `logo` devem resolver para
   URLs absolutas acessíveis publicamente.

## Serialização segura no Astro

Monte o objeto em TypeScript/JavaScript, serialize com `JSON.stringify` e
escape `<` como `\u003c` antes de injetar no `<script type="application/ld+json">`
com `set:html`:

```ts
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
```

Por que isso é obrigatório:

- Se um título ou descrição contiver `</script>`, sem o escape o parser HTML
  fecha o bloco `<script>` antes da hora e interpreta o restante como marcação
  ou código executável.
- Nunca monte JSON-LD concatenando strings nem aplique escape de entidades HTML
  (`&quot;`, `&amp;`) dentro do JSON.
- Após renderizar, confirme que `JSON.parse(script.textContent)` recupera o
  objeto original sem erros e que nenhum elemento extra foi criado no DOM.

## Separação das quatro conferências

Valide cada camada separadamente e registre o resultado de cada uma no relato:

1. **Contrato do Astrofy:**
   - Com o Studio: `astrofy check` valida as regras de coleção, os blocos
     `structuredData`, as ligações e a cobertura de
     `seo.<idioma>.structuredDataTypes`.
   - Sem o Studio: rode
     `node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs --schemas <pasta-schemas> --contrato structured-data src/content/structured-data/<coleção>.json`
     para cada regra de coleção e confira manualmente os blocos `structuredData`
     no conteúdo e a lista `structuredDataTypes` na spec.
2. **Sintaxe JSON no HTML final:** leia todos os elementos
   `script[type="application/ld+json"]` do HTML gerado e aplique `JSON.parse`.
   Teste também um título contendo `</script>` para comprovar o escape.
3. **Vocabulário Schema.org e correspondência factual:** compare cada
   propriedade emitida com o texto visível na página e com a mesma fonte de
   dados. Confirme que não há preço, disponibilidade, autor, avaliação ou data
   inventados, nem campos preenchidos com string vazia ou data do build no lugar
   da data editorial.
4. **Elegibilidade a resultado rico (quando solicitada):** consulte a
   documentação atual do buscador para o tipo específico e teste a URL ou o
   HTML no validador apropriado. Um JSON-LD válido em Schema.org pode não ter
   exibição especial, e aprovação no validador não comprova exatidão factual nem
   garante exibição de resultado rico.
