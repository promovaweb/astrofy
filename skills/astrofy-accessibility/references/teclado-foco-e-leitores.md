# Teclado, foco, estrutura e leitores de tela

## Estrutura

- `lang` no `<html>` igual ao idioma do arquivo de conteúdo; trecho em
  outro idioma com `lang` próprio.
- `title` único por página, vindo do `title` do conteúdo.
- Um `h1` por página e níveis sem salto. O nível vem da função do título,
  não do tamanho: o widget `heading` tem o nível na prop, e o tamanho fica na
  aba Estilo.
- Marcos: `header`, `nav` (com rótulo quando há mais de um), `main` único e
  `footer`. Container com `sectionType` não vira marco sozinho; `header`
  dentro de um artigo não é o cabeçalho do site.
- Link "Pular para o conteúdo" como primeiro foco, apontando para o `main`.
- Listas e tabelas marcadas como tais; tabela de comparação de planos com
  `th` e `scope`.

## Nomes

- Botão ou link só com ícone: nome por texto visualmente oculto ou
  `aria-label`. O ícone fica com `aria-hidden="true"`.
- Nome contém o texto visível (2.5.3): botão "Assinar" não se chama
  "Comprar plano".
- Links repetidos ("Ver detalhes" em cada cartão) ganham contexto no nome
  ("Ver detalhes do plano Pro").
- Logo dentro do link da Home: nome é o nome da marca.
- `iframe` com `title`.

## Roteiro de teclado

Em desktop e em 390 px:

1. Tab do início ao fim: a ordem segue a leitura, o anel aparece em cada
   parada, nada fica escondido atrás de cabeçalho fixo ou aviso de cookies.
2. Shift+Tab volta pelo mesmo caminho.
3. Cada controle operado: botão com Enter e Espaço, link com Enter,
   `details` com Enter, opções de rádio com as setas.
4. Cada camada (menu, diálogo, gaveta do celular) abre, recebe o foco,
   fecha com Escape e devolve o foco ao gatilho. Diálogo modal prende o foco
   enquanto aberto. Clique fora de um menu não puxa o foco de volta para o
   gatilho.
5. Formulário enviado com erro: o foco vai para o primeiro campo com erro ou
   para o resumo de erros.
6. Ilhas antes e depois da hidratação: o conteúdo útil existe sem
   JavaScript, e a interação não quebra a ordem de foco.

Foco: anel do token `ring`, sem transição, com 3:1 contra a superfície.
`outline: none` sem substituto reprova. Para cabeçalho fixo, defina
`scroll-padding-top` igual à altura dele.

## Leitor de tela

Pelo menos um, nas partes principais da página:

| Sistema | Leitor | Liga com |
| --- | --- | --- |
| Windows | NVDA com Firefox ou Chrome | Ctrl+Alt+N |
| macOS | VoiceOver com Safari | Cmd+F5 |
| Linux | Orca | Super+Alt+S |
| iOS | VoiceOver | três toques no botão lateral |
| Android | TalkBack | as duas teclas de volume |

Roteiro de dez minutos:

1. Ao carregar, o título da página é lido no idioma certo.
2. A lista de marcos mostra cabeçalho, navegação, principal e rodapé.
3. A lista de títulos forma o índice da página.
4. A lista de links e botões faz sentido fora do contexto.
5. A ação principal é alcançada e ativada.
6. No formulário, cada campo diz rótulo, tipo, obrigatoriedade e ajuda; o
   erro é anunciado.
7. Imagens com informação são descritas; decorativas são puladas.
8. Menu e diálogo dizem papel, estado (expandido, fechado) e nome.
9. Mensagem de sucesso ou erro do envio é anunciada sem mover o foco.
10. Na tabela de planos, cada célula diz o cabeçalho da coluna.

Sem leitor de tela disponível no ambiente do agente, registre o roteiro como
"sem avaliar" e indique quem pode fazê-lo.

## Ampliação e refluxo

- Janela de 320 px de largura e zoom de 400% sobre 1280 px: sem rolagem
  horizontal da página; tabela larga rola dentro da própria região.
- Texto a 200%: nada corta nem sobrepõe.
- Ampliação por gesto permitida (sem `user-scalable=no`).
