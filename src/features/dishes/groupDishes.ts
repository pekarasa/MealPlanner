import type { Catalogue, Dish } from '../../domain/catalogue';

export interface DishGroup {
  readonly key: string;
  readonly name: string;
  readonly dishes: readonly Dish[];
}

export const UNCATEGORISED_KEY = 'uncategorised';

export function groupDishesByCategory(
  catalogue: Catalogue,
  uncategorisedName: string,
): DishGroup[] {
  const categoryGroups = catalogue.categories
    .map((category) => ({
      key: category.id,
      name: category.name,
      dishes: sortByTitle(
        catalogue.dishes.filter((dish) => dish.categoryIds.includes(category.id)),
      ),
    }))
    .filter((group) => group.dishes.length > 0);

  const uncategorisedDishes = catalogue.dishes.filter((dish) => dish.categoryIds.length === 0);
  if (uncategorisedDishes.length === 0) {
    return categoryGroups;
  }

  return [
    ...categoryGroups,
    {
      key: UNCATEGORISED_KEY,
      name: uncategorisedName,
      dishes: sortByTitle(uncategorisedDishes),
    },
  ];
}

function sortByTitle(dishes: readonly Dish[]): Dish[] {
  return [...dishes].sort((first, second) => first.title.localeCompare(second.title));
}
