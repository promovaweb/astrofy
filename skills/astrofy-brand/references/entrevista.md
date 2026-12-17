# Entrevista de marca e importação de ativos

Antes de fazer qualquer pergunta, leia tudo o que já existe no projeto:
`astrofy.toml`, `brand/`, `copy/`, páginas já publicadas, CSS do tema e
qualquer arquivo de marca que a pessoa entregou. Só pergunte o que não
estiver respondido.

## Formato da entrevista

Siga a regra de uma pergunta por vez:

1. Faça **uma pergunta por mensagem**.
2. Ofereça **três opções descritas**, materialmente diferentes, com a
   **recomendada primeiro** e o motivo curto da recomendação.
3. Deixe explícito que a pessoa pode responder livremente fora das três
   opções.
4. **Grave a resposta confirmada** no arquivo correspondente de `brand/` ou
   `copy/` antes de avançar para a próxima pergunta.

## Ordem dos blocos

Pule os blocos que o projeto já responde com clareza:

| Bloco | O que fecha | Arquivo gravado |
| --- | --- | --- |
| 1. Negócio e público | O que a empresa faz, quem atende (por situação) e contra qual alternativa compete | `brand/estrategia.md` |
| 2. Diferença e provas | Promessa central e provas verificáveis disponíveis hoje | `brand/estrategia.md` |
| 3. Voz e tom | Pessoa gramatical, formalidade e pares de atributos da voz | `brand/voz.md` |
| 4. Termos | Grafias fixas, palavras preferidas e termos proibidos no site | `brand/termos.md` |
| 5. Direção visual e cor base | Clima visual, cor base da marca (com origem) e harmonia cromática | `brand/identidade.md` |
| 6. Logo e tipografia | Arquivos do logo, variantes light/dark e famílias tipográficas licenciadas | `brand/identidade.md`, `brand/logo/`, `brand/fontes/` |
| 7. Oferta (quando pedido) | Fatos da oferta: entrega, preço, condição, prazo, garantia e limites | `copy/ofertas/<slug>.md` |

## Exemplo de pergunta

> **Bloco 3: Voz da marca**
>
> Pelas páginas já publicadas, o site conversa direto com quem compra, sem
> jargão pesado. Como a marca deve soar no site inteiro?
>
> 1. **(Recomendada) Direta e prática:** fala com "você", frases curtas,
>    explica o resultado antes do recurso, sem humor forçado. Mantém
>    continuidade com o conteúdo atual.
> 2. **Técnica e sóbria:** foco em método, números e especificações, tom
>    calmo e preciso, ideal para compradores técnicos.
> 3. **Próxima e conversacional:** mais leve, usa exemplos do dia a dia e
>    perguntas abertas para conduzir a leitura.
>
> Pode escolher uma das três ou descrever com suas palavras como a marca
> fala.

## Importação de marca existente ou exportação Brandfy

Quando a pessoa entrega uma pasta de marca já pronta (como uma exportação
do Brandfy ou um manual da agência):

1. **Inspecione a exportação real** antes de mapear campos. Nunca presuma o
   nome ou a estrutura dos arquivos sem ler.
2. **Registre a origem** de cada ativo e valor (arquivo fornecido,
   exportação, ou estimativa visual a partir de imagem). Distinga sempre
   valor fornecido de aproximação visual.
3. **Compare com alterações locais.** Se `brand/` já existe no site:
   - liste campo por campo o que difere entre a exportação recebida, a
     importação anterior e o ajuste local;
   - **preserve o ajuste local** até a pessoa escolher qual valor fica;
   - registre a escolha no relato.
4. **Filtre o escopo do site.** Traga estratégia, voz, termos, paleta de
   base, tipografia web, logo e aplicações web. Deixe de fora peças de
   canais externos (redes sociais, impressos, embalagens).
5. **Marque o que faltar como pendência.** Um caminho de logo ausente ou
   uma fonte sem licença confirmada aparece explicitamente como pendência,
   nunca como item resolvido.
