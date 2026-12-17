# Revisão item a item, aprovação humana e aviso x trava grave

No Astrofy 1.0, nada publica sem aprovação de uma pessoa. A revisão cobre
componentes e blocos (pelos exemplos do catálogo), páginas e landings
(pelas capturas por aparelho), mudanças de tema, layout, movimento e cada
alteração de texto.

## Quem faz o quê

- **Agente revisor:** prepara as capturas, lê os dados técnicos (erros de
  console, estouro, axe), examina cada imagem com olhos novos contra o
  `DESIGN.md` e a spec, classifica cada achado por gravidade e devolve à
  skill dona.
- **Pessoa (revisor ou cliente):** decide sobre cada item na tela de
  revisão:
  - **Aprovar:** libera o item e registra a entrada em `design.approved`
    com `scope` (`layout`, `theme`, `content`, `page` ou `motion`),
    `approvedAt` e `approvedBy`.
  - **Pedir revisão:** vira tarefa para o agente com o comentário objetivo.
  - **Reprovar:** devolve o item ao estado anterior.

A aprovação é **sempre de pessoa**, nunca de agente.

## Aviso no construtor x trava no portão de qualidade

O construtor permite estilo livre (valores diretos além dos tokens do tema)
e sinaliza desvios sem interromper quem está editando:

| Situação | Durante a edição (construtor) | No portão de qualidade (merge) |
| --- | --- | --- |
| Valor livre fora dos tokens (`{ value }` em vez de `{ token }`) | Permitido; tokens aparecem como sugestão | Não trava; listado como aviso se ferir regra do `DESIGN.md` |
| Contraste abaixo do ideal (fora de ilegibilidade severa) ou texto pequeno demais | Aviso discreto marcado no próprio elemento, sem impedir edição | Aviso na tela de revisão para a pessoa avaliar |
| Violação grave do axe: texto ilegível, controle interativo sem nome acessível, imagem sem `alt` | Aviso destacado no elemento | **Trava o merge** até corrigir |
| Erro de console/script, build quebrado ou estouro horizontal que corta conteúdo ou ação | Sinalizado na prévia e na captura | **Trava o merge** até corrigir |
| Texto de amostra, preço ou número inventado | Sinalizado na revisão | **Trava a aprovação** até substituir por fato confirmado |

Regra prática: só o que é **grave** trava o merge. O restante vira aviso
claro na tela de revisão para a pessoa aprovar ou pedir ajuste.

## Roteiro da revisão com capturas

1. **Conferir o preparo:** servidor rodando, `DESIGN.md` e spec da rota
   abertos.
2. **Capturar por aparelho e estado:**
   - larguras: celular (320 px e 390 px), tablet (768 px), desktop
     (1280 x 800 primeira dobra e 1440 px página inteira);
   - temas: claro e escuro (quando o site usa os dois);
   - movimento reduzido: `prefers-reduced-motion: reduce`;
   - estados reais: carregando, vazio, erro de formulário e menus abertos.
3. **Ler os dados técnicos antes das imagens:** erros de console, erros de
   página, `overflowX`, imagens não carregadas e resultado do axe.
4. **Examinar cada imagem na ordem:** celular primeiro (tem o mesmo peso do
   desktop), depois primeira dobra desktop, página inteira desktop, tablet,
   modo escuro e movimento reduzido.
5. **Classificar e encaminhar cada achado:** todo achado precisa informar a
   captura, a região da tela, o que se vê, a regra ferida (`DESIGN.md`,
   spec ou acessibilidade), a gravidade (`grave` trava / `aviso` não trava)
   e a skill dona:
   - contraste, cores, fontes, modo escuro: `astrofy-theme`;
   - estrutura, colunas, espaçamento, responsivo, movimento: `astrofy-layout`;
   - componente isolado ou exemplos do catálogo: `astrofy-widgets`;
   - texto, `alt`, tradução ou fato sem fonte: `astrofy-content` ou
     `astrofy-copy`;
   - teclado, foco, ARIA, leitor de tela: `astrofy-accessibility`.
6. **Reavaliar na rodada seguinte:** depois das correções, faça novas
   capturas e marque cada achado como resolvido, parcial ou aberto olhando a
   imagem nova.
7. **Limite de três rodadas:** se após a terceira rodada ainda houver item
   grave aberto, pare e leve o impasse à pessoa com as capturas e as opções.
8. **Fechar e aprender:** sem item grave aberto, entregue o relatório pelo
   modelo [../assets/relatorio-revisao.md](../assets/relatorio-revisao.md)
   para a aprovação da pessoa. Achado com chance de voltar em outras páginas
   vira regra `@revisão` no `DESIGN.md`.

## Sem o Studio

Quando o Studio não estiver disponível, o agente ainda pode executar a
revisão com capturas locais (quando houver navegador disponível no ambiente)
e validar as specs pelos schemas. Se não houver navegador disponível para
capturar e abrir as imagens, registre explicitamente em "Sem conferir" que a
revisão visual em navegador ficou pendente.
