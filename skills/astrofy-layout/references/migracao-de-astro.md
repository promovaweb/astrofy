# Página `.astro` feita à mão que vira layout

O construtor serve a todas as páginas, inclusive as escritas à mão. Uma
página `.astro` é convertida em `<rota>.layout.json` e conteúdo na primeira
tarefa que mexe nela, com captura antes e depois para provar que nada
mudou. A PAGESPEC registra `migration.status: "in-progress"` e
`legacySource` (da `astrofy-pages`).

## Roteiro

1. **Capturar antes.** Com o Studio, pela ficha da página. Sem ele, com o
   `astro dev` em 390, 820 e 1440 px, mais o modo escuro se o site tem.
   Guarde as imagens fora do Git e cite o caminho no relato.
2. **Ler a página por seções.** Para cada região de primeiro nível: o
   papel (vira `sectionType`), a tag (vira `htmlTag`), a grade (vira
   `layout.kind` e colunas por aparelho) e os componentes usados.
3. **Separar texto de estrutura.** Todo texto, link e mídia vai para o
   conteúdo da rota, por idioma (`astrofy-content`), ou para a biblioteca
   compartilhada quando já se repete em outra página. Nada de texto no
   layout.
4. **Mapear componentes para widgets.** Componente que já tem registro
   entra como widget. Componente sem registro vai para `astrofy-widgets`,
   que cria o `.widget.json` antes da conversão. Trecho de HTML solto sem
   componente vira container com widgets de fábrica (`heading`, `text`,
   `button`, `image`, listas).
5. **Traduzir classes em estilo.** Classes do Tailwind viram campos de
   estilo por aparelho: `md:grid-cols-2` vira `columns: 2` no `tablet`,
   `py-24` vira `padding` com `--spacing-24`. O que não cabe nos campos
   fechados fica dentro do componente do widget, não no layout.
6. **Traduzir scripts e animações** para a aba Movimento quando houver
   efeito equivalente; o resto permanece no componente.
7. **Montar e conferir.** Grave o layout, valide o schema e rode a
   conferência cruzada ([conferencia-cruzada.md](conferencia-cruzada.md)).
8. **Capturar depois e comparar** nas mesmas larguras. Diferença visível
   volta para o passo 5 ou 6. Só com as capturas iguais (ou a diferença
   aprovada pela pessoa) a rota passa a ser servida pelo layout e o
   `.astro` antigo sai, na mesma tarefa.
9. **Atualizar a spec.** `migration.status: "done"` pela `astrofy-pages`,
   com a SITEPEC citando as capturas.

## Cuidados que vieram das seções feitas à mão

- Uma responsabilidade por seção. Seção que faz duas coisas vira dois
  containers com `sectionType` próprios.
- Hierarquia de títulos da página preservada: o `h1` continua único e cada
  seção abre no nível certo.
- Ids e âncoras publicados (`#planos`, `#faq`) preservados em `htmlId`;
  link externo pode apontar para eles.
- Duas instâncias do mesmo bloco na página não repetem ids de HTML nem
  dividem listeners: confira o HTML gerado.
- Lista vazia prevista renderiza o estado vazio; dado obrigatório ausente é
  erro de conteúdo, não seção escondida.
