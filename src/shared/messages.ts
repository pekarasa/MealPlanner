import type { StorageError } from '../storage/storageError';

export const STORAGE_ERROR_MESSAGES: Record<StorageError['code'], string> = {
  unavailable: 'Saving on this device is not possible. Changes will not be kept.',
  corrupt: 'Saved data could not be read. It is kept unchanged and changes are disabled.',
  unsupportedVersion: 'Saved data was written by a newer version of the app. Changes are disabled.',
  writeFailed: 'Changes could not be saved on this device.',
};

export function describeStorageError(error: StorageError): string {
  return STORAGE_ERROR_MESSAGES[error.code];
}
