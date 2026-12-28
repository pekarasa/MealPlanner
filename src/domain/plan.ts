import { err, ok, type Result } from '../shared/result';
import { addDays, type IsoDate } from './dates';
import type { DishId } from './ids';

export const MAX_ENTRIES_PER_DAY = 2;

export const PLANNING_PHASES: readonly PlanningPhase[] = [1, 2, 3, 4];

export type PlanningPhase = 1 | 2 | 3 | 4;

export function isPlanningPhase(value: unknown): value is PlanningPhase {
  return PLANNING_PHASES.some((phase) => phase === value);
}

export interface DishEntry {
  readonly kind: 'dish';
  readonly dishId: DishId;
}

export interface LeftoverEntry {
  readonly kind: 'leftover';
  readonly dishId: DishId;
}

export type PlanEntry = DishEntry | LeftoverEntry;

export interface PlanDay {
  readonly date: IsoDate;
  readonly entries: readonly PlanEntry[];
}

export interface Plan {
  readonly startDate: IsoDate;
  readonly days: readonly PlanDay[];
}

export interface PlanningSession {
  readonly phase: PlanningPhase;
  readonly suggestedDishIds: readonly DishId[];
}

export interface PlanningState {
  readonly session: PlanningSession;
  readonly plan: Plan | null;
}

export type PlanError =
  | { readonly code: 'tooManyEntries'; readonly date: IsoDate }
  | { readonly code: 'datesNotConsecutive'; readonly date: IsoDate };

export function createPlanDay(
  date: IsoDate,
  entries: readonly PlanEntry[] = [],
): Result<PlanDay, PlanError> {
  if (entries.length > MAX_ENTRIES_PER_DAY) {
    return err({ code: 'tooManyEntries', date });
  }
  return ok({ date, entries: [...entries] });
}

export function addEntryToDay(day: PlanDay, entry: PlanEntry): Result<PlanDay, PlanError> {
  return createPlanDay(day.date, [...day.entries, entry]);
}

export function createPlan(startDate: IsoDate, days: readonly PlanDay[]): Result<Plan, PlanError> {
  const misplaced = days.find((day, index) => day.date !== addDays(startDate, index));
  if (misplaced !== undefined) {
    return err({ code: 'datesNotConsecutive', date: misplaced.date });
  }
  return ok({ startDate, days: [...days] });
}

export function createPlanningSession(): PlanningSession {
  return { phase: 1, suggestedDishIds: [] };
}

export function createInitialPlanningState(): PlanningState {
  return { session: createPlanningSession(), plan: null };
}
