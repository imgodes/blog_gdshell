import React, {useMemo, useState} from 'react';
import Player from '../CpuAnimation/Player';
import {WIDE, NARROW} from './layouts';
import {JUMPS, buildFrames, getMemory, getPhases} from './program';

const SLOTS = [
  {part: 'pc', label: 'program counter'},
  {part: 'ir', label: 'instrução'},
  {part: 'meaning', label: 'significado'},
];

const idleWires = (routes) => [
  ...[0, 1, 2, 3, 4, 5].map((row) => routes.instruction(row)),
  routes.immediate(0), routes.constant(), routes.status(2),
  routes.operandA(0), routes.operandA(1), routes.operandB(1),
  routes.result(0), routes.result(1), routes.result(2),
];

export default function CpuFactorial() {
  const [n, setN] = useState(4);
  const frames = useMemo(() => buildFrames(n), [n]);

  return (
    <Player
      label="Animação interativa do cálculo de um fatorial"
      frames={frames}
      phases={getPhases(n)}
      wide={WIDE}
      narrow={NARROW}
      stageMs={800}
      readingMs={5600}
      diagram={{
        memory: getMemory(n),
        memoryTitle: 'programa na memória',
        registers: ['r0', 'r3', 'status'],
        slots: SLOTS,
        idleWires,
        jumps: JUMPS,
      }}
      choice={{
        legend: 'Fatorial de',
        options: [1, 2, 3, 4, 5].map((value) => [value, value]),
        value: n,
        onChange: setN,
        stepAfterChange: () => 0,
      }}
    />
  );
}
