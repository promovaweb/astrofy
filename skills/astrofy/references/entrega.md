# Entrega

Como fechar qualquer trabalho iniciado pela orquestradora.

## Antes de relatar

1. Todo arquivo gravado passou pela validação: `astrofy check` com o
   Studio, ou o validador portátil sem ele.
2. A SITEPEC da tarefa tem a checklist atualizada, `updatedAt` novo e o
   estado certo:
   - `review` quando a entrega espera aprovação;
   - `measuring` quando há bloco `measurement` aguardando a janela;
   - `done` só com `completedAt` e, se houver medição, com o resultado.
3. As conferências cruzadas possíveis sem o Studio foram feitas.
4. Nenhum segredo entrou em arquivo, log ou relato.
5. O `git status` do site mostra só os arquivos esperados.

## O relato

Use [o modelo](../assets/relato-final.md). Ele sempre traz:

- a linha do Studio da conferência inicial;
- a tarefa (caminho e `id`) e o estado final dela;
- as skills chamadas, na ordem;
- os arquivos gravados, com o resultado da validação de cada um;
- a seção "Sem conferir", item por item, quando o Studio faltou ou um
  comando não existia na versão instalada;
- as lacunas de conteúdo, que nunca são preenchidas com texto inventado.

Commit, push e publicação não fazem parte da entrega da skill: acontecem
quando a pessoa pede, pela `astrofy-deploy` ou pelo fluxo de Git do site.
