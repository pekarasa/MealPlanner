import { err, ok, type Result } from '../shared/result';
import { addDays, type IsoDate } from './dates';
import type { DishId } from './ids';
import { addEntryToDay, type Plan, type PlanDay, type PlanningState } from './plan';

export type AssignmentError =
  | { readonly code: 'noPlan' }
  | { readonly code: 'dishNotSuggested'; readonly dishId: DishId }
  | { readonly code: 'dishAlreadyAssigned'; readonly dishId: DishId }
  | { readonly code: 'dayNotFound'; readonly date: IsoDate }
  | { readonly code: 'dayFull'; readonly date: IsoDate }
  | { readonly code: 'leftoverNotAvailable'; readonly dishId: DishId; readonly date: IsoDate };

export function startPlan(startDate: IsoDate): Plan {
  return { startDate, days: [] };
}

export function changeStartDate(plan: Plan, startDate: IsoDate): Plan {
  return { startDate, days: redateDays(startDate, plan.days) };
}

export function addDay(plan: Plan): Plan {
  const nextDay: PlanDay = { date: addDays(plan.startDate, plan.days.length), entries: [] };
  return { ...plan, days: [...plan.days, nextDay] };
}

export function removeDay(plan: Plan, date: IsoDate): Result<Plan, AssignmentError> {
  if (!plan.days.some((day) => day.date === date)) {
    return err({ code: 'dayNotFound', date });
  }

  const remaining = plan.days.filter((day) => day.date !== date);
  return ok({ ...plan, days: pruneLeftovers(redateDays(plan.startDate, remaining)) });
}

export function assignDish(
  state: PlanningState,
  dishId: DishId,
  date: IsoDate,
): Result<PlanningState, AssignmentError> {
  const plan = state.plan;
  if (plan === null) {
    return err({ code: 'noPlan' });
  }
  if (!state.session.suggestedDishIds.includes(dishId)) {
    return err({ code: 'dishNotSuggested', dishId });
  }
  if (isAssigned(plan, dishId)) {
    return err({ code: 'dishAlreadyAssigned', dishId });
  }

  const day = plan.days.find((candidate) => candidate.date === date);
  if (day === undefined) {
    return err({ code: 'dayNotFound', date });
  }
  const updated = addEntryToDay(day, { kind: 'dish', dishId });
  if (!updated.ok) {
    return err({ code: 'dayFull', date });
  }

  const days = plan.days.map((candidate) => (candidate.date === date ? updated.value : candidate));
  return ok({ ...state, plan: { ...plan, days } });
}

export function unassignDish(plan: Plan, dishId: DishId): Plan {
  const days = plan.days.map((day) => ({
    ...day,
    entries: day.entries.filter((entry) => entry.dishId !== dishId),
  }));
  return { ...plan, days: pruneLeftovers(days) };
}

export function leftoverCandidates(plan: Plan, date: IsoDate): DishId[] {
  const dayIndex = plan.days.findIndex((day) => day.date === date);
  if (dayIndex === -1) {
    return [];
  }

  const day = plan.days[dayIndex];
  const earlierDishIds = plan.days
    .slice(0, dayIndex)
    .flatMap((earlier) => earlier.entries)
    .filter((entry) => entry.kind === 'dish')
    .map((entry) => entry.dishId);
  return earlierDishIds.filter(
    (dishId) => !day.entries.some((entry) => entry.kind === 'leftover' && entry.dishId === dishId),
  );
}

export function addLeftover(
  state: PlanningState,
  dishId: DishId,
  date: IsoDate,
): Result<PlanningState, AssignmentError> {
  const plan = state.plan;
  if (plan === null) {
    return err({ code: 'noPlan' });
  }

  const day = plan.days.find((candidate) => candidate.date === date);
  if (day === undefined) {
    return err({ code: 'dayNotFound', date });
  }
  if (!leftoverCandidates(plan, date).includes(dishId)) {
    return err({ code: 'leftoverNotAvailable', dishId, date });
  }

  const updated = addEntryToDay(day, { kind: 'leftover', dishId });
  if (!updated.ok) {
    return err({ code: 'dayFull', date });
  }

  const days = plan.days.map((candidate) => (candidate.date === date ? updated.value : candidate));
  return ok({ ...state, plan: { ...plan, days } });
}

export function removeLeftover(plan: Plan, date: IsoDate, dishId: DishId): Plan {
  const days = plan.days.map((day) =>
    day.date !== date
      ? day
      : {
          ...day,
          entries: day.entries.filter(
            (entry) => entry.kind !== 'leftover' || entry.dishId !== dishId,
          ),
        },
  );
  return { ...plan, days };
}

export function discardSuggestion(
  state: PlanningState,
  dishId: DishId,
): Result<PlanningState, AssignmentError> {
  if (state.plan !== null && isAssigned(state.plan, dishId)) {
    return err({ code: 'dishAlreadyAssigned', dishId });
  }
  return ok({
    ...state,
    session: {
      ...state.session,
      suggestedDishIds: state.session.suggestedDishIds.filter((id) => id !== dishId),
    },
  });
}

export function discardUnassignedSuggestions(state: PlanningState): PlanningState {
  const unplaced = unassignedSuggestions(state);
  return {
    ...state,
    session: {
      ...state.session,
      suggestedDishIds: state.session.suggestedDishIds.filter((id) => !unplaced.includes(id)),
    },
  };
}

export function unassignedSuggestions(state: PlanningState): DishId[] {
  const plan = state.plan;
  return state.session.suggestedDishIds.filter(
    (dishId) => plan === null || !isAssigned(plan, dishId),
  );
}

function isAssigned(plan: Plan, dishId: DishId): boolean {
  return plan.days.some((day) =>
    day.entries.some((entry) => entry.kind === 'dish' && entry.dishId === dishId),
  );
}

function pruneLeftovers(days: readonly PlanDay[]): PlanDay[] {
  return days.map((day, index) => {
    const earlierDishIds = days
      .slice(0, index)
      .flatMap((earlier) => earlier.entries)
      .filter((entry) => entry.kind === 'dish')
      .map((entry) => entry.dishId);
    return {
      ...day,
      entries: day.entries.filter(
        (entry) => entry.kind === 'dish' || earlierDishIds.includes(entry.dishId),
      ),
    };
  });
}

function redateDays(startDate: IsoDate, days: readonly PlanDay[]): PlanDay[] {
  return days.map((day, index) => ({ ...day, date: addDays(startDate, index) }));
}
