import { liveTexts } from '../i18n/translator';
import type { StorageError } from '../storage/storageError';

export const STORAGE_ERROR_MESSAGES: Readonly<Record<StorageError['code'], string>> = liveTexts(
  (messages) => messages.storageErrors,
);

export function describeStorageError(error: StorageError): string {
  return STORAGE_ERROR_MESSAGES[error.code];
}
