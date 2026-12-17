# Formulário

O widget `form` leva o bloco `form` com campos, etapas, mensagens, proteção
contra spam e a referência à conversão. O destino do envio e a cópia
opcional no D1 ficam na spec (`conversion.destination` e `leadInbox`), não
no layout. O evento de conversão é criado sozinho a partir do nome.

## Campos

| `type` | Uso | Observação |
| --- | --- | --- |
| `text` | nome, empresa | `validation.minLength` e `maxLength` |
| `email` | email | o navegador confere o formato; a mensagem vem do conteúdo |
| `tel` | telefone | `validation.mask`, como `(99) 99999-9999` |
| `textarea` | mensagem livre | limite de tamanho |
| `select`, `radio` | uma opção | `options` obrigatório, ligado ao conteúdo (`[{ value, label }]`) |
| `checkbox` | sim ou não que vale no envio | |
| `date` | data | |
| `consent` | consentimento LGPD | sempre `required: true`, desmarcado de início, texto do conteúdo |
| `hidden` | origem, campanha, etiqueta | `value` fixo, sem `label` |

- Rótulo, ajuda, exemplo, opções, mensagens de erro, título de etapa, texto
  do botão e mensagens finais são ligações (`label`, `help`,
  `placeholder`, `options`, `validation.message`, `steps[].title`,
  `submitLabel`, `messages.success`, `messages.error`).
- `name` em camelCase, estável: é a chave do envio no destino. Mudar o
  nome quebra a integração; combine antes com quem mantém o destino.
- `width: "half"` só para pares curtos (cidade e estado); o resto ocupa a
  linha. No celular, tudo em uma coluna.
- `showIf` mostra o campo quando outro campo tem um valor; o campo
  observado precisa existir.
- Etapas: duas ou mais em `steps`, cada campo com `step` apontando para uma
  delas. Formulário de até seis campos não precisa de etapas.

## Spam e segredos

```json
"spam": {
  "turnstile": { "siteKeyRef": "TURNSTILE_SITE_KEY", "secretKeyRef": "TURNSTILE_SECRET_KEY", "appearance": "managed" },
  "honeypot": { "fieldName": "website" }
}
```

Turnstile e campo isca são obrigatórios. As chaves entram só pelo nome do
segredo guardado cifrado na suíte (maiúsculas com sublinhado). Chave real
num arquivo do site é erro grave: apague, avise a pessoa e peça a troca da
chave no painel da Cloudflare.

## Conversão e evento

1. `form.conversion.eventName` é igual ao `conversion.eventName` da
   LANDINGSPEC (snake_case, até 40 caracteres).
2. O evento consta em `src/content/events.json`, com `trigger.action:
   "form-submit"` e a categoria de consentimento. Evento ausente vai para
   `astrofy-data` antes da entrega.
3. Uma landing tem uma conversão: dois formulários com eventos diferentes
   na mesma landing pedem revisão da spec com `astrofy-landings`.
4. Formulário em página comum (contato, orçamento) usa o evento declarado
   pela PAGESPEC ou pela SITEPEC da tarefa e registrado no catálogo.

## Comportamento que o componente garante e a prévia confere

- rótulo visível ligado ao campo, ajuda e erro ligados por
  `aria-describedby`, `aria-invalid` no campo reprovado;
- validação no navegador e de novo no envio; a do navegador não basta;
- botão desabilitado durante o envio, sem envio duplicado;
- erro de rede ou do destino preserva o que a pessoa digitou e permite
  tentar de novo;
- resultado anunciado numa região viva, foco no primeiro erro;
- nenhuma mensagem do destino renderizada como HTML;
- `autocomplete` e `inputmode` certos pelo `type` e pelo `name`.

## Testar sem enviar lead real

O envio de teste vai para o destino de teste da spec, marcado como teste.
Resposta visual de sucesso não basta: confirme o recebimento no destino.
Sem destino de teste, registre em "Sem conferir" e não envie para o
destino real. O monitoramento do Studio repete esse envio marcado depois
do deploy.
