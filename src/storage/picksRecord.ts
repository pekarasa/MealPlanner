import type { DishId } from '../domain/ids';
import { isObject, isStringArray, type JsonObject } from '../shared/json';
import { err, ok, type Result } from '../shared/result';
import type { StorageError } from './storageError';

const PICKS_SCHEMA_VERSION = 1;

export function toPicksRecord(pickedDishIds: readonly DishId[]): JsonObject {
  return { schemaVersion: PICKS_SCHEMA_VERSION, pickedDishIds };
}

export function parsePicksRecord(value: unknown): Result<DishId[], StorageError> {
  if (!isObject(value)) {
    return corrupt('stored data is not an object');
  }
  if (value.schemaVersion !== PICKS_SCHEMA_VERSION) {
    return err({ code: 'unsupportedVersion', version: value.schemaVersion });
  }
  if (!isStringArray(value.pickedDishIds)) {
    return corrupt('pickedDishIds must be a list of dish ids');
  }
  return ok(value.pickedDishIds as DishId[]);
}

function corrupt(reason: string): Result<never, StorageError> {
  return err({ code: 'corrupt', reason });
}
