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
  readonly onPick: (dishId: DishId) => void;
  readonly onOpen: (dishId: DishId) => void;
}

export function MealList({ catalogue, pickedDishIds, onPick, onOpen }: MealListProps) {
  const meals = listMeals(catalogue, pickedDishIds);

  if (meals.length === 0) {
    return (
      <p className={styles.empty}>
        {catalogue.dishes.length === 0 ? HOME_TEXT.emptyCatalogue : HOME_TEXT.allPicked}
      </p>
    );
  }

  return (
    <>
      <p className={styles.hint}>{HOME_TEXT.swipeHint}</p>
      <ul className={styles.list} aria-label={HOME_TEXT.listLabel}>
        {meals.map((dish) => (
          <li key={dish.id}>
            <MealCard
              dish={dish}
              colour={dishColour(catalogue, dish)}
              onPick={() => onPick(dish.id)}
              onOpen={() => onOpen(dish.id)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
