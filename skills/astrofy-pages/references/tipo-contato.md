# Roteiro de PAGESPEC: Contato

Use para contato geral, orçamento, diagnóstico, demonstração ou suporte
(`pageType: "standard"`, rotas como `/contato/` ou `/fale-conosco/`). O
formulário pede apenas os dados usados pelo fluxo declarado.

## Perguntas próprias de Contato

Pergunte uma coisa por vez, só para o que o projeto não responde:

1. **Motivo e destinatário:** quais tipos de contato a página atende e qual
   equipe ou caixa recebe cada mensagem.
2. **Campos mínimos:** quais campos são obrigatórios ou opcionais, com
   formato, texto de ajuda e regra de validação.
3. **Consentimento e privacidade:** qual texto de consentimento aparece,
   para qual página de privacidade aponta e se há retenção informada.
4. **Destino do envio:** qual destino recebe os dados (webhook, endpoint,
   Astro Action, serviço externo ou agenda) e se haverá cópia no D1 do
   site. Nunca registre segredos ou chaves na spec.
5. **Estados do formulário:** o que mostrar em carregamento, sucesso real,
   erro de campo, erro de envio, nova tentativa e proteção antispam.
6. **Prazo e canais alternativos:** prazo de resposta confirmado para
   publicação e canais alternativos (e-mail público, telefone, comunidade,
   endereço).

## Três arquiteturas de `expectedSections`

Apresente as três opções (recomendada primeiro) e grave a escolha em
`expectedSections`:

1. **Formulário direto (recomendada para fluxo único):**
   `hero`, `form`, `content` (prazo de resposta e canais alternativos) e
   `faq` (opcional).
2. **Escolha por assunto (quando campos ou destinos mudam por motivo):**
   `hero`, `features` (motivos de contato), `form` (com seleção de
   assunto), `content` (canais alternativos).
3. **Contato com agendamento (quando a conversa depende de horário):**
   `hero`, `content` (o que preparar para a conversa), `form` (qualificação
   ou incorporação de agenda) e `content` (canal alternativo sem agenda).

## Mapeamento na PAGESPEC

- `seo.<idioma>.structuredDataTypes`: `ContactPage` e `Organization` (com
  ponto de contato apenas quando telefone, e-mail ou URL constarem no
  conteúdo visível).
- `seo.<idioma>.internalLinks`: link `outbound` para a política de
  privacidade e links `inbound` das páginas que chamam para contato.
- `notes`: registre a lista de campos, obrigatoriedade, regras de
  consentimento, destino técnico do envio (sem segredo), prazo de retorno
  confirmado e pendências para `astrofy-content` e `astrofy-layout`.

## Regras de prontidão

- Todo campo listado precisa ter finalidade operacional declarada.
- Mensagem de sucesso só aparece após resposta aceita pelo destino; erro
  preserva os valores digitados.
- Prazo de retorno só entra na página quando confirmado pela pessoa.
- Encaminhe o widget de formulário e antispam (como Turnstile e campo isca)
  para `astrofy-layout`, o evento de conversão para `astrofy-data` e a
  conferência de rótulos e foco para `astrofy-accessibility`.
