# Exemplos e catálogo

O catálogo de componentes do Studio renderiza cada widget pelos exemplos do
registro, com a Container API do Astro, em variantes, estados e aparelhos.
Ilhas React aparecem no mesmo catálogo. "Story" no Astrofy é o exemplo do
registro, e a revisão item a item da `astrofy-design` usa este catálogo.

## Regra

Todo widget tem pelo menos um exemplo. O schema recusa `examples` vazio e o
`astrofy check` acusa widget sem exemplo.

## Forma

```json
{
  "id": "destaque-mobile",
  "name": "Plano em destaque no celular",
  "variant": "featured",
  "state": "default",
  "device": "mobile",
  "props": { "tone": "featured", "featureLimit": 3 },
  "content": { "plan": { "name": "Equipe", "price": "R$ 149" }, "badge": "Mais escolhido" }
}
```

| Campo | Regra |
| --- | --- |
| `id` | slug único dentro do registro |
| `name` | nome no catálogo |
| `variant` | variante demonstrada, quando há variantes |
| `state` | `default`, `hover`, `focus`, `active`, `loading`, `empty`, `error` ou `disabled` |
| `device` | `desktop`, `tablet` ou `mobile` |
| `props` | só props da aba Estilo |
| `content` | valores de demonstração só das props da aba Conteúdo |

## Que exemplos escrever

1. **Um por variante** que a aba Estilo oferece.
2. **Os estados que o componente tem**: foco em todo widget interativo,
   vazio e erro em todo widget que recebe lista ou dado, carregando em ilha
   que busca algo.
3. **Celular** para todo widget que muda de forma em tela pequena.
4. **Texto longo**: um exemplo com nome e itens longos, para ver quebra e
   corte.
5. **Sem a prop opcional**, quando a ausência muda o desenho.

## Conteúdo de demonstração

- Dados plausíveis e neutros (empresa de exemplo, valores redondos), nunca
  dados reais de cliente nem preço real tirado da oferta.
- Imagem com caminho de exemplo e `alt` descritivo.
- Data futura distante para estado aberto e passada para estado encerrado,
  para o exemplo não vencer.

## Conferir

- `props` e `content` de cada exemplo só com nomes das abas certas (a
  conferência cruzada acusa o contrário);
- ids de exemplo únicos;
- com o Studio, o catálogo mostra cada exemplo sem erro; sem ele, registre
  em "Sem conferir" que o catálogo não foi aberto.

## O que veio da documentação de componentes

A página de API em Markdown de cada componente deixa de ser escrita à mão:
o registro é a documentação. Os mesmos cuidados continuam valendo nele:

- cada prop com valor aceito, padrão, obrigatoriedade e efeito (`label`,
  `help`, `default`, `required`);
- exemplo que funciona no código atual: prop removida do componente sai do
  registro e dos exemplos na mesma tarefa;
- caminho real do componente em `component.path`.
