# Biblioteca compartilhada

`src/content/shared/<tipo>/<id>.<idioma>.json` guarda o conteúdo que aparece
em mais de uma rota. As seções citam o item pelo id (ligação `shared` do
layout) e a spec o declara em `content.sharedRefs`; o `astrofy check` acusa
referência quebrada. Contrato: `contracts/schemas/shared.schema.json`.

## Quando criar um item

- O mesmo plano, preço, FAQ, depoimento, CTA ou autor aparece em duas rotas
  ou mais.
- O dado precisa ser igual em toda parte (preço, nome do plano, condição).
- A navegação ou o rodapé usam a lista.

Texto que só existe numa rota fica no conteúdo da rota.

## Tipos

| `type` | Campos obrigatórios além do núcleo | Uso |
| --- | --- | --- |
| `plan` | `name`, `description`, `price`, `features`, `action` | plano comercial |
| `price` | `name`, `price` | preço avulso reaproveitado |
| `testimonial` | `quote`, `name`, `consentRecordedAt` | depoimento autorizado |
| `faq` | `items` (pergunta e resposta) | grupo de perguntas |
| `cta` | `title`, `primary` | chamada com ação |
| `author` | `name`, `role`, `bio` | autoria |
| `navigation` | `logo`, `items` | menu |
| `link-list` | `title`, `items` | lista de links |
| `partner` | `name`, `pitch`, `cta`, `disclosure` | parceiro com aviso de parceria |
| `project-list` | `title`, `items` | lista de projetos |

O núcleo de todo item: `contractVersion: "1.0.0"`, `id`, `type`, `locale` e
`label` (nome interno na Biblioteca do Studio, que não aparece no site).
`notes` é opcional.

## Ids e arquivos

- `id` em kebab-case, estável e igual ao nome do arquivo antes do idioma:
  `faq-home` mora em `src/content/shared/faq/faq-home.pt-BR.json`.
- O mesmo `id` em todos os idiomas: `faq-home.en.json` tem `"id":
  "faq-home"` e `"locale": "en"`.
- Trocar o `id` quebra toda rota que o cita. Antes de trocar, procure:

```bash
grep -rln '"faq-home"' specs src/content
```

## Regras por tipo

- **Preço (`plan`, `price`):** `amount` numérico, `currency` ISO 4217,
  `period` (`one-time`, `month`, `year`) e `display` como aparece na página
  (`R$ 297`). Valor e condição saem de `copy/`. `compareAt` só com preço
  anterior praticado de verdade. Parcelamento com `count` e `amount`.
- **Depoimento:** texto como a pessoa escreveu, nome como ela autorizou,
  `consentRecordedAt` com o momento da autorização. Sem autorização
  registrada, o item não é criado. Foto em `avatar` e link em `link` só com
  autorização própria.
- **FAQ:** perguntas como a pessoa faria, respostas que não escondem
  condição. A mesma FAQ sustenta o JSON-LD `FAQPage` quando a página o
  declara.
- **CTA:** `primary` com verbo e destino claros; `secondary` opcional.
- **Parceiro:** `disclosure` obrigatório com o aviso de parceria; link pago
  com `rel: "sponsored"`.
- **Autor:** `social` alimenta o `sameAs` do JSON-LD; só perfis públicos.

## Ligar à rota

1. Grave o item e valide:

   ```bash
   node <pasta-da-skill-astrofy>/scripts/validar-contrato.mjs src/content/shared/faq/faq-home.pt-BR.json
   ```

2. Acrescente o id em `content.sharedRefs` da spec de cada rota que o usa.
3. A `astrofy-layout` cria a ligação `{"source": "shared", "ref": "<id>"}`.

## Mudar um item

Um item mudado muda todas as rotas que o citam. Antes de gravar, liste as
specs com o id em `sharedRefs` e conte as rotas no relato. Rota publicada
afetada volta para revisão do conteúdo.
