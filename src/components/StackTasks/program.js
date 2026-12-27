// Roteiro da pilha de tarefas do funcionário: empilha A, B e C de verdade e desempilha uma por vez.

export const TASKS = [
  ['A', 'trocar pneu do carro'],
  ['B', 'retirar pneu velho'],
  ['C', 'buscar ferramentas'],
];

export const ADDRESSES = ['0xFFF8', '0xFFF4', '0xFFF0'];

export const PHASES = [
  ['start', 'início'],
  ['push', 'empilhar'],
  ['pop', 'concluir'],
  ['end', 'fim'],
];

// Passo em que as três folhas estão na pilha. É onde a escolha do leitor faz diferença.
export const FULL_STEP = TASKS.length;

const PUSH = {
  A: 'Ele anota a tarefa A em uma folha e a coloca na pilha. É a única folha, então ela é o topo.',
  B: 'Para trocar o pneu, antes é preciso retirar o velho. A tarefa A fica parada, e a tarefa B vai para o topo.',
  C: 'Para retirar o pneu, faltam as ferramentas. A tarefa B também fica parada, e a tarefa C é o novo topo.',
};

const BLOCKED = {
  A: 'E se ele tentasse concluir a tarefa A agora? Não dá, o pneu velho ainda está no carro. A folha dela está embaixo das outras.',
  B: 'E se ele tentasse concluir a tarefa B agora? Não dá, ele ainda não tem as ferramentas. A folha da tarefa C está por cima.',
};

const POP = {
  C: 'A tarefa C não depende de mais nada. Ele busca as ferramentas, tira a folha, e o topo volta a ser a tarefa B.',
  B: 'Com as ferramentas na mão, ele retira o pneu velho. A folha sai, e o topo volta a ser a tarefa A.',
  A: 'Não há mais nada por cima da tarefa A. Ele troca o pneu, tira a última folha, e a pilha fica vazia.',
};

/*
 * used:  quantas folhas estão na pilha, e a seta aponta para a última (0 é a pilha vazia)
 * cells: o que está em cada espaço, {name, value}
 * notes: a situação de cada tarefa. Sem nota, o funcionário ainda não sabe que ela existe.
 */
export function buildFrames(first) {
  const stack = [];
  const done = [];
  const snapshot = () => ({
    used: stack.length,
    cells: stack.map((value) => ({name: 'tarefa', value})),
    notes: TASKS.map(([task]) => {
      if (done.includes(task)) return 'concluída';
      if (!stack.includes(task)) return null;
      return stack.at(-1) === task ? 'em andamento' : 'parada';
    }),
  });

  const frames = [{
    ...snapshot(),
    phase: 'start',
    line: null,
    active: [],
    stages: [],
    caption: 'A pilha está vazia e o funcionário vai começar a trocar o pneu. Avance para acompanhar.',
  }];

  for (const [line, [task]] of TASKS.entries()) {
    const before = snapshot();
    stack.push(task);
    const after = snapshot();
    frames.push({
      ...after,
      phase: 'push',
      line,
      active: ['pointer', line],
      caption: PUSH[task],
      // A folha viaja com a pilha ainda como estava. Só a lista já mostra a tarefa nova.
      stages: [{trips: [{line, slot: line, value: task}], view: {...before, notes: after.notes}, active: []}],
    });
  }

  if (first !== stack.at(-1)) {
    const slot = stack.indexOf(first);
    frames.push({...snapshot(), phase: 'pop', line: slot, active: [slot], caption: BLOCKED[first], stages: []});
  }

  while (stack.length > 0) {
    const before = snapshot();
    const slot = stack.length - 1;
    const task = stack.pop();
    done.push(task);
    const after = snapshot();
    frames.push({
      ...after,
      phase: 'pop',
      line: slot,
      active: ['pointer'],
      caption: POP[task],
      stages: [{trips: [{line: slot, slot, value: task, back: true}], view: {...before, cells: after.cells}, active: []}],
    });
  }

  const order = (tasks) => `${tasks.slice(0, -1).join(', ')} e ${tasks.at(-1)}`;
  frames.push({
    ...snapshot(),
    phase: 'end',
    line: null,
    active: [],
    stages: [],
    caption: `As folhas entraram na ordem ${order(TASKS.map(([task]) => task))} e saíram na ordem ${order(done)}. A seta e os números ao lado delas serão explicados logo abaixo.`,
  });
  return frames;
}
