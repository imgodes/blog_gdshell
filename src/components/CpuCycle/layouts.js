import {createLayout} from '../CpuAnimation/createLayout';

// Duas geometrias para o mesmo diagrama: lado a lado no desktop, empilhada no celular.

export const WIDE = createLayout({
  viewBox: [720, 330],
  memory: {x: 4, y: 44, width: 164, rowHeight: 42, port: 168},
  cpu: {x: 236, y: 4, width: 480, height: 322},
  control: {x: 256, y: 44, width: 196, height: 262, padding: 12, slotY: 82, slotStep: 72, slotHeight: 60},
  registers: {x: 552, y: 44, width: 124, rowHeight: 40},
  alu: {x: 552, y: 210, width: 124, height: 92, inset: 20, notch: 14},
  lanes: {bus: 202, control: 480, b: 504, a: 528, result: 698},
});

export const NARROW = createLayout({
  viewBox: [360, 440],
  memory: {x: 30, y: 26, width: 326, rowHeight: 30, port: 30},
  cpu: {x: 30, y: 162, width: 326, height: 274},
  control: {x: 40, y: 194, width: 150, height: 230, padding: 8, slotY: 226, slotStep: 65, slotHeight: 56},
  registers: {x: 240, y: 194, width: 88, rowHeight: 34},
  alu: {x: 240, y: 340, width: 88, height: 88, inset: 18, notch: 12},
  lanes: {bus: 12, control: 202, b: 215, a: 228, result: 342},
});
