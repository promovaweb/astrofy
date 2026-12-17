# Revisão editorial

Revisão do texto visível de uma rota: linguagem, voz, fatos e sinais de texto
genérico. Vale para conteúdo escrito pela `astrofy-copy`, pela pessoa ou
migrado de `.astro`.

## Dois modos

| Modo | Quando | O que entrega |
| --- | --- | --- |
| Auditoria | a pessoa pergunta se o texto está bom, genérico ou com cara de IA, ou pede avaliação | achados com trecho, padrão, efeito e ação; nenhum arquivo alterado |
| Edição | a pessoa pede correção ou reescrita | a menor mudança que resolve, com a lista do que mudou e do que ficou pendente |

Pedido ambíguo começa pela auditoria. Não modifique a rota sem dizer.

## O que ler antes

- O conteúdo inteiro da rota, no idioma revisado, e a spec (objetivo,
  argumento, consultas-alvo).
- `brand/`: voz, termos fixos, termos proibidos e amostras aprovadas.
- As fontes dos fatos: `copy/`, itens compartilhados, a pessoa.
- O layout, para saber onde cada chave aparece (título, botão, mensagem de
  erro, `alt`).

## Passes

1. **Termos.** Termos proibidos de `brand/`, nomes de produto e grafias do
   glossário, em todo o texto: `title`, `description`, títulos, botões,
   `alt`, mensagens de formulário.
2. **Fatos.** Cada número, preço, data, nome, depoimento, prazo e promessa
   tem fonte. Divergência entre fontes é mostrada, não escolhida.
3. **Estrutura.** Leia a página como conjunto: aberturas que anunciam o
   assunto em vez de apresentá-lo, transições que só ocupam espaço,
   encerramentos otimistas sem informação nova, a mesma cadência em todas
   as seções, benefício sem mecanismo.
4. **Voz.** Compare com as amostras aprovadas: vocabulário, formalidade,
   pessoa, ritmo e pontuação.
5. **Linguagem.** Ortografia, concordância, regência, crase, pontuação,
   números, datas e moeda no padrão do idioma.
6. **Interface.** Rótulos, mensagens de erro e sucesso, `alt` e nomes de
   link coerentes com o que acontece. Mensagem de sucesso descreve o estado
   confirmado, não o esperado.

## Sinais de texto genérico

São perguntas, não uma lista de palavras proibidas. Um sinal isolado não
prova nada; o padrão aparece em dois lugares ou mais.

- Vocabulário amplo de transformação sem a função real do produto.
- Superlativo, autoridade vaga, número ou depoimento sem fonte.
- Trincas repetidas, contrastes prontos, frases curtas em série, máximas.
- Sinônimos trocados só para variar, abstrações que "pensam" ou "escolhem".
- Voz passiva escondendo quem faz, negrito e caixa alta em excesso, emojis
  decorativos, qualificadores empilhados.
- Frase que sai sem mudar a informação nem a ação esperada.
- Frase que serviria para qualquer empresa.

Preserve o que é da voz: humor, apartes, detalhe incomum confirmado, uma
escolha de pontuação proposital. Em dúvida sobre uma marca forte da voz,
mostre o trecho e pergunte antes de apagar.

## Como corrigir

1. Resuma a função do trecho. Se ele só anuncia, elogia ou repete, corte.
2. Para cada benefício, ache a ação do produto e o efeito confirmado. Sem
   isso na fonte, marque a lacuna.
3. Reorganize pelo raciocínio, sem forçar toda seção a abrir com tese, seguir
   com três benefícios e fechar com chamada.
4. Imite os traços das amostras aprovadas sem copiar frases.
5. Leia em voz alta e varie a construção só onde o raciocínio pede.
6. Não invente nome, número, data, depoimento, recurso ou resultado para a
   frase ficar mais específica.

## O que não muda numa correção de texto

- `href`, nome de evento, ids, chaves do JSON, `key` de imagem.
- Citação literal, nome próprio, código, comando, nome de API.
- Oferta, preço e promessa sem confirmação da fonte.
- Âncora de título usada por links: confira os consumidores antes de mudar.

## Relatório de auditoria

```markdown
# Revisão editorial: <rota> (<idioma>)

- Modo: auditoria
- Fontes: <brand/, copy/, itens compartilhados>

| Id | Passe | Chave e trecho | Padrão ou fonte | Efeito | Ação |
| --- | --- | --- | --- | --- | --- |
| R01 | fatos | `hero.text`: "milhares de alunos" | sem fonte em copy/ | promessa sem lastro | pedir o número com data ou retirar |

Preservado: <trechos que funcionam no contexto>
Pendências de fato: <lista>
```

Na edição, o relato lista as chaves alteradas, o antes e o depois de cada
uma e as pendências. Texto editado em rota publicada volta para revisão
(ver [status-e-aprovacao.md](status-e-aprovacao.md)).
