// Roteiro da pilha de variáveis: executa as linhas do capítulo em uma pilha de verdade, com três
// espaços de 4 bytes, e gera um quadro para cada mudança.

const VARIABLES = [
  ['pontos', 27],
  ['ano', 2026],
  ['idade', 25],
  ['nota', 10],
];

const INT_BYTES = 4;
const BASE = 0x000c; // logo depois do último espaço: é para onde o ponteiro aponta com a pilha vazia

const hex = (address) => `0x${address.toString(16).toUpperCase().padStart(4, '0')}`;

// Do primeiro espaço usado ao último, com os endereços diminuindo
export const ADDRESSES = [];
for (let address = BASE - INT_BYTES; address >= 0; address -= INT_BYTES) ADDRESSES.push(hex(address));

export const COUNTS = [2, 3, 4];

export const getCode = (count) => VARIABLES.slice(0, count).map(([name, value]) => `int ${name} = ${value};`);

export const getPhases = (count) => [
  ['start', 'início'],
  ...VARIABLES.slice(0, count).map(([name]) => [name, name]),
  ...(count > ADDRESSES.length ? [] : [['end', 'fim']]),
];

function growCaption(name, slot) {
  const address = ADDRESSES[slot];
  if (slot === 0) return `A variável ${name} precisa de espaço. O ponteiro de pilha passa a apontar para ${address}, que agora é o topo.`;
  if (slot === 1) {
    return `Agora é a vez de ${name}. Um int ocupa 4 bytes, então o ponteiro vai de ${ADDRESSES[0]} para ${address}. A pilha cresceu e o endereço diminuiu.`;
  }
  return `Mais uma variável, mais 4 bytes. O topo agora é ${address}, o último espaço desta pilha.`;
}

function storeCaption(name, value, slot, previous) {
  const address = ADDRESSES[slot];
  if (slot === 0) return `O valor ${value} é guardado em ${address}. É ali que mora a variável ${name}.`;
  if (slot === 1) return `O valor ${value} é guardado no novo topo, em ${address}. O ${previous} continua no lugar dele, logo abaixo.`;
  return `O valor ${value} é guardado em ${address}. A pilha está cheia.`;
}

/*
 * used:  quantos espaços estão reservados, e o ponteiro aponta para o último deles (0 é a pilha vazia)
 * cells: o que está escrito em cada espaço, {name, value}
 */
export function buildFrames(count) {
  let state = {
    phase: 'start',
    line: null,
    used: 0,
    cells: [],
    overflow: false,
    active: [],
    stages: [],
    caption: 'A pilha está vazia. Para ficar fácil de ver, vamos reservar o espaço de uma variável por vez.',
  };
  const frames = [state];
  const push = (changes) => {
    state = {...state, stages: [], ...changes};
    frames.push(state);
  };

  for (const [line, [name, value]] of VARIABLES.slice(0, count).entries()) {
    if (line === ADDRESSES.length) {
      push({
        phase: name,
        line,
        overflow: true,
        active: ['pointer'],
        caption: `Não há mais espaço para ${name}. Isso é um stack overflow, e o programa é interrompido. Uma pilha real é maior, mas também tem limite.`,
      });
      return frames;
    }

    push({phase: name, line, used: line + 1, active: ['pointer', line], caption: growCaption(name, line)});
    push({
      cells: [...state.cells, {name, value}],
      active: [line],
      caption: storeCaption(name, value, line, state.cells.at(-1)?.value),
      stages: [{trips: [{line, slot: line, value: String(value)}], active: [line]}],
    });
  }

  push({
    phase: 'end',
    line: null,
    used: 0,
    active: ['pointer'],
    caption: 'O trecho terminou e o ponteiro volta para a base. Ninguém apaga os valores antigos, mas o espaço deles está livre para ser usado de novo.',
  });
  return frames;
}
