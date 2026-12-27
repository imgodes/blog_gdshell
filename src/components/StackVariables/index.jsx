import React, {useMemo, useState} from 'react';
import Player from '../CpuAnimation/Player';
import Stack from './Stack';
import {WIDE, NARROW} from './layouts';
import {ADDRESSES, COUNTS, buildFrames, getCode, getPhases} from './program';

export default function StackVariables() {
  const [count, setCount] = useState(COUNTS[0]);
  const frames = useMemo(() => buildFrames(count), [count]);

  return (
    <Player
      label="Animação interativa de variáveis guardadas na stack"
      frames={frames}
      phases={getPhases(count)}
      wide={WIDE}
      narrow={NARROW}
      Diagram={Stack}
      diagram={{code: getCode(count), addresses: ADDRESSES, hint: '↑ endereços menores'}}
      choice={{
        legend: 'Variáveis',
        options: COUNTS.map((value) => [value, value]),
        value: count,
        onChange: setCount,
        stepAfterChange: () => 0,
      }}
    />
  );
}
