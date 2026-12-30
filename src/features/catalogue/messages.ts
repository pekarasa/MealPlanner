import { format, liveTexts } from '../../i18n/translator';
import { describeStorageError } from '../../shared/messages';
import type { CatalogueError } from './useCatalogue';

const CATALOGUE_ERROR_TEXT = liveTexts((messages) => messages.catalogueErrors);

export function describeCatalogueError(error: CatalogueError): string {
  switch (error.code) {
    case 'titleRequired':
      return CATALOGUE_ERROR_TEXT.titleRequired;
    case 'unknownCategory':
      return CATALOGUE_ERROR_TEXT.unknownCategory;
    case 'dishNotFound':
      return CATALOGUE_ERROR_TEXT.dishNotFound;
    case 'nameRequired':
      return CATALOGUE_ERROR_TEXT.nameRequired;
    case 'nameTaken':
      return format(CATALOGUE_ERROR_TEXT.nameTaken, { name: error.name });
    case 'categoryNotFound':
      return CATALOGUE_ERROR_TEXT.categoryNotFound;
    case 'unavailable':
    case 'corrupt':
    case 'unsupportedVersion':
    case 'writeFailed':
      return describeStorageError(error);
  }
}
