import { err, ok, type Result } from '../shared/result';
import { addDays, type IsoDate } from './dates';
import type { DishId } from './ids';

export const WEEK_LENGTH = 7;

export interface WeekDay {
  readonly date: IsoDate;
  readonly dishIds: readonly DishId[];
}

export interface WeekPlan {
  readonly startDate: IsoDate;
  readonly days: readonly WeekDay[];
  readonly discardedDishIds: readonly DishId[];
}

export type WeekError =
  | { readonly code: 'wrongDayCount'; readonly count: number }
  | { readonly code: 'dishPlacedTwice'; readonly dishId: DishId };

export function createWeekPlan(
  startDate: IsoDate,
  dayDishIds: readonly (readonly DishId[])[],
  discardedDishIds: readonly DishId[],
): Result<WeekPlan, WeekError> {
  if (dayDishIds.length !== WEEK_LENGTH) {
    return err({ code: 'wrongDayCount', count: dayDishIds.length });
  }

  const allDishIds = [...dayDishIds.flat(), ...discardedDishIds];
  const seen = new Set<DishId>();
  for (const dishId of allDishIds) {
    if (seen.has(dishId)) {
      return err({ code: 'dishPlacedTwice', dishId });
    }
    seen.add(dishId);
  }

  return ok(buildWeekPlan(startDate, dayDishIds, discardedDishIds));
}

export function createEmptyWeekPlan(startDate: IsoDate): WeekPlan {
  return buildWeekPlan(
    startDate,
    Array.from({ length: WEEK_LENGTH }, () => []),
    [],
  );
}

export function buildWeekPlan(
  startDate: IsoDate,
  dayDishIds: readonly (readonly DishId[])[],
  discardedDishIds: readonly DishId[],
): WeekPlan {
  const days = dayDishIds.map((dishIds, index) => ({
    date: addDays(startDate, index),
    dishIds: [...dishIds],
  }));
  return { startDate, days, discardedDishIds: [...discardedDishIds] };
}
