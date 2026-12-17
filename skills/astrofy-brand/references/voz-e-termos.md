# Voz, tom e termos

A voz é constante: é o jeito reconhecível de a marca falar. O tom varia
conforme a situação da página (venda, erro de formulário, documentação,
suporte, cobrança). Uma voz que só funciona no topo da home não governa o
site.

## `brand/voz.md`

### 1. Atributos em pares explicados

Evite listas de adjetivos soltos ("moderna, humana, inovadora"). Defina de
três a quatro atributos em pares que mostram o limite de cada traço:

| Atributo | Na prática | O que não vira |
| --- | --- | --- |
| Próxima, sem infantilizar | Conversa direta com "você", exemplos reais do cotidiano | Gírias forçadas ou excesso de exclamação |
| Técnica, sem ser fria | Usa o termo exato e explica a consequência prática | Parede de jargão sem dizer o que muda para quem lê |
| Direta, sem apressar | Frases curtas na ordem direta, verbo de ação claro | Pressão artificial ou frase telegráfica que omite informação |

### 2. Regras de redação

Registre de forma objetiva:

- **Pessoa gramatical:** como a marca fala de si ("nós", nome da marca, ou
  primeira pessoa do fundador) e como chama quem lê ("você", "sua equipe").
- **Grau de formalidade:** contrações, uso de imperativo em botões,
  tratamento em mensagens de erro e confirmação.
- **Ritmo e pontuação:** tamanho médio de parágrafo, uso de listas,
  postura sobre humor ou ironia.
- **Formatação:** padrão de datas, números, moeda, siglas e nomes de
  recursos.

### 3. Amostras aprovadas e contraexemplos

Inclua ao menos um par "Como escrevemos / Como não escrevemos" para quatro
situações do site:

1. **Topo de página ou chamada principal** (apresentação de valor);
2. **Botão e microcopy** (ação e texto de apoio próximo ao CTA);
3. **Erro ou estado vazio** (formulário rejeitado, busca sem resultado);
4. **Situação sensível** (recusa, limite do plano, cancelamento, cobrança).

Quando o site já tem boas páginas publicadas, extraia amostras reais delas
em vez de inventar frases novas.

## `brand/termos.md`

Este arquivo é a referência objetiva lida pela `astrofy-copy`, pela
`astrofy-content` e pelo `astrofy check`. Organize em três tabelas curtas:

### 1. Termos preferidos e grafias fixas

| Use | Em vez de | Observação |
| --- | --- | --- |
| nome oficial da marca ou produto | variações, abreviações ou capitalização errada | onde aplicar |

### 2. Termos proibidos

Palavras, clichês ou promessas que nunca entram no site, cada um com o
motivo e a alternativa concreta:

| Proibido | Por quê | Substitua por |
| --- | --- | --- |
| jargão vazio ou promessa exagerada | enfraquece a credibilidade ou fere a lei | fato verificável ou descrição direta |

### 3. Termos técnicos preservados

Termos em inglês ou próprios do ecossistema do cliente que não devem ser
traduzidos à força (por exemplo, nomes de protocolos, formatos ou
ferramentas), mantendo consistência entre páginas e idiomas.

## Conferência com e sem o Studio

- **Com o Studio:** `astrofy check` lê `brand/termos.md` e acusa termos
  proibidos no conteúdo JSON das páginas e landings.
- **Sem o Studio:** a `astrofy-copy` (na passada anti-slop) e a
  `astrofy-content` (na revisão editorial) conferem manualmente o conteúdo
  contra `brand/termos.md` e `brand/voz.md`, e o relato anota que a
  verificação automática do Studio ficou fora.
