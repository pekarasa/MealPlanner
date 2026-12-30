import type { Catalogue } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import {
  addDay,
  addLeftover,
  assignDish,
  changeStartDate,
  removeDay,
  removeLeftover,
  startPlan,
  unassignDish,
  type AssignmentError,
} from '../../domain/planEditing';
import {
  createInitialPlanningState,
  type Plan,
  type PlanningPhase,
  type PlanningState,
} from '../../domain/plan';
import { moveDayEntries, swapDays, type ReorderError } from '../../domain/planReordering';
import {
  deselectSuggestion,
  selectSuggestion,
  type SuggestionError,
} from '../../domain/suggestions';
import { err, ok, type Result } from '../../shared/result';

export function toggleSuggestion(
  catalogue: Catalogue,
  state: PlanningState,
  dishId: DishId,
  isSuggested: boolean,
): Result<PlanningState, SuggestionError> {
  if (!isSuggested) {
    return ok(removeDishFromPlanning(state, dishId));
  }

  const selection = selectSuggestion(catalogue, state.session, dishId);
  if (!selection.ok) {
    return selection;
  }
  return ok({ ...state, session: selection.value });
}

export function removeDishFromPlanning(state: PlanningState, dishId: DishId): PlanningState {
  return {
    ...state,
    session: deselectSuggestion(state.session, dishId),
    plan: state.plan === null ? null : unassignDish(state.plan, dishId),
  };
}

export function goToPhase(state: PlanningState, phase: PlanningPhase): PlanningState {
  return { ...state, session: { ...state.session, phase } };
}

export function startNewPlan(): PlanningState {
  return createInitialPlanningState();
}

export function beginPlanning(state: PlanningState, startDate: IsoDate): PlanningState {
  return { ...state, plan: startPlan(startDate) };
}

export function changePlanStart(
  state: PlanningState,
  startDate: IsoDate,
): Result<PlanningState, AssignmentError> {
  return updatePlan(state, (plan) => changeStartDate(plan, startDate));
}

export function addPlanDay(state: PlanningState): Result<PlanningState, AssignmentError> {
  return updatePlan(state, addDay);
}

export function removePlanDay(
  state: PlanningState,
  date: IsoDate,
): Result<PlanningState, AssignmentError> {
  if (state.plan === null) {
    return err({ code: 'noPlan' });
  }

  const removed = removeDay(state.plan, date);
  if (!removed.ok) {
    return removed;
  }
  return ok({ ...state, plan: removed.value });
}

export function placeDish(
  state: PlanningState,
  dishId: DishId,
  date: IsoDate,
): Result<PlanningState, AssignmentError> {
  return assignDish(state, dishId, date);
}

export function unplaceDish(
  state: PlanningState,
  dishId: DishId,
): Result<PlanningState, AssignmentError> {
  return updatePlan(state, (plan) => unassignDish(plan, dishId));
}

export function placeLeftover(
  state: PlanningState,
  dishId: DishId,
  date: IsoDate,
): Result<PlanningState, AssignmentError> {
  return addLeftover(state, dishId, date);
}

export function unplaceLeftover(
  state: PlanningState,
  date: IsoDate,
  dishId: DishId,
): Result<PlanningState, AssignmentError> {
  return updatePlan(state, (plan) => removeLeftover(plan, date, dishId));
}

export function swapPlanDays(
  state: PlanningState,
  firstDate: IsoDate,
  secondDate: IsoDate,
): Result<PlanningState, ReorderError> {
  if (state.plan === null) {
    return err({ code: 'noPlan' });
  }
  const swapped = swapDays(state.plan, firstDate, secondDate);
  if (!swapped.ok) {
    return swapped;
  }
  return ok({ ...state, plan: swapped.value });
}

export function movePlanDayContents(
  state: PlanningState,
  fromDate: IsoDate,
  toDate: IsoDate,
): Result<PlanningState, ReorderError> {
  if (state.plan === null) {
    return err({ code: 'noPlan' });
  }
  const moved = moveDayEntries(state.plan, fromDate, toDate);
  if (!moved.ok) {
    return moved;
  }
  return ok({ ...state, plan: moved.value });
}

function updatePlan(
  state: PlanningState,
  change: (plan: Plan) => Plan,
): Result<PlanningState, AssignmentError> {
  if (state.plan === null) {
    return err({ code: 'noPlan' });
  }
  return ok({ ...state, plan: change(state.plan) });
}
