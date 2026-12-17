# Segurança, fronteiras de execução e operação

A revisão de segurança segue cada dado externo da entrada até o destino final
no HTML, no JavaScript do cliente ou no servidor, garantindo que nenhum segredo
ou código não confiável atravesse a fronteira.

## Tabela entrada, transformação e destino

Antes de aceitar qualquer conteúdo dinâmico ou externo, mapeie o fluxo completo:

| Destino | Regra obrigatória |
| --- | --- |
| Texto no template `.astro` | Confie no escape automático de expressões `{valor}`; nunca monte HTML concatenando strings |
| Atributo de URL (`href`, `src`, `action`) | Valide protocolo permitido (`https:`, `http:`, `mailto:`, `tel:` ou rota relativa segura); recuse `javascript:` e `data:` não autorizados |
| `set:html` | Aceite apenas HTML estático confiável ou saída passada por sanitizador explícito adequado ao contexto |
| Bloco `<script type="application/ld+json">` | Serialize com `JSON.stringify` e substitua `<` por `\u003c` para impedir fechamento prematuro de tag `</script>` |
| MDX | Compile somente arquivos de origem confiável versionados no repositório, com lista fechada de componentes aprovados; nunca compile MDX desconhecido durante inspeção |

Exercite payloads de teste com abertura de tag, quebra de atributo, protocolo
inválido e sequência `</script>` sempre que houver renderização de conteúdo
variável.

## Segredos e fronteira cliente x servidor

- **Separação estrita:** variáveis prefixadas com `PUBLIC_` e valores em
  `astrofy.toml` ou `src/content/events.json` entram no bundle público do
  navegador. Chaves de API, senhas, tokens privados e segredos de webhook nunca
  podem receber prefixo `PUBLIC_` nem aparecer no código enviado ao cliente.
- **Armazenamento no Astrofy 1.0:** chaves de integrações (DataForSEO,
  Composio, PageSpeed, Resend, Turnstile secret e IA) ficam cifradas no D1 da
  suíte, com a chave mestra fora das pastas dos sites na VPS. Nunca grave
  chaves em arquivos do site, `.env` versionado ou relatórios.
- **Conferência no artefato:** após o build, confira que nenhum segredo ou
  caminho sensível vazou para o HTML ou para os scripts de cliente em `dist/`.
- **Inspeção segura:** nunca importe arquivos de configuração executáveis de
  origem não revisada apenas para listar campos.

## Endpoints, Actions, formulários e cache

Quando o site usar rotas sob demanda (`prerender = false`), Astro Actions ou
Worker para caixa de leads:

1. **Autenticação e autorização:** teste chamadas sem sessão e com usuário sem
   permissão para o recurso; recuse acesso indevido com status explícito.
2. **Proteção CSRF:** confirme validação de origem/CSRF em toda mutação
   autenticada por cookie.
3. **Isolamento de cache:** compare respostas privadas entre duas sessões
   diferentes e um visitante anônimo depois de aquecer o cache, garantindo que
   dados de uma sessão nunca vazam para outra.
4. **Proteção de formulários públicos:** combine Cloudflare Turnstile
   (verificando o token no Worker/servidor com a chave secreta) e campo isca,
   além de validar o consentimento LGPD antes de gravar em `leads`.

## Isolamento operacional na VPS (1.0)

Na versão 1.0 do Astrofy Studio, suíte, sites e agentes rodam sob o mesmo
usuário Linux na VPS. Isso significa que um agente trabalhando em um site tem
acesso de leitura aos arquivos de outros sites na mesma máquina. Quando um
cliente exigir isolamento estrito por dados sensíveis ou contrato, documente a
recomendação de dedicar uma VPS separada para esse cliente.

## Limite do relato de segurança

Registre amostras e passos reproduzíveis sem expor credenciais. Nunca declare
auditoria completa de segurança apenas por varredura automática: informe
exatamente o que foi inspecionado e o que ficou fora do escopo.
