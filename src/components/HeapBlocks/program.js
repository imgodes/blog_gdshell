// Roteiro da heap: executa os malloc e o free em um alocador de verdade, bem simples, que usa o
// primeiro espaço livre onde o pedido cabe.

const BASE = 0x4000;
export const HEAP_SIZE = 0x380; // 896 bytes, só o bastante para as duas histórias
export const NAMES = ['a', 'b', 'c'];

const hex = (address) => `0x${address.toString(16).toUpperCase()}`;

const program = (release) => [
  {name: 'a', size: 256},
  {name: 'b', size: 128},
  {name: 'c', size: 256},
  ...(release ? [{name: 'b', free: true}] : []),
  {name: 'b', size: 128, again: true},
];

export const getCode = (release) =>
  program(release).map(({name, size, free}) => (free ? `free(${name});` : `${name} = malloc(${size});`));

export const PHASES = [
  ['start', 'início'],
  ['alloc', 'reservar'],
  ['free', 'liberar'],
  ['again', 'reservar de novo'],
  ['end', 'fim'],
];

// Passo em que os três primeiros blocos estão prontos. É onde a escolha do leitor faz diferença.
export const READY_STEP = 3;

function reserve(blocks, size) {
  const used = blocks.filter((block) => !block.free);
  let offset = 0;
  while (used.some((block) => offset < block.offset + block.size && block.offset < offset + size)) {
    offset = Math.min(...used.map((block) => block.offset + block.size).filter((end) => end > offset));
  }
  return offset;
}

const CAPTIONS = {
  a: (address) => `O malloc reserva 256 bytes na heap e devolve o endereço do primeiro, ${address}. É ele que fica guardado em a.`,
  b: () => 'Mais um pedido, agora de 128 bytes. O bloco novo vem logo depois do anterior, e b guarda o endereço dele.',
  c: () => 'O terceiro bloco também encontra espaço. As variáveis ficam na stack, e os blocos, na heap.',
};

/*
 * blocks:   o que há na heap, {offset, size, address, free, lost}
 * pointers: endereço guardado em cada variável, ou null. stale marca as que guardam um endereço que não vale mais
 */
export function buildFrames(release) {
  let blocks = [];
  let pointers = {a: null, b: null, c: null};
  let stale = [];
  const snapshot = () => ({blocks, pointers, stale});

  const frames = [{
    ...snapshot(),
    phase: 'start',
    line: null,
    active: [],
    stages: [],
    caption: 'A heap está vazia, e as três variáveis ainda não guardam nenhum endereço. Avance para começar.',
  }];

  for (const [line, {name, size, free, again}] of program(release).entries()) {
    if (free) {
      blocks = blocks.map((block) => (block.address === pointers[name] ? {...block, free: true} : block));
      stale = [name];
      frames.push({
        ...snapshot(),
        phase: 'free',
        line,
        active: [pointers[name]],
        stages: [],
        caption: `O free devolve o bloco do meio, o que uma pilha não deixaria fazer. O ${name} ainda guarda o endereço, mas ele não vale mais.`,
      });
      continue;
    }

    const before = pointers[name];
    const offset = reserve(blocks, size);
    const address = hex(BASE + offset);
    const block = {offset, size, address};
    blocks = [
      ...blocks
        .filter((other) => !(other.free && other.offset === offset))
        .map((other) => (other.address === before ? {...other, lost: true} : other)),
      block,
    ];
    // Enquanto o endereço viaja o bloco já está reservado, mas a variável ainda não sabe dele.
    const waiting = {
      blocks: blocks.map((other) => ({...other, lost: false})),
      pointers,
      stale,
    };
    pointers = {...pointers, [name]: address};
    stale = [];

    let caption = CAPTIONS[name](address);
    if (again) {
      caption = release
        ? `O novo pedido cabe no espaço que ficou livre. A heap reaproveita o mesmo lugar, ${address}.`
        : `O ${name} passa a guardar o endereço do bloco novo, ${address}. O endereço ${before} se perdeu, e não há mais como liberar aquele bloco.`;
    }
    frames.push({
      ...snapshot(),
      phase: again ? 'again' : 'alloc',
      line,
      active: [address, name],
      caption,
      stages: [{trips: [{name, address}], view: waiting, active: [address]}],
    });
  }

  frames.push({
    ...snapshot(),
    phase: 'end',
    line: null,
    active: blocks.filter((block) => block.lost).map((block) => block.address),
    stages: [],
    caption: release
      ? 'Cada bloco tem uma variável que guarda o endereço dele. Quando não forem mais necessários, basta um free para cada um.'
      : 'Sobrou um bloco ocupado que ninguém consegue usar nem liberar. Isso é um vazamento de memória.',
  });
  return frames;
}
