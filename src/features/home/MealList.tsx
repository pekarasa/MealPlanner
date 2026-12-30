import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { dishColour } from './categoryColours';
import { listMeals } from './mealOrder';
import { MealCard } from './MealCard';
import { HOME_TEXT } from './messages';
import styles from './MealList.module.css';

interface MealListProps {
  readonly catalogue: Catalogue;
  readonly pickedDishIds: readonly DishId[];
}

export function MealList({ catalogue, pickedDishIds }: MealListProps) {
  const meals = listMeals(catalogue, pickedDishIds);

  if (meals.length === 0) {
    return (
      <p className={styles.empty}>
        {catalogue.dishes.length === 0 ? HOME_TEXT.emptyCatalogue : HOME_TEXT.allPicked}
      </p>
    );
  }

  return (
    <ul className={styles.list} aria-label={HOME_TEXT.listLabel}>
      {meals.map((dish) => (
        <li key={dish.id}>
          <MealCard dish={dish} colour={dishColour(catalogue, dish)} />
        </li>
      ))}
    </ul>
  );
}
