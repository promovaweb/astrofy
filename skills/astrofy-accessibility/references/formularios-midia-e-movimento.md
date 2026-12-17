# Formulários, mídia e Movimento

## Formulários

O widget `form` do layout descreve os campos em `form.fields`; rótulo,
ajuda, texto de exemplo, opções e mensagem de erro vêm do conteúdo por
ligação. O schema aceita campo sem `label`; a acessibilidade não.

| Conferir no layout | Regra |
| --- | --- |
| todo campo que não é `hidden` tem `label` | rótulo visível, ligado ao campo por `for` |
| `placeholder` | nunca substitui o rótulo; contraste de 4.5:1 |
| `required: true` | dito no rótulo em texto ("obrigatório") ou com o sinal `*` explicado no topo |
| `help` | ligado ao campo por `aria-describedby` |
| `validation.message` | diz como corrigir ("Digite um e-mail com @"), não só "Campo inválido" |
| `type: "consent"` | caixa de seleção com o texto do consentimento como rótulo e link para a política |
| `radio` e `checkbox` em grupo | `fieldset` com `legend` |
| `showIf` | campo que aparece é anunciado ou fica logo depois do campo que o revela |
| etapas (`steps`) | etapa atual em texto ("Etapa 2 de 3") e foco no título da etapa nova |
| `name` | `email`, `tel`, `name` e afins geram o `autocomplete` certo |

No envio:

- erro marcado com `aria-invalid="true"` e mensagem ligada ao campo;
- com mais de um erro, resumo no topo do formulário recebe o foco, com links
  para cada campo;
- `messages` de sucesso e erro numa região viva (`role="status"` ou
  `aria-live="polite"`), sem mover o foco;
- máscara de telefone aceita colar e não apaga o que a pessoa digitou.

## Imagens e mídia

- `alt` pela função, no idioma do arquivo, com as regras de
  `../../astrofy-content/references/imagens.md`. Imagem que é link: o `alt`
  diz o destino.
- Gráfico ou diagrama: resumo no `alt` e os dados no texto da seção ou numa
  tabela.
- Vídeo (widget `video`, YouTube ou Vimeo): legendas ativas no provedor,
  `iframe` com `title`, fachada com botão "Reproduzir: {título do vídeo}".
  Vídeo com informação só visual precisa da informação na fala ou no texto
  ao lado.
- Nada toca com som sozinho.
- Áudio gravado tem transcrição.

## Movimento

As regras de autoria da aba Movimento estão em
`../../astrofy-layout/references/movimento.md`. O que a acessibilidade
confere em cada nó com `motion`:

| Conferir | Regra |
| --- | --- |
| `reducedMotion` | presente em todo bloco; `static` para deslocamento, escala, rotação e rolagem; `reduced` só para transições de opacidade |
| `loop` | `pauseControl: true` sempre; `pauseOnHover: true` em faixas; o botão de pausa tem nome e está no teclado |
| `scroll` com `parallax` | desligado no modo reduzido; evite atrás de texto |
| `counter` | valor final no HTML desde o início |
| `entrance` | o texto não começa com opacidade zero no HTML; aparece sem JavaScript |
| piscar | nada pisca mais de três vezes por segundo |
| foco | o anel não anima |
| carrossel | sem troca automática, ou com pausa visível; arrastar tem botões |

Confira na página:

1. Rode `scripts/axe-paginas.mjs --movimento-reduzido` e veja a captura (ou
   abra o navegador com `prefers-reduced-motion: reduce`): todo o conteúdo
   aparece, parado.
2. Desligue o JavaScript: os textos das seções com entrada aparecem.
3. Pause cada faixa pelo teclado e confira que ela para de verdade.

Movimento sem `reducedMotion` ou loop sem `pauseControl` reprovam no schema
do layout. Entrada que esconde texto sem JavaScript é aviso de revisão com
correção pela `astrofy-layout`.
