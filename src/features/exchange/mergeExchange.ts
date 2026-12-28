import type { Catalogue, Category } from '../../domain/catalogue';
import { addDish, type DishDraft, type DishError } from '../../domain/dishes';
import { createCategory, type CategoryError } from '../../domain/categories';
import type { CategoryId, IdGenerator } from '../../domain/ids';
import { ok, type Result } from '../../shared/result';
import { caseInsensitiveKey } from '../../shared/text';
import type { ExchangeDish, ExchangeDocument } from './exchangeFormat';

export interface ImportSummary {
  readonly addedCategories: number;
  readonly addedDishes: number;
  readonly skippedDishes: number;
}

export interface MergeOutcome {
  readonly catalogue: Catalogue;
  readonly summary: ImportSummary;
}

export type MergeError = CategoryError | DishError;

export function mergeExchangeDocument(
  catalogue: Catalogue,
  document: ExchangeDocument,
  generate: IdGenerator,
): Result<MergeOutcome, MergeError> {
  const withCategories = ensureCategories(catalogue, categoryNamesOf(document), generate);
  if (!withCategories.ok) {
    return withCategories;
  }

  let current = withCategories.value;
  let addedDishes = 0;
  let skippedDishes = 0;
  for (const dish of document.dishes) {
    if (hasDishTitled(current, dish.title)) {
      skippedDishes += 1;
      continue;
    }

    const added = addDish(current, toDishDraft(current, dish), generate);
    if (!added.ok) {
      return added;
    }
    current = added.value;
    addedDishes += 1;
  }

  return ok({
    catalogue: current,
    summary: {
      addedCategories: current.categories.length - catalogue.categories.length,
      addedDishes,
      skippedDishes,
    },
  });
}

function categoryNamesOf(document: ExchangeDocument): string[] {
  return [...document.categories, ...document.dishes.flatMap((dish) => dish.categories)];
}

function ensureCategories(
  catalogue: Catalogue,
  names: readonly string[],
  generate: IdGenerator,
): Result<Catalogue, CategoryError> {
  let current = catalogue;
  for (const name of names) {
    if (findCategoryByName(current, name) !== undefined) {
      continue;
    }

    const created = createCategory(current, name, generate);
    if (!created.ok) {
      return created;
    }
    current = created.value;
  }
  return ok(current);
}

function hasDishTitled(catalogue: Catalogue, title: string): boolean {
  const key = caseInsensitiveKey(title);
  return catalogue.dishes.some((dish) => caseInsensitiveKey(dish.title) === key);
}

function toDishDraft(catalogue: Catalogue, dish: ExchangeDish): DishDraft {
  return {
    title: dish.title,
    categoryIds: dish.categories.map((name) => resolveCategoryId(catalogue, name)),
    ingredients: dish.ingredients,
    source: dish.source ?? '',
    variant: dish.variant ?? '',
  };
}

function resolveCategoryId(catalogue: Catalogue, name: string): CategoryId {
  const category = findCategoryByName(catalogue, name);
  if (category === undefined) {
    throw new Error(`category "${name}" was not created before resolving dishes`);
  }
  return category.id;
}

function findCategoryByName(catalogue: Catalogue, name: string): Category | undefined {
  const key = caseInsensitiveKey(name);
  return catalogue.categories.find((category) => caseInsensitiveKey(category.name) === key);
}
