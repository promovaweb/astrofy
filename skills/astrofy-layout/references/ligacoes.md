# Ligações ao conteúdo

Toda prop da aba Conteúdo de um widget chega por ligação. O layout aponta;
o texto mora no conteúdo de cada idioma, na biblioteca compartilhada ou na
coleção. Tradução e edição de texto não tocam o layout.

## As quatro origens

| `source` | Lê de | Campos | Onde vale |
| --- | --- | --- | --- |
| `content` | JSON de conteúdo da rota, no idioma do build | `path` | qualquer layout |
| `shared` | item de `src/content/shared/<tipo>/<id>.<idioma>.json` | `ref` e `path` opcional | qualquer layout; o `ref` consta em `content.sharedRefs` da spec |
| `item` | campo do item atual de um Loop | `field` | só dentro do cartão de um widget `loop` |
| `entry` | campo da entrada atual de um modelo de coleção | `field` | só em layout de rota dinâmica (`[...]`) |

```json
"bindings": {
  "text": { "source": "content", "path": "hero.title" },
  "plan": { "source": "shared", "ref": "plano-equipe" },
  "items": { "source": "shared", "ref": "faq-precos", "path": "items" }
}
```

`path` e `field` usam pontos e índices numéricos: `hero.title`,
`faq.items`, `groups.0.label`, `data.youtube_url`.

## Regras

1. **Toda ligação `content` existe em todos os idiomas** da spec. Faltou
   num idioma: o caminho vai para `astrofy-content`, que escreve nos dois
   arquivos antes da entrega. Não crie chave vazia para passar na
   conferência.
2. **Conteúdo repetido vai para a biblioteca.** Preço, plano, depoimento,
   FAQ, CTA e autor usados em mais de uma página são itens `shared`, nunca
   cópias em cada conteúdo. Item novo: `astrofy-content` cria, a spec
   ganha o id em `content.sharedRefs`.
3. **Uma prop, um lugar.** `props.title` e `bindings.title` no mesmo nó é
   erro.
4. **Ligação só em prop da aba Conteúdo** do registro. Variante, tamanho e
   ícone ficam em `props`.
5. **Mídia sempre com alt.** Prop `media` liga o objeto de imagem do
   conteúdo (com `key` da original e `alt`); o alt vem do conteúdo, não do
   layout. Perfis e variantes são da `astrofy-images`.
6. **Nome de chave pelo papel na página**, em inglês curto ou no padrão
   que o conteúdo do site já usa (`hero.title`, `pricing.note`,
   `form.fields.email.label`). Mudar o nome de uma chave exige mudar o
   conteúdo de todos os idiomas na mesma tarefa.

## Ligações fora de `bindings`

Os blocos especiais também ligam texto ao conteúdo, e a conferência cruzada
olha todos:

- `form`: `label`, `placeholder`, `help`, `options` e
  `validation.message` de cada campo, `steps[].title`, `submitLabel`,
  `messages.success` e `messages.error`;
- `video.videoFrom`;
- `loop.empty`, o texto da consulta sem itens.

## Quando a ligação não resolve

| Sintoma | Causa provável | Ação |
| --- | --- | --- |
| `ligação sem conteúdo em <idioma>` | chave ausente ou com outro nome no conteúdo | pedir a chave à `astrofy-content`, nos idiomas da spec |
| `item compartilhado fora de sharedRefs` | spec não cita o item | acrescentar o id em `content.sharedRefs` da spec |
| `ligação item fora de cartão de Loop` | `item` usado fora do cartão | trocar por `content` ou mover o nó para o cartão |
| `ligação entry fora de modelo de coleção` | `entry` em página comum | trocar por `content`; `entry` só em `[...]` |
| `ligação fora da aba Conteúdo` | prop não existe na aba Conteúdo do registro | corrigir o nome ou pedir a prop à `astrofy-widgets` |
