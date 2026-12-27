import React, {useId, useState} from 'react';
import clsx from 'clsx';
import theme from '../Slides/theme.module.css';
import styles from './styles.module.css';

// Peças comuns: um fio por onde passa corrente e uma caixa que lê o que chegou.

const volts = (value) => `${value.toFixed(1).replace('.', ',')} V`;

// strength vai de 0 (sem corrente) a 1. Os raios só andam depois que o leitor mexe em algo.
function Wire({strength, moving = true, solid = false}) {
  return (
    <div className={clsx(styles.wire, strength > 0 && styles.live)} aria-hidden="true">
      <div className={styles.charge} />
      {!solid && (
        <div className={clsx(styles.bolts, moving && strength > 0 && styles.moving)} style={{'--strength': strength}} />
      )}
    </div>
  );
}

// As duas leituras ficam empilhadas, então a caixa nunca muda de tamanho.
function Reading({on, yes, no, label, large}) {
  return (
    <div className={clsx(styles.reading, on && styles.readingOn)}>
      {label && <span className={styles.readingLabel}>{label}</span>}
      <span className={clsx(styles.values, large && styles.large)}>
        <span className={styles.yes} aria-hidden={!on}>{yes}</span>
        <span className={styles.no} aria-hidden={on}>{no}</span>
      </span>
    </div>
  );
}

function Switch({on, onChange}) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Corrente no fio" className={styles.switch} onClick={() => onChange(!on)}>
      <span className={styles.knob} />
    </button>
  );
}

function Scene({children, caption}) {
  return (
    <div className={clsx(theme.theme, styles.scene)}>
      {children}
      <div className={styles.caption} aria-live="polite">{caption}</div>
    </div>
  );
}

/* Dois estados elétricos sem número nenhum, até alguém combinar o que eles significam. */
const MEANINGS = [
  ['none', 'nenhum', 'São só dois estados elétricos. Nada aqui é um número.'],
  ['usual', '1 e 0', 'Combinamos que ter corrente quer dizer 1 e não ter quer dizer 0.'],
  ['inverted', '0 e 1', 'Também daria para combinar o contrário. O circuito é o mesmo, só o significado mudou.'],
];

export function ConventionScene() {
  const name = useId();
  const [meaning, setMeaning] = useState('none');
  const [first, second] = {none: ['?', '?'], usual: ['1', '0'], inverted: ['0', '1']}[meaning];
  const chosen = meaning !== 'none';

  return (
    <Scene caption={MEANINGS.find(([key]) => key === meaning)[2]}>
      <div className={styles.rows}>
        <div className={styles.row}>
          <Wire strength={1} moving={chosen} />
          <div className={clsx(styles.reading, chosen && styles.readingOn)}>
            <span key={first} className={clsx(styles.large, styles.pop)}>{first}</span>
          </div>
        </div>
        <div className={styles.row}>
          <Wire strength={0} />
          <div className={clsx(styles.reading, chosen && styles.readingOn)}>
            <span key={second} className={clsx(styles.large, styles.pop)}>{second}</span>
          </div>
        </div>
      </div>
      <fieldset className={styles.options}>
        <legend className={styles.legend}>Significado</legend>
        {MEANINGS.map(([key, label]) => (
          <label key={key} className={styles.option}>
            <input type="radio" name={name} checked={meaning === key} onChange={() => setMeaning(key)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </Scene>
  );
}

/* O mesmo sinal lido nos três níveis ao mesmo tempo. */
export function LevelsScene() {
  const [on, setOn] = useState(false);
  return (
    <Scene caption={on ? 'Um único sinal, três jeitos de descrever.' : 'Ligue a corrente e compare os três níveis.'}>
      <div className={styles.row}>
        <Switch on={on} onChange={setOn} />
        <Wire strength={on ? 1 : 0} />
        <div className={styles.stack}>
          <Reading on={on} label="nível 2" yes="ligado" no="desligado" />
          <Reading on={on} label="nível 1" yes="1" no="0" />
          <Reading on={on} label="nível 0" yes="5,0 V" no="0,0 V" />
        </div>
      </div>
    </Scene>
  );
}

/* Um interruptor, um fio e uma leitura. */
export function SwitchScene({yes, no, captionOn, captionOff, large}) {
  const [on, setOn] = useState(false);
  return (
    <Scene caption={on ? captionOn : captionOff}>
      <div className={clsx(styles.row, styles.tall)}>
        <Switch on={on} onChange={setOn} />
        <Wire strength={on ? 1 : 0} />
        <Reading on={on} yes={yes} no={no} large={large} />
      </div>
    </Scene>
  );
}

function Transistor() {
  return (
    <svg className={styles.transistor} viewBox="0 0 34 64" aria-hidden="true">
      <path className={styles.legs} d="M9 32V58M17 32V62M25 32V58" />
      <path className={styles.body} d="M2 34V8a6 6 0 0 1 6-6h18a6 6 0 0 1 6 6v26z" />
    </svg>
  );
}

/* A voltagem varia livremente. Com threshold, o transistor decide entre 1 e 0. */
export function VoltageScene({threshold, max = 5}) {
  const id = useId();
  const [value, setValue] = useState(3);
  const [touched, setTouched] = useState(false);
  const decides = threshold !== undefined;
  const on = decides && value >= threshold;

  let caption = `${volts(value)}. Isso é ligado ou desligado? Sem combinar um limite, não dá para saber.`;
  if (decides) {
    caption = on
      ? `${volts(value)} alcança o limiar de ${volts(threshold)}, então o transistor liga e lemos 1.`
      : `${volts(value)} fica abaixo do limiar de ${volts(threshold)}, então o transistor segue desligado e lemos 0.`;
  }

  return (
    <Scene caption={caption}>
      <div className={styles.row}>
        <div className={clsx(styles.reading, styles.voltage)}>{volts(value)}</div>
        <Wire strength={value / max} moving={touched} />
        {decides && (
          <>
            <Transistor />
            <Wire strength={on ? 1 : 0} solid />
          </>
        )}
        {decides ? <Reading on={on} yes="1" no="0" large /> : <div className={clsx(styles.reading, styles.large)}>?</div>}
      </div>
      <div className={styles.slider}>
        <label htmlFor={id}>Voltagem</label>
        <div className={styles.rail}>
          <input
            id={id}
            type="range"
            min={0}
            max={max}
            step={0.1}
            value={value}
            aria-valuetext={volts(value)}
            onChange={(event) => {
              setTouched(true);
              setValue(Number(event.target.value));
            }}
          />
          {decides && (
            <span className={styles.threshold} style={{'--at': threshold / max}}>
              limiar {volts(threshold)}
            </span>
          )}
        </div>
      </div>
    </Scene>
  );
}
