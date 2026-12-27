import React, {useEffect, useId, useState} from 'react';
import clsx from 'clsx';
import CpuDiagram from './Diagram';
import styles from './styles.module.css';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/*
 * Toca uma lista de quadros. Cada quadro é o estado completo da CPU mais:
 *   phase, caption, active (caixas destacadas) e
 *   stages: viagens em sequência, {trips, view, active}. Enquanto uma etapa acontece o diagrama
 *   mostra o view dela ou, se não houver, o quadro anterior.
 *
 * Diagram é o desenho, que recebe o layout e as props de diagram. O padrão é a CPU.
 * choice é a opção que o leitor pode trocar: {legend, options, value, onChange, stepAfterChange}.
 */
export default function Player({
  label, frames, phases, choice, wide, narrow, Diagram = CpuDiagram, diagram, stageMs = 900, readingMs = 4200,
}) {
  const id = useId();
  const [{step, stage}, setPosition] = useState({step: 0, stage: null});
  const [playing, setPlaying] = useState(false);

  const last = frames.length - 1;
  const frame = frames[step];
  const currentStage = stage === null ? null : frame.stages[stage];
  const view = currentStage ? currentStage.view ?? frames[step - 1] : frame;
  const active = currentStage?.active ?? frame.active;

  const jumpTo = (target) => setPosition({step: target, stage: null});
  const advanceTo = (target) =>
    setPosition({
      step: target,
      stage: frames[target].stages.length > 0 && !prefersReducedMotion() ? 0 : null,
    });

  useEffect(() => {
    if (stage === null) return undefined;
    const next = stage + 1 < frame.stages.length ? stage + 1 : null;
    const timer = setTimeout(() => setPosition({step, stage: next}), stageMs);
    return () => clearTimeout(timer);
  }, [step, stage, frame, stageMs]);

  useEffect(() => {
    if (!playing) return undefined;
    if (step === last) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => advanceTo(step + 1), readingMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step]);

  const togglePlay = () => {
    if (!playing) advanceTo(step === last ? 1 : step + 1);
    setPlaying(!playing);
  };
  const manually = (action) => () => {
    setPlaying(false);
    action();
  };
  const changeChoice = (value) => {
    setPlaying(false);
    jumpTo(choice.stepAfterChange(step));
    choice.onChange(value);
  };

  const diagramProps = {...diagram, frame, view, active, stage, step, duration: stageMs};
  const phaseLabel = phases.find(([key]) => key === frame.phase)?.[1];

  return (
    <section className={styles.root} aria-label={label}>
      <ol className={styles.phases}>
        {phases.map(([key, text]) => (
          <li
            key={key}
            className={clsx(styles.phase, frame.phase === key && styles.phaseActive)}
            aria-current={frame.phase === key ? 'step' : undefined}
          >
            {text}
          </li>
        ))}
      </ol>

      <Diagram {...diagramProps} layout={wide} className={styles.wide} />
      <Diagram {...diagramProps} layout={narrow} className={styles.narrow} />

      <p className={styles.caption} aria-live="polite">{frame.caption}</p>

      <input
        className={styles.scrubber}
        type="range"
        min={0}
        max={last}
        value={step}
        aria-label="Passo da animação"
        aria-valuetext={`Passo ${step} de ${last}${phaseLabel ? `, ${phaseLabel}` : ''}`}
        onChange={(event) => {
          setPlaying(false);
          jumpTo(Number(event.target.value));
        }}
      />

      <div className={styles.controls}>
        <div className={styles.buttons}>
          <button type="button" className={styles.button} disabled={step === 0} onClick={manually(() => jumpTo(step - 1))}>
            Voltar
          </button>
          <button type="button" className={clsx(styles.button, styles.primary)} disabled={step === last} onClick={manually(() => advanceTo(step + 1))}>
            Avançar
          </button>
          <button type="button" className={clsx(styles.button, styles.play)} onClick={togglePlay}>
            {playing ? 'Pausar' : step === last ? 'Rever' : 'Reproduzir'}
          </button>
        </div>

        <fieldset className={styles.operations}>
          <legend className={styles.legend}>{choice.legend}</legend>
          {choice.options.map(([value, text]) => (
            <label key={value} className={styles.operation}>
              <input type="radio" name={id} value={value} checked={choice.value === value} onChange={() => changeChoice(value)} />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
