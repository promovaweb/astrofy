# Orçamento por página

O orçamento é o teto que uma página publicada não deve passar. Ele separa
"a nota caiu" de "a página ficou lenta para quem visita".

## Orçamento padrão

Os limites de Core Web Vitals considerados bons, medidos no celular:

| Métrica | Fonte | Limite |
| --- | --- | --- |
| LCP | laboratório e campo (p75) | 2,5 s |
| CLS | laboratório e campo (p75) | 0,1 |
| INP | campo (p75) | 200 ms |
| TBT | laboratório | 200 ms |

E o peso transferido na primeira carga, por tipo de página:

| Tipo de página | JavaScript | Imagens na primeira dobra | Peso total |
| --- | --- | --- | --- |
| Home e página institucional | até 100 KB | até 250 KB | até 1 MB |
| Landing de campanha | até 80 KB | até 250 KB | até 900 KB |
| Artigo e documento de coleção | até 60 KB | até 200 KB | até 800 KB |
| Página com ferramenta interativa (ilha grande) | até 250 KB | até 200 KB | até 1,5 MB |

Pesos são comprimidos (gzip ou Brotli), como aparecem na aba de rede. O peso
de cada imagem já tem teto próprio no `maxBytes` do perfil, com a
`astrofy-images`.

## Onde o orçamento fica

- **Padrão do site:** as tabelas acima valem sem registro.
- **Ajuste do site inteiro:** uma regra na seção de desempenho do
  `DESIGN.md` (por exemplo `perf-01: landing até 60 KB de JavaScript`), com
  id que as specs podem citar, pela `astrofy-design`.
- **Exceção de uma página:** nota em `notes` da PAGESPEC ou da LANDINGSPEC
  com o limite e o motivo (por exemplo, simulador em ilha React).

Na linha de comando, passe o orçamento da página ao script:
`--orcamento lcp=2500,cls=0.1,tbt=150,inp=200`.

## Quando estourar

1. Confirme com três amostras e nas duas estratégias quando o site mede as
   duas.
2. Veja se o estouro veio do deploy (compare com a medição anterior) ou já
   existia.
3. Abra o plano de correções (veja [plano-e-registro.md](plano-e-registro.md)).
   Estouro antigo sem queda nova entra como tarefa de prioridade normal;
   queda nova com o deploy entra como prioridade alta.

O orçamento orienta tarefa e alerta. Ele não trava merge nem publicação.
