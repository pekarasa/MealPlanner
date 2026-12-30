import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../domain/dates';
import type { DishId } from '../domain/ids';
import { createEmptyWeekPlan, type WeekPlan } from '../domain/week';
import { createMemoryStore } from '../test/memoryStore';
import type { KeyValueStore } from './keyValueStore';
import { loadWeek, saveWeek, WEEK_STORAGE_KEY } from './weekRepository';

const MONDAY = '2026-12-28' as IsoDate;

const VALID_RECORD = {
  schemaVersion: 1,
  week: {
    startDate: '2026-12-28',
    dayDishIds: [['d1'], ['d2', 'd3'], [], [], [], [], []],
    discardedDishIds: ['d4'],
  },
};

const VALID_WEEK: WeekPlan = {
  startDate: MONDAY,
  days: [
    { date: MONDAY, dishIds: ['d1' as DishId] },
    { date: '2026-12-29' as IsoDate, dishIds: ['d2' as DishId, 'd3' as DishId] },
    { date: '2026-12-30' as IsoDate, dishIds: [] },
    { date: '2026-12-31' as IsoDate, dishIds: [] },
    { date: '2027-01-01' as IsoDate, dishIds: [] },
    { date: '2027-01-02' as IsoDate, dishIds: [] },
    { date: '2027-01-03' as IsoDate, dishIds: [] },
  ],
  discardedDishIds: ['d4' as DishId],
};

function storeWith(record: unknown): KeyValueStore {
  return createMemoryStore({ [WEEK_STORAGE_KEY]: JSON.stringify(record) });
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe('loadWeek', () => {
  it('starts without a week when nothing is stored', () => {
    expect(loadWeek(createMemoryStore())).toEqual({ ok: true, value: null });
  });

  it('loads a stored week', () => {
    expect(loadWeek(storeWith(VALID_RECORD))).toEqual({ ok: true, value: VALID_WEEK });
  });

  it('loads a stored empty state without a week', () => {
    expect(loadWeek(storeWith({ schemaVersion: 1, week: null }))).toEqual({
      ok: true,
      value: null,
    });
  });

  it('ignores the planning data of the earlier wizard', () => {
    const store = createMemoryStore({
      'mealplanner.planning': JSON.stringify({ schemaVersion: 1, session: {}, plan: null }),
    });

    expect(loadWeek(store)).toEqual({ ok: true, value: null });
  });

  it('reports data that is not valid JSON', () => {
    const store = createMemoryStore({ [WEEK_STORAGE_KEY]: '{broken' });

    expect(loadWeek(store)).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'stored data is not valid JSON' },
    });
  });

  it('reports an unknown schema version', () => {
    expect(loadWeek(storeWith({ ...VALID_RECORD, schemaVersion: 7 }))).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: 7 },
    });
  });

  it('reports an invalid date', () => {
    const record = clone(VALID_RECORD);
    record.week.startDate = '2026-02-30';

    expect(loadWeek(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'week has an invalid date "2026-02-30"' },
    });
  });

  it('reports a week that does not have seven days', () => {
    const record = clone(VALID_RECORD);
    record.week.dayDishIds = [['d1']];

    expect(loadWeek(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'week has 1 days instead of seven' },
    });
  });

  it('reports a dish that is placed twice', () => {
    const record = clone(VALID_RECORD);
    record.week.discardedDishIds = ['d1'];

    expect(loadWeek(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'week places a dish more than once' },
    });
  });

  it('reports dish ids that are not a list of texts', () => {
    const record = {
      ...VALID_RECORD,
      week: { ...VALID_RECORD.week, dayDishIds: [[1], [], [], [], [], [], []] },
    };

    expect(loadWeek(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'week dayDishIds entry 0: must be a list of dish ids' },
    });
  });
});

describe('saveWeek', () => {
  it('stores a week and loads it again', () => {
    const store = createMemoryStore();

    expect(saveWeek(store, VALID_WEEK)).toEqual({ ok: true, value: undefined });
    expect(loadWeek(store)).toEqual({ ok: true, value: VALID_WEEK });
  });

  it('stores an empty week and loads it again', () => {
    const store = createMemoryStore();
    const week = createEmptyWeekPlan(MONDAY);

    saveWeek(store, week);

    expect(loadWeek(store)).toEqual({ ok: true, value: week });
  });

  it('stores the removal of the week', () => {
    const store = createMemoryStore();
    saveWeek(store, VALID_WEEK);

    saveWeek(store, null);

    expect(loadWeek(store)).toEqual({ ok: true, value: null });
  });
});
