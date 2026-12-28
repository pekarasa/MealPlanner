import { createDefaultCatalogue, type Catalogue } from '../domain/catalogue';
import type { IdGenerator } from '../domain/ids';
import { err, ok, type Result } from '../shared/result';
import { parseCatalogueRecord, toCatalogueRecord } from './catalogueRecord';
import type { StorageError } from './storageError';

export const CATALOGUE_STORAGE_KEY = 'mealplanner.catalogue';

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export function openLocalStorage(): Result<KeyValueStore, StorageError> {
  try {
    return ok(window.localStorage);
  } catch (cause) {
    return err({ code: 'unavailable', cause });
  }
}

export function loadCatalogue(
  store: KeyValueStore,
  generate: IdGenerator,
): Result<Catalogue, StorageError> {
  let raw: string | null;
  try {
    raw = store.getItem(CATALOGUE_STORAGE_KEY);
  } catch (cause) {
    return err({ code: 'unavailable', cause });
  }

  if (raw === null) {
    return ok(createDefaultCatalogue(generate));
  }
  return parseStoredJson(raw);
}

export function saveCatalogue(
  store: KeyValueStore,
  catalogue: Catalogue,
): Result<void, StorageError> {
  try {
    store.setItem(CATALOGUE_STORAGE_KEY, JSON.stringify(toCatalogueRecord(catalogue)));
    return ok(undefined);
  } catch (cause) {
    return err({ code: 'writeFailed', cause });
  }
}

function parseStoredJson(raw: string): Result<Catalogue, StorageError> {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return err({ code: 'corrupt', reason: 'stored data is not valid JSON' });
  }
  return parseCatalogueRecord(value);
}
