import { parseIsoDate, type IsoDate } from '../domain/dates';
import { isString } from '../shared/json';
import { err, ok, type Result } from '../shared/result';

export function parseDate(value: unknown): Result<IsoDate, string> {
  if (!isString(value)) {
    return err('date must be a text');
  }

  const parsed = parseIsoDate(value);
  if (!parsed.ok) {
    return err(`has an invalid date "${value}"`);
  }
  return ok(parsed.value);
}
