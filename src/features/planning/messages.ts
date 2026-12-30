import { weekdayIndex, type IsoDate } from '../../domain/dates';
import type { AssignmentError } from '../../domain/planEditing';
import type { ReorderError } from '../../domain/planReordering';
import type { SuggestionError } from '../../domain/suggestions';
import type { PlanningPhase } from '../../domain/plan';
import { format, liveTexts } from '../../i18n/translator';
import { describeStorageError } from '../../shared/messages';
import type { StorageError } from '../../storage/storageError';

export const PLANNING_TEXT = liveTexts((messages) => messages.planning);

export function pickedCountLabel(count: number): string {
  return format(PLANNING_TEXT.pickedCount, { count });
}

export function dayLabel(date: IsoDate): string {
  return format(PLANNING_TEXT.dayLabel, {
    weekday: PLANNING_TEXT.weekdays[weekdayIndex(date)],
    date,
  });
}

export function describePlanningError(
  error: SuggestionError | AssignmentError | ReorderError | StorageError,
): string {
  switch (error.code) {
    case 'dishNotFound':
      return PLANNING_TEXT.dishNoLongerExists;
    case 'dishNotSuggested':
      return PLANNING_TEXT.dishNotSuggested;
    case 'dishAlreadyAssigned':
      return PLANNING_TEXT.dishAlreadyPlaced;
    case 'dayNotFound':
      return PLANNING_TEXT.dayNotFound;
    case 'dayFull':
      return PLANNING_TEXT.dayFull;
    case 'leftoverNotAvailable':
      return PLANNING_TEXT.leftoverNotAvailable;
    case 'noPlan':
      return PLANNING_TEXT.noPlan;
    case 'leftoverBeforeDish':
      return PLANNING_TEXT.leftoverBeforeDish;
    case 'unavailable':
    case 'corrupt':
    case 'unsupportedVersion':
    case 'writeFailed':
      return describeStorageError(error);
  }
}

export function stepButtonLabel(phase: PlanningPhase): string {
  return format(PLANNING_TEXT.stepButton, { phase, label: PLANNING_TEXT.steps[phase] });
}
