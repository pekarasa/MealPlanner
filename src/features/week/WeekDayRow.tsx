import type { CSSProperties } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import { ChipList } from './WeekChip';
import type { WeekDayView } from './weekView';
import styles from './WeekDayRow.module.css';

interface WeekDayRowProps {
  readonly day: WeekDayView;
  readonly catalogue: Catalogue;
}

export function WeekDayRow({ day, catalogue }: WeekDayRowProps) {
  return (
    <li
      className={day.tint === null ? styles.row : `${styles.row} ${styles.tinted}`}
      style={tintStyle(day)}
    >
      <span className={styles.label}>{day.label}</span>
      <ChipList dishes={day.dishes} catalogue={catalogue} />
    </li>
  );
}

function tintStyle(day: WeekDayView): CSSProperties | undefined {
  return day.tint === null ? undefined : ({ '--tint': day.tint.background } as CSSProperties);
}
