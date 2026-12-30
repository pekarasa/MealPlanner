import { err, ok, type Result } from '../shared/result';
import type { DishId } from './ids';
import { WEEK_LENGTH, type WeekPlan } from './week';

export const DISCARD_AREA = 'discard' as const;

export type MoveTarget = number | typeof DISCARD_AREA;

export type MoveError =
  | { readonly code: 'dishNotInWeek'; readonly dishId: DishId }
  | { readonly code: 'dayNotFound'; readonly dayIndex: number };

export function moveDish(
  week: WeekPlan,
  dishId: DishId,
  target: MoveTarget,
): Result<WeekPlan, MoveError> {
  if (!isInWeek(week, dishId)) {
    return err({ code: 'dishNotInWeek', dishId });
  }
  if (target !== DISCARD_AREA && !isValidDayIndex(target)) {
    return err({ code: 'dayNotFound', dayIndex: target });
  }

  const withoutDish = removeDishFromWeek(week, dishId);
  return ok(placeDish(withoutDish, dishId, target));
}

export function addToDiscardArea(week: WeekPlan, dishIds: readonly DishId[]): WeekPlan {
  const missing = dishIds.filter((dishId) => !isInWeek(week, dishId));
  return { ...week, discardedDishIds: [...week.discardedDishIds, ...missing] };
}

export function removeDishFromWeek(week: WeekPlan, dishId: DishId): WeekPlan {
  return {
    ...week,
    days: week.days.map((day) => ({
      ...day,
      dishIds: day.dishIds.filter((id) => id !== dishId),
    })),
    discardedDishIds: week.discardedDishIds.filter((id) => id !== dishId),
  };
}

function isInWeek(week: WeekPlan, dishId: DishId): boolean {
  return (
    week.discardedDishIds.includes(dishId) || week.days.some((day) => day.dishIds.includes(dishId))
  );
}

export function isValidDayIndex(index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < WEEK_LENGTH;
}

function placeDish(week: WeekPlan, dishId: DishId, target: MoveTarget): WeekPlan {
  if (target === DISCARD_AREA) {
    return { ...week, discardedDishIds: [...week.discardedDishIds, dishId] };
  }
  return {
    ...week,
    days: week.days.map((day, index) =>
      index === target ? { ...day, dishIds: [...day.dishIds, dishId] } : day,
    ),
  };
}
