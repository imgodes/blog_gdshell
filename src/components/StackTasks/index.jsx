import React, {useMemo, useState} from 'react';
import Player from '../CpuAnimation/Player';
import Stack from '../StackVariables/Stack';
import {WIDE, NARROW} from './layouts';
import {ADDRESSES, FULL_STEP, PHASES, TASKS, buildFrames} from './program';

const diagram = {
  code: TASKS.map(([task, text]) => `${task}, ${text}`),
  codeTitle: 'tarefas',
  addresses: ADDRESSES,
  pointer: ['topo', 'da pilha'],
  plain: true,
};

export default function StackTasks() {
  const [first, setFirst] = useState('C');
  const frames = useMemo(() => buildFrames(first), [first]);

  return (
    <Player
      label="Animação interativa da pilha de tarefas"
      frames={frames}
      phases={PHASES}
      wide={WIDE}
      narrow={NARROW}
      Diagram={Stack}
      diagram={diagram}
      choice={{
        legend: 'Concluir primeiro',
        options: ['C', 'B', 'A'].map((task) => [task, task]),
        value: first,
        onChange: setFirst,
        // Volta para a pilha cheia, onde a escolha vale
        stepAfterChange: (step) => Math.min(step, FULL_STEP),
      }}
    />
  );
}
