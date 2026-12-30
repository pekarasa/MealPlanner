import type { DishId } from '../domain/ids';
import { createWeekPlan, type WeekError, type WeekPlan } from '../domain/week';
import { isObject, isStringArray, parseArray, type JsonObject } from '../shared/json';
import { err, ok, type Result } from '../shared/result';
import { parseDate } from './recordValues';
import type { StorageError } from './storageError';

const WEEK_SCHEMA_VERSION = 1;

export function toWeekRecord(week: WeekPlan | null): JsonObject {
  return {
    schemaVersion: WEEK_SCHEMA_VERSION,
    week:
      week === null
        ? null
        : {
            startDate: week.startDate,
            dayDishIds: week.days.map((day) => day.dishIds),
            discardedDishIds: week.discardedDishIds,
          },
  };
}

export function parseWeekRecord(value: unknown): Result<WeekPlan | null, StorageError> {
  if (!isObject(value)) {
    return corrupt('stored data is not an object');
  }
  if (value.schemaVersion !== WEEK_SCHEMA_VERSION) {
    return err({ code: 'unsupportedVersion', version: value.schemaVersion });
  }
  if (value.week === null) {
    return ok(null);
  }

  const week = parseWeek(value.week);
  if (!week.ok) {
    return corrupt(`week ${week.error}`);
  }
  return ok(week.value);
}

function parseWeek(value: unknown): Result<WeekPlan, string> {
  if (!isObject(value)) {
    return err('must be an object or null');
  }

  const startDate = parseDate(value.startDate);
  if (!startDate.ok) {
    return startDate;
  }
  const dayDishIds = parseArray(value.dayDishIds, parseDishIds);
  if (!dayDishIds.ok) {
    return err(`dayDishIds ${dayDishIds.error}`);
  }
  if (!isStringArray(value.discardedDishIds)) {
    return err('has invalid discardedDishIds');
  }

  const week = createWeekPlan(
    startDate.value,
    dayDishIds.value,
    value.discardedDishIds as DishId[],
  );
  if (!week.ok) {
    return err(describeWeekError(week.error));
  }
  return ok(week.value);
}

function parseDishIds(value: unknown): Result<DishId[], string> {
  if (!isStringArray(value)) {
    return err('must be a list of dish ids');
  }
  return ok(value as DishId[]);
}

function describeWeekError(error: WeekError): string {
  if (error.code === 'wrongDayCount') {
    return `has ${error.count} days instead of seven`;
  }
  return 'places a dish more than once';
}

function corrupt(reason: string): Result<never, StorageError> {
  return err({ code: 'corrupt', reason });
}
