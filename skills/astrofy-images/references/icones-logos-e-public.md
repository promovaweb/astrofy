# Ícones, logos e arquivos de `public/`

A regra geral é original no R2 e objeto de imagem no conteúdo. Alguns
arquivos precisam de URL fixa ou já chegam otimizados, e ficam em `public/`.

## O que fica em `public/`

| Arquivo | Por quê |
| --- | --- |
| `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, ícones de 192 e 512 px | navegadores e sistemas pedem caminho fixo |
| `site.webmanifest` | aponta para os ícones de aplicativo |
| logo SVG do cabeçalho e do rodapé | vetor leve, URL estável, sem processamento |
| imagem Open Graph padrão do site (fallback) | URL estável para quando a geração falhar |
| arquivo que um terceiro exige num caminho exato | contrato externo |

Todo o resto (fotos, capturas, capas, ilustrações) segue para o R2.

## Logos

- A fonte dos logos é `brand/logo/` com o `manifest.json` descrito em
  `../../astrofy-brand/references/identidade-logo-e-fontes.md` (papéis
  `primary`, `symbol`, `monochrome`, `favicon`, `og` e o fundo de cada um).
- Copie para `public/` só a variante pronta. Nunca edite o SVG mestre de
  `brand/logo/svg/`.
- Logo para fundo claro e logo para fundo escuro trocam pelo tema do site,
  com as duas versões no HTML ou com `currentColor` num SVG monocromático.
  Confira a legibilidade nos dois modos.
- `alt` do logo é o nome da marca. Logo dentro do link para a Home: o nome
  acessível do link é o nome da marca, não "logo".
- SVG de logo sem `<script>`, sem imagem raster embutida e com `viewBox`.

## Ícones de interface

- Ícone ao lado de texto que já diz a ação é decorativo:
  `aria-hidden="true"` no SVG.
- Ícone sozinho num botão ou link: o controle recebe nome (`aria-label` ou
  texto visualmente oculto). A conferência fica com a
  `astrofy-accessibility`.
- Ícones vêm da biblioteca do kit ou do tema; o widget cita o ícone pelo
  nome, não por arquivo.

## Favicons

Gere a partir do símbolo compacto do `brand/logo/`: 16, 32 e 48 px no
`.ico`, um `favicon.svg` (com variação para tema escuro por
`prefers-color-scheme` dentro do SVG, quando a marca pede), 180 px para
`apple-touch-icon.png` e 192 e 512 px para o `site.webmanifest`. As tags
ficam no layout base:

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
```

## Conferência

- Nenhuma foto, captura ou capa de conteúdo em `public/`.
- Cada arquivo de `public/` tem consumidor (procure o nome no código).
- Logos legíveis nos modos claro e escuro e em tamanho reduzido.
- Favicons respondem 200 com o `content-type` certo no ambiente publicado.
