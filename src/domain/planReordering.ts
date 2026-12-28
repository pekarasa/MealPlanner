import { err, ok, type Result } from '../shared/result';
import type { IsoDate } from './dates';
import type { DishId } from './ids';
import type { Plan, PlanDay, PlanEntry } from './plan';

export type ReorderError =
  | { readonly code: 'noPlan' }
  | { readonly code: 'dayNotFound'; readonly date: IsoDate }
  | { readonly code: 'leftoverBeforeDish'; readonly dishId: DishId; readonly date: IsoDate };

export function swapDays(
  plan: Plan,
  firstDate: IsoDate,
  secondDate: IsoDate,
): Result<Plan, ReorderError> {
  const first = indexOfDay(plan, firstDate);
  if (!first.ok) {
    return first;
  }
  const second = indexOfDay(plan, secondDate);
  if (!second.ok) {
    return second;
  }

  const lists = plan.days.map((day) => day.entries);
  [lists[first.value], lists[second.value]] = [lists[second.value], lists[first.value]];
  return withEntryLists(plan, lists);
}

export function moveDayEntries(
  plan: Plan,
  fromDate: IsoDate,
  toDate: IsoDate,
): Result<Plan, ReorderError> {
  const from = indexOfDay(plan, fromDate);
  if (!from.ok) {
    return from;
  }
  const to = indexOfDay(plan, toDate);
  if (!to.ok) {
    return to;
  }

  const lists = plan.days.map((day) => day.entries);
  const [moved] = lists.splice(from.value, 1);
  lists.splice(to.value, 0, moved);
  return withEntryLists(plan, lists);
}

function indexOfDay(plan: Plan, date: IsoDate): Result<number, ReorderError> {
  const index = plan.days.findIndex((day) => day.date === date);
  return index === -1 ? err({ code: 'dayNotFound', date }) : ok(index);
}

function withEntryLists(
  plan: Plan,
  lists: readonly (readonly PlanEntry[])[],
): Result<Plan, ReorderError> {
  const days: PlanDay[] = plan.days.map((day, index) => ({ ...day, entries: [...lists[index]] }));

  const orphan = findOrphanLeftover(days);
  if (orphan !== null) {
    return err({ code: 'leftoverBeforeDish', dishId: orphan.dishId, date: orphan.date });
  }
  return ok({ ...plan, days });
}

function findOrphanLeftover(days: readonly PlanDay[]): { dishId: DishId; date: IsoDate } | null {
  const placedDishIds = new Set<DishId>();
  for (const day of days) {
    for (const entry of day.entries) {
      if (entry.kind === 'leftover' && !placedDishIds.has(entry.dishId)) {
        return { dishId: entry.dishId, date: day.date };
      }
    }
    for (const entry of day.entries) {
      if (entry.kind === 'dish') {
        placedDishIds.add(entry.dishId);
      }
    }
  }
  return null;
}
