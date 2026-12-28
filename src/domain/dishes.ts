import { err, ok, type Result } from '../shared/result';
import type { Catalogue, Dish } from './catalogue';
import { createDishId, type CategoryId, type DishId, type IdGenerator } from './ids';

export interface DishDraft {
  readonly title: string;
  readonly categoryIds: readonly CategoryId[];
  readonly ingredients: readonly string[];
  readonly source: string;
  readonly variant: string;
}

export type DishError =
  | { readonly code: 'titleRequired' }
  | { readonly code: 'unknownCategory'; readonly categoryId: CategoryId }
  | { readonly code: 'dishNotFound'; readonly dishId: DishId };

type DishFields = Omit<Dish, 'id'>;

export function addDish(
  catalogue: Catalogue,
  draft: DishDraft,
  generate: IdGenerator,
): Result<Catalogue, DishError> {
  const fields = validateDraft(catalogue, draft);
  if (!fields.ok) {
    return fields;
  }

  const dish: Dish = { id: createDishId(generate), ...fields.value };
  return ok({ ...catalogue, dishes: [...catalogue.dishes, dish] });
}

export function updateDish(
  catalogue: Catalogue,
  dishId: DishId,
  draft: DishDraft,
): Result<Catalogue, DishError> {
  if (!hasDish(catalogue, dishId)) {
    return err({ code: 'dishNotFound', dishId });
  }

  const fields = validateDraft(catalogue, draft);
  if (!fields.ok) {
    return fields;
  }

  const dishes = catalogue.dishes.map((dish) =>
    dish.id === dishId ? { id: dishId, ...fields.value } : dish,
  );
  return ok({ ...catalogue, dishes });
}

export function removeDish(catalogue: Catalogue, dishId: DishId): Result<Catalogue, DishError> {
  if (!hasDish(catalogue, dishId)) {
    return err({ code: 'dishNotFound', dishId });
  }

  return ok({ ...catalogue, dishes: catalogue.dishes.filter((dish) => dish.id !== dishId) });
}

function hasDish(catalogue: Catalogue, dishId: DishId): boolean {
  return catalogue.dishes.some((dish) => dish.id === dishId);
}

function validateDraft(catalogue: Catalogue, draft: DishDraft): Result<DishFields, DishError> {
  const title = draft.title.trim();
  if (title === '') {
    return err({ code: 'titleRequired' });
  }

  const unknownCategoryId = draft.categoryIds.find(
    (categoryId) => !catalogue.categories.some((category) => category.id === categoryId),
  );
  if (unknownCategoryId !== undefined) {
    return err({ code: 'unknownCategory', categoryId: unknownCategoryId });
  }

  return ok({
    title,
    categoryIds: [...new Set(draft.categoryIds)],
    ingredients: normaliseIngredients(draft.ingredients),
    source: optionalText(draft.source),
    variant: optionalText(draft.variant),
  });
}

function normaliseIngredients(ingredients: readonly string[]): string[] {
  const seenKeys = new Set<string>();
  const normalised: string[] = [];

  for (const ingredient of ingredients) {
    const trimmed = ingredient.trim();
    const key = trimmed.toLowerCase();
    if (trimmed !== '' && !seenKeys.has(key)) {
      seenKeys.add(key);
      normalised.push(trimmed);
    }
  }

  return normalised;
}

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
