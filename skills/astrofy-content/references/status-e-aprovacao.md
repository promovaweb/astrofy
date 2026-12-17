# Status de publicação e aprovação

O fluxo de conteúdo vive no bloco `publication` da spec (PAGESPEC ou
LANDINGSPEC). O conteúdo não guarda status: a spec diz o ponto do fluxo onde
está a rota.

## Status

| `status` | Significa | Quem muda |
| --- | --- | --- |
| `draft` | rascunho em edição | esta skill, ao criar ou mudar texto |
| `review` | pronto para revisão | esta skill, ao terminar e validar |
| `approved` | aprovado na revisão | a revisão (pessoa, no Studio ou no relato) |
| `published` | no ar, com `publishedAt` | a publicação (`astrofy-deploy`) |

Regras do contrato: `published` exige `publishedAt`; `draft` e `review`
proíbem `publishedAt`.

O build só gera o que está `approved` ou `published`, com `publishAt`
vencido, e só o que já está na `main`.

## Data agendada

`publishAt` agenda a publicação. Ausente, a rota publica no próximo deploy
depois de aprovada. Numa landing, `publishAt` não passa de
`lifecycle.endsAt`.

## Mudança numa rota publicada

1. O texto novo é gravado na branch da tarefa.
2. `publication.status` volta para `review` e `publishedAt` sai, até a nova
   aprovação. A versão no ar continua no ar, porque a publicação só acontece
   pela `main`.
3. Aprovado e publicado, `status` volta para `published` com o novo
   `publishedAt`.

## Aprovação

A revisão aprova item a item. O que foi aprovado fica em `design.approved`
da spec:

```json
{"scope": "content", "approvedAt": "2027-01-22T15:00:00-03:00", "approvedBy": "Responsável pelo conteúdo", "locale": "pt-BR", "taskId": "0012"}
```

- `scope: "content"` para texto; `locale` quando a aprovação vale só para
  um idioma.
- Comentários e reprovações ficam no D1 do site, não na spec.
- Sem o Studio, a aprovação vem da pessoa na conversa: registre o item com
  o nome ou o papel que ela indicar, nunca por conta própria.

## Conferência

- O status combina com `publishedAt`.
- Rota com texto mudado depois da última aprovação não está como
  `approved`.
- `history.updatedAt` atualizado a cada gravação.
