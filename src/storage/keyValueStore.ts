import { err, ok, type Result } from '../shared/result';
import type { StorageError } from './storageError';

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export function openLocalStorage(): Result<KeyValueStore, StorageError> {
  try {
    return ok(window.localStorage);
  } catch (cause) {
    return err({ code: 'unavailable', cause });
  }
}

export function readRecord(store: KeyValueStore, key: string): Result<unknown, StorageError> {
  let raw: string | null;
  try {
    raw = store.getItem(key);
  } catch (cause) {
    return err({ code: 'unavailable', cause });
  }

  if (raw === null) {
    return ok(null);
  }
  return parseJson(raw);
}

export function writeRecord(
  store: KeyValueStore,
  key: string,
  record: unknown,
): Result<void, StorageError> {
  try {
    store.setItem(key, JSON.stringify(record));
    return ok(undefined);
  } catch (cause) {
    return err({ code: 'writeFailed', cause });
  }
}

function parseJson(raw: string): Result<unknown, StorageError> {
  try {
    return ok(JSON.parse(raw));
  } catch {
    return err({ code: 'corrupt', reason: 'stored data is not valid JSON' });
  }
}
