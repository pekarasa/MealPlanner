import { format, liveTexts, plural } from '../../i18n/translator';
import type { ImportSummary } from './mergeExchange';
import type { FieldProblem, ImportError } from './parseExchange';

export const EXCHANGE_TEXT = liveTexts((messages) => messages.exchange);

export const EXPORT_FILE_NAME = 'mealplanner-dishes.json';

export function describeImportError(error: ImportError): string {
  switch (error.code) {
    case 'invalidJson':
      return EXCHANGE_TEXT.invalidJson;
    case 'unsupportedVersion':
      return format(EXCHANGE_TEXT.unsupportedVersion, { version: String(error.version) });
    case 'invalidField':
      return format(EXCHANGE_TEXT.invalidField, {
        path: error.path,
        problem: describeFieldProblem(error.problem),
      });
  }
}

function describeFieldProblem(problem: FieldProblem): string {
  const template = EXCHANGE_TEXT.fieldProblems[problem.code];
  return problem.code === 'duplicate' ? format(template, { value: problem.value }) : template;
}

export function describeImportSummary(summary: ImportSummary): string {
  return format(EXCHANGE_TEXT.importSummary, {
    dishes: plural(EXCHANGE_TEXT.dishCount, summary.addedDishes),
    categories: plural(EXCHANGE_TEXT.categoryCount, summary.addedCategories),
    skipped: plural(EXCHANGE_TEXT.dishCount, summary.skippedDishes),
  });
}
