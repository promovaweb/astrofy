# Adotar o Astrofy num site que já existe

A adoção acrescenta o `astrofy.toml`, as pastas do 1.0 e o Cloudflare. As
páginas continuam como estão: cada uma ganha PAGESPEC e conteúdo em JSON só
quando uma tarefa mexer nela pela primeira vez.

## 1. Encontrar a raiz do site

- A raiz é a pasta com o `package.json` que tem `astro` nas dependências e
  o `astro.config.*` correspondente.
- Em monorepo, não aponte para a raiz do workspace só porque ela tem o
  lockfile. O lockfile compartilhado serve para conferir a versão.

## 2. Registrar o estado antes de mudar

Leia e anote:

| Item | Onde |
| --- | --- |
| versão declarada do Astro | `package.json` |
| versão resolvida | lockfile |
| versão instalada | `node_modules/astro/package.json`, se existir |
| adaptador, integrações e plugins Vite | `astro.config.*`, lido como texto |
| `site`, `base`, `trailingSlash`, `i18n` | `astro.config.*` |
| coleções | `src/content.config.*` ou `src/content/config.*` |
| hospedagem atual | arquivos `wrangler.*`, `netlify.toml`, `vercel.json`, workflows de CI |
| estado do Git | `git status` e branch atual |

Não importe o `astro.config.*` para lê-lo: ele pode executar código do
projeto. Sem `node_modules`, a versão instalada fica como "não conferida";
não instale dependências só para completar a tabela.

Rode as verificações que o projeto já tem (`npx astro check` e os scripts
de teste do `package.json`) e registre o resultado. Sem `node_modules`,
não rode nem instale: registre `não rodou: dependências não instaladas`
e siga a adoção. Falha anterior à adoção
fica registrada como anterior, não é corrigida aqui.

## 3. Conferir a versão do Astro

O Astrofy 1.0 trabalha com o Astro instalado no site. A adoção não
autoriza migração de versão principal do Astro. Se a pessoa quiser
atualizar, isso vira uma tarefa própria depois do setup.

## 4. Acrescentar sem sobrescrever

1. Escreva o `astrofy.toml` com [astrofy-toml.md](astrofy-toml.md), usando
   o que foi anotado no passo 2 (domínio, idiomas, barra final,
   hospedagem).
2. Crie as pastas que faltam com [estrutura.md](estrutura.md). Se um
   caminho padrão já é usado para outra coisa (por exemplo, `src/content/pages/`
   com Markdown), escolha outro caminho em `[paths]` em vez de mover o
   que existe, e registre.
3. `DESIGN.md`: se o site já tem um guia de design, não o substitua. Copie
   o modelo de `assets/DESIGN.md` só quando não houver nenhum, e indique a
   `astrofy-design` para descrever o que o site já faz.
4. `brand/`: crie a pasta vazia com um `README.md` curto; a `astrofy-brand`
   preenche depois.

## 5. Conferir que nada mudou

Compare o `git status` com o do passo 2. Só devem aparecer arquivos novos
(`astrofy.toml`, pastas e `.gitignore`). Página, componente, estilo ou
dependência alterados indicam erro: desfaça essa parte.

## 6. Contar o que falta migrar

Liste as rotas de `src/pages/` que não têm PAGESPEC. Elas entram no relato
como "páginas a migrar na primeira tarefa". A migração de cada uma acontece
pela `astrofy-pages` quando uma SITEPEC tocar a rota.
