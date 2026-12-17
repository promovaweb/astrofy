# WCAG 2.2 AA na prática

As exigências do nível AA que mais aparecem num site, em linguagem de quem
monta a página. A fonte normativa é <https://www.w3.org/TR/WCAG22/>;
consulte-a quando houver dúvida de interpretação. A coluna "No Astrofy" diz
onde a exigência se resolve.

## Perceptível

| Exigência | Na página | No Astrofy |
| --- | --- | --- |
| alternativa em texto (1.1.1) | imagem com informação tem `alt`; decorativa tem `alt=""` | `alt` do objeto de imagem, `decorative: true` |
| legendas (1.2.2, 1.2.4) | vídeo com fala tem legenda | provedor do widget `video` com legendas ativas |
| informação e relações (1.3.1) | títulos, listas, tabelas e rótulos marcados no HTML | widgets `heading`, listas e `form` |
| sequência com sentido (1.3.2) | ordem do DOM é a ordem de leitura | ordem dos filhos no layout, não `order` do CSS |
| propósito do campo (1.3.5) | `autocomplete` em dados pessoais | `name` do campo (`email`, `tel`, `name`) |
| uso de cor (1.4.1) | estado, erro e link não dependem só de cor | sublinhado nos links do texto, ícone e texto no erro |
| contraste de texto (1.4.3) | 4.5:1; texto grande 3:1 | tokens do tema e valores livres de `style` |
| redimensionar texto (1.4.4) | funciona com texto a 200% | tamanhos em `rem`, alturas mínimas e não fixas |
| refluxo (1.4.10) | a 320 px de largura, sem rolagem horizontal da página | estilo por aparelho no `mobile` |
| contraste não textual (1.4.11) | borda de campo, ícone com função e foco com 3:1 | tokens `input` e `ring` |
| espaçamento de texto (1.4.12) | nada corta ao aumentar linhas e letras | sem `height` fixo em caixas de texto |
| conteúdo em hover ou foco (1.4.13) | dica fecha com Escape e fica enquanto o ponteiro está sobre ela | widgets com camada |

## Operável

| Exigência | Na página | No Astrofy |
| --- | --- | --- |
| teclado (2.1.1) e sem armadilha (2.1.2) | tudo funciona e sai pelo teclado | widgets e ilhas |
| pausar, parar, ocultar (2.2.2) | o que se move sozinho por mais de 5 s tem controle | `pauseControl: true` em todo `loop` |
| três flashes (2.3.1) | nada pisca mais de três vezes por segundo | presets de movimento |
| pular blocos (2.4.1) | link "Pular para o conteúdo" | layout base |
| título da página (2.4.2) | `title` descreve a página | `title` do JSON de conteúdo |
| ordem do foco (2.4.3) | segue a lógica da página | ordem do layout, sem `tabindex` positivo |
| propósito do link (2.4.4) | o texto diz o destino | rótulos no conteúdo, sem "clique aqui" |
| títulos e rótulos (2.4.6) | descrevem o assunto | conteúdo |
| foco visível (2.4.7) | sempre | token `ring` |
| foco não encoberto (2.4.11) | o elemento em foco não fica todo atrás de barra fixa | `scroll-padding-top` igual à altura do cabeçalho fixo |
| rótulo no nome (2.5.3) | nome acessível contém o texto visível | `aria-label` só quando não há texto |
| arrastar (2.5.7) | arrastar tem alternativa por clique | carrossel com botões |
| tamanho do alvo (2.5.8) | 24 por 24 px no mínimo | padding nos botões e links de ícone; 44 px no toque como meta |

## Compreensível

| Exigência | Na página | No Astrofy |
| --- | --- | --- |
| idioma (3.1.1, 3.1.2) | `lang` no `html` e nos trechos em outro idioma | idioma do arquivo de conteúdo |
| em foco e em entrada (3.2.1, 3.2.2) | focar ou preencher não muda de página sem aviso | formulário só envia no botão |
| navegação consistente (3.2.3) | menu na mesma ordem em todas as páginas | template de cabeçalho |
| ajuda consistente (3.2.6) | contato e ajuda no mesmo lugar | template de rodapé |
| identificação do erro (3.3.1) e sugestão (3.3.3) | erro em texto, no campo, dizendo como corrigir | `validation.message` ligado ao conteúdo |
| rótulos ou instruções (3.3.2) | todo campo tem rótulo; formato dito antes | `label` e `help` do campo |
| entrada redundante (3.3.7) | o que a pessoa já informou não é pedido de novo | formulário de etapas |
| autenticação acessível (3.3.8) | permite colar e gerenciador de senhas | áreas com login |

## Robusto

| Exigência | Na página | No Astrofy |
| --- | --- | --- |
| nome, função, valor (4.1.2) | componente expõe papel, nome e estado | widgets e ilhas |
| mensagens de status (4.1.3) | sucesso, erro e carregamento anunciados sem mover o foco | `messages` do formulário em região viva |

## O que mais falha em site gerado

1. Contraste de texto secundário e de texto sobre cor ou imagem.
2. Foco invisível ou removido.
3. Botão ou link de ícone sem nome.
4. Campo sem rótulo, só com texto de exemplo.
5. Erro de formulário só em vermelho.
6. Títulos fora de ordem ou vários `h1`.
7. Imagem com informação sem `alt`.
8. Faixa ou carrossel sem pausa.
9. Conteúdo que aparece só no hover.
10. Texto escondido com opacidade zero até o script rodar.
