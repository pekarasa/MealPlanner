import { useDroppable } from '@dnd-kit/core';
import type { Catalogue, Dish } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { DISCARD_AREA } from '../../domain/weekMoves';
import { ChipList } from './WeekChip';
import { DISCARD_DROP_ID, type WeekTargetDropData } from './weekDragDrop';
import { WEEK_TEXT } from './messages';
import styles from './WeekDiscardArea.module.css';

interface WeekDiscardAreaProps {
  readonly dishes: readonly Dish[];
  readonly catalogue: Catalogue;
  readonly onSelectDish: (dishId: DishId) => void;
}

export function WeekDiscardArea({ dishes, catalogue, onSelectDish }: WeekDiscardAreaProps) {
  const data: WeekTargetDropData = { kind: 'weekTarget', target: DISCARD_AREA };
  const { setNodeRef, isOver } = useDroppable({ id: DISCARD_DROP_ID, data });

  return (
    <section
      ref={setNodeRef}
      className={isOver ? `${styles.area} ${styles.over}` : styles.area}
      aria-label={WEEK_TEXT.discardArea}
    >
      <h3 className={styles.title}>{WEEK_TEXT.discardArea}</h3>
      {dishes.length === 0 ? (
        <p className={styles.muted}>{WEEK_TEXT.discardEmpty}</p>
      ) : (
        <ChipList dishes={dishes} catalogue={catalogue} onSelect={onSelectDish} />
      )}
    </section>
  );
}
