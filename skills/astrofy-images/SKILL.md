---
name: astrofy-images
description: Cuida das imagens de um site Astro com Astrofy 1.0. Mantém o objeto de imagem do conteúdo com alt obrigatório e perfil de uso, os perfis de imagem do astrofy.toml (larguras, AVIF e WebP, qualidade, proporção e peso máximo), o envio da original ao R2, a otimização no build com srcset, sizes e loading, o manifesto .astrofy/images.json gerado pelo Studio, ícones, logos e favicons em public/, e a imagem Open Graph de cada página (geração pelo modelo da marca e conferência das tags). Use ao subir, trocar, otimizar ou migrar imagens, ao criar ou ajustar perfis e ao gerar ou conferir Open Graph e thumbnails.
---

# Astrofy images

Dona das imagens do site no Astrofy 1.0: do arquivo original no R2 até o
`<img>` entregue e a imagem de compartilhamento de cada página. A original
fica sempre no R2 do dono; as variantes de produção ficam onde o
`astrofy.toml` manda (`local`, `r2` ou `both`). Toda imagem do conteúdo
declara o perfil de uso e traz `alt`.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa ou tema | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Validar sem o Studio | `../astrofy/references/validacao.md` |
| Campos do objeto de imagem e escrita do `alt` | `../astrofy-content/references/imagens.md` |
| Perfis do `astrofy.toml`, armazenamento e manifesto | [references/perfis-e-manifesto.md](references/perfis-e-manifesto.md) |
| Envio ao R2, otimização, `srcset`, `sizes` e `loading` | [references/envio-e-otimizacao.md](references/envio-e-otimizacao.md) |
| Ícones, logos, favicons e arquivos de `public/` | [references/icones-logos-e-public.md](references/icones-logos-e-public.md) |
| Imagem Open Graph por página, tags e conferência | [references/open-graph.md](references/open-graph.md) |

Modelos em `assets/`:
[astrofy-images.toml](assets/astrofy-images.toml) (perfis completos,
validado contra `astrofy-toml`) e
[anatomia-og.md](assets/anatomia-og.md) (modelo de Open Graph por área).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Com o Studio, use `astrofy images` e `astrofy check` quando o
   `--help` os listar. Sem ele, valide pelos schemas e registre em "Sem
   conferir" o peso das variantes e a presença da original no R2.
2. **Original no R2, chave no conteúdo.** O conteúdo guarda a chave
   `originals/...` no objeto de imagem, nunca um caminho de `public/` ou
   `src/`. Exceções em `public/` são só as de
   [icones-logos-e-public.md](references/icones-logos-e-public.md).
3. **`alt` sempre.** Imagem com informação tem `alt` no idioma do arquivo;
   `alt` vazio só com `decorative: true`. Imagem sem `alt` trava o merge
   no portão de qualidade (item 182).
4. **Perfil declarado.** Todo objeto de imagem tem `usage` com um perfil
   que existe em `[images.profiles]` do `astrofy.toml`. Tamanho na tela e
   recorte por aparelho ficam no layout.
5. **Manifesto não se escreve à mão.** `.astrofy/images.json` sai do
   `astrofy images`. Sem o Studio, a lacuna vai para o relato.
6. **Espaço reservado.** `width` e `height` (ou a proporção do perfil)
   chegam ao HTML, para a imagem não deslocar o layout.
7. **Prioridade só na imagem principal da primeira dobra.** As demais usam
   `loading="lazy"`.
8. **Open Graph gerado, sem IA.** A imagem de compartilhamento sai no build
   pelo modelo da marca de cada área (itens 121 e 173); capa própria da
   página substitui o modelo quando existe.
9. **Crédito obrigatório no Unsplash.** Foto com `origin.source: unsplash`
   leva `credit.author` no objeto e no manifesto.

## Passos

### 1. Conferir o Studio e o `astrofy.toml`

Siga `../astrofy/references/studio.md`. Leia `[images]` e
`[cloudflare]` do `astrofy.toml`: onde ficam as variantes, quais perfis
existem e o endereço público do bucket (`r2PublicUrl`), se houver.

### 2. Ajustar perfis quando o uso pedir

Siga [references/perfis-e-manifesto.md](references/perfis-e-manifesto.md).
Perfil novo ou alterado: grave no `astrofy.toml` e valide o arquivo.

### 3. Subir a original e escrever o objeto de imagem

Siga [references/envio-e-otimizacao.md](references/envio-e-otimizacao.md)
para a chave e o envio. Escreva o objeto no JSON de conteúdo pelas regras de
`../astrofy-content/references/imagens.md`, com o `alt` em cada idioma.

### 4. Entregar a imagem otimizada

No componente que renderiza a imagem, confira `srcset`, `sizes`, formato,
`loading` e `fetchpriority` pelo mesmo arquivo de otimização. Com o Studio,
gere as variantes e o manifesto com `astrofy images`.

### 5. Cuidar de ícones, logos e Open Graph

Ícones e logos: [references/icones-logos-e-public.md](references/icones-logos-e-public.md).
Imagem de compartilhamento: [references/open-graph.md](references/open-graph.md).

### 6. Validar e conferir

- `astrofy.toml` alterado: `astrofy check` ou o validador portátil.
- Objetos de imagem: conferência de `../astrofy-content/references/imagens.md`.
- HTML gerado: `srcset`, `sizes`, dimensões, `alt` e as tags Open Graph da
  rota, como descrito nas referências.

## Saída

O relato segue `../astrofy/assets/relato-final.md` e traz: a linha do
Studio, as originais enviadas (chave e origem), os perfis criados ou
alterados, os objetos de imagem gravados por arquivo e idioma, a conferência
do HTML (fonte escolhida, peso transferido, `alt`) e das tags Open Graph, e o
que ficou sem conferir (manifesto, peso das variantes, prévia em redes
sociais).
