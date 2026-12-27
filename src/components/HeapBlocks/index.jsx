import React, {useMemo, useState} from 'react';
import Player from '../CpuAnimation/Player';
import Heap from './Heap';
import {WIDE, NARROW} from './layouts';
import {PHASES, READY_STEP, buildFrames, getCode} from './program';

export default function HeapBlocks() {
  const [release, setRelease] = useState(true);
  const frames = useMemo(() => buildFrames(release), [release]);

  return (
    <Player
      label="Animação interativa de blocos reservados e liberados na heap"
      frames={frames}
      phases={PHASES}
      wide={WIDE}
      narrow={NARROW}
      Diagram={Heap}
      diagram={{code: getCode(release)}}
      choice={{
        legend: 'Usar o free',
        options: [['sim', 'sim'], ['não', 'não']],
        value: release ? 'sim' : 'não',
        onChange: (value) => setRelease(value === 'sim'),
        // Volta para o passo em que as duas histórias ainda são iguais
        stepAfterChange: (step) => Math.min(step, READY_STEP),
      }}
    />
  );
}
