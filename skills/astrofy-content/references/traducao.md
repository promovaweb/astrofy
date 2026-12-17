# Tradução

O site tem um idioma padrão (`site.defaultLocale` do `astrofy.toml`) e, se
quiser, outros. Cada página ou landing tem uma spec só e um arquivo de
conteúdo por idioma (`<rota>.pt-BR.json`, `<rota>.en.json`). O layout é o
mesmo para todos. A tradução sempre parte do idioma padrão da spec
(`defaultLocale`).

## Estado de cada idioma

| Estado | Quando |
| --- | --- |
| em dia | o arquivo do idioma foi atualizado depois da última mudança do idioma padrão |
| desatualizado | o idioma padrão mudou depois da última tradução |
| ausente | o idioma consta em `locales`, mas o arquivo não existe |

Com o Studio, o mapa de idiomas mostra o estado de cada página. Sem ele,
compare pelo Git:

```bash
git log -1 --format=%cI -- src/content/pages/precos.pt-BR.json
git log -1 --format=%cI -- src/content/pages/precos.en.json
```

Data do idioma padrão mais recente que a da tradução indica desatualizado.
Confira o diff do idioma padrão desde a data da tradução para saber o que
mudou.

## Traduzir

1. Leia o arquivo do idioma padrão inteiro e a spec (`seo.<idioma>` traz as
   consultas-alvo do idioma de destino).
2. Copie a estrutura: mesmas chaves, mesma ordem, mesmos ids de itens
   compartilhados, mesmos `href` internos ajustados para a rota do idioma
   quando o site usa prefixo.
3. Traduza o texto, `title`, `description`, `label` de links e todo `alt`.
   Não traduza `key` de imagem, ids, nomes de produto registrados em
   `brand/` como termos fixos, código e comandos.
4. Adapte o que muda por idioma: formato de data e moeda, unidade, exemplo
   local. Preço em outra moeda só com fonte.
5. Title e description atendem às consultas do idioma, não são tradução
   literal das do idioma padrão.
6. Itens compartilhados citados pela rota ganham o arquivo do idioma
   (`<id>.en.json`) com o mesmo `id`.
7. Rode o `astro check` e confira que todo caminho ligado pelo layout existe
   no arquivo novo.
8. Registre o estado do idioma no relato. A aprovação do idioma entra em
   `design.approved` com `scope: "content"` e `locale`.

## Atualizar uma tradução desatualizada

Traduza só o que mudou no idioma padrão desde a última tradução, com o diff
como guia. Texto já aprovado no idioma de destino e sem mudança na origem
fica como está.

## Idioma novo numa página

1. A spec ganha o idioma em `locales`, em `content.files` e em `seo`. Quem
   muda a spec é a `astrofy-pages` ou a `astrofy-landings`; a configuração
   de idiomas do site é da `astrofy-setup`.
2. Esta skill cria o arquivo e traduz.
3. Página sem tradução não entra no seletor nem no `hreflang` daquele
   idioma: a `astrofy-seo` gera alternates só para pares existentes.

## Regras

- Fallback não é tradução. Mostrar o idioma padrão no lugar de uma tradução
  ausente não marca o idioma como em dia.
- O `lang` da página acompanha o texto entregue.
- Tradução ausente não gera link quebrado: o seletor oferece só os idiomas
  que existem.
- Tradução automática pode ser ponto de partida, nunca entrega: o texto
  passa pela revisão editorial do idioma antes da aprovação.
