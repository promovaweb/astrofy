# Experimentos, fim de campanha, navegação e modelos

## Experimentos sem A/B

No Astrofy 1.0 não há teste A/B: nada de variantes, nada de divisão de
tráfego. Um experimento é uma mudança na página inteira numa data, comparada
pelo período antes e pelo período depois. A série de medições fica no D1 do
site; a spec guarda o registro e o resumo.

### Registrar um experimento

1. A `astrofy-tasks` abre a SITEPEC da mudança com o bloco `measurement`
   (linha de base, janela, métrica).
2. Esta skill acrescenta o item em `experiments`, com `status: "planned"`:

   | Campo | Conteúdo |
   | --- | --- |
   | `id` | kebab-case, único na spec |
   | `hypothesis` | o que deve mudar na conversão e por quê, em uma frase |
   | `change` | o que muda na página na data |
   | `changedAt` | quando a mudança entra no ar |
   | `before` | período de linha de base, que termina até `changedAt` |
   | `after` | período medido, que começa em `changedAt` ou depois |
   | `taskId` | a SITEPEC que conduz a medição |

3. Com a mudança publicada, `status` passa a `running`.
4. Com a medição fechada pela `astrofy-tasks`, `status` passa a `measured`
   e `result` recebe `effect` (`positive`, `neutral`, `negative`) e um
   resumo com os números do período.

### Cuidados

- Uma mudança por vez. Duas mudanças na mesma data não separam o efeito.
- Períodos com duração e tráfego parecidos. Campanha nova, feriado ou
  troca de origem no meio do período entram em `notes` do experimento.
- Amostra pequena dá resultado `neutral` com a ressalva no resumo, nunca um
  efeito inventado.
- Antes e depois mostra mudança, não prova causa sozinho: o resumo diz o que
  mais mudou no período.
- Defeito funcional (botão quebrado, formulário que não envia) não é
  experimento: é correção, e entra antes de qualquer medição.

Prioridade das hipóteses: primeiro o que impede a ação (erro reproduzido),
depois a informação errada na página, depois o comportamento sem
explicação, por último a troca de abordagem.

## Ciclo de vida

Toda landing tem começo e fim.

| Campo | Conteúdo |
| --- | --- |
| `startsAt` | início da campanha |
| `endsAt` | fim; depois dele a rota deixa de servir a landing |
| `onEnd.httpStatus` | `301` ou `410` |
| `onEnd.targetRoute` | só no 301: a página equivalente |

### 301 ou 410

Pergunta típica:

1. 301 para a página permanente do produto ou da formação (recomendada
   quando existe): quem chegar depois encontra a oferta vigente.
2. 301 para a listagem da categoria (eventos, cursos), quando ela mostra a
   próxima edição.
3. 410 quando não há nada equivalente: a rota responde que foi removida.

Nunca 301 para a home só porque não há destino, nem para a própria rota.
Página de agradecimento da landing segue o mesmo fim. O redirect é gerado
pelo Studio no fim da campanha e publicado pela `astrofy-deploy`; sem o
Studio, registre em "Sem conferir" que o fim precisa ser aplicado à mão na
data.

## Navegação

| `mode` | O que mostra | Quando |
| --- | --- | --- |
| `focus` (padrão) | marca sem menu, rodapé com termos, privacidade e contato | toda landing de campanha |
| `full` | menu e rodapé completos do site | quando a navegação ajuda a converter, com o motivo em `notes` |

Motivos aceitáveis para `full`: landing que também serve de porta de entrada
permanente durante a campanha, público que precisa consultar outras páginas
para decidir, exigência contratual de parceiro. "Ficar igual ao resto do
site" não é motivo.

## Modelos por condição de rota

`templates` é opcional e liga a landing a modelos por id:

- `headerId`: com `focus`, o cabeçalho reduzido das landings;
- `footerId`: com `focus`, o rodapé legal;
- `pageTemplateId`: modelo de landing reaproveitável (webinar, aula,
  lançamento), quando o site tem um.

Confira os ids em `src/content/templates/`. Modelo que não existe é pedido
à `astrofy-layout`, não inventado na spec.

## Revisão e publicação

`design.approved` registra o que a revisão aprovou (`content`, `layout`,
`page`, `motion`, `theme`), com data, pessoa e tarefa. Nada publica sem
aprovação. `publication.status` segue `draft`, `review`, `approved`,
`published`; o build só gera a landing aprovada, com `publishAt` vencido e
já na `main`.
