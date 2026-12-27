import {createLayout} from '../CpuAnimation/createLayout';

// Mesma CPU da animação do ciclo, com a memória maior e um corredor ao lado dela para os saltos.

export const WIDE = createLayout({
  viewBox: [720, 330],
  memory: {x: 52, y: 44, width: 196, rowHeight: 37, port: 248, textX: 108},
  jump: {edge: 52, lane: 40, labelX: 32, labelAnchor: 'end'},
  cpu: {x: 296, y: 4, width: 420, height: 322},
  control: {x: 312, y: 44, width: 176, height: 262, padding: 12, slotY: 82, slotStep: 72, slotHeight: 60},
  registers: {x: 566, y: 44, width: 112, rowHeight: 40},
  alu: {x: 566, y: 210, width: 112, height: 92, inset: 20, notch: 14},
  lanes: {bus: 272, control: 508, b: 528, a: 548, result: 697},
});

export const NARROW = createLayout({
  viewBox: [360, 516],
  memory: {x: 30, y: 26, width: 230, rowHeight: 28, port: 30, textX: 90},
  jump: {edge: 260, lane: 276, labelX: 286, labelAnchor: 'start'},
  cpu: {x: 30, y: 238, width: 326, height: 274},
  control: {x: 38, y: 270, width: 164, height: 230, padding: 7, slotY: 302, slotStep: 65, slotHeight: 56},
  registers: {x: 242, y: 270, width: 96, rowHeight: 34},
  alu: {x: 242, y: 416, width: 96, height: 88, inset: 18, notch: 12},
  lanes: {bus: 12, control: 211, b: 221, a: 231, result: 347},
});
