import { err, ok, type Result } from './result';

export type JsonObject = Record<string, unknown>;

export function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isStringOrNull(value: unknown): value is string | null {
  return value === null || isString(value);
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

export function parseArray<T>(
  value: unknown,
  parseItem: (item: unknown, index: number) => Result<T, string>,
): Result<T[], string> {
  if (!Array.isArray(value)) {
    return err('must be an array');
  }

  const items: T[] = [];
  for (const [index, item] of value.entries()) {
    const parsed = parseItem(item, index);
    if (!parsed.ok) {
      return err(`entry ${index}: ${parsed.error}`);
    }
    items.push(parsed.value);
  }
  return ok(items);
}
