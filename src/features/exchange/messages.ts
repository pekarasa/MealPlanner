import type { ImportSummary } from './mergeExchange';
import type { ImportError } from './parseExchange';

export const EXCHANGE_TEXT = {
  heading: 'Data',
  exportHeading: 'Export dishes',
  exportDescription: 'Download all dishes and categories as a JSON file.',
  exportButton: 'Export dishes',
  importHeading: 'Import dishes',
  importDescription:
    'Choose a JSON file exported from MealPlanner. Dishes that already exist are skipped.',
  importLabel: 'Import file',
  exampleHeading: 'Example dishes',
  exampleDescription:
    'Add the example dishes from the project documentation. Dishes that already exist are skipped.',
  exampleButton: 'Load example dishes',
  fileReadError: 'The file could not be read.',
  invalidJson: 'The file is not valid JSON.',
} as const;

export const EXPORT_FILE_NAME = 'mealplanner-dishes.json';

export function describeImportError(error: ImportError): string {
  switch (error.code) {
    case 'invalidJson':
      return EXCHANGE_TEXT.invalidJson;
    case 'unsupportedVersion':
      return `This file uses format version ${String(error.version)}, which is not supported.`;
    case 'invalidField':
      return `Invalid data at ${error.path}: ${error.problem}.`;
  }
}

export function describeImportSummary(summary: ImportSummary): string {
  const added = `${countOf(summary.addedDishes, 'dish', 'dishes')} and ${countOf(summary.addedCategories, 'category', 'categories')}`;
  const skipped = `${countOf(summary.skippedDishes, 'dish', 'dishes')} that already exist`;
  return `Added ${added}. Skipped ${skipped}.`;
}

function countOf(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
