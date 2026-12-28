import { parseIsoDate, type IsoDate } from '../domain/dates';
import {
  createPlan,
  createPlanDay,
  isPlanningPhase,
  type Plan,
  type PlanDay,
  type PlanEntry,
  type PlanningSession,
  type PlanningState,
} from '../domain/plan';
import type { DishId } from '../domain/ids';
import { isObject, isString, isStringArray, parseArray, type JsonObject } from '../shared/json';
import { err, ok, type Result } from '../shared/result';
import type { StorageError } from './storageError';

export const PLANNING_SCHEMA_VERSION = 1;

export function toPlanningRecord(state: PlanningState): JsonObject {
  return {
    schemaVersion: PLANNING_SCHEMA_VERSION,
    session: state.session,
    plan: state.plan,
  };
}

export function parsePlanningRecord(value: unknown): Result<PlanningState, StorageError> {
  if (!isObject(value)) {
    return corrupt('stored data is not an object');
  }
  if (value.schemaVersion !== PLANNING_SCHEMA_VERSION) {
    return err({ code: 'unsupportedVersion', version: value.schemaVersion });
  }

  const session = parseSession(value.session);
  if (!session.ok) {
    return corrupt(`session ${session.error}`);
  }
  const plan = parseOptionalPlan(value.plan);
  if (!plan.ok) {
    return corrupt(`plan ${plan.error}`);
  }

  return ok({ session: session.value, plan: plan.value });
}

function parseSession(value: unknown): Result<PlanningSession, string> {
  if (!isObject(value)) {
    return err('must be an object');
  }
  if (!isPlanningPhase(value.phase)) {
    return err('has an invalid phase');
  }
  if (!isStringArray(value.suggestedDishIds)) {
    return err('has invalid suggestedDishIds');
  }

  return ok({ phase: value.phase, suggestedDishIds: value.suggestedDishIds as DishId[] });
}

function parseOptionalPlan(value: unknown): Result<Plan | null, string> {
  if (value === null) {
    return ok(null);
  }
  if (!isObject(value)) {
    return err('must be an object or null');
  }

  const startDate = parseDate(value.startDate);
  if (!startDate.ok) {
    return startDate;
  }
  const days = parseArray(value.days, parseDay);
  if (!days.ok) {
    return err(`days ${days.error}`);
  }

  const plan = createPlan(startDate.value, days.value);
  if (!plan.ok) {
    return err('days do not follow the start date without gaps');
  }
  return ok(plan.value);
}

function parseDay(value: unknown): Result<PlanDay, string> {
  if (!isObject(value)) {
    return err('must be an object');
  }

  const date = parseDate(value.date);
  if (!date.ok) {
    return date;
  }
  const entries = parseArray(value.entries, parseEntry);
  if (!entries.ok) {
    return err(`entries ${entries.error}`);
  }

  const day = createPlanDay(date.value, entries.value);
  if (!day.ok) {
    return err('has more than two entries');
  }
  return ok(day.value);
}

function parseEntry(value: unknown): Result<PlanEntry, string> {
  if (!isObject(value) || !isString(value.dishId)) {
    return err('must have a dishId');
  }

  const dishId = value.dishId as DishId;
  if (value.kind === 'dish') {
    return ok({ kind: 'dish', dishId });
  }
  if (value.kind === 'leftover') {
    return ok({ kind: 'leftover', dishId });
  }
  return err('has an invalid kind');
}

function parseDate(value: unknown): Result<IsoDate, string> {
  if (!isString(value)) {
    return err('date must be a text');
  }

  const parsed = parseIsoDate(value);
  if (!parsed.ok) {
    return err(`has an invalid date "${value}"`);
  }
  return ok(parsed.value);
}

function corrupt(reason: string): Result<never, StorageError> {
  return err({ code: 'corrupt', reason });
}
