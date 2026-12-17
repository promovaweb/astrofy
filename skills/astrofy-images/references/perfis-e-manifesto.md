# Perfis, armazenamento e manifesto

Três peças definem como uma imagem chega à página: a política de
armazenamento e os perfis em `[images]` do `astrofy.toml` (itens 48 e 49), o
objeto de imagem do conteúdo, que só cita o perfil pelo nome, e o manifesto
`.astrofy/images.json`, que o Studio grava com as variantes geradas.

## Armazenamento

```toml
[images]
originals = "r2"     # sempre r2: a original nunca vive no repositório
variants = "local"   # local, r2 ou both
```

| `variants` | Onde ficam as versões de produção | Quando usar |
| --- | --- | --- |
| `local` | geradas no build pelo `astro:assets`, em `dist/_astro/` | padrão; o build baixa a original do R2 e otimiza |
| `r2` | geradas pelo `astrofy images` e guardadas em `variants/` no R2 | build curto, muitas imagens, CDN do bucket |
| `both` | as duas | migração entre os modos ou site com as duas entregas |

Com `r2` ou `both`, o `astrofy.toml` traz `[cloudflare] r2PublicUrl` com o
domínio público do bucket, e o `astro.config.*` autoriza esse domínio em
`image.remotePatterns` (veja [envio-e-otimizacao.md](envio-e-otimizacao.md)).

## Perfis

Cada perfil descreve um uso, não uma imagem. Campos obrigatórios: `widths`,
`formats`, `quality` e `maxBytes`. Opcionais: `aspectRatio` (`16:9`, `1:1`,
`1200:630` ou `auto`) e `fit` (`cover`, `contain`, `inside`).

| Perfil | Uso | Larguras sugeridas | Proporção | Peso máximo sugerido |
| --- | --- | --- | --- | --- |
| `hero` | imagem principal da primeira dobra | 768, 1280, 1920 | `16:9` ou `auto` | 200 000 bytes |
| `card` | cartão de grade, destaque de seção | 480, 800 | `4:3` ou `auto` | 120 000 bytes |
| `thumb` | miniatura de listagem e capa de post | 320, 640 | `16:9` | 75 000 bytes |
| `avatar` | foto de pessoa, autor, depoimento | 160 | `1:1` | 30 000 bytes |
| `og` | imagem de compartilhamento a partir de foto | 1200 | `1200:630` | 180 000 bytes |

Os valores sugeridos são ponto de partida; o perfil real fica no
`astrofy.toml` do site. Perfil próprio do site (como `capture`, para
capturas de tela grandes com `fit: inside`) segue a mesma forma. O nome é
kebab-case e não lembra segredo (`token`, `secret`, `password` são
recusados pelo schema).

### Ajustar um perfil

1. Meça a maior largura com que o perfil aparece na tela, em CSS px, e
   multiplique pela densidade que vale atender (2 cobre a maioria dos
   celulares). Essa é a maior largura do perfil.
2. Ponha de duas a quatro larguras entre a menor exibição e a maior.
   Larguras demais aumentam o build sem ganho.
3. `formats = ["avif", "webp"]`: o AVIF sai primeiro no `<picture>`, o WebP
   cobre o resto.
4. `quality` entre 75 e 85 para foto; captura de tela com texto pede 84 ou
   mais.
5. `maxBytes` é o teto por variante. Variante acima dele marca
   `weightCheck: "fail"` no manifesto e o `astrofy check` acusa.
6. Valide o `astrofy.toml` depois de gravar. Modelo completo em
   [../assets/astrofy-images.toml](../assets/astrofy-images.toml).

## Manifesto `.astrofy/images.json`

Contrato `image` (raiz do `image.schema.json`). Uma entrada por original:
chave, hash SHA-256, formato, medidas, peso, origem, crédito, `usedIn`
(arquivo e caminho de cada uso) e `renditions` (variantes por perfil, com
`maxBytes` e `weightCheck`). Uma original usada em dois perfis tem duas
entradas em `renditions`.

- Quem grava: o `astrofy images` do Studio. Nunca escreva à mão.
- Onde fica: no Git, fora de `.astrofy/contracts/` e `.astrofy/tools/`.
- O que a aba Mídia mostra: `usedIn`, para saber onde cada imagem aparece
  antes de trocá-la ou apagá-la.
- Exemplo real do formato: `contracts/examples/images/images.json` do
  repositório do Astrofy.

Sem o Studio, leia o manifesto existente para achar usos de uma imagem, mas
não o atualize. Registre em "Sem conferir": peso das variantes, presença da
original no R2 e `usedIn` das imagens novas.

## Conferência

- `originals = "r2"` e `variants` com um dos três valores.
- Todo `usage` dos objetos de imagem existe em `[images.profiles]`.
- Perfis com `aspectRatio` fixo usam `fit` coerente (`cover` para recorte,
  `inside` para captura que não pode perder borda).
- Nenhuma entrada do manifesto com `weightCheck: "fail"` sem tarefa de
  correção aberta.
