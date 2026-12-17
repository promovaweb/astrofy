# Testes gerados pelas specs, Vitest e Playwright

A suíte de testes no Astrofy 1.0 combina testes gerados automaticamente a
partir das specs e do construtor com testes específicos escritos para regras de
negócio ou regressões do site.

## Camadas de validação

Escolha a camada conforme o comportamento que pode quebrar:

| Camada | Ferramenta | O que protege |
| --- | --- | --- |
| Contratos e tipos | `astro check`, `validar-contrato.mjs` / `astrofy check` | Schemas JSON/TOML, Content Collections, props de componentes e rotas |
| Unidade e componentes | Vitest | Funções puras (seleção de publicação, ordenação, formatação), utilitários e renderização de componentes |
| Build e integração | `astro build` | Geração de rotas estáticas, paginação, sitemap, `llms.txt`, `_redirects` e assets |
| Ponta a ponta e visual | Playwright + axe-core | Carregamento real, ilhas hidratadas, consentimento, eventos, formulários, links, acessibilidade e regressão visual |

## Testes gerados pelas specs e pelo construtor

Todo projeto derivado do starter kit traz Vitest e Playwright configurados. A
suíte gera verificações diretamente dos contratos do site:

1. **Carregamento sem erro:** toda rota declarada em PAGESPEC e LANDINGSPEC
   carrega sem erro HTTP, sem exceção no console e sem recurso principal
   quebrado.
2. **Eventos e consentimento:** antes do aceite LGPD, nenhum evento de
   `analytics` ou `marketing` é disparado ao GA4; depois do aceite da categoria,
   cada ação de conversão declarada em `src/content/events.json` e nas
   LANDINGSPECs dispara o evento esperado sem dados pessoais nos parâmetros.
3. **Formulários:** cada widget de formulário valida campos obrigatórios,
   respeita consentimento e entrega o envio de teste (`is_test = 1`) ao destino
   configurado.
4. **Links internos:** nenhuma rota aponta para destino quebrado nem gera cadeia
   de redirects.
5. **Acessibilidade (`axe`):** cada página passa pelo axe-core nos aparelhos
   definidos.
6. **Regressão visual:** capturas por aparelho e tema são comparadas contra a
   linha de base aprovada.

Testes específicos de regras próprias do site (cálculos, filtros, fluxos
condicionais de formulário, endpoints SSR) são escritos à mão ou solicitados ao
agente na SITEPEC.

## Disciplina de escrita e execução

- **Reprodução antes da correção:** ao corrigir um defeito, escreva um teste de
  regressão que falhe no comportamento antigo e passe depois da correção.
- **Prova de cobertura real:** para ilhas React hidratadas (`client:*`), um
  teste de interação deve falhar se a hidratação for removida, mesmo com o
  build passando.
- **Runtime correto:** endpoints, middleware e rotas com `prerender = false`
  precisam ser testados no `astro preview` ou no runtime do adaptador
  (Cloudflare Workers / `cf dev`), não apenas por leitura estática de arquivo.
- **Seletores estáveis:** prefira papel acessível (`getByRole`), rótulo visível
  e atributos `data-` explícitos; evite seletores amarrados a classes de estilo.
- **Snapshots sob revisão:** nunca atualize capturas de referência em massa sem
  inspecionar visualmente a diferença.
- **Ambiente registrado:** anote no relato as versões de Node, Astro, navegador,
  viewports testados, tema (claro/escuro) e fuso horário quando houver datas.
- **Testes instáveis (`flaky`):** quando um teste oscilar sem mudança de código,
  marque `status = 'flaky'` no registro de `test_runs` e investigue espera,
  rede ou relógio, em vez de mascarar com tentativas silenciosas.
