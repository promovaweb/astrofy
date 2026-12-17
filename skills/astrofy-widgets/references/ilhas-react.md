# Ilhas React

O site Astro entrega HTML estático. React entra só no trecho que precisa de
estado ou evento no navegador, como ilha, e o registro do widget declara
isso.

## Quando é ilha

| Precisa de | Caminho |
| --- | --- |
| só mostrar dado | componente `.astro` |
| abrir e fechar, copiar, alternar tema | `.astro` com script pequeno, ou ilha se o site já usa React |
| estado com várias partes, contagem, filtro na tela, formulário com etapas | ilha React |
| visual animado que reage ao ponteiro | CSS da aba Movimento antes; ilha só se o CSS não resolve |

Isole o menor trecho com estado. O cartão inteiro não vira ilha porque um
botão dele abre um painel.

## Registro

```json
"component": {
  "path": "src/components/widgets/Countdown.tsx",
  "runtime": "react-island",
  "hydration": "visible"
},
"capabilities": { "acceptsChildren": false, "loopCard": false, "special": "none", "interactiveIsland": true }
```

| `hydration` | Diretiva | Quando |
| --- | --- | --- |
| `load` | `client:load` | interação imediata no topo da página |
| `idle` | `client:idle` | interação que pode esperar o navegador ficar livre |
| `visible` | `client:visible` | abaixo da dobra; carrega ao aparecer (o mais comum) |
| `media` | `client:media` | só numa faixa de largura, como painel do celular |
| `only` | `client:only` | depende do navegador para renderizar; evite, perde o HTML do servidor |

O renderizador aplica a diretiva; o componente não a escolhe sozinho.

## Regras da ilha

1. **Props serializáveis.** Texto, número, booleano, lista e objeto simples
   (Date, Map e Set também passam). Função, instância de classe e segredo
   nunca.
2. **HTML útil antes de hidratar.** O servidor renderiza o estado inicial
   com o conteúdo (a contagem mostra a data por extenso, a lista mostra os
   itens). `window`, `document` e `localStorage` só depois de montar.
3. **Primeiro render estável.** Nada de hora atual ou número aleatório no
   primeiro render; isso gera diferença entre servidor e cliente.
4. **Movimento reduzido.** A ilha lê `prefers-reduced-motion` e troca a
   animação pelo estado final.
5. **Teclado e leitor de tela.** Controle com nome acessível, foco visível,
   região viva para mudanças que a pessoa precisa saber.
6. **Uma ilha por vez.** Ao mudar uma ilha, compare HTML inicial,
   hidratação e navegação entre rotas antes de mexer na próxima.
7. **Integração do React** declarada em `astro.config` e no `package.json`
   do site; sem ela, o build falha. Confira a versão instalada antes de
   seguir a documentação online.

## Conferir

- `astro check` sem erro de tipo;
- console do navegador limpo na prévia do `astro dev`, sem aviso de
  hidratação;
- a interação funciona depois de hidratar (o contador conta, o painel
  abre);
- sem JavaScript, o HTML do servidor ainda mostra o conteúdo;
- o exemplo do registro renderiza no catálogo pela Container API.
