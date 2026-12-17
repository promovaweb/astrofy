---
name: astrofy-brand
description: Cria e mantém a base de marca do site em brand/ (estratégia, público, voz, termos permitidos e proibidos, identidade visual, logo e fontes locais) e as bases factuais de oferta em copy/ (copy/ofertas/<slug>.md e copy/institucional.md) no Astrofy 1.0. Conduz entrevista uma pergunta por vez para o que não estiver nos arquivos existentes, registra origem e licença de cada ativo e alimenta astrofy-copy, astrofy-landings, astrofy-design e astrofy-theme. Use para criar, organizar, importar ou atualizar a marca, a voz, os termos ou as bases de oferta de um site Astro com Astrofy.
---

# Astrofy brand

Dona da base de marca em `brand/` e das bases factuais em `copy/` do site.
Centraliza posicionamento, público, voz, termos, identidade visual, logo,
fontes locais e fatos de oferta para que todas as skills do site trabalhem
sobre os mesmos registros confirmados.

## Leitura prévia

Leia só o que a etapa pede:

| Etapa | Referência |
| --- | --- |
| Conferir o Studio (procedimento único) | `../astrofy/references/studio.md` |
| Árvore canônica de `brand/` e `copy/` e ligação com outras skills | [references/estrutura-brand-e-copy.md](references/estrutura-brand-e-copy.md) |
| Entrevista uma pergunta por vez e importação de ativos existentes | [references/entrevista.md](references/entrevista.md) |
| Posicionamento, proposta de valor e público | [references/estrategia-e-publico.md](references/estrategia-e-publico.md) |
| Voz, variações de tom e termos permitidos e proibidos | [references/voz-e-termos.md](references/voz-e-termos.md) |
| Direção visual, cor base, logo, fontes locais e aplicações do site | [references/identidade-logo-e-fontes.md](references/identidade-logo-e-fontes.md) |
| Bases factuais de oferta em `copy/ofertas/<slug>.md` | [references/bases-de-oferta.md](references/bases-de-oferta.md) |

Modelos em `assets/`:
[brand-estrategia.md](assets/brand-estrategia.md),
[brand-voz.md](assets/brand-voz.md),
[brand-termos.md](assets/brand-termos.md),
[brand-identidade.md](assets/brand-identidade.md) e
[copy-oferta.md](assets/copy-oferta.md).

## Regras

1. **Studio conferido antes.** Rode `../astrofy/references/studio.md` antes
   de gravar. Com o Studio, a área Marca lê `brand/` e `astrofy check`
   confere termos proibidos e voz no conteúdo. Sem ele, a skill grava os
   arquivos e registra no relato que a conferência automática ficou fora.
2. **Nomes fixos em `brand/` e `copy/`.** Use sempre os caminhos canônicos
   de [references/estrutura-brand-e-copy.md](references/estrutura-brand-e-copy.md).
   Outras skills leem esses arquivos diretamente.
3. **Uma pergunta por vez.** Leia tudo o que o projeto já tem antes de
   perguntar. Para o que faltar, faça uma pergunta por vez, com três opções
   descritas (a recomendada primeiro) e resposta livre, e grave cada
   resposta no arquivo correspondente antes da próxima pergunta.
4. **Fato com origem.** Preço, garantia, prazo, número, licença de fonte e
   variação de logo precisam de origem registrada. O que não foi confirmado
   fica como pendência, nunca preenchido com texto de amostra.
5. **Preservar o que já foi aprovado.** Ao atualizar ou reimportar uma marca
   (por exemplo, de uma exportação externa), compare campo por campo e
   mantenha ajustes locais até a pessoa escolher qual valor prevalece.
6. **Só o que serve ao site.** Esta skill cobre o que o site usa:
   estratégia, público, voz, termos, identidade, logo, fontes locais,
   aplicações web (cabeçalho, favicon, Open Graph) e bases factuais de
   oferta. Canais fora do site (redes sociais, anúncios, material impresso)
   ficam fora.
7. **Sem CSS de tema nem copy final aqui.** `brand/identidade.md` registra
   a cor base, a harmonia e as famílias escolhidas; o `@theme` do Tailwind 4
   é trabalho da `astrofy-theme`. `copy/ofertas/<slug>.md` registra fatos;
   a redação persuasiva é da `astrofy-copy`.
