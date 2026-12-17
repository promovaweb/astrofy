# Imagem Open Graph por página

Toda página e landing publicada tem imagem de compartilhamento. Ela sai no
build a partir de um modelo da marca, sem IA (itens 121 e 173), e as tags
Open Graph são emitidas no HTML inicial por um componente único do layout.

## De onde vem a imagem

Em ordem de preferência:

1. **Capa própria da página.** Objeto de imagem com `usage: "og"` no
   conteúdo da página, na chave `ogImage` da raiz do JSON de conteúdo de
   cada idioma, ao lado de `title` e `description`. Vale quando a página tem uma foto ou arte feita para
   compartilhar.
2. **Card gerado pelo modelo da área.** O motor de thumbnails do Studio
   monta a imagem com o modelo da área da rota (fundo, logo, cores e fontes
   do tema) e os textos da página: rótulo da área, título e descrição. A
   anatomia está em [../assets/anatomia-og.md](../assets/anatomia-og.md).
   Coleções usam o título e a descrição de cada entrada.
3. **Imagem padrão do site.** Arquivo fixo em `public/` (como
   `public/og-padrao.png`), usado quando as duas anteriores faltam.

O texto do card vem do conteúdo, nunca do modelo: título e descrição são os
mesmos `title` e `description` do JSON de conteúdo (ou do frontmatter da
coleção), no idioma da página.

## Formato do arquivo

- 1200 por 630 px, proporção `1200:630`.
- O card gerado sai em PNG (ou JPEG para foto), porque nem todo leitor de
  compartilhamento aceita AVIF e o suporte a WebP varia. Capa própria
  derivada de foto pode usar a variante do perfil `og`; confira o formato
  na prévia das redes que importam para o site.
- Até cerca de 300 KB, com o texto principal dentro da zona segura (margem
  de 60 px), porque algumas redes recortam a imagem em quadrado.

## Tags no HTML

Um componente de metadados no layout base recebe os dados da rota e emite:

```html
<meta property="og:type" content="website">
<meta property="og:title" content="Planos e preços">
<meta property="og:description" content="Compare os planos e escolha o do seu time.">
<meta property="og:url" content="https://exemplo.com/planos/">
<meta property="og:site_name" content="Exemplo">
<meta property="og:locale" content="pt_BR">
<meta property="og:image" content="https://exemplo.com/og/planos.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Planos e preços da Exemplo">
<meta name="twitter:card" content="summary_large_image">
```

- `og:url` é igual à URL canônica da página (bloco `seo` da spec, pela
  `astrofy-seo`).
- `og:image` é absoluta, com o domínio de `site.url`; caminho começado por
  `/` não herda o `base` do Astro ao passar por `new URL`, então monte a URL
  com o domínio e o caminho normalizado.
- `og:locale` usa sublinhado (`pt_BR`), diferente do `lang` do HTML
  (`pt-BR`). Em site com mais de um idioma, `og:locale:alternate` só lista
  idiomas com versão publicada da página.
- Artigos usam `og:type` `article` com `article:published_time` e
  `article:modified_time` quando a entrada tem as datas.
- `og:image:alt` repete o sentido do card, no idioma da página.
- As tags saem na resposta HTML inicial. Tag inserida por ilha depois da
  hidratação não é lida pelos robôs de compartilhamento.
- Um só bloco de tags por página: layout herdado que também emite
  `og:image` gera conflito. Centralize e remova a duplicada.

O JSON-LD usa o mesmo endereço pelo valor calculado `ogImage` (veja
`../../astrofy-structured-data/references/contrato-structured-data.md`).

## Modelos por área

Cada área do site (Home, blog, docs, landing de campanha e as do próprio
site) tem um modelo editado no construtor, com ajuste por página e prévia em
tempo real. A skill não desenha o modelo: ela confere que a rota cai na área
certa, que o texto cabe (títulos longos quebram em até três linhas, sem
reticências no meio de palavra) e que o logo usa a variante `og` de
`brand/logo/` com contraste sobre o fundo.

Sem o Studio, o motor de thumbnails não roda. Use a capa própria ou a imagem
padrão, emita as tags e registre em "Sem conferir" que o card por área ficou
pendente.

## Conferência

No HTML gerado e no ambiente publicado:

1. Uma única ocorrência de cada tag obrigatória (`og:title`, `og:type`,
   `og:url`, `og:image`) por página.
2. `og:url` igual à canônica; `og:image` absoluta.
3. A URL exata de `og:image`, pedida sem sessão, responde 200 com
   `content-type` de imagem e as medidas declaradas. Página de login ou
   fallback HTML com 200 não conta.
4. Teste com uma página comum, um artigo de coleção e uma página sem capa
   própria (o card ou o padrão precisam aparecer).
5. Prévia nas redes: os serviços guardam cache próprio. Depois de trocar a
   imagem, use a ferramenta de depuração de cada rede para buscar de novo e
   relate separadamente HTML válido, imagem entregue e prévia observada.

Imagem que responde 404 impede dizer que o compartilhamento foi conferido.
