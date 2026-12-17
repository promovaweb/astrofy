# Roteiro de PAGESPEC: Serviço

Use quando o resultado depende de trabalho prestado por uma pessoa ou
equipe (`pageType: "standard"`, rotas como `/servicos/consultoria/` ou
`/consultoria/`). Não modele serviço profissional como lista de recursos de
software.

## Perguntas próprias de Serviço

Pergunte uma coisa por vez, só para o que o projeto não responde:

1. **Serviço e resultado contratável:** nome do serviço, público, situação
   atendida e o que muda na prática ao fim da prestação.
2. **Escopo, entregas e exclusões:** o que está incluído, o que fica fora
   do escopo, formato (presencial, remoto, recorrente, projeto fechado),
   duração e capacidade de atendimento.
3. **Processo e responsabilidades:** etapas do trabalho, o que a equipe
   entrega em cada etapa e quais entradas ou aprovações dependem do
   cliente.
4. **Condições comerciais:** pacote fechado, preço por hora ou orçamento,
   forma de pagamento, reagendamento e cancelamento.
5. **Prova e credenciais:** casos reais (com alcance autorizado para
   publicação), credenciais verificáveis e depoimentos com permissão.
6. **Qualificação e próximo passo:** formulário de qualificação, link de
   agenda ou contato direto, pedindo só os dados usados no atendimento.

## Três arquiteturas de `expectedSections`

Apresente as três opções (recomendada primeiro) e grave a escolha em
`expectedSections`:

1. **Diagnóstico primeiro (recomendada quando o escopo varia por cliente):**
   `hero`, `content` (situações atendidas), `features` (entregas e
   processo), `testimonials` (casos autorizados), `faq` e `form` ou `cta`.
2. **Pacote definido (para serviço repetível com preço e prazo claros):**
   `hero`, `features` (resultado e entregas incluídas), `content`
   (cronograma e responsabilidades), `pricing`, `faq` e `cta`.
3. **Especialidade e casos (quando a contratação depende de experiência
   comprovada):**
   `hero`, `author` (quem executa), `testimonials` ou `content` (casos e
   método), `features` (entregas e processo), `faq` e `form` ou `cta`.

## Mapeamento na PAGESPEC

- `content.sharedRefs`: perfis da equipe, depoimentos, pacotes e FAQ em
  `src/content/shared/`.
- `seo.<idioma>.searchIntent`: `"commercial"` ou `"transactional"`.
- `seo.<idioma>.structuredDataTypes`: `Service` (somente quando nome do
  serviço, provedor e área atendida aparecem no conteúdo visível), `FAQPage`
  e `BreadcrumbList`.
- `notes`: registre escopo, exclusões, responsabilidades do cliente,
  condições comerciais confirmadas, alcance autorizado dos casos e
  pendências para `astrofy-content`.

## Regras de prontidão

- Distinga resultado contratável, entregáveis concretos e atividades do
  processo.
- Quando o prazo depender de entregas ou aprovações do cliente, deixe isso
  registrado.
- Nunca atribua experiência profissional, logo de cliente ou resultado
  garantido sem autorização e fonte.
- Encaminhe para `astrofy-copy` (se faltar texto), `astrofy-content` e
  `astrofy-layout` (etapas ordenadas sem JavaScript extra; formulário ou
  agenda com retorno definido).
