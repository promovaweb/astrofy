# Roteiro de PAGESPEC: Sobre

Use para apresentar empresa, organização, projeto ou equipe
(`pageType: "standard"`, rotas como `/sobre/` ou `/empresa/`). Separe
história confirmada, posicionamento atual e material opcional.

## Perguntas próprias de Sobre

Pergunte uma coisa por vez, só para o que `brand/` e o projeto não
respondem:

1. **Entidade e atuação:** nome oficial, nome público, localização, o que a
   organização faz hoje e para quem.
2. **História e marcos:** datas, fatos verificáveis e fontes disponíveis
   para cada marco que a pessoa quer publicar.
3. **Pessoas:** nomes, papéis atuais, biografias separando papel atual de
   experiência anterior, fotos autorizadas e links públicos.
4. **Princípios e método:** como a equipe trabalha na prática e quais
   números ou credenciais têm fonte publicada.
5. **Próximo destino:** para onde o visitante deve ir após a leitura
   (produto, serviço, preços, carreiras, imprensa ou contato).
6. **Limites de publicação:** o que não pode ser citado ou atribuído à
   organização sem aprovação.

## Três arquiteturas de `expectedSections`

Apresente as três opções (recomendada primeiro) e grave a escolhida em
`expectedSections`:

1. **Atuação atual (recomendada quando o foco é o trabalho de hoje):**
   `hero`, `content` (o que faz e para quem), `features` (método e
   princípios), `author` (pessoas e liderança), `stats` (opcional) e `cta`.
2. **História documentada (quando há datas e marcos verificáveis):**
   `hero`, `content` (linha do tempo e marcos), `features` (atuação atual),
   `author` (equipe) e `cta`.
3. **Pessoas e especialidade (quando a relação pessoal sustenta a
   contratação):**
   `hero`, `author` (equipe e especialidades), `features` (forma de
   trabalho), `testimonials` ou `logos` (casos autorizados) e `cta`.

## Mapeamento na PAGESPEC

- `content.sharedRefs`: perfis de autores ou lideranças em
  `src/content/shared/`.
- `seo.<idioma>.structuredDataTypes`: `AboutPage`, `Organization` ou
  `Person` (apenas os tipos sustentados pelos dados visíveis na página).
- `seo.<idioma>.internalLinks`: destino principal como `outbound` (por
  exemplo `/contato/`, `/servicos/` ou `/precos/`).
- `notes`: separe fatos confirmados com fonte, autorizações de fotos e
  biografias, restrições editoriais e pendências para `astrofy-content`.

## Regras de prontidão

- Nunca invente origem, tempo de mercado, número de clientes ou credencial.
- Fotos de pessoas exigem origem, permissão de uso e texto alternativo
  previsto (sinalize `astrofy-images`).
- Linha do tempo e blocos institucionais não exigem JavaScript extra no
  layout (`astrofy-layout`).
