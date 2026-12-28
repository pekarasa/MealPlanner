import type { StorageError } from '../../storage/storageError';
import type { CatalogueError } from './useCatalogue';

export const STORAGE_ERROR_MESSAGES: Record<StorageError['code'], string> = {
  unavailable: 'Saving on this device is not possible. Changes will not be kept.',
  corrupt: 'Saved data could not be read. It is kept unchanged and changes are disabled.',
  unsupportedVersion: 'Saved data was written by a newer version of the app. Changes are disabled.',
  writeFailed: 'Changes could not be saved on this device.',
};

export function describeCatalogueError(error: CatalogueError): string {
  switch (error.code) {
    case 'titleRequired':
      return 'Enter a title.';
    case 'unknownCategory':
      return 'A selected category no longer exists. Reload the page and try again.';
    case 'dishNotFound':
      return 'This dish no longer exists.';
    case 'nameRequired':
      return 'Enter a category name.';
    case 'nameTaken':
      return `A category named "${error.name}" already exists.`;
    case 'categoryNotFound':
      return 'This category no longer exists.';
    case 'unavailable':
    case 'corrupt':
    case 'unsupportedVersion':
    case 'writeFailed':
      return STORAGE_ERROR_MESSAGES[error.code];
  }
}
