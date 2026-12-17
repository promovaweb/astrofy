# Presença local, sites multilíngues e comércio ou ofertas

Orientações para frentes especializadas de SEO dentro do Astrofy 1.0: unidades
locais, versões por idioma ou região e ofertas comerciais (tanto venda por
checkout externo quanto catálogos com categorias e variantes).

## Presença local

Para negócios com endereço físico ou área de atendimento definida:

1. **Identidade consistente por unidade:** confira que nome da empresa,
   endereço completo, telefone, horários de funcionamento e categoria principal
   são idênticos na página da unidade, no JSON-LD (`LocalBusiness`, mantido por
   `astrofy-structured-data`) e na ficha externa do perfil de empresa.
2. **Uma unidade, uma conferência:** quando houver várias unidades, revise cada
   uma separadamente com rota própria (por exemplo `/unidades/sao-paulo/`) e
   dados próprios, sem duplicar texto trocando apenas o nome da cidade.
3. **Amostras geolocalizadas:** ao observar resultados locais ou de mapas,
   registre sempre a cidade ou região, o idioma, o aparelho e a data da coleta.
   Repita a consulta no mesmo recorte após alterações na ficha ou no HTML.

## Sites multilíngues e internacionais

O Astrofy 1.0 declara idiomas em `astrofy.toml` (`site.defaultLocale` e
`site.locales`) e mantém um bloco `seo.<idioma>` e um arquivo de conteúdo por
idioma em cada spec.

1. **Mapeamento de pares equivalentes:** relacione cada rota ao seu equivalente
   nos demais idiomas, distinguindo língua (`pt`, `en`, `es`) e região quando
   houver diferença de mercado (`pt-BR`, `pt-PT`, `en-US`, `en-GB`).
2. **Reciprocidade de `hreflang`:** se a página A aponta `hreflang` para B, B
   precisa apontar de volta para A e para si mesma (autorreferência). Inclua
   `x-default` quando houver página padrão de entrada ou seletor de idioma.
3. **Canônica por idioma:** cada versão linguística aponta a própria
   `<link rel="canonical">` para si mesma, nunca para o idioma padrão.
4. **Escolha de idioma acessível:** ofereça seletor de idioma visível no site e
   evite redirecionamento automático forçado por IP que impeça a pessoa ou o
   crawler de acessar outra versão.
5. **Tradução em dia:** antes de publicar uma rota traduzida como indexável,
   confira que `title`, `description`, conteúdo principal e links internos estão
   no idioma correspondente (sem trechos misturados ou desatualizados).

## Comércio, ofertas com checkout externo e catálogos

### Modelo padrão do Astrofy 1.0: oferta com checkout externo

No Astrofy 1.0, produtos, planos e ofertas comerciais ficam na biblioteca
compartilhada (`src/content/shared/plan/` e `src/content/shared/price/`) com
botão levando ao checkout externo (Hotmart, Kiwify, Asaas, Stripe ou similar) e
clique medido como conversão, sem carrinho nem pagamento dentro do site.

- Mantenha preço, moeda, parcelamento e disponibilidade numa única fonte em
  `src/content/shared/` para que a seção visível e o JSON-LD (`Product` /
  `Offer` via `astrofy-structured-data`) leiam os mesmos valores.
- Use `rel="sponsored"` ou `rel="nofollow"` nos links de parceria quando
  aplicável (campo `rel` do objeto `link` em `shared.schema.json`).
- Em páginas de oferta ou produto permanentes, use PAGESPEC; em campanhas com
  prazo e destino de encerramento (301 ou 410), use LANDINGSPEC.

### Sites com catálogo de produtos, categorias e variantes

Quando o site Astro mantiver um catálogo maior (`collection.kind: "products"`)
ou integrar uma loja externa:

1. **Amostragem de auditoria:** confira ao menos uma categoria, duas variantes
   de produto, um item indisponível e uma combinação de filtros/facetas.
2. **Variantes e canônicas:** defina se cada variante tem URL própria indexável
   (quando há busca real pelo atributo) ou se aponta canônica para o produto
   principal.
3. **Navegação facetada:** evite que combinações de filtros gerem milhares de
   URLs rastreáveis sem demanda. Limite links rastreáveis de filtros combinados
   e mantenha canônicas coerentes na paginação de categorias.
4. **Coerência de preço e disponibilidade:** compare valor, moeda e
   disponibilidade no HTML visível, no JSON-LD e em eventual feed de produtos.
   Revalide sempre que alterar uma variante ou marcar um item como indisponível.
