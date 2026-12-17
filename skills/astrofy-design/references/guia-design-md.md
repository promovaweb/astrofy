# Guia `DESIGN.md` do site

O `DESIGN.md` mora na raiz do repositório do site e substitui o antigo
`VIEWSPEC.md`. Ele guarda as regras visuais estáveis do site, cada uma com
um identificador que a `PAGESPEC` e a `LANDINGSPEC` citam em `design.rules`
e o `astrofy check` confere.

## Fontes do guia, em ordem de precedência

1. **O que a pessoa definiu** (na conversa ou em entradas anteriores do
   próprio `DESIGN.md`). Entra com origem `@pessoa`.
2. **A marca em `brand/identidade.md` e `brand/voz.md`.** Direção visual,
   cor base, tipografia e tom da interface.
3. **O tema e o código existentes:** arquivo `@theme` do Tailwind 4,
   widgets registrados e páginas já aprovadas. Entra como `@agente`,
   descrito como está, sem embelezar.
4. **Boas práticas do Astrofy** quando as fontes acima não respondem. Entra
   como `@agente`.

Se o site ainda não tem arquivo de tema nem `brand/identidade.md`, não crie
arquivos vazios só para o cabeçalho do guia: escreva `Tema: pendente
(astrofy-theme)` e `Marca: pendente (astrofy-brand)` e siga.

O `DESIGN.md` inicial da `astrofy-setup` já usa este formato de id
(`{#cor-01}`, `{#mov-01}`). Ao completar o guia, preserve esses ids.

## Entrevista curta (quando faltar direção)

Pergunte **uma coisa por vez**, com três opções descritas (a recomendada
primeiro) e resposta livre, só para o que `brand/` e o código não
respondem:

1. **Personalidade visual:** três palavras que guiam a interface (por
   exemplo: "precisa, calma, técnica"; "próxima, clara, direta"; "viva,
   comercial, objetiva").
2. **Densidade:** arejada (sites editoriais e institucionais), equilibrada
   (sites de produto e conversão) ou compacta (portais de referência e
   documentação densa).
3. **Movimento:** presente em toda a rolagem (`rich`), discreto em entradas
   e interações (`subtle`) ou parado (`none`).

Grave cada resposta no `DESIGN.md` antes de passar à próxima pergunta.

## Formato das regras e dos identificadores

Cada regra ocupa uma linha objetiva com: o que fazer, o motivo ou limite,
a origem (`@pessoa`, `@agente` ou `@revisão`) e o id entre `{#...}`.

O id precisa obedecer ao padrão `designRuleId` de `core.schema.json`:

```text
^[a-z][a-z0-9]*(?:[-.][a-z0-9]+)*$
```

Use prefixos curtos por seção para facilitar a leitura e a conferência:

| Prefixo | Seção do `DESIGN.md` | Exemplo de id |
| --- | --- | --- |
| `visao-` | Visão geral e personalidade | `visao-01` |
| `cor-` | Cores e contraste | `cor-01`, `cor-02` |
| `tipo-` | Tipografia e leitura | `tipo-01` |
| `layout-` | Container, grade e ritmo | `layout-01` |
| `fundo-` | Fundos de seção e profundidade | `fundo-01` |
| `forma-` | Raios, bordas, sombras e ícones | `forma-01` |
| `mov-` | Movimento e versão parada | `mov-01` |
| `comp-` | Composição de página e primeira dobra | `comp-01` |
| `resp-` | Responsivo e alvos de toque | `resp-01` |
| `a11y-` | Acessibilidade visual e foco | `a11y-01` |
| `nao-` | Faça e não faça | `nao-01` |

### Regra forte x regra fraca

| Fraca (não entra) | Forte (entra no `DESIGN.md`) |
| --- | --- |
| "Usar boa hierarquia tipográfica." | "Um só `h1` por página, com a promessa principal; seções usam `h2`. `@agente` {#tipo-01}" |
| "Animações suaves." | "Toda página com rolagem leva revelação na entrada de seções e versão parada em `prefers-reduced-motion`. `@agente` {#mov-01}" |
| "Botões consistentes." | "Apenas uma ação principal com papel `primary` por bloco; ação secundária usa contorno ou link. `@pessoa` {#comp-02}" |

## Regras de manutenção

1. **Valores no tema, uso no guia.** `DESIGN.md` cita nomes de papéis e
   tokens (`--color-primary`, `--radius-lg`), nunca repete uma tabela inteira
   de valores hex ou `oklch()` que já moram no CSS do tema.
2. **Regra `@pessoa` só muda com aceite.** Regra `@agente` pode ser
   revista pelo agente com nova entrada em `## Aprendizados`.
3. **Nunca apague entradas de `## Aprendizados`.** Uma revisão gera nova
   entrada datada que cita o id alterado.
4. **Id retirado não é reaproveitado.** Se uma regra sair de vigor, marque-a
   como retirada em `## Aprendizados` e confira quais specs em
   `specs/pages/` e `specs/landings/` ainda citam aquele id.
5. **Conferência:** com o Studio, `astrofy check` verifica se todo id
   listado em `design.rules` nas specs existe em `DESIGN.md`. Sem o Studio,
   confira por leitura ou busca no repositório.
