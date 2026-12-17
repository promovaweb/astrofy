# Astrofy Design

A skill `astrofy-design` cuida da direção visual verificável do site: o guia
`DESIGN.md` na raiz, o bloco `design` (só intenção) na PAGESPEC e na
LANDINGSPEC, o roteiro de revisão do catálogo de widgets pela Container API
do Astro e a revisão item a item com capturas e aprovação de pessoa.

## Percursos de leitura

O [guia prático](user/11-astrofy-design.md) explica os quatro modos e como
conferir a entrega. O capítulo entra no ebook e na documentação do site. Este
documento concentra instalação pelo checkout e a relação com as outras
skills.

## Instalação e uso

No checkout do Astrofy, execute o build e instale a skill no projeto desejado,
junto da orquestradora. O primeiro comando de instalação mostra os arquivos
previstos sem gravá-los.

```bash
npm run build
node dist/cli/index.js skills install --agent codex --skill astrofy,astrofy-design --root /caminho/do/site --dry-run
node dist/cli/index.js skills install --agent codex --skill astrofy,astrofy-design --root /caminho/do/site
```

Use `claude` no lugar de `codex` para instalar no outro agente. A instalação
completa da biblioteca também inclui essa skill. O instalador preserva
arquivos personalizados.

| Modo | Quando usar | Entrega |
| --- | --- | --- |
| Guia (`DESIGN.md`) | O site ainda não tem guia ou uma regra precisa entrar ou mudar | `DESIGN.md` com regras conferíveis e ids estáveis |
| Intenção na spec | Uma PAGESPEC ou LANDINGSPEC precisa do bloco `design` | Bloco `design` válido contra `core.schema.json` |
| Catálogo de widgets | Revisar widgets renderizados pela Container API | Roteiro conferido por variante, estado e aparelho |
| Revisão item a item | Conferir layout, tema, conteúdo ou movimento com capturas | Relatório por gravidade e itens devolvidos |

Os modos são escolhidos na conversa, não são subcomandos do terminal. Os
modelos ficam em `skills/astrofy-design/assets/`: `DESIGN.md` inicial e o
relatório de revisão.

## Relação com as outras skills

`astrofy-design` define o que vale e revisa. `astrofy-theme` guarda os
valores (cores, fontes, escalas) no tema do Tailwind 4. `astrofy-layout`
monta a estrutura no `<rota>.layout.json`. `astrofy-widgets` mantém o
registro de widgets e os exemplos do catálogo. `astrofy-accessibility`
confere contraste, foco e movimento reduzido. A revisão devolve cada achado à
skill dona, sem editar a interface.

## Conferência

Os testes do Astrofy verificam catálogo, links, modelos de `assets/` e
instalação nos dois agentes. Depois de usar a skill num site, confira a
página no navegador. Tokens válidos não comprovam responsividade, contraste
ou funcionamento das ações, e a aprovação visual é sempre de uma pessoa.
