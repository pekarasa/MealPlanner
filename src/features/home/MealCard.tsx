import type { Dish } from '../../domain/catalogue';
import type { CategoryColour } from './categoryColours';
import { HOME_TEXT, pickMealLabel } from './messages';
import { useSwipeToPick } from './useSwipeToPick';
import styles from './MealCard.module.css';

interface MealCardProps {
  readonly dish: Dish;
  readonly colour: CategoryColour;
  readonly onPick: () => void;
}

export function MealCard({ dish, colour, onPick }: MealCardProps) {
  const swipe = useSwipeToPick(onPick);

  return (
    <div className={styles.swipeArea}>
      <div className={styles.action} aria-hidden="true">
        {HOME_TEXT.pick}
      </div>
      <div
        className={swipe.isDragging ? `${styles.card} ${styles.dragging}` : styles.card}
        style={{
          backgroundColor: colour.background,
          color: colour.text,
          transform: `translateX(${swipe.offset}px)`,
        }}
        {...swipe.handlers}
      >
        <span className={styles.title}>{dish.title}</span>
        {dish.variant !== null && <span className={styles.variant}>{dish.variant}</span>}
      </div>
      <button
        type="button"
        className={styles.pickButton}
        aria-label={pickMealLabel(dish.title)}
        onClick={onPick}
      >
        {HOME_TEXT.pick}
      </button>
    </div>
  );
}
