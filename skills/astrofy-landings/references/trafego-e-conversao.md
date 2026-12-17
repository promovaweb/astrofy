# Tráfego e conversão

## Tráfego

O tráfego diz de onde as pessoas chegam e com que promessa. A origem manda
no topo da página: quem clicou num anúncio sobre preço espera ver o preço.

### Campanha

`traffic.campaign` guarda o `utm_campaign`, comum a todas as origens. Use um
valor estável, em minúsculas, que identifique a campanha e não a peça:
`aula_aberta_caixa`, `lancamento-2027`.

### Origens

Uma entrada por canal e plataforma:

| `channel` | Quando | `utm.medium` comum |
| --- | --- | --- |
| `ad` | anúncio pago em rede social ou busca | `cpc`, `paid_social` |
| `email` | newsletter, sequência, convite | `email` |
| `post` | publicação orgânica | `social` |
| `partner` | parceiro, afiliado, influenciador | `referral`, `partner` |

- `id` em kebab-case, único na spec (`instagram-anuncio`, `newsletter`).
- `platform` com o nome do veículo (Instagram, LinkedIn, o serviço de email,
  o parceiro).
- `utm.content` separa peças da mesma origem (`video-depoimento`,
  `carrossel`); `utm.term` só em anúncio de busca.
- Anote em `notes` da origem o que a peça promete, quando já existe: é a
  promessa que o topo da landing precisa cumprir.

### Regras de UTM

- Valores em minúsculas, sem acento e sem espaço.
- O mesmo valor de `source` para a mesma plataforma em todas as campanhas
  do site.
- Link interno do próprio site nunca leva UTM.
- A landing não repassa a query inteira para links externos: só os
  parâmetros conhecidos e nenhum dado pessoal.

## Conversão

Uma por landing. Ela responde: o que a pessoa faz para converter, como isso
é medido e para onde vai.

### Ação

| `action` | Quando | O que é medido |
| --- | --- | --- |
| `form-submit` | formulário na página | envio confirmado pelo destino, não o clique no botão |
| `outbound-click` | botão que leva ao serviço externo (página de evento, checkout, conversa) | o clique no link para o destino |

Clique, envio aceito e operação concluída (pagamento, presença no evento)
são etapas diferentes. A spec mede só a que o site enxerga; a conclusão,
quando importa, entra como pendência de integração em `conversion.notes`.

### Destino

| `kind` | Exemplos de serviço |
| --- | --- |
| `event-platform` | plataforma de eventos |
| `form-service` | serviço de formulários |
| `crm` | CRM |
| `marketing-automation` | automação de email marketing |
| `automation` | orquestrador de automações |
| `messaging` | aplicativo de mensagens |
| `other` | checkout, agenda, outro |

- `service` com o nome do serviço; `url` com o endereço público (página do
  evento, link do clique, base do serviço). Nunca chave, token ou id
  privado.
- `outbound-click` exige `url`.
- `thankYouRoute`: rota interna para onde o formulário redireciona depois do
  envio, quando existe. Ela precisa de página ou landing própria.

### Evento

`eventName` em `snake_case`, até 40 caracteres, com verbo ou objeto da ação:
`inscricao_aula_aberta`, `clique_checkout_curso`. Antes de inventar um nome,
procure em `src/content/events.json` um evento com a mesma ação. Se não
existir, a `astrofy-data` acrescenta ao catálogo com `conversion: true`,
categoria de consentimento e parâmetros sem dado pessoal. O evento só sai
para o GA4 depois do consentimento.

### Caixa de leads

Opcional, só em `form-submit`. Um Worker do site grava uma cópia do envio no
D1 do dono, com consentimento.

| Pergunta | Campo |
| --- | --- |
| Guardar uma cópia além do destino externo? | `leadInbox.enabled` |
| Por quantos dias? | `leadInbox.retentionDays` (obrigatório com a caixa ligada) |
| Reenviar cada lead por webhook? | `leadInbox.forwardWebhook` |

O endereço do webhook fica no D1, configurado no painel, nunca na spec.
Opções típicas para a pergunta da caixa:

1. Ligada com 180 dias (recomendada quando o destino externo não exporta
   por campanha): o dono tem a lista por landing no painel.
2. Desligada: só o destino externo guarda os leads.
3. Ligada com reenvio por webhook: a cópia segue para o CRM ou o
   orquestrador.

## Formulário

Os campos ficam no layout (widget Formulário) e os textos no conteúdo, mas a
entrevista decide o que pedir, porque cada campo muda a conversão:

| Campo | Pedir quando | Adiar quando |
| --- | --- | --- |
| Email | a entrega ou a resposta depende dele | a pessoa escolheu só telefone |
| Telefone | o canal escolhido é ligação ou mensagem | serve só para completar o CRM |
| Empresa, cargo | muda o atendimento | é só segmentação futura |
| Documento (CPF, CNPJ) | a operação imediata exige | o uso é só na contratação |
| Mensagem livre | o pedido foge das opções | a página já identifica o pedido |
| Consentimento | sempre que houver comunicação depois | nunca: caixa desmarcada por padrão |

Registre em `conversion.notes` os campos aprovados, a finalidade de cada um
e os estados que a página precisa mostrar: envio pendente, erro com os
valores preservados, envio repetido e sucesso com o próximo passo e o
prazo. O texto desses estados é da `astrofy-copy`.

## Exemplo

```json
"conversion": {
  "action": "form-submit",
  "label": "Inscrever-se na aula aberta",
  "eventName": "inscricao_aula_aberta",
  "destination": {
    "kind": "marketing-automation",
    "service": "Serviço de email",
    "url": "https://email.exemplo.com.br",
    "thankYouRoute": "/aula-aberta/obrigado/"
  },
  "leadInbox": {"enabled": true, "retentionDays": 180},
  "notes": "Campos: nome, email e consentimento. Sucesso confirma o envio e avisa que o link chega por email até uma hora antes da aula."
}
```
