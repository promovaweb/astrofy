# Registrar os componentes que o site já tem

Roteiro para um site que chega ao Astrofy 1.0 com componentes próprios e
nenhum `.widget.json`. O objetivo é que toda página possa ser aberta no
construtor sem cair em componente sem registro.

## 1. Levantar

```bash
find src/components -name '*.astro' -o -name '*.tsx' -o -name '*.jsx' | sort
find src -name '*.widget.json' | sort
```

Monte uma tabela com cada componente: caminho, quantas páginas o usam (busca
pelo nome do import), se tem estado no navegador, se já tem registro.

## 2. Separar

| Componente | Destino |
| --- | --- |
| usado como bloco ou elemento numa página | vira widget do site |
| equivalente a um widget de fábrica (título, texto, botão, imagem, listas) | não registra; a página passa a usar o de fábrica na conversão |
| peça interna de outro componente (ícone, wrapper) | não registra |
| layout de base (`BaseLayout`, `<head>`) | não registra; continua no código |
| cabeçalho, rodapé, menu | vira widget (logo, menu) e o conjunto vira template `header` ou `footer` |
| seção inteira repetida em várias páginas | vira widget com `suggestedSectionType`, ou template `block` se for composição de widgets |

Mostre a tabela à pessoa antes de escrever: a lista decide o tamanho da
tarefa.

## 3. Registrar em ordem

Comece pelos componentes das páginas que a SITEPEC ativa vai converter;
o resto entra quando a página dele for tocada. Para cada um, siga
[componente-para-widget.md](componente-para-widget.md) e grave o registro
ao lado. Ids em kebab-case pelo papel (`price-card`, `team-grid`), sem
prefixo do site.

## 4. Conferir

- todos os registros válidos pelo schema;
- conferência cruzada sem problemas nos registros
  (`../../astrofy-layout/scripts/conferir-layout.mjs` sem layouts ainda
  confere os registros e templates);
- `astro check` sem erro depois dos ajustes nos componentes;
- com o Studio, o catálogo abre todos os exemplos.

## Versões

O layout grava a versão do registro com que o nó foi feito. A conferência
compara:

| Layout pede | Registro tem | Resultado |
| --- | --- | --- |
| `1.2.0` | `1.4.1` | compatível (mesma maior, registro mais novo) |
| `1.2.0` | `2.0.0` | incompatível: atualizar os layouts |
| `0.3.0` | `0.4.0` | incompatível: na série 0, a menor também quebra |

| Mudança no registro | Versão |
| --- | --- |
| prop removida, renomeada ou com tipo trocado; opção removida de `keyword` | maior |
| prop nova opcional, opção nova, exemplo novo | menor |
| rótulo, ajuda, descrição, nota | correção |

Ao subir a versão maior, liste os layouts e templates que usam o widget e
atualize cada nó pela `astrofy-layout` na mesma tarefa.

## Origem

- `site`: componente do próprio site, em `src/`.
- `builtin`: widget de fábrica do starter; não edite o registro dele no
  site. Precisa de outra coisa: crie um widget do site com outro id.
- `kit`: widget de um kit instalado, com `kitId`; mesma regra do de
  fábrica.
