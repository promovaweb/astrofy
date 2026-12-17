# Imagens no conteúdo

Toda imagem do conteúdo (página, landing ou item compartilhado) usa o objeto
de imagem de `contracts/schemas/image.schema.json` (`$defs/image`). O
objeto aponta para a original no R2 do dono; as variantes são geradas no
build ou pelo Studio, pelo perfil declarado.

## Campos

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `key` | sim | chave da original no R2, sob `originals/`, em minúsculas, com extensão; nunca caminho local |
| `alt` | sim | texto alternativo no idioma do arquivo; vazio só com `decorative: true` |
| `decorative` | não | `true` quando a imagem é só enfeite |
| `usage` | sim | perfil do `astrofy.toml` (`hero`, `card`, `thumb`, `avatar`, `og` ou um perfil do site) |
| `width`, `height` | não | medidas da original, para reservar o espaço |
| `focus` ou `crop` | não | um dos dois, nunca ambos |
| `credit` | condicional | obrigatório para foto do Unsplash; recomendado quando a licença pede crédito |
| `origin` | sim | `upload`, `unsplash` ou `ai-generated`, com os campos de cada origem |

```json
"image": {
  "key": "originals/aula-aberta/capa.jpg",
  "alt": "Planilha de fechamento de caixa aberta num notebook sobre o balcão da loja",
  "usage": "hero",
  "width": 1600,
  "height": 900,
  "focus": {"x": 40, "y": 50},
  "origin": {"source": "upload", "uploadedAt": "2027-01-20T10:00:00-03:00"}
}
```

## Escrever o `alt`

- Diga o que a imagem mostra e por que está ali, no idioma do arquivo.
- Captura de tela: diga o que a tela mostra de relevante, não "captura de
  tela".
- Imagem com texto: o `alt` traz o texto que importa.
- Logo: o nome da marca. Avatar: o nome da pessoa.
- Não comece com "imagem de" nem repita a legenda ao lado.
- Enfeite sem informação: `alt: ""` com `decorative: true`.
- Até 300 caracteres. Descrição longa (gráfico, diagrama) vai no texto da
  seção.

Cada idioma escreve o próprio `alt`: tradução também traduz o `alt`.

## Origem

| `origin.source` | Campos | Quando |
| --- | --- | --- |
| `upload` | `uploadedAt`, `importedFrom` | arquivo enviado pela pessoa ou trazido do site na migração |
| `unsplash` | `photoId` | foto da busca do Unsplash; exige `credit` com o autor |
| `ai-generated` | `provider`, `model`, `generatedAt` | imagem gerada por IA na Biblioteca |

Na migração, `importedFrom` guarda o caminho antigo (`public/capa.png`) até a
original subir para o R2.

## O que não é deste arquivo

- Larguras, formatos, qualidade e peso máximo de cada perfil: `astrofy.toml`,
  com a `astrofy-images`.
- Manifesto `.astrofy/images.json`: gerado pelo Studio, nunca escrito à mão.
- Envio da original ao R2 e imagem Open Graph: `astrofy-images`.
- Tamanho na tela, recorte por ponto de quebra, legenda visual: layout.

## Conferência

- Toda chave começa com `originals/` e tem extensão.
- Nenhum `alt` vazio sem `decorative: true`.
- `usage` existe nos perfis do `astrofy.toml`.
- Foto do Unsplash com `credit.author`.
- O mesmo objeto de imagem, com `alt` traduzido, em todos os idiomas.

Sem o Studio, a existência da original no R2 e o peso das variantes ficam
em "Sem conferir".
