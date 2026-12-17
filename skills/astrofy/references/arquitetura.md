# Estrutura de um site Astrofy 1.0

O mapa que todas as skills assumem. Os caminhos vêm de `[paths]` do
`astrofy.toml`; os valores abaixo são os padrões.

## Pastas e arquivos

```text
astrofy.toml                      configuração do site
DESIGN.md                         guia de design, com ids de regra
brand/                            base da marca
specs/
├── pages/<rota>.json             PAGESPEC, uma por rota permanente
├── landings/<rota>.json          LANDINGSPEC, uma por campanha
└── tasks/<id>-<slug>.json        SITEPEC, uma por tarefa
src/content/
├── pages/<rota>.<idioma>.json    conteúdo de página por idioma
├── pages/<rota>.layout.json      layout da página, um para todos os idiomas
├── landings/<rota>.<idioma>.json conteúdo de landing por idioma
├── landings/<rota>.layout.json   layout da landing
├── shared/<tipo>/<id>.<idioma>.json  biblioteca compartilhada
├── templates/<id>.json           templates do construtor
├── structured-data/<coleção>.json    regras de JSON-LD por coleção
└── events.json                   catálogo de eventos e consentimento
.astrofy/images.json              manifesto de imagens, gerado pelo Studio
```

Os nomes seguem a rota sem as barras das pontas. A home usa `index`. Rota
dinâmica de coleção mantém os colchetes: `/blog/[...id]/` vira
`src/content/pages/blog/[...id].pt-BR.json`.

## Quem é dono de quê

| Arquivo | Guarda | Nunca guarda |
| --- | --- | --- |
| spec (`specs/`) | intenção, tipo, seções esperadas, SEO, publicação, histórico resumido | texto final, estilo, séries de medição |
| conteúdo (`*.<idioma>.json`) | texto, links, mídia com `alt`, title e description | estilo, estrutura visual |
| layout (`*.layout.json`) | containers, widgets, templates, estilo, movimento, ligações | frases, links, caminhos de mídia |
| `DESIGN.md` | regras de design com id | conteúdo de página |
| D1 do site | métricas, capturas, revisões, comentários, leads | specs, conteúdo, layout |

## Rota até a tela

1. `src/pages/` define a rota do Astro. Uma página montada pelo construtor
   renderiza o `<rota>.layout.json` com o conteúdo do idioma.
2. O layout cita widgets pelo id do registro (`<Componente>.widget.json`
   ao lado do componente) e templates por id.
3. Header, footer e modelo de página entram por condição de rota, pelos
   ids em `templates` da spec.

## Código do site

Do Astrofy 0.14 vale a leitura de arquitetura de qualquer site Astro:

- **Momento de execução.** Registre quando cada dado é lido: no build, na
  requisição ou no navegador. Fetch no frontmatter de página pré-renderizada
  roda só no build.
- **Ilhas.** Hidrate só o controle interativo, nunca o layout inteiro.
  Passe para a ilha apenas dados serializáveis.
- **Servidor.** Em SSR, não guarde usuário ou dado privado em variável de
  módulo: o processo atende várias requisições.
- **Segredos.** Variável `PUBLIC_` vai para o navegador. Chave e token ficam
  no servidor, e no Astrofy 1.0 nem chegam ao repositório.
- **Mover arquivo.** Antes de mover componente ou layout, procure imports
  estáticos, imports em MDX, aliases do `tsconfig.json` e imports dinâmicos.
  `src/pages/` participa do roteamento: mover ali muda URL.
- **Leitura sem executar.** Inspecione `astro.config.*` como texto. Não
  importe a configuração para lê-la: ela pode executar código do projeto.
