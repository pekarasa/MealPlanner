import type { Catalogue, Category, Dish } from '../domain/catalogue';
import type { CategoryId, DishId } from '../domain/ids';
import { err, ok, type Result } from '../shared/result';
import type { StorageError } from './storageError';

export const CATALOGUE_SCHEMA_VERSION = 1;

type JsonObject = Record<string, unknown>;

export function toCatalogueRecord(catalogue: Catalogue): JsonObject {
  return {
    schemaVersion: CATALOGUE_SCHEMA_VERSION,
    categories: catalogue.categories,
    dishes: catalogue.dishes,
  };
}

export function parseCatalogueRecord(value: unknown): Result<Catalogue, StorageError> {
  if (!isObject(value)) {
    return corrupt('stored data is not an object');
  }
  if (value.schemaVersion !== CATALOGUE_SCHEMA_VERSION) {
    return err({ code: 'unsupportedVersion', version: value.schemaVersion });
  }

  const categories = parseList(value.categories, 'categories', parseCategory);
  if (!categories.ok) {
    return categories;
  }
  const dishes = parseList(value.dishes, 'dishes', parseDish);
  if (!dishes.ok) {
    return dishes;
  }

  const danglingReason = findDanglingCategoryReference(categories.value, dishes.value);
  if (danglingReason !== null) {
    return corrupt(danglingReason);
  }

  return ok({ categories: categories.value, dishes: dishes.value });
}

function parseCategory(value: unknown): Result<Category, string> {
  if (!isObject(value)) {
    return err('category must be an object');
  }
  if (!isString(value.id)) {
    return err('category id must be a string');
  }
  if (!isString(value.name)) {
    return err('category name must be a string');
  }

  return ok({ id: value.id as CategoryId, name: value.name });
}

function parseDish(value: unknown): Result<Dish, string> {
  if (!isObject(value)) {
    return err('dish must be an object');
  }
  if (!isString(value.id)) {
    return err('dish id must be a string');
  }
  if (!isString(value.title)) {
    return err('dish title must be a string');
  }
  if (!isStringArray(value.categoryIds)) {
    return err(`dish "${value.title}" has invalid categoryIds`);
  }
  if (!isStringArray(value.ingredients)) {
    return err(`dish "${value.title}" has invalid ingredients`);
  }
  if (!isStringOrNull(value.source) || !isStringOrNull(value.variant)) {
    return err(`dish "${value.title}" has invalid source or variant`);
  }

  return ok({
    id: value.id as DishId,
    title: value.title,
    categoryIds: value.categoryIds as CategoryId[],
    ingredients: value.ingredients,
    source: value.source,
    variant: value.variant,
  });
}

function parseList<T>(
  value: unknown,
  field: string,
  parseItem: (item: unknown) => Result<T, string>,
): Result<T[], StorageError> {
  if (!Array.isArray(value)) {
    return corrupt(`"${field}" must be an array`);
  }

  const items: T[] = [];
  for (const item of value) {
    const parsed = parseItem(item);
    if (!parsed.ok) {
      return corrupt(`invalid entry in "${field}": ${parsed.error}`);
    }
    items.push(parsed.value);
  }
  return ok(items);
}

function findDanglingCategoryReference(categories: Category[], dishes: Dish[]): string | null {
  const knownIds = new Set<string>(categories.map((category) => category.id));

  for (const dish of dishes) {
    const unknownId = dish.categoryIds.find((categoryId) => !knownIds.has(categoryId));
    if (unknownId !== undefined) {
      return `dish "${dish.title}" references unknown category "${unknownId}"`;
    }
  }
  return null;
}

function corrupt(reason: string): Result<never, StorageError> {
  return err({ code: 'corrupt', reason });
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isStringOrNull(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}
