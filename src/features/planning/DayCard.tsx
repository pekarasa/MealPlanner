import { useDroppable } from '@dnd-kit/core';
import type { Catalogue } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import type { PlanDay, PlanEntry } from '../../domain/plan';
import { dayDropId, type DayDropData } from './dragDrop';
import { dishTitle } from './dishTitle';
import { dayLabel, PLANNING_TEXT } from './messages';
import styles from './AssignmentStep.module.css';

interface DayCardProps {
  readonly day: PlanDay;
  readonly catalogue: Catalogue;
  readonly selectedDishId: DishId | null;
  readonly leftoverCandidates: readonly DishId[];
  readonly onPlaceSelected: (date: IsoDate) => void;
  readonly onAddLeftover: (dishId: DishId) => void;
  readonly onRemoveEntry: (entry: PlanEntry) => void;
  readonly onRemoveDay: () => void;
}

export function DayCard({
  day,
  catalogue,
  selectedDishId,
  leftoverCandidates,
  onPlaceSelected,
  onAddLeftover,
  onRemoveEntry,
  onRemoveDay,
}: DayCardProps) {
  const label = dayLabel(day.date);
  const data: DayDropData = { kind: 'day', date: day.date };
  const { setNodeRef, isOver } = useDroppable({ id: dayDropId(day.date), data });

  return (
    <li ref={setNodeRef} className={isOver ? `${styles.day} ${styles.dropTarget}` : styles.day}>
      <h4>{label}</h4>
      <ul className={styles.entries}>
        {day.entries.map((entry) => {
          const title = dishTitle(catalogue, entry.dishId);
          const prefix = entry.kind === 'leftover' ? `${PLANNING_TEXT.leftover}: ` : '';
          return (
            <li key={`${entry.kind}-${entry.dishId}`} className={styles.entry}>
              <span>{`${prefix}${title}`}</span>
              <button
                type="button"
                aria-label={`${PLANNING_TEXT.remove} ${title} from ${label}`}
                onClick={() => onRemoveEntry(entry)}
              >
                {PLANNING_TEXT.remove}
              </button>
            </li>
          );
        })}
      </ul>

      {leftoverCandidates.length > 0 && (
        <div className={styles.leftovers}>
          <span>{PLANNING_TEXT.addLeftoverFrom}</span>
          {leftoverCandidates.map((dishId) => {
            const title = dishTitle(catalogue, dishId);
            return (
              <button
                key={dishId}
                type="button"
                aria-label={`${PLANNING_TEXT.addLeftover} ${title} on ${label}`}
                onClick={() => onAddLeftover(dishId)}
              >
                {title}
              </button>
            );
          })}
        </div>
      )}

      <div className={styles.dayActions}>
        {selectedDishId !== null && (
          <button
            type="button"
            className={styles.primary}
            onClick={() => onPlaceSelected(day.date)}
          >
            {`${PLANNING_TEXT.placeOn} ${label}`}
          </button>
        )}
        <button
          type="button"
          aria-label={`${PLANNING_TEXT.removeDay} ${label}`}
          onClick={onRemoveDay}
        >
          {PLANNING_TEXT.removeDay}
        </button>
      </div>
    </li>
  );
}
