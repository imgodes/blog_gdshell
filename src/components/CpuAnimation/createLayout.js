// Transforma as medidas de um diagrama em posições e fios. Cada fio é uma lista de pontos
// [x, y], usada tanto para desenhar quanto para mover os valores.

export function createLayout({viewBox, memory, cpu, control, registers, alu, lanes, jump}) {
  const rowY = (row) => memory.y + memory.rowHeight * (row + 0.5);
  const registerY = (row) => registers.y + registers.rowHeight * (row + 0.5);
  const slotY = (slot) => control.slotY + control.slotStep * slot + control.slotHeight / 2;

  const slotLeft = control.x + control.padding;
  const slotRight = control.x + control.width - control.padding;
  const aluMiddle = alu.y + alu.height / 2;
  const regRight = registers.x + registers.width;

  const routes = {
    address: (row) => [
      [slotLeft, slotY(0)], [lanes.bus, slotY(0)], [lanes.bus, rowY(row)], [memory.port, rowY(row)],
    ],
    instruction: (row) => [
      [memory.port, rowY(row)], [lanes.bus, rowY(row)], [lanes.bus, slotY(1)], [slotLeft, slotY(1)],
    ],
    immediate: (row) => [
      [slotRight, slotY(2)], [lanes.control, slotY(2)], [lanes.control, registerY(row)], [registers.x, registerY(row)],
    ],
    operation: () => [
      [slotRight, slotY(2)], [lanes.control, slotY(2)], [lanes.control, aluMiddle], [alu.x + alu.notch, aluMiddle],
    ],
    operandA: (row = 0) => [
      [registers.x, registerY(row)], [lanes.a, registerY(row)], [lanes.a, alu.y + alu.inset], [alu.x, alu.y + alu.inset],
    ],
    operandB: (row = 1) => [
      [registers.x, registerY(row)], [lanes.b, registerY(row)],
      [lanes.b, alu.y + alu.height - alu.inset], [alu.x, alu.y + alu.height - alu.inset],
    ],
    result: (row = 2) => [
      [alu.x + alu.width, aluMiddle], [lanes.result, aluMiddle], [lanes.result, registerY(row)], [regRight, registerY(row)],
    ],
    // Número escrito na instrução que vai para a segunda entrada da ALU.
    constant: () => [
      [slotRight, slotY(2)], [lanes.control, slotY(2)],
      [lanes.control, alu.y + alu.height - alu.inset], [alu.x, alu.y + alu.height - alu.inset],
    ],
    // Registrador de status consultado pela unidade de controle.
    status: (row) => [
      [registers.x, registerY(row)], [lanes.control, registerY(row)], [lanes.control, slotY(2)], [slotRight, slotY(2)],
    ],
    // Salto de uma linha para outra do programa, desenhado ao lado da memória.
    jump: (from, to) => [
      [jump.edge, rowY(from)], [jump.lane, rowY(from)], [jump.lane, rowY(to)], [jump.edge, rowY(to)],
    ],
  };

  return {viewBox, memory, cpu, control, registers, alu, jump, routes, rowY, registerY, slotY, slotLeft, slotRight};
}
