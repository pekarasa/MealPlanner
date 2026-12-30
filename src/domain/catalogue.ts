import {
  createCategoryId,
  createDishId,
  type CategoryId,
  type DishId,
  type IdGenerator,
} from './ids';
import { STARTER_CATEGORY_NAMES, STARTER_DISHES } from './starterDishes';

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
}

export interface Dish {
  readonly id: DishId;
  readonly title: string;
  readonly categoryIds: readonly CategoryId[];
  readonly ingredients: readonly string[];
  readonly source: string | null;
  readonly variant: string | null;
}

export interface Catalogue {
  readonly categories: readonly Category[];
  readonly dishes: readonly Dish[];
}

export function createDefaultCatalogue(generate: IdGenerator): Catalogue {
  const categories: Category[] = STARTER_CATEGORY_NAMES.map((name) => ({
    id: createCategoryId(generate),
    name,
  }));

  const dishes: Dish[] = STARTER_DISHES.map((starter) => {
    const category = categories.find((candidate) => candidate.name === starter.category);
    return {
      id: createDishId(generate),
      title: starter.title,
      categoryIds: category === undefined ? [] : [category.id],
      ingredients: [...starter.ingredients],
      source: starter.source,
      variant: starter.variant,
    };
  });

  return { categories, dishes };
}
