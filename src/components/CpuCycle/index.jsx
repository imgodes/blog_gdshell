import React, {useMemo, useState} from 'react';
import Player from '../CpuAnimation/Player';
import {WIDE, NARROW} from './layouts';
import {OPERATIONS, BEFORE_THIRD_INSTRUCTION, address, buildFrames, getProgram} from './program';

const PHASES = [
  ['fetch', 'buscar'],
  ['decode', 'decodificar'],
  ['execute', 'executar'],
];

const SLOTS = [
  {part: 'pc', label: 'program counter'},
  {part: 'ir', label: 'instruction register'},
  {part: 'meaning', label: 'significado'},
];

const idleWires = (routes) => [
  routes.address(0), routes.address(1), routes.address(2),
  routes.instruction(0),
  routes.immediate(0), routes.immediate(1),
  routes.operation(), routes.operandA(), routes.operandB(), routes.result(),
];

export default function CpuCycle() {
  const [operation, setOperation] = useState('add');
  const frames = useMemo(() => buildFrames(operation), [operation]);
  const memory = [...getProgram(operation).map(({hex}) => hex), null].map((text, row) => ({
    address: address(row),
    text,
  }));

  return (
    <Player
      label="Animação interativa do ciclo da CPU"
      frames={frames}
      phases={PHASES}
      wide={WIDE}
      narrow={NARROW}
      diagram={{memory, registers: ['r0', 'r1', 'r2'], slots: SLOTS, idleWires}}
      choice={{
        legend: 'Terceira instrução',
        options: Object.entries(OPERATIONS).map(([key, {label}]) => [key, label]),
        value: operation,
        onChange: setOperation,
        // Só a terceira instrução muda, então volta no máximo até o começo dela.
        stepAfterChange: (step) => Math.min(step, BEFORE_THIRD_INSTRUCTION),
      }}
    />
  );
}
