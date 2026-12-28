import { describeStorageError } from '../../shared/messages';
import type { SuggestionError } from '../../domain/suggestions';
import type { StorageError } from '../../storage/storageError';

export const PLANNING_TEXT = {
  suggestionsHeading: 'Pick suggestions',
  noDishes: 'There are no dishes yet. Add dishes in the Dishes tab first.',
  uncategorisedGroup: 'Uncategorised',
  dishNoLongerExists: 'This dish no longer exists.',
} as const;

export function pickedCountLabel(count: number): string {
  return `${count} picked`;
}

export function describePlanningError(error: SuggestionError | StorageError): string {
  if (error.code === 'dishNotFound') {
    return PLANNING_TEXT.dishNoLongerExists;
  }
  return describeStorageError(error);
}
