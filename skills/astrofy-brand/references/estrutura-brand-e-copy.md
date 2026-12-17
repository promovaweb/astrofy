# Estrutura de `brand/` e `copy/`

O Astrofy 1.0 guarda a base de marca do site em `brand/` e as bases factuais
de oferta e empresa em `copy/`, na raiz do repositório do site. Toda skill
do site lê esses arquivos pelos nomes fixados abaixo.

## Árvore canônica

```text
brand/
  estrategia.md          posicionamento, proposta de valor, diferenciais e público
  voz.md                 voz constante, variações de tom, pessoa, amostras e contraexemplos
  termos.md              termos preferidos, grafias fixas, termos proibidos e substituições
  identidade.md          direção visual, cor base, harmonia, tipografia de base e aplicações web
  logo/
    svg/                 SVGs mestres (light, dark, monocromático, símbolo)
    png/                 exportações raster e favicons (16, 32, 48, 180, 192, 512 px)
    manifest.json        caminho, formato, dimensão, fundo de uso, licença e origem
  fontes/
    *.woff2              webfonts licenciadas servidas localmente (quando fora do @fontsource)
    manifest.json        família, peso, estilo, origem e licença

copy/
  institucional.md       fatos confirmados da empresa (origem, credenciais, garantias padrão, contatos)
  ofertas/
    <slug>.md            base factual de cada oferta citada em offer.source na LANDINGSPEC
```

## O que vai em cada arquivo

| Arquivo | Função | Quem lê |
| --- | --- | --- |
| `brand/estrategia.md` | Quem a marca atende, contra qual alternativa compete, diferença com prova e promessa central | `astrofy-copy`, `astrofy-landings`, `astrofy-pages` |
| `brand/voz.md` | Como a marca fala nas situações do site (topo, erro, suporte, venda), com exemplos reais | `astrofy-copy`, `astrofy-content`, `astrofy-design` |
| `brand/termos.md` | Lista objetiva de termos obrigatórios, grafias e termos proibidos que o `astrofy check` confere | `astrofy-copy`, `astrofy-content`, `astrofy check` |
| `brand/identidade.md` | Cor base, esquema de harmonia, famílias tipográficas, estilo de imagem e aplicações web | `astrofy-theme`, `astrofy-design`, `astrofy-images` |
| `brand/logo/` | Ativos do logo prontos para cabeçalho, rodapé, Open Graph, favicon e modo escuro | `astrofy-theme`, `astrofy-layout`, `astrofy-images` |
| `brand/fontes/` | Arquivos locais de fonte quando não vêm por pacote `@fontsource` | `astrofy-theme` |
| `copy/institucional.md` | Dados estáveis da empresa para páginas Sobre, Contato, Termos e JSON-LD | `astrofy-copy`, `astrofy-pages`, `astrofy-structured-data` |
| `copy/ofertas/<slug>.md` | Fatos confirmados de produto, serviço, plano, curso ou evento (entrega, preço, condição, garantia, limites) | `astrofy-landings`, `astrofy-copy`, `astrofy-content` |

## O que nunca entra

- **CSS do tema Tailwind (`@theme`, `:root`, `.dark`):** mora no arquivo de
  tema do site, mantido pela `astrofy-theme`.
- **Regras de interface por tela ou ids de design:** moram em `DESIGN.md`,
  mantido pela `astrofy-design`.
- **Copy final de página ou landing:** mora em `src/content/pages/` e
  `src/content/landings/`, escrita pela `astrofy-copy` e gravada pela
  `astrofy-content`.
- **Preços repetidos em várias páginas como dado renderizado:** ficam na
  biblioteca compartilhada (`src/content/shared/`), mas com valor idêntico
  ao de `copy/ofertas/<slug>.md`.
- **Peças de canais fora do site:** templates de Instagram, LinkedIn,
  YouTube, apresentações ou impressos ficam fora deste repositório.
- **Segredos ou chaves:** nunca grave credenciais em `brand/` nem em `copy/`.

## Ligação com outras skills

### `astrofy-copy`

Antes de escrever qualquer página ou landing, a `astrofy-copy` lê:

1. `brand/estrategia.md` para posicionamento, público e provas disponíveis;
2. `brand/voz.md` para pessoa gramatical, tom e amostras aprovadas;
3. `brand/termos.md` para respeitar grafias e evitar termos proibidos;
4. `copy/institucional.md` e `copy/ofertas/<slug>.md` para fatos e valores.

Quando `brand/` ou `copy/ofertas/<slug>.md` faltar, a `astrofy-copy` aciona
a `astrofy-brand` em vez de inventar voz ou preço.

### `astrofy-landings`

A `astrofy-landings` aponta `offer.source` para `copy/ofertas/<slug>.md`
(com âncora opcional, como `copy/ofertas/curso-caixa.md#preco`) e lê
`brand/estrategia.md` para confirmar o público. Quando o arquivo da oferta
ainda não existe, ela chama a `astrofy-brand` para criar
`copy/ofertas/<slug>.md` com os fatos confirmados pela pessoa.

### `astrofy-theme` e `astrofy-design`

A `astrofy-theme` lê `brand/identidade.md`, `brand/logo/` e `brand/fontes/`
para gerar o `@theme` pela marca. A `astrofy-design` lê `brand/identidade.md`
e `brand/voz.md` para criar regras verificáveis no `DESIGN.md`.
