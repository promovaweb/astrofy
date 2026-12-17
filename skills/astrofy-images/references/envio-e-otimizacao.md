# Envio ao R2 e otimização

## Chave da original

A chave segue o padrão do contrato: `originals/` mais pastas em kebab-case e
o nome do arquivo em minúsculas, com extensão (`avif`, `webp`, `png`, `jpg`,
`jpeg`, `gif` ou `svg`).

- Agrupe pela área do site: `originals/blog/2027/01/capa-migracao.jpg`,
  `originals/pessoas/ana-souza.jpg`, `originals/webinars/capa-aula.png`.
- O nome diz o assunto. Nada de `IMG_2041.jpg` nem `imagem-final-2.png`.
- Troca de arquivo com o mesmo assunto ganha nome novo (`-v2`) quando a
  versão antiga ainda está em cache de CDN ou em prévias de redes sociais.

## Enviar a original

Com o Studio, a aba Mídia ou o `astrofy images` sobem a original, calculam o
hash e gravam o manifesto.

Sem o Studio, envie pelo Wrangler com a credencial do dono já configurada no
ambiente, sem colar token em comando ou arquivo:

```bash
npx wrangler r2 object put "<bucket>/originals/blog/2027/01/capa-migracao.jpg" \
  --file ./capa-migracao.jpg --content-type image/jpeg --remote
```

O nome do bucket vem de `[cloudflare] r2Bucket` do `astrofy.toml`. Confira
o envio:

```bash
npx wrangler r2 object get "<bucket>/originals/blog/2027/01/capa-migracao.jpg" \
  --file /tmp/conferir.jpg --remote
```

Sem credencial no ambiente, não envie: escreva o objeto de imagem com a
chave planejada e registre o envio pendente no relato.

### Migração de `public/`

Imagem de conteúdo que estava em `public/` ou `src/assets/` sobe para o R2
com a chave nova, e o objeto guarda o caminho antigo em
`origin.importedFrom`. Os consumidores passam a usar o objeto; o arquivo
antigo sai do repositório só depois que nenhuma página o cita (procure o nome
no código e no conteúdo antes de remover). URL antiga que tinha tráfego ou
links externos recebe 301 pela `astrofy-seo`.

## Otimização no build

Com `variants = "local"`, o renderizador do site lê o objeto de imagem, busca
a original no R2 e gera as variantes do perfil com `astro:assets`. Para isso
o domínio público do bucket precisa estar autorizado:

```js
// astro.config.mjs
export default defineConfig({
  image: {
    remotePatterns: [{ protocol: 'https', hostname: 'media.exemplo.com' }],
  },
});
```

Não autorize padrões largos (`**`) nem host digitado por visitante.

### `<Picture>` e `<Image>`

- `<Picture>` com `formats={['avif', 'webp']}` entrega os formatos do perfil;
  `<Image>` serve quando há um formato só.
- `widths` vem do perfil; `sizes` vem do layout, e é ele que faz o navegador
  escolher a variante certa. Sem `sizes`, o navegador supõe `100vw` e baixa
  arquivo maior que o necessário.
- `width` e `height` da original (ou a proporção do perfil) reservam o
  espaço. O `<img>` entregue sempre tem os dois atributos.

```astro
<Picture
  src={url}
  alt={image.alt}
  width={image.width}
  height={image.height}
  widths={[480, 800]}
  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
  formats={['avif', 'webp']}
  loading="lazy"
  decoding="async"
/>
```

### Escrever `sizes`

`sizes` descreve a largura que a imagem ocupa em cada faixa de tela, na
ordem do maior ponto de quebra para o menor, terminando no valor padrão.
Leia a largura nas regras do layout (`style` por aparelho e grade do
container, em `../../astrofy-layout/references/estilo-e-responsivo.md`):

| Composição | `sizes` |
| --- | --- |
| imagem de largura total | `100vw` |
| coluna de leitura de até 720 px | `(min-width: 768px) 720px, 100vw` |
| grade de 3 colunas no desktop, 2 no tablet, 1 no celular | `(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw` |
| avatar fixo de 80 px | `80px` |

### `loading`, `fetchpriority` e `decoding`

| Posição | Atributos |
| --- | --- |
| imagem principal da primeira dobra (candidata a LCP) | `loading="eager"`, `fetchpriority="high"` |
| demais imagens da primeira dobra | `loading="eager"` sem prioridade |
| abaixo da primeira dobra | `loading="lazy"`, `decoding="async"` |

Só uma imagem por página recebe `fetchpriority="high"`. O widget `image`
expõe `loading` e `priority` na aba Estilo; o layout escolhe pelo lugar da
imagem na página, e a `astrofy-performance` confirma pelo elemento de LCP
medido.

### Recorte por aparelho

Formatos diferentes da mesma imagem: `<Picture>`. Recorte diferente por
aparelho (direção de arte): fontes com `media` num `<picture>` próprio, cada
uma processada com `getImage()`. O ponto de foco (`focus`) ou o recorte
(`crop`) do objeto de imagem vale para os recortes automáticos do perfil;
confira o resultado em cada aparelho.

## Inspecionar a imagem entregue

No HTML gerado (`dist/`) ou na página publicada:

1. O `<img>` tem `alt`, `width`, `height`, `srcset` e `sizes`.
2. No navegador, `currentSrc` mostra a variante escolhida; compare a
   largura natural com a largura CSS vezes `devicePixelRatio`. Variante
   muito maior que isso pede `sizes` mais justo.
3. Na aba de rede: `content-type` de imagem (`image/avif`, `image/webp`),
   status 200 e bytes transferidos abaixo do `maxBytes` do perfil. Uma
   resposta 200 com HTML no corpo não é imagem.
4. Teste duas larguras de tela e uma densidade diferente.

Sem build nem navegador disponível, registre essa inspeção em "Sem
conferir".
