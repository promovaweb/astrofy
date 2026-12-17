# Roteiro de PAGESPEC: Produto

Use quando a página apresenta software, aplicativo, SaaS, CLI, biblioteca
ou ferramenta (`pageType: "standard"` ou `"portal-home"` quando abre um
portal de produto). Separe produto disponível, beta, lista de espera e
conceito.

## Perguntas próprias de Produto

Pergunte uma coisa por vez, só para o que o projeto não responde:

1. **Identidade e estágio:** nome, categoria, estágio real (`available`,
   `beta`, `waitlist` ou `concept`), público, função principal e
   plataformas suportadas.
2. **Casos de uso:** antes da lista de recursos, quais tarefas reais a
   pessoa resolve com o produto (ator, entrada, ação do produto e resultado
   observável).
3. **Recursos, limites e integrações:** o que o produto faz hoje, limites
   técnicos, requisitos, compatibilidade e estado real de cada integração
   (disponível, beta ou planejada).
4. **Demonstração e mídia:** existem capturas de tela, vídeo, sandbox ou
   documentação? Qual versão e função cada mídia mostra?
5. **Aquisição:** qual é a ação real compatível com o estágio (cadastrar,
   testar, instalar, baixar, falar com vendas ou entrar em lista de
   espera).
6. **Suporte e links técnicos:** documentação, privacidade, licença e
   canais de suporte publicados.

## Três arquiteturas de `expectedSections`

Apresente as três opções (recomendada primeiro) e grave a escolha em
`expectedSections`:

1. **Orientada a casos de uso (recomendada para produto com tarefas bem
   definidas):**
   `hero`, `features` (casos de uso), `video` ou `content` (demonstração),
   `comparison` ou `logos` (integrações e limites), `pricing` (opcional),
   `faq` e `cta`.
2. **Orientada à demonstração (para interface ou ferramenta visual):**
   `hero`, `video` ou `content` (mídia principal e percurso), `features`,
   `content` (compatibilidade e requisitos), `faq` e `cta`.
3. **Orientada à adoção técnica (para CLI, biblioteca ou self-service):**
   `hero`, `content` (instalação e primeiro resultado), `features`,
   `content` (requisitos e suporte), `faq` e `cta`.

Quando o produto for um portal com hubs e subpáginas, use
`pageType: "portal-home"` e inclua `portal-grid` em `expectedSections`.

## Mapeamento na PAGESPEC

- `content.sharedRefs`: planos, depoimentos e FAQ compartilhados em
  `src/content/shared/`.
- `seo.<idioma>.structuredDataTypes`: `SoftwareApplication` (quando nome,
  plataforma e oferta constarem no conteúdo visível), `FAQPage` e
  `BreadcrumbList`.
- `seo.<idioma>.internalLinks`: documentação, preços e páginas relacionadas
  como `outbound`.
- `notes`: registre o estágio real, requisitos técnicos confirmados,
  versão retratada nas capturas, links técnicos e lacunas para
  `astrofy-content`.

## Regras de prontidão

- Nunca apresente recurso planejado como disponível hoje; roadmap só entra
  com rótulo explícito e fonte autorizada.
- A ação principal precisa corresponder ao estágio real (não oferecer
  "Começar grátis" se o produto está em lista de espera).
- Comandos de instalação e compatibilidade precisam ser conferidos contra a
  versão publicada.
- Sinalize `astrofy-images` para screenshots com versão registrada e
  `astrofy-layout` para formulário de demo ou lista de espera.
