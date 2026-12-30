import type { CSSProperties } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { WEEK_TEXT } from './messages';
import { ChipList } from './WeekChip';
import { weekDayDropId, type WeekTargetDropData } from './weekDragDrop';
import type { WeekDayView } from './weekView';
import styles from './WeekDayRow.module.css';

interface WeekDayRowProps {
  readonly day: WeekDayView;
  readonly catalogue: Catalogue;
  readonly onSelectDish: (dishId: DishId) => void;
}

export function WeekDayRow({ day, catalogue, onSelectDish }: WeekDayRowProps) {
  const data: WeekTargetDropData = { kind: 'weekTarget', target: day.index };
  const { setNodeRef, isOver } = useDroppable({ id: weekDayDropId(day.index), data });

  return (
    <li
      ref={setNodeRef}
      className={classNames(styles.row, day.tint !== null && styles.tinted, isOver && styles.over)}
      style={tintStyle(day)}
    >
      <span className={styles.label}>{day.label}</span>
      {day.dishes.length === 0 ? (
        <span className={styles.empty}>{WEEK_TEXT.dayEmpty}</span>
      ) : (
        <ChipList dishes={day.dishes} catalogue={catalogue} onSelect={onSelectDish} />
      )}
    </li>
  );
}

function classNames(...names: (string | false)[]): string {
  return names.filter(Boolean).join(' ');
}

function tintStyle(day: WeekDayView): CSSProperties | undefined {
  return day.tint === null ? undefined : ({ '--tint': day.tint.background } as CSSProperties);
}
