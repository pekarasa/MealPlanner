import { createInitialPlanningState, type PlanningState } from '../domain/plan';
import { ok, type Result } from '../shared/result';
import { parsePlanningRecord, toPlanningRecord } from './planningRecord';
import { readRecord, writeRecord, type KeyValueStore } from './keyValueStore';
import type { StorageError } from './storageError';

export const PLANNING_STORAGE_KEY = 'mealplanner.planning';

export function loadPlanning(store: KeyValueStore): Result<PlanningState, StorageError> {
  const record = readRecord(store, PLANNING_STORAGE_KEY);
  if (!record.ok) {
    return record;
  }
  if (record.value === null) {
    return ok(createInitialPlanningState());
  }
  return parsePlanningRecord(record.value);
}

export function savePlanning(
  store: KeyValueStore,
  state: PlanningState,
): Result<void, StorageError> {
  return writeRecord(store, PLANNING_STORAGE_KEY, toPlanningRecord(state));
}
