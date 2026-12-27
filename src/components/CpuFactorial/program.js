// Roteiro do fatorial: executa de verdade o programa do capítulo e gera um quadro por
// instrução, como o Step Into do CPULator.

export const ADDRESSES = ['0x00', '0x04', '0x08', '0x0C', '0x10', '0x14', '0x18'];
const [MOV, SUBS_FIRST, BLE, MUL, SUBS_LOOP, BNE, END] = ADDRESSES.keys();

export const JUMPS = [
  {key: 'ble', from: BLE, to: END},
  {key: 'bne', from: BNE, to: MUL},
];

const code = (n) => [
  {text: `mov r0, #${n}`, meaning: `r0 ← ${n}`},
  {text: 'subs r3, r0, #1', meaning: 'r3 ← r0 − 1'},
  {text: 'ble end', meaning: 'se ≤ 0, end'},
  {text: 'mul r0, r3, r0', meaning: 'r0 ← r3 × r0', label: 'loop'},
  {text: 'subs r3, r3, #1', meaning: 'r3 ← r3 − 1'},
  {text: 'bne loop', meaning: 'se ≠ 0, loop'},
  {text: null, meaning: '', label: 'end'},
];

export const getMemory = (n) =>
  code(n).map(({text, label}, row) => ({address: ADDRESSES[row], text, label}));

export const getPhases = (n) => [
  ['start', 'início'],
  ...Array.from({length: n - 1}, (_, i) => [`turn${i + 1}`, `${i + 1}ª volta`]),
  ['end', 'fim'],
];

// Posições em registers
const R0 = 0;
const R3 = 1;
const STATUS = 2;

export function buildFrames(n) {
  const program = code(n);
  let state = {
    phase: null,
    row: null,
    pc: ADDRESSES[MOV],
    ir: '',
    meaning: '',
    registers: [0, 0, ''],
    alu: '',
    active: [],
    stages: [],
    caption:
      'O programa está na memória e os registradores estão zerados. Avance para executar uma instrução por vez, como no Step Into.',
  };
  const frames = [state];

  // Toda instrução começa igual: sai da memória e chega à unidade de controle.
  const run = (row, {phase, next = row + 1, registers = state.registers, alu = '', work = [], ...rest}) => {
    const {text, meaning} = program[row];
    const before = {...state, ir: '', meaning: '', alu: ''};
    const loaded = {...before, ir: text, meaning};
    state = {
      phase,
      row,
      pc: ADDRESSES[next],
      ir: text,
      meaning,
      registers,
      alu,
      jump: null,
      ...rest,
      stages: [
        {
          trips: [{route: 'instruction', row, value: text.split(' ')[0]}],
          view: before,
          active: ['memory', 'ir'],
        },
        ...work.map(({shows, ...stage}) => ({...stage, view: {...loaded, ...shows}})),
      ],
    };
    frames.push(state);
  };

  const subtract = (row, source, phase, caption) => {
    const value = state.registers[source];
    const result = value - 1;
    const alu = `${value} − 1`;
    run(row, {
      phase,
      registers: [state.registers[R0], result, result > 0 ? '> 0' : '= 0'],
      alu,
      active: ['memory', 'alu', 'r3', 'status'],
      caption: caption(value, result),
      work: [
        {
          trips: [
            {route: 'operandA', row: source, value: String(value)},
            {route: 'constant', value: '1'},
          ],
          active: ['memory', 'meaning', source === R0 ? 'r0' : 'r3'],
        },
        {
          trips: [
            {route: 'result', row: R3, value: String(result)},
            {route: 'result', row: STATUS},
          ],
          shows: {alu},
          active: ['memory', 'alu'],
        },
      ],
    });
    return result;
  };

  const branch = (row, {taken, target, key, phase, caption}) =>
    run(row, {
      phase,
      next: taken ? target : row + 1,
      jump: taken ? key : null,
      active: ['memory', 'pc', 'status'],
      caption,
      work: [
        {
          trips: [{route: 'status', row: STATUS, value: state.registers[STATUS]}],
          active: ['memory', 'status', 'meaning'],
        },
      ],
    });

  run(MOV, {
    phase: 'start',
    registers: [n, 0, ''],
    active: ['memory', 'r0'],
    caption: `O número ${n} vai para r0. É dele que vamos calcular o fatorial.`,
    work: [{trips: [{route: 'immediate', row: R0, value: String(n)}], active: ['memory', 'meaning']}],
  });

  const first = subtract(SUBS_FIRST, R0, 'start', (value, result) =>
    result > 0
      ? `${value} menos 1 dá ${result}, que vai para r3. O status anota que o resultado foi maior que zero.`
      : `${value} menos 1 dá 0, que vai para r3. O status anota que o resultado foi zero.`,
  );

  branch(BLE, {
    taken: first <= 0,
    target: END,
    key: 'ble',
    phase: 'start',
    caption:
      first <= 0
        ? 'O resultado foi zero, então o ble pula direto para end. Não há nada para multiplicar.'
        : 'O ble só pula se o resultado foi menor ou igual a zero. Não foi, então o programa entra no loop.',
  });

  for (let turn = 1; state.registers[R3] > 0; turn += 1) {
    const phase = `turn${turn}`;
    const [r0, r3, status] = state.registers;
    const alu = `${r3} × ${r0}`;
    run(MUL, {
      phase,
      registers: [r3 * r0, r3, status],
      alu,
      active: ['memory', 'alu', 'r0'],
      caption: `${r3} × ${r0} = ${r3 * r0}. O resultado volta para r0, que vai acumulando o fatorial.`,
      work: [
        {
          trips: [
            {route: 'operandA', row: R0, value: String(r0)},
            {route: 'operandB', row: R3, value: String(r3)},
          ],
          active: ['memory', 'r0', 'r3'],
        },
        {trips: [{route: 'result', row: R0, value: String(r3 * r0)}], shows: {alu}, active: ['memory', 'alu']},
      ],
    });

    const left = subtract(SUBS_LOOP, R3, phase, (value, result) =>
      result > 0
        ? `r3 desce de ${value} para ${result}, o próximo multiplicador. O status anota que ainda é maior que zero.`
        : `r3 desce de ${value} para 0. O status anota o zero, e é isso que vai encerrar o loop.`,
    );

    branch(BNE, {
      taken: left !== 0,
      target: MUL,
      key: 'bne',
      phase,
      caption:
        left !== 0
          ? `Ainda não deu zero, então o bne volta para loop. O program counter aponta de novo para ${ADDRESSES[MUL]}.`
          : 'Deu zero, então o bne não pula e o programa segue para end.',
    });
  }

  const factors = Array.from({length: n}, (_, i) => n - i).join(' × ');
  frames.push({
    ...state,
    phase: 'end',
    row: END,
    ir: '',
    meaning: '',
    alu: '',
    jump: null,
    active: ['memory', 'r0'],
    stages: [],
    caption:
      n > 1
        ? `Fim do programa. r0 guarda ${state.registers[R0]}, o fatorial de ${n}, que é ${factors}.`
        : 'Fim do programa. r0 guarda 1, o fatorial de 1, sem passar pelo loop.',
  });

  return frames;
}
