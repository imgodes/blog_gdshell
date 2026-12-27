// slots.bottom é a base da pilha: o primeiro espaço fica logo acima dela e os outros sobem.
// slots.headroom é o vão entre o título e a pilha.

// 572 é a largura da coluna de texto, então as letras saem em tamanho real.
export const WIDE = {
  viewBox: [572, 262],
  code: {x: 2, y: 50, width: 188, rowHeight: 37},
  slots: {x: 216, bottom: 234, width: 262, rowHeight: 46, headroom: 46, nameX: 86},
  pointer: {x: 486, textX: 510},
};

export const NARROW = {
  viewBox: [360, 398],
  code: {x: 4, y: 30, width: 218, rowHeight: 32},
  slots: {x: 4, bottom: 374, width: 242, rowHeight: 42, headroom: 42, nameX: 78},
  pointer: {x: 254, textX: 278},
};
