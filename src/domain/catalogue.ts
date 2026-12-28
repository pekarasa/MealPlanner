import { createCategoryId, type CategoryId, type DishId, type IdGenerator } from './ids';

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

export const DEFAULT_CATEGORY_NAMES: readonly string[] = ['Potatoes', 'Pasta', 'Rice'];

export function createDefaultCatalogue(generate: IdGenerator): Catalogue {
  return {
    categories: DEFAULT_CATEGORY_NAMES.map((name) => ({
      id: createCategoryId(generate),
      name,
    })),
    dishes: [],
  };
}
