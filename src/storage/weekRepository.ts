import type { WeekPlan } from '../domain/week';
import { ok, type Result } from '../shared/result';
import { parseWeekRecord, toWeekRecord } from './weekRecord';
import { readRecord, writeRecord, type KeyValueStore } from './keyValueStore';
import type { StorageError } from './storageError';

export const WEEK_STORAGE_KEY = 'mealplanner.week';

export function loadWeek(store: KeyValueStore): Result<WeekPlan | null, StorageError> {
  const record = readRecord(store, WEEK_STORAGE_KEY);
  if (!record.ok) {
    return record;
  }
  if (record.value === null) {
    return ok(null);
  }
  return parseWeekRecord(record.value);
}

export function saveWeek(store: KeyValueStore, week: WeekPlan | null): Result<void, StorageError> {
  return writeRecord(store, WEEK_STORAGE_KEY, toWeekRecord(week));
}
