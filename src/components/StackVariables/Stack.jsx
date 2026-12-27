import React from 'react';
import clsx from 'clsx';
import {Parcel, Value} from '../CpuAnimation/Diagram';
import base from '../CpuAnimation/styles.module.css';
import styles from './styles.module.css';

/*
 * code:      linhas do programa
 * addresses: endereços da pilha, da base para o topo
 */
export default function Stack({layout, className, code, addresses, frame, view, active, stage, step, duration}) {
  const {viewBox, code: program, slots, pointer} = layout;
  const lineY = (line) => program.y + program.rowHeight * (line + 0.5);
  const slotY = (slot) => slots.bottom - slots.rowHeight * (slot + 0.5);
  const right = slots.x + slots.width;
  const top = slotY(addresses.length - 1) - slots.rowHeight / 2;

  // Com a pilha vazia o ponteiro fica na linha da base
  const pointerY = view.overflow
    ? slotY(addresses.length)
    : view.used === 0 ? slots.bottom : slotY(view.used - 1);

  const parcels = stage === null ? [] : frame.stages[stage].trips.map(({line, slot, value}) => ({
    value,
    key: `${step}-${stage}`,
    points: [[program.x + program.width - 30, lineY(line)], [right - 34, slotY(slot)]],
  }));

  return (
    <svg className={clsx(base.diagram, className)} viewBox={`0 0 ${viewBox.join(' ')}`} aria-hidden="true">
      <text className={base.title} x={program.x} y={program.y - 14}>código</text>
      {code.map((text, line) => (
        <g key={text}>
          <rect
            className={clsx(base.box, frame.line === line && base.active)}
            x={program.x} y={program.y + program.rowHeight * line + 2}
            width={program.width} height={program.rowHeight - 4} rx={4}
          />
          <text className={clsx(base.value, styles.still)} x={program.x + 12} y={lineY(line) + 1}>{text}</text>
        </g>
      ))}

      <text className={base.title} x={slots.x} y={top - slots.rowHeight - 14}>stack (pilha)</text>
      {view.overflow ? (
        <>
          <rect
            className={clsx(base.active, styles.outside)}
            x={slots.x} y={top - slots.rowHeight + 2} width={slots.width} height={slots.rowHeight - 4} rx={4}
          />
          <text className={base.label} x={slots.x + 12} y={slotY(addresses.length) + 1}>sem espaço</text>
        </>
      ) : (
        <text className={base.label} x={slots.x} y={top - 14}>↑ endereços menores</text>
      )}

      {addresses.map((address, slot) => {
        const cell = view.cells[slot];
        const reserved = slot < view.used;
        return (
          <g key={address}>
            <rect
              className={clsx(base.box, !reserved && styles.free, reserved && active.includes(slot) && base.active)}
              x={slots.x} y={slotY(slot) - slots.rowHeight / 2 + 2}
              width={slots.width} height={slots.rowHeight - 4} rx={4}
            />
            <text className={base.label} x={slots.x + 12} y={slotY(slot) + 1}>{address}</text>
            {cell && (
              <g className={clsx(styles.cell, !reserved && styles.old)}>
                <text className={base.label} x={slots.x + slots.nameX} y={slotY(slot) + 1}>{cell.name}</text>
                <Value x={right - 14} y={slotY(slot) + 1} textAnchor="end">{String(cell.value)}</Value>
              </g>
            )}
          </g>
        );
      })}

      <line className={styles.base} x1={slots.x} x2={right} y1={slots.bottom + 3} y2={slots.bottom + 3} />
      <text className={base.label} x={slots.x} y={slots.bottom + 18}>base</text>

      <g className={styles.pointer} style={{transform: `translateY(${pointerY}px)`}}>
        <path className={clsx(styles.arrow, active.includes('pointer') && styles.arrowActive)}
          d={`M${pointer.textX - 6} 0H${pointer.x}m6 -5l-6 5l6 5`} />
        <text className={base.label} x={pointer.textX} y={-7}>ponteiro</text>
        <text className={base.label} x={pointer.textX} y={8}>de pilha</text>
      </g>

      {parcels.map(({key, points, value}) => (
        <Parcel key={key} points={points} value={value} duration={duration} />
      ))}
    </svg>
  );
}
