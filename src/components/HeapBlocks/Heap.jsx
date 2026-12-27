import React from 'react';
import clsx from 'clsx';
import {Parcel, Value} from '../CpuAnimation/Diagram';
import base from '../CpuAnimation/styles.module.css';
import stackStyles from '../StackVariables/styles.module.css';
import styles from './styles.module.css';
import {HEAP_SIZE, NAMES} from './program';

const status = ({free, lost}) => (free ? 'livre' : lost ? 'perdido' : null);

export default function Heap({layout, className, code, frame, view, active, stage, step, duration}) {
  const {viewBox, code: program, stack, heap} = layout;
  const varY = (name) => stack.y + stack.rowHeight * (NAMES.indexOf(name) + 0.5);
  const blockTop = ({offset}) => heap.y + offset * heap.scale;
  const blockY = (block) => blockTop(block) + (block.size * heap.scale) / 2;
  const find = (address) => view.blocks.find((block) => block.address === address);
  const from = stack.x + stack.width;

  const parcels = stage === null ? [] : frame.stages[stage].trips.map(({name, address}) => ({
    key: `${step}-${stage}`,
    value: address,
    points: [[heap.x + 42, blockY(find(address))], [from - 34, varY(name)]],
  }));

  return (
    <svg className={clsx(base.diagram, className)} viewBox={`0 0 ${viewBox.join(' ')}`} aria-hidden="true">
      <text className={base.title} x={program.x} y={program.y - 14}>código</text>
      {code.map((text, line) => (
        <g key={`${line}-${text}`}>
          <rect
            className={clsx(base.box, frame.line === line && base.active)}
            x={program.x} y={program.y + program.rowHeight * line + 2}
            width={program.width} height={program.rowHeight - 4} rx={4}
          />
          <text className={clsx(base.value, stackStyles.still)} x={program.x + 12} y={program.y + program.rowHeight * (line + 0.5) + 1}>
            {text}
          </text>
        </g>
      ))}

      <text className={base.title} x={stack.x} y={stack.y - 14}>stack</text>
      {NAMES.map((name) => (
        <g key={name}>
          <rect
            className={clsx(base.box, active.includes(name) && base.active)}
            x={stack.x} y={varY(name) - stack.rowHeight / 2 + 2} width={stack.width} height={stack.rowHeight - 4} rx={4}
          />
          <text className={base.label} x={stack.x + 12} y={varY(name) + 1}>{name}</text>
          {view.pointers[name] && (
            <g className={clsx(view.stale.includes(name) && stackStyles.old)}>
              <Value x={from - 12} y={varY(name) + 1} textAnchor="end">{view.pointers[name]}</Value>
            </g>
          )}
        </g>
      ))}

      <text className={base.title} x={heap.x} y={heap.y - 14}>heap</text>
      <rect
        className={clsx(base.box, stackStyles.free)}
        x={heap.x} y={heap.y} width={heap.width} height={HEAP_SIZE * heap.scale} rx={4}
      />
      {view.blocks.map((block) => (
        <g key={`${block.address}-${block.free ? 'livre' : 'usado'}`}>
          <rect
            className={clsx(base.box, styles.block, block.free && styles.released, block.lost && styles.lost, active.includes(block.address) && base.active)}
            x={heap.x + 3} y={blockTop(block) + 2} width={heap.width - 6} height={block.size * heap.scale - 4} rx={4}
          />
          <text className={base.label} x={heap.x + 14} y={blockY(block) + 1}>{block.address}</text>
          <text className={base.label} x={heap.x + heap.width - 14} y={blockY(block) + 1} textAnchor="end">
            {status(block) ?? `${block.size} bytes`}
          </text>
        </g>
      ))}

      {NAMES.filter((name) => view.pointers[name]).map((name) => {
        const y1 = varY(name);
        const y2 = blockY(find(view.pointers[name]));
        const to = heap.x - 2;
        const middle = (from + to) / 2;
        return (
          <path
            key={`${name}-${view.pointers[name]}`}
            className={clsx(styles.arrow, active.includes(name) && styles.arrowActive, view.stale.includes(name) && styles.stale)}
            d={`M${from + 2} ${y1}C${middle} ${y1} ${middle} ${y2} ${to} ${y2}m-6 -4l6 4l-6 4`}
          />
        );
      })}

      {parcels.map(({key, points, value}) => <Parcel key={key} points={points} value={value} duration={duration} />)}
    </svg>
  );
}
