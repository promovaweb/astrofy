# `_redirects` gerados e fim de campanha das landings

Toda remoção de página, fusão de conteúdo ou encerramento de campanha no
Astrofy 1.0 precisa responder com o código HTTP correto, sem links mortos nem
redirecionamentos genéricos para a home.

## Códigos HTTP obrigatórios

| Situação | Código HTTP | Regra |
| --- | --- | --- |
| Página movida ou fundida em outra equivalente | `301` | Aponta para `targetRoute` equivalente; pode incluir âncora (`/area/tema/#secao`), preservada pelo Worker |
| Página ou campanha removida sem substituta | `410` | Retorna Gone sem `targetRoute`; nunca redirecionar para a home sem conteúdo equivalente |
| Mudança temporária | `302` | Somente enquanto a transferência for temporária |

## Fim de campanha na LANDINGSPEC (`lifecycle`)

Toda `LANDINGSPEC` em `specs/landings/<rota>.json` declara o prazo e o destino
no bloco `lifecycle`:

```json
"lifecycle": {
  "startsAt": "2026-10-01T00:00:00-03:00",
  "endsAt": "2026-10-31T23:59:59-03:00",
  "onEnd": {
    "httpStatus": 301,
    "targetRoute": "/planos/"
  }
}
```

Regras do contrato `landingspec.schema.json`:

- `httpStatus: 301` exige `targetRoute` (rota válida diferente da própria rota
  da landing).
- `httpStatus: 410` proíbe `targetRoute`.
- A automação `kind = "landing-expiry"` no `astrofy.toml` aplica o encerramento
  assim que `endsAt` vence, inclusive em recuperação após reinício da VPS.
- `astrofy check` acusa qualquer landing vencida que ainda esteja sendo servida
  como página ativa.

## Geração e validação de `_redirects`

1. **Fonte única:** as regras de `_redirects` nascem das LANDINGSPECs vencidas,
   das tabelas de migração registradas em SITEPECs (`site-seo`) e das
   importações, evitando regras órfãs escritas à mão.
2. **Zero cadeias e zero ciclos:** confira que nenhuma regra aponta para outra
   rota também redirecionada (`A -> B -> C` vira `A -> C`) e que nenhuma regra
   aponta para a própria origem (`A -> A`).
3. **Coerência com navegação e sitemap:** ao encerrar uma landing ou remover
   uma rota, retire-a do sitemap, de menus e de listagens geradas, e atualize
   links internos que apontavam para ela.
4. **Conferência real em produção:** após o deploy, faça requisição `GET` sem
   seguir redirects automaticamente e confirme o código (`301`, `302` ou `410`),
   o cabeçalho `Location` exato (incluindo âncora quando houver) e o status
   `200` do destino final em caso de 301.
