// O "roteiro" da animação: transforma um programinha ARM em uma lista de quadros.
// Cada quadro descreve o estado completo da CPU, então dá para pular para qualquer
// passo (ou voltar) sem precisar desfazer nada.

export const OPERATIONS = {
  add: {label: 'somar', symbol: '+', hex: 'E0802001', run: (a, b) => a + b},
  sub: {label: 'subtrair', symbol: '−', hex: 'E0402001', run: (a, b) => a - b},
  mul: {label: 'multiplicar', symbol: '×', hex: 'E0020190', run: (a, b) => a * b},
};

export const address = (row) =>
  '0x' + (row * 4).toString(16).toUpperCase().padStart(2, '0');

export function getProgram(operation) {
  const op = OPERATIONS[operation];
  return [
    {hex: 'E3A00004', meaning: 'r0 ← 4', dest: 0, value: 4},
    {hex: 'E3A01003', meaning: 'r1 ← 3', dest: 1, value: 3},
    {hex: op.hex, meaning: `r2 ← r0 ${op.symbol} r1`, dest: 2, op},
  ];
}

export function buildFrames(operation) {
  const program = getProgram(operation);

  let state = {
    phase: null,
    row: null,
    pc: address(0),
    ir: '',
    meaning: '',
    registers: [0, 0, 0],
    alu: '',
    active: [],
    stages: [],
    caption:
      'O programa já está na memória e o program counter aponta para a primeira instrução. Avance para começar.',
  };
  const frames = [state];
  const push = ({trips, ...changes}) => {
    state = {...state, active: [], stages: trips ? [{trips}] : [], ...changes};
    frames.push(state);
  };

  program.forEach((instruction, row) => {
    const here = address(row);
    const next = address(row + 1);

    push({
      phase: 'fetch',
      row,
      ir: '',
      meaning: '',
      alu: '',
      active: ['pc', 'memory'],
      trips: [{route: 'address', row, value: here}],
      caption: `A unidade de controle consulta o program counter e pede à memória o que está no endereço ${here}.`,
    });
    push({
      ir: instruction.hex,
      active: ['memory', 'ir'],
      trips: [{route: 'instruction', row, value: instruction.hex}],
      caption: `A memória responde com ${instruction.hex}, que fica guardado no instruction register.`,
    });
    push({
      pc: next,
      active: ['pc'],
      caption: `O program counter avança para ${next}. A próxima busca já sabe aonde ir.`,
    });
    push({
      phase: 'decode',
      active: ['ir', 'meaning'],
      meaning: instruction.meaning,
      caption: instruction.op
        ? `Aqueles bits significam ${instruction.op.label} r0 e r1, e guardar o resultado em r2.`
        : `Aqueles bits significam colocar o número ${instruction.value} no registrador r${instruction.dest}.`,
    });

    const registers = [...state.registers];
    if (!instruction.op) {
      registers[instruction.dest] = instruction.value;
      push({
        phase: 'execute',
        registers,
        active: ['meaning', `r${instruction.dest}`],
        trips: [{route: 'immediate', row: instruction.dest, value: String(instruction.value)}],
        caption: `O ${instruction.value} veio escrito na própria instrução, então vai direto para r${instruction.dest}.`,
      });
      return;
    }

    const [a, b] = registers;
    const result = instruction.op.run(a, b);
    push({
      phase: 'execute',
      alu: `${a} ${instruction.op.symbol} ${b}`,
      active: ['r0', 'r1', 'alu'],
      trips: [
        {route: 'operandA', value: String(a)},
        {route: 'operandB', value: String(b)},
        {route: 'operation', value: instruction.op.symbol},
      ],
      caption: `Agora tem conta para fazer. Os registradores entregam ${a} e ${b} à ALU, e a unidade de controle diz qual é a operação.`,
    });
    registers[instruction.dest] = result;
    push({
      registers,
      active: ['alu', 'r2'],
      trips: [{route: 'result', value: String(result)}],
      caption: `O resultado, ${result}, volta para r2. Em um programa maior, o ciclo recomeçaria em ${next}.`,
    });
  });

  return frames;
}

// Último quadro antes da terceira instrução, a única que muda com a operação escolhida.
export const BEFORE_THIRD_INSTRUCTION = 10;
