# SEO do site inteiro, redirects, migração e medição

No Astrofy 1.0, trabalho de SEO que atinge o site inteiro (sitemap, `robots.txt`,
`_redirects`, migração de URLs ou ajustes em lote) entra como uma SITEPEC em
`specs/tasks/` com `"site-seo"` em `scope.workTypes`. Quando há efeito a
acompanhar depois do deploy, a medição entra no bloco `measurement` da própria
SITEPEC, sem SEOSPEC.

## Sitemap e `robots.txt`

- **Sitemap:** deve refletir apenas rotas elegíveis e indexáveis (`indexable:
  true`, status publicado, sem rascunhos, sem datas futuras, sem URLs com 301 ou
  410). Se o site tiver rotas SSR elegíveis que o gerador estático não enumera,
  registre a fonte dessas URLs adicionais e as exclusões documentadas. Presença
  no XML ajuda a descoberta, mas não comprova indexação.
- **`robots.txt`:** controla rastreamento, nunca substitui autenticação nem
  garante remoção do índice. Uma página com `noindex` precisa continuar
  rastreável para que o crawler leia a meta tag ou o header `X-Robots-Tag`.
  Aponte o endereço absoluto do sitemap no `robots.txt`.

## Política de redirecionamentos (`_redirects`)

| Caso | Status HTTP | Regra |
| --- | --- | --- |
| Página movida definitivamente | `301` | Apontar direto para o destino final equivalente |
| Página fundida numa página mais completa | `301` | Pode incluir âncora (`/portal/tema/#secao`) quando o host/Worker preserva o fragmento |
| Mudança temporária | `302` | Somente enquanto for temporária, com prazo para revisão |
| Página removida sem substituta | `410` | Não redirecionar página removida para a Home sem conteúdo equivalente |

Regras adicionais:

- **Fim de campanha (LANDINGSPEC):** toda landing declara o destino do fim de
  campanha (301 para página equivalente ou 410). Com o Studio, o comando gera o
  redirect e `astrofy check` acusa landing vencida no ar; sem o Studio, registre
  a regra em `_redirects` e confira após o deploy.
- **Zero cadeias e zero ciclos:** se `/a/` ia para `/b/` e agora `/b/` vai para
  `/c/`, atualize `/a/` para ir direto a `/c/`.
- **Links internos e sitemap:** após mover ou remover uma URL, atualize os
  links internos, a navegação e o sitemap para não dependerem de redirect.

## Migração de URLs e sites grandes

Para migrações de domínio, troca de estrutura de rotas ou reorganização de
grandes volumes de URLs:

1. **Mapa de URLs prioritárias:** relacione origens e destinos dando prioridade
   às URLs com tráfego orgânico, impressões, links externos ou conversão.
2. **Amostragem por padrão:** agrupe por diretório, modelo de coleção, idioma e
   parâmetros/facetas. Identifique filtros ou parâmetros que multiplicam URLs
   sem valor próprio e defina a regra de canônica, restrição de rastreamento ou
   remoção de links rastreáveis.
3. **Linha de base antes da troca:** registre status HTTP, canônicas, `robots`,
   `X-Robots-Tag` e sitemap do host atual antes do deploy.
4. **Conferência após o deploy:** teste uma amostra real com GET (seguindo cada
   salto) para confirmar o código HTTP, o cabeçalho `Location`, o destino final
   e a ausência de cadeias, ciclos ou 404 inesperados.
5. **Reversão:** documente na SITEPEC os limiares que acionam reversão e quais
   rotas voltam primeiro se houver queda anômala de rastreamento ou cobertura.

## Medição na SITEPEC (`measurement`)

Use o bloco `measurement` da SITEPEC (modelo em
[assets/sitepec-seo-migracao.json](../assets/sitepec-seo-migracao.json)) para
qualquer intervenção de SEO cujo efeito precise ser conferido depois da
publicação:

1. Ao planejar a tarefa, grave `measurement` com `status: "planned"`, `metric`
   (`name`, `source` como `gsc`, `d1`, `dataforseo` ou `manual`, `unit`),
   `baseline` (datas e valor anterior), `window` (`durationDays`) e
   `expectedEffect`.
2. Após o deploy da mudança, mude a SITEPEC para `status: "measuring"` e
   `measurement.status: "collecting"`, registrando `window.start` e `window.end`.
3. Ao fim da janela, colete os dados na mesma fonte e mercado (pela
   `astrofy-data` quando o Studio e o D1/DataForSEO estiverem ativos, ou pela
   fonte autorizada informada), preencha `measurement.result`, mude
   `measurement.status: "measured"` e só então encerre a SITEPEC em `done`.
