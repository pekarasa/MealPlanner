import { createDefaultCatalogue, type Catalogue } from '../domain/catalogue';
import type { IdGenerator } from '../domain/ids';
import type { Result } from '../shared/result';
import { parseCatalogueRecord, toCatalogueRecord } from './catalogueRecord';
import { readRecord, writeRecord, type KeyValueStore } from './keyValueStore';
import type { StorageError } from './storageError';

export const CATALOGUE_STORAGE_KEY = 'mealplanner.catalogue';

export function loadCatalogue(
  store: KeyValueStore,
  generate: IdGenerator,
): Result<Catalogue, StorageError> {
  const record = readRecord(store, CATALOGUE_STORAGE_KEY);
  if (!record.ok) {
    return record;
  }
  if (record.value === null) {
    return { ok: true, value: createDefaultCatalogue(generate) };
  }
  return parseCatalogueRecord(record.value);
}

export function saveCatalogue(
  store: KeyValueStore,
  catalogue: Catalogue,
): Result<void, StorageError> {
  return writeRecord(store, CATALOGUE_STORAGE_KEY, toCatalogueRecord(catalogue));
}
