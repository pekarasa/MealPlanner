import type { Dish } from '../../domain/catalogue';
import type { CategoryColour } from './categoryColours';
import styles from './MealCard.module.css';

interface MealCardProps {
  readonly dish: Dish;
  readonly colour: CategoryColour;
}

export function MealCard({ dish, colour }: MealCardProps) {
  return (
    <div className={styles.card} style={{ backgroundColor: colour.background, color: colour.text }}>
      <span className={styles.title}>{dish.title}</span>
      {dish.variant !== null && <span className={styles.variant}>{dish.variant}</span>}
    </div>
  );
}
