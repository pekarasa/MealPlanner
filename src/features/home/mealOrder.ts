import type { Catalogue, Dish } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { primaryCategory } from './categoryColours';

export function listMeals(catalogue: Catalogue, pickedDishIds: readonly DishId[]): Dish[] {
  const categoryCount = catalogue.categories.length;

  function categoryRank(dish: Dish): number {
    const category = primaryCategory(catalogue, dish);
    return category === null ? categoryCount : catalogue.categories.indexOf(category);
  }

  return catalogue.dishes
    .filter((dish) => !pickedDishIds.includes(dish.id))
    .sort(
      (first, second) =>
        categoryRank(first) - categoryRank(second) || first.title.localeCompare(second.title),
    );
}
