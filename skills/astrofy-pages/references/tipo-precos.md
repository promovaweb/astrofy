# Roteiro de PAGESPEC: Preços

Use quando comparação e contratação dependem de planos, assinaturas ou
faixas comerciais (`pageType: "standard"`, rotas como `/precos/` ou
`/planos/`). Mesmo vendendo, a página permanente de preços usa PAGESPEC.

## Perguntas próprias de Preços

Pergunte uma coisa por vez, só para o que o projeto não responde:

1. **Fonte vigente:** de onde vêm os valores oficiais (arquivo de preços,
   `src/content/shared/`, tabela da empresa), moeda, impostos e data de
   validade.
2. **Planos e público:** para cada plano, qual é o nome, o público, o preço,
   a periodicidade, os limites, o suporte, o teste (se houver) e o destino
   da ação.
3. **Inclusões e limites:** o que está incluído, limitado (com unidade),
   disponível como adicional ou indisponível em cada faixa.
4. **Modelo de cobrança:** mensal, anual, por uso, por assento ou sob
   orçamento. Em cobrança anual, confirmar se o valor exibido é o total ou
   o mensal equivalente.
5. **Regras comerciais:** o que pode ser publicado sobre troca de plano,
   cancelamento, garantia, renovação e excedente.
6. **Destaque e dúvidas:** qual plano leva destaque visual (sem alterar os
   fatos) e quais perguntas comerciais precisam entrar no FAQ.

## Três arquiteturas de `expectedSections`

Apresente as três opções (recomendada primeiro) e grave a escolha em
`expectedSections`:

1. **Cards por plano (recomendada para poucos planos com diferenças
   claras):**
   `hero`, `pricing`, `features` (detalhes incluídos), `faq` e `cta`.
2. **Tabela comparativa (quando há muitos recursos e limites por faixa):**
   `hero`, `pricing`, `comparison`, `testimonials` (opcional), `faq` e
   `cta`.
3. **Uso variável ou sob orçamento (quando a fórmula de uso é estável e
   confirmada):**
   `hero`, `pricing` (unidades e exemplos confirmados), `content` (regras
   de excedente), `faq` e `cta` (contato ou contratação).

## Mapeamento na PAGESPEC

- `content.sharedRefs`: ids dos planos, tabelas de preço e FAQ na
  biblioteca `src/content/shared/`, para manter um único lugar de verdade
  em todo o site.
- `seo.<idioma>.searchIntent`: normalmente `"commercial"` ou
  `"transactional"`.
- `seo.<idioma>.structuredDataTypes`: `Product`, `Offer` e `FAQPage` (só
  quando valores e perguntas aparecerem no conteúdo visível).
- `notes`: registre a fonte de preços consultada, a data da conferência,
  regras comerciais confirmadas e qualquer valor ainda pendente.

## Regras de prontidão

- Se os valores divergirem de outra página do site, pare e confirme com a
  pessoa qual fonte vigora antes de gravar.
- Nunca derive desconto ou percentual de economia sem fórmula e valores
  confirmados.
- Preço sempre indica moeda e periodicidade; restrições relevantes ficam
  visíveis, sem esconder em nota ilegível.
- Sinalize para `astrofy-accessibility` que ícones de inclusão e exclusão
  precisam de texto acessível, nunca depender só de cor.
