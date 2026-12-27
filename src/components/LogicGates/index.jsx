import React, {useState} from 'react';
import clsx from 'clsx';
import base from '../CpuAnimation/styles.module.css';
import styles from './styles.module.css';

const INPUTS = [
  ['a', 'A', 'férias'],
  ['b', 'B', 'clima quente'],
  ['c', 'C', 'aniversário'],
];

function getCaption({a, b, c}) {
  if (a && b && c) return 'As duas entradas do OR são 1, e a saída continua sendo 1. Dia de praia, com motivo de sobra.';
  if (a && b) return 'A e B são 1, então o AND entrega 1. Para o OR, basta uma entrada em 1. Dia de praia.';
  if (c) return 'O AND entrega 0, mas é aniversário. Para o OR, basta uma entrada em 1. Dia de praia.';
  if (a || b) return `Só ${a ? 'A' : 'B'} é 1, e o AND exige as duas entradas. Como também não é aniversário, nada de praia.`;
  return 'Todas as entradas são 0, então a saída também é 0. Ligue uma delas para ver o que muda.';
}

export default function LogicGates() {
  const [inputs, setInputs] = useState({a: false, b: false, c: false});
  const {a, b, c} = inputs;
  const and = a && b;
  const out = and || c;

  const wire = (on, d) => <path className={clsx(styles.wire, on && styles.on)} d={d} />;
  const lamp = (on, x, y, name) => (
    <g>
      <circle className={clsx(styles.lamp, on && styles.on)} cx={x} cy={y} r={13} />
      <text className={styles.bit} x={x} y={y + 1}>{on ? 1 : 0}</text>
      <text className={styles.name} x={x < 180 ? x - 22 : x} y={x < 180 ? y + 1 : y + 28} textAnchor={x < 180 ? 'end' : 'middle'}>{name}</text>
    </g>
  );

  return (
    <section className={base.root} aria-label="Circuito interativo com portas AND e OR">
      <div className={styles.inputs}>
        {INPUTS.map(([key, letter, text]) => (
          <button
            key={key}
            type="button"
            className={clsx(base.button, styles.input, inputs[key] && styles.pressed)}
            aria-pressed={inputs[key]}
            onClick={() => setInputs((current) => ({...current, [key]: !current[key]}))}
          >
            {letter}, {text}
          </button>
        ))}
      </div>

      <svg className={styles.circuit} viewBox="0 0 360 184" aria-hidden="true">
        {wire(a, 'M56 36H124')}
        {wire(b, 'M56 76H124')}
        {wire(and, 'M174 56H196V92H226')}
        {wire(c, 'M56 148H196V120H226')}
        {wire(out, 'M276 106H314')}
        <path className={clsx(styles.gate, and && styles.on)} d="M122 26H144a30 30 0 0 1 0 60H122z" />
        <text className={styles.gateName} x={146} y={57}>AND</text>
        <path className={clsx(styles.gate, out && styles.on)} d="M216 76q18 30 0 60q42 0 62 -30q-20 -30 -62 -30z" />
        <text className={styles.gateName} x={247} y={107}>OR</text>
        {lamp(a, 43, 36, 'A')}
        {lamp(b, 43, 76, 'B')}
        {lamp(c, 43, 148, 'C')}
        {lamp(out, 327, 106, 'praia')}
      </svg>

      <p className={clsx(base.caption, styles.caption)} aria-live="polite">{getCaption(inputs)}</p>
    </section>
  );
}
