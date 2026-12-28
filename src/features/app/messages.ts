import type { StorageError } from '../../storage/storageError';

export const APP_TEXT = {
  title: 'MealPlanner',
  navigationLabel: 'Sections',
  comingSoon: 'Coming soon.',
} as const;

export const TAB_LABELS = {
  dishes: 'Dishes',
  plan: 'Plan',
  data: 'Data',
} as const;

export const STORAGE_ERROR_MESSAGES: Record<StorageError['code'], string> = {
  unavailable: 'Saving on this device is not possible. Changes will not be kept.',
  corrupt: 'Saved data could not be read. It is kept unchanged and changes are disabled.',
  unsupportedVersion: 'Saved data was written by a newer version of the app. Changes are disabled.',
  writeFailed: 'Changes could not be saved on this device.',
};
