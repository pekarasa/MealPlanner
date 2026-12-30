import { isObject, isString } from '../../shared/json';
import { err, ok, type Result } from '../../shared/result';
import { caseInsensitiveKey } from '../../shared/text';
import {
  EXCHANGE_FORMAT_VERSION,
  type ExchangeDish,
  type ExchangeDocument,
} from './exchangeFormat';

export type ImportError =
  | { readonly code: 'invalidJson' }
  | { readonly code: 'unsupportedVersion'; readonly version: unknown }
  | { readonly code: 'invalidField'; readonly path: string; readonly problem: FieldProblem };

export type FieldProblem =
  | { readonly code: 'notDocument' | 'notObject' | 'notList' | 'notText' | 'notOptionalText' }
  | { readonly code: 'duplicate'; readonly value: string };

export function parseExchangeDocument(text: string): Result<ExchangeDocument, ImportError> {
  const json = parseJson(text);
  if (!json.ok) {
    return json;
  }
  return parseDocument(json.value);
}

function parseJson(text: string): Result<unknown, ImportError> {
  try {
    return ok(JSON.parse(text));
  } catch {
    return err({ code: 'invalidJson' });
  }
}

function parseDocument(value: unknown): Result<ExchangeDocument, ImportError> {
  if (!isObject(value)) {
    return invalid('document', { code: 'notDocument' });
  }
  if (value.version !== EXCHANGE_FORMAT_VERSION) {
    return err({ code: 'unsupportedVersion', version: value.version });
  }

  const categories = parseList(value.categories, 'categories', parseText);
  if (!categories.ok) {
    return categories;
  }
  const duplicate = findDuplicateCategory(categories.value);
  if (duplicate !== null) {
    return invalid('categories', { code: 'duplicate', value: duplicate });
  }

  const dishes = parseList(value.dishes, 'dishes', parseDish);
  if (!dishes.ok) {
    return dishes;
  }

  return ok({
    version: EXCHANGE_FORMAT_VERSION,
    categories: categories.value,
    dishes: dishes.value,
  });
}

function parseDish(value: unknown, path: string): Result<ExchangeDish, ImportError> {
  if (!isObject(value)) {
    return invalid(path, { code: 'notObject' });
  }

  const title = parseText(value.title, `${path}.title`);
  if (!title.ok) {
    return title;
  }
  const categories = parseList(value.categories, `${path}.categories`, parseText);
  if (!categories.ok) {
    return categories;
  }
  const ingredients = parseList(value.ingredients, `${path}.ingredients`, parseText);
  if (!ingredients.ok) {
    return ingredients;
  }
  const source = parseOptionalText(value.source, `${path}.source`);
  if (!source.ok) {
    return source;
  }
  const variant = parseOptionalText(value.variant, `${path}.variant`);
  if (!variant.ok) {
    return variant;
  }

  return ok({
    title: title.value,
    categories: categories.value,
    ingredients: ingredients.value,
    source: source.value,
    variant: variant.value,
  });
}

function parseList<T>(
  value: unknown,
  path: string,
  parseItem: (item: unknown, itemPath: string) => Result<T, ImportError>,
): Result<T[], ImportError> {
  if (!Array.isArray(value)) {
    return invalid(path, { code: 'notList' });
  }

  const items: T[] = [];
  for (const [index, item] of value.entries()) {
    const parsed = parseItem(item, `${path}[${index}]`);
    if (!parsed.ok) {
      return parsed;
    }
    items.push(parsed.value);
  }
  return ok(items);
}

function parseText(value: unknown, path: string): Result<string, ImportError> {
  if (!isString(value) || value.trim() === '') {
    return invalid(path, { code: 'notText' });
  }
  return ok(value);
}

function parseOptionalText(value: unknown, path: string): Result<string | null, ImportError> {
  if (value === undefined || value === null) {
    return ok(null);
  }
  if (!isString(value)) {
    return invalid(path, { code: 'notOptionalText' });
  }
  return ok(value);
}

function findDuplicateCategory(names: readonly string[]): string | null {
  const seenKeys = new Set<string>();
  for (const name of names) {
    const key = caseInsensitiveKey(name);
    if (seenKeys.has(key)) {
      return name;
    }
    seenKeys.add(key);
  }
  return null;
}

function invalid(path: string, problem: FieldProblem): Result<never, ImportError> {
  return err({ code: 'invalidField', path, problem });
}
