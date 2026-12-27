import React, {useLayoutEffect, useEffect, useRef} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// useLayoutEffect avisa durante o build estático, onde não existe layout.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const toPath = (points) => 'M' + points.map((point) => point.join(' ')).join('L');

// Distribui os pontos pelo comprimento do fio, para o valor andar em velocidade constante nas curvas.
function toKeyframes(points) {
  const distances = [0];
  points.slice(1).forEach(([x, y], i) => {
    const [px, py] = points[i];
    distances.push(distances[i] + Math.hypot(x - px, y - py));
  });
  const total = distances[distances.length - 1];
  return points.map(([x, y], i) => ({
    transform: `translate(${x}px, ${y}px)`,
    offset: distances[i] / total,
  }));
}

export function Parcel({points, value, duration}) {
  const ref = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const animation = ref.current.animate(toKeyframes(points), {
      duration,
      easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
      fill: 'both',
    });
    return () => animation.cancel();
    // O componente é remontado (key) a cada viagem, então basta rodar uma vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const width = value.length * 8 + 14;
  return (
    <g ref={ref} transform={`translate(${points[0].join(' ')})`}>
      <rect className={styles.parcel} x={-width / 2} y={-12} width={width} height={24} rx={12} />
      <text className={styles.parcelText} y={1}>{value}</text>
    </g>
  );
}

// A key faz o texto novo entrar com um fade curto sempre que o valor muda.
export function Value({children, className, ...props}) {
  return (
    <text key={children} className={clsx(styles.value, className)} {...props}>
      {children}
    </text>
  );
}

// Ponta de seta desenhada na chegada do salto.
function arrowHead(points) {
  const [[px], [x, y]] = points.slice(-2);
  const back = x > px ? -6 : 6;
  return `M${x + back} ${y - 4}L${x} ${y}L${x + back} ${y + 4}`;
}

/*
 * memory:    linhas do programa, {address, text, label}
 * registers: nomes dos registradores, na ordem de view.registers
 * slots:     o que a unidade de controle mostra, {part, label}
 * idleWires: função que recebe os fios do layout e devolve os que ficam sempre visíveis
 * jumps:     saltos do programa, {key, from, to}
 */
export default function Diagram({
  layout, className, memory: rows, memoryTitle = 'memória', registers: names, slots, idleWires, jumps = [],
  frame, view, active, stage, step, duration,
}) {
  const {viewBox, memory, cpu, control, registers, alu, jump, routes} = layout;
  const isActive = (part) => active.includes(part);
  const box = (part) => clsx(styles.box, isActive(part) && styles.active);

  // Em repouso todos os fios usados no passo ficam acesos, durante a viagem só os que já foram usados.
  const wires = frame.stages
    .slice(0, stage === null ? undefined : stage + 1)
    .flatMap(({trips}, stageIndex) =>
      trips.map((trip, i) => ({
        ...trip,
        key: `${step}-${stageIndex}-${i}`,
        stageIndex,
        points: routes[trip.route](trip.row),
      })),
    );
  const parcels = wires.filter((wire) => wire.stageIndex === stage && wire.value);

  const aluRight = alu.x + alu.width;
  const aluMiddle = alu.y + alu.height / 2;
  const aluShape = [
    [alu.x, alu.y], [aluRight, alu.y + alu.inset], [aluRight, alu.y + alu.height - alu.inset],
    [alu.x, alu.y + alu.height], [alu.x, aluMiddle + alu.notch], [alu.x + alu.notch, aluMiddle],
    [alu.x, aluMiddle - alu.notch],
  ].join(' ');

  const drawJump = ({key, from, to}, wireClass) => {
    const points = routes.jump(from, to);
    return <path key={key} className={wireClass} d={toPath(points) + arrowHead(points)} />;
  };

  return (
    <svg className={clsx(styles.diagram, styles.cpuDiagram, className)} viewBox={`0 0 ${viewBox.join(' ')}`} aria-hidden="true">
      <rect className={styles.cpu} x={cpu.x} y={cpu.y} width={cpu.width} height={cpu.height} rx={10} />
      <text className={styles.title} x={control.x} y={cpu.y + 23}>CPU</text>
      <text className={styles.title} x={registers.x} y={registers.y - 12}>registradores</text>
      <text className={styles.title} x={memory.x} y={memory.y - 12}>{memoryTitle}</text>

      {idleWires(routes).map((points, i) => (
        <path key={i} className={styles.wire} d={toPath(points)} />
      ))}
      {jumps.map((item) => drawJump(item, styles.wire))}
      {wires.map(({key, points}) => (
        <path key={key} className={styles.wireActive} d={toPath(points)} />
      ))}
      {stage === null && jumps.filter(({key}) => key === frame.jump).map((item) => drawJump(item, styles.wireActive))}

      {rows.map(({address, text, label}, row) => {
        const y = memory.y + memory.rowHeight * row;
        return (
          <g key={address}>
            <rect
              className={clsx(styles.box, isActive('memory') && frame.row === row && styles.active)}
              x={memory.x} y={y + 2} width={memory.width} height={memory.rowHeight - 4} rx={4}
            />
            <text className={styles.label} x={memory.x + 12} y={layout.rowY(row) + 1}>{address}</text>
            {text && (
              memory.textX
                ? <Value x={memory.textX} y={layout.rowY(row) + 1}>{text}</Value>
                : <Value x={memory.x + memory.width - 12} y={layout.rowY(row) + 1} textAnchor="end">{text}</Value>
            )}
            {label && (
              <text className={styles.label} x={jump.labelX} y={layout.rowY(row) + 1} textAnchor={jump.labelAnchor}>
                {label}
              </text>
            )}
          </g>
        );
      })}

      <rect className={styles.group} x={control.x} y={control.y} width={control.width} height={control.height} rx={8} />
      <text className={styles.label} x={layout.slotLeft} y={control.y + 19}>unidade de controle</text>
      {slots.map(({part, label}, i) => {
        const y = control.slotY + control.slotStep * i;
        return (
          <g key={part}>
            <rect className={box(part)} x={layout.slotLeft} y={y} width={layout.slotRight - layout.slotLeft} height={control.slotHeight} rx={4} />
            <text className={styles.label} x={layout.slotLeft + 10} y={y + 18}>{label}</text>
            <Value x={layout.slotLeft + 10} y={y + 40}>{view[part]}</Value>
          </g>
        );
      })}

      {names.map((name, row) => (
        <g key={name}>
          <rect
            className={box(name)}
            x={registers.x} y={registers.y + registers.rowHeight * row + 2}
            width={registers.width} height={registers.rowHeight - 4} rx={4}
          />
          <text className={styles.label} x={registers.x + 12} y={layout.registerY(row) + 1}>{name}</text>
          <Value x={registers.x + registers.width - 12} y={layout.registerY(row) + 1} textAnchor="end">
            {String(view.registers[row])}
          </Value>
        </g>
      ))}

      <polygon className={box('alu')} points={aluShape} />
      <text className={styles.label} x={alu.x + alu.width / 2 + 5} y={aluMiddle - (view.alu ? 12 : -1)} textAnchor="middle">
        ALU
      </text>
      <Value x={alu.x + alu.width / 2 + 5} y={aluMiddle + 10} textAnchor="middle">{view.alu}</Value>

      {parcels.map(({key, points, value}) => (
        <Parcel key={key} points={points} value={value} duration={duration} />
      ))}
    </svg>
  );
}
