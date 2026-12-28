import { weekdayName, type IsoDate } from '../../domain/dates';
import type { AssignmentError } from '../../domain/planEditing';
import type { ReorderError } from '../../domain/planReordering';
import type { SuggestionError } from '../../domain/suggestions';
import type { PlanningPhase } from '../../domain/plan';
import { describeStorageError } from '../../shared/messages';
import type { StorageError } from '../../storage/storageError';

export const STEP_LABELS: Record<PlanningPhase, string> = {
  1: 'Pick',
  2: 'Place',
  3: 'Discard',
  4: 'Reorder',
};

export const PLANNING_TEXT = {
  stepsLabel: 'Planning steps',
  back: 'Back',
  next: 'Next',
  startNewPlan: 'Start new plan',
  startNewPlanTitle: 'Start a new plan?',
  startNewPlanMessage:
    'The current plan and all picked suggestions are removed. Dishes in the catalogue are kept.',
  startNewPlanConfirm: 'Start new plan',
  cancel: 'Cancel',
  suggestionsHeading: 'Pick suggestions',
  noDishes: 'There are no dishes yet. Add dishes in the Dishes tab first.',
  searchLabel: 'Search by title or ingredient',
  noMatches: 'No dishes match your search.',
  uncategorisedGroup: 'Uncategorised',
  assignmentHeading: 'Place dishes on days',
  startHeading: 'Start date',
  startDateLabel: 'Start date',
  startPlanning: 'Start planning',
  changeStart: 'Change start date',
  addDay: 'Add day',
  noDays: 'No days yet. Add a day to start placing dishes.',
  unassignedHeading: 'Not placed yet',
  noSuggestions: 'Pick dishes in the step above first.',
  allPlaced: 'All picked dishes are placed.',
  discardHeading: 'Discard remaining suggestions',
  discardEmpty: 'No suggestions are left to discard.',
  discard: 'Discard',
  discardAll: 'Discard all remaining',
  selectHint: 'Tap a dish, then tap the day where it should go.',
  placeOn: 'Place on',
  remove: 'Remove',
  removeDay: 'Remove day',
  dishNoLongerExists: 'This dish no longer exists.',
  invalidDate: 'Enter a valid date.',
  dishNotSuggested: 'Only picked dishes can be placed on a day.',
  dishAlreadyPlaced: 'This dish is already placed on a day.',
  dayNotFound: 'This day is no longer part of the plan.',
  dayFull: 'This day already has two dishes.',
  leftoverNotAvailable:
    'A leftover needs a dish from an earlier day that is not yet a leftover here.',
  leftover: 'Rest',
  addLeftover: 'Add leftover',
  addLeftoverFrom: 'Rest from',
  noPlan: 'Start planning first.',
  leftoverBeforeDish:
    'This change would place a leftover before its dish. Remove the leftover first.',
  reorderHeading: 'Reorder days',
  reorderHint:
    'Drag a day to another day or use the swap buttons. Only the dishes move, the dates stay.',
  reorderEmpty: 'Add days first.',
  swapPrevious: 'Swap with previous day',
  swapNext: 'Swap with next day',
  moveHandle: 'Move',
  overviewHeading: 'Overview',
  overviewEmpty: 'The plan is empty. Place dishes on days to see them here.',
  overviewNothing: 'Nothing planned',
} as const;

export function pickedCountLabel(count: number): string {
  return `${count} picked`;
}

export function dayLabel(date: IsoDate): string {
  return `${weekdayName(date)}, ${date}`;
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
  return `${phase}. ${STEP_LABELS[phase]}`;
}
