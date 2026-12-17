# Encadeamentos

As sequências mais comuns. Cada etapa só começa quando a anterior gravou o
seu arquivo e ele passou na validação. A SITEPEC da tarefa acompanha tudo:
cada skill marca na checklist os itens que concluiu.

## Site novo

1. `astrofy-setup`: projeto pelo starter kit, `astrofy.toml`, pastas,
   Cloudflare, idiomas.
2. `astrofy-brand`: base da marca em `brand/`.
3. `astrofy-design`: `DESIGN.md` inicial.
4. `astrofy-theme`: tema do Tailwind a partir da marca.
5. `astrofy-tasks`: primeira tarefa, normalmente a home.
6. Segue o encadeamento "Página nova".

## Adotar o Astrofy num site que já existe

1. `astrofy-setup`: adoção sem mudar o site, `astrofy.toml` e pastas.
2. `astrofy-design`: `DESIGN.md` descrevendo o que já existe.
3. As páginas existentes ganham PAGESPEC e conteúdo em JSON só quando uma
   tarefa mexer nelas pela primeira vez.

## Planejar uma página ou landing (sem implementar)

1. `astrofy-setup`, só se faltar `astrofy.toml`: setup mínimo do passo 2.1
   da [SKILL.md](../SKILL.md) (toml, pastas e `DESIGN.md` inicial; D1, R2 e
   integrações ficam para depois).
2. `astrofy-tasks`: SITEPEC com a rota e a checklist inteira da página.
3. `astrofy-pages` ou `astrofy-landings`: spec pela entrevista, validada no
   fim.
4. Para aí. O item da spec fica `done` na checklist e os demais itens
   (conteúdo, layout, SEO, qualidade) ficam `pending` para a tarefa de
   implementação.

## Página nova

1. `astrofy-tasks`: SITEPEC com `workTypes: ["page"]` e a rota.
2. `astrofy-pages`: PAGESPEC pela entrevista, uma pergunta por vez.
3. `astrofy-copy`, quando o texto ainda não existe ou precisa de direção.
4. `astrofy-content`: JSON de conteúdo por idioma e itens compartilhados.
5. `astrofy-layout`: `<rota>.layout.json` com containers, widgets e
   templates, ligado ao conteúdo.
6. `astrofy-widgets`, só se faltar widget no registro.
7. `astrofy-seo` e `astrofy-structured-data`: bloco `seo` e JSON-LD.
8. `astrofy-images`: imagens com perfil e `alt`.
9. `astrofy-accessibility` e `astrofy-quality`: conferência e
   `qualityGate`.
10. `astrofy-tasks`: fecha a tarefa ou passa para `measuring`.

## Página existente ainda em `.astro`

1. `astrofy-tasks`: SITEPEC com `workTypes: ["page", "migration"]`.
2. `astrofy-pages`: PAGESPEC com `migration.status: in-progress` e
   `legacySource` apontando para o `.astro`.
3. `astrofy-content`: texto do `.astro` levado para o JSON de conteúdo.
4. `astrofy-layout`: layout equivalente ao que a página mostrava.
5. Conferência visual antes e depois, e `migration.status: migrated`.

## Landing de campanha

1. `astrofy-tasks`: SITEPEC com `workTypes: ["landing"]`.
2. `astrofy-landings`: LANDINGSPEC com oferta, tráfego, conversão,
   argumento e fim de campanha.
3. `astrofy-copy` e `astrofy-content`.
4. `astrofy-layout`, com navegação reduzida por padrão.
5. `astrofy-data`: evento da conversão no catálogo de eventos.
6. `astrofy-quality` e `astrofy-deploy`.

## Ajuste de texto

1. `astrofy-tasks`: SITEPEC com `workTypes: ["content"]`.
2. `astrofy-content`: só o JSON de conteúdo dos idiomas afetados.
3. Validação e fechamento.

## Ajuste visual

1. `astrofy-tasks`: SITEPEC com `workTypes: ["design"]`.
2. `astrofy-design` lê as regras do `DESIGN.md` que se aplicam.
3. `astrofy-layout` ou `astrofy-theme`, conforme o alcance.
4. `astrofy-accessibility` e validação.

## SEO de site inteiro

1. `astrofy-tasks`: SITEPEC com `workTypes: ["site-seo"]` e, quando houver
   efeito a medir, o bloco `measurement`.
2. `astrofy-seo`: sitemap, robots, redirects ou migração.
3. `astrofy-deploy` publica; `astrofy-data` acompanha a medição.

## Desempenho

1. `astrofy-performance` mede o que está publicado.
2. `astrofy-tasks` abre uma tarefa por correção que valer a pena.
3. A skill de área faz a correção; `astrofy-performance` mede de novo
   depois do deploy.
