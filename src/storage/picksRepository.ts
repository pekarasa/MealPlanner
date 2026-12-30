import type { DishId } from '../domain/ids';
import { ok, type Result } from '../shared/result';
import { parsePicksRecord, toPicksRecord } from './picksRecord';
import { readRecord, writeRecord, type KeyValueStore } from './keyValueStore';
import type { StorageError } from './storageError';

export const PICKS_STORAGE_KEY = 'mealplanner.picks';

export function loadPicks(store: KeyValueStore): Result<DishId[], StorageError> {
  const record = readRecord(store, PICKS_STORAGE_KEY);
  if (!record.ok) {
    return record;
  }
  if (record.value === null) {
    return ok([]);
  }
  return parsePicksRecord(record.value);
}

export function savePicks(
  store: KeyValueStore,
  pickedDishIds: readonly DishId[],
): Result<void, StorageError> {
  return writeRecord(store, PICKS_STORAGE_KEY, toPicksRecord(pickedDishIds));
}