8. **Licença e privacidade em ativos.** Toda fonte local precisa de licença
   compatível e ser servida pelo próprio site (sem chamada externa que
   exponha visitantes). Toda variação de logo sai do SVG mestre autorizado.

## Passos

### 1. Conferir o Studio e ler o projeto

Siga `../astrofy/references/studio.md`. Leia `astrofy.toml`, os arquivos já
existentes em `brand/` e `copy/`, páginas publicadas e qualquer exportação
de marca fornecida pela pessoa. Liste o que já existe, o que está incompleto
e o que diverge.

### 2. Escolher o escopo do trabalho

Identifique se o pedido trata de:

- montar a base de marca do zero;
- importar ou conciliar uma marca existente;
- atualizar um arquivo específico (`estrategia.md`, `voz.md`, `termos.md`,
  `identidade.md`, `logo/`, `fontes/`);
- criar ou atualizar uma base de oferta em `copy/ofertas/<slug>.md` ou
  `copy/institucional.md`.

### 3. Conduzir a entrevista, uma pergunta por vez

Siga [references/entrevista.md](references/entrevista.md) só para o que
faltar. Grave cada resposta confirmada no arquivo correspondente de `brand/`
ou `copy/` antes de avançar para o próximo ponto.

### 4. Organizar ativos de logo e fontes

Com [references/identidade-logo-e-fontes.md](references/identidade-logo-e-fontes.md):
confira variantes do logo (claro, escuro, monocromático, símbolo, favicons),
registre `brand/logo/manifest.json` e confira licenças e carregamento local
das fontes.

### 5. Conferir coerência e pendências

Revise os arquivos gravados contra estas checagens:

- `brand/estrategia.md` e `brand/voz.md` não se contradizem;
- `brand/termos.md` separa termos preferidos, grafias fixas e termos
  proibidos com exemplos de substituição;
- `brand/identidade.md` informa cor base, harmonia e tipografia suficientes
  para a `astrofy-theme` gerar o tema;
- cada `copy/ofertas/<slug>.md` traz só fatos confirmados, sem preço
  inventado nem divergência silenciosa com `src/content/shared/`.

Com o Studio presente, rode `astrofy check`. Sem ele, registre a conferência
como pendente no relato.

### 6. Encaminhar

Conforme o próximo passo da tarefa:

- `astrofy-theme`: gerar ou ajustar o `@theme` do Tailwind 4 a partir de
  `brand/identidade.md`;
- `astrofy-design`: criar ou atualizar `DESIGN.md` alinhado à identidade;
- `astrofy-landings`: citar `copy/ofertas/<slug>.md` em `offer.source`;
- `astrofy-copy`: escrever a copy na voz de `brand/voz.md` e
  `brand/termos.md`.

## Ligação com outras skills

Esta skill é a dona de `brand/` e `copy/` no site. As demais skills leem
esses arquivos pelos nomes fixados em
[references/estrutura-brand-e-copy.md](references/estrutura-brand-e-copy.md):

- **`astrofy-copy`** lê `brand/estrategia.md` (posicionamento, público e
  provas), `brand/voz.md` (voz, tom e amostras), `brand/termos.md` (termos
  preferidos e proibidos), `copy/institucional.md` e `copy/ofertas/<slug>.md`
  (fatos da oferta). Quando faltar a base de marca ou a oferta, aciona a
  `astrofy-brand`.
- **`astrofy-landings`** lê `copy/ofertas/<slug>.md` para preencher
  `offer.source`, preço, condição e garantia, e lê `brand/estrategia.md`
  para confirmar público e provas. Quando a fonte da oferta ainda não
  existe, chama a `astrofy-brand` para criá-la com fatos confirmados antes
  de fechar a LANDINGSPEC.
- **`astrofy-theme`** lê `brand/identidade.md`, `brand/logo/` e
  `brand/fontes/` para gerar o tema Tailwind 4 pela marca.
- **`astrofy-design`** lê `brand/identidade.md` e `brand/voz.md` para
  traduzir a marca em regras verificáveis no `DESIGN.md`.

## Saída

O relato traz: a linha do Studio, os arquivos criados ou atualizados em
`brand/` e `copy/`, as origens e licenças registradas para logo e fontes,
as divergências encontradas (quando houve atualização ou importação), as
pendências que aguardam confirmação da pessoa, o resultado das conferências
(e a lista "Sem conferir" quando o Studio faltou) e o encaminhamento para a
próxima skill.
