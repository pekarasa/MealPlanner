import { describeStorageError } from '../../shared/messages';
import type { CatalogueError } from './useCatalogue';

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
      return describeStorageError(error);
  }
}
