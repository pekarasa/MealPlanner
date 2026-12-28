import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../domain/dates';
import { createInitialPlanningState, type PlanningState } from '../domain/plan';
import type { DishId } from '../domain/ids';
import { createMemoryStore } from '../test/memoryStore';
import type { KeyValueStore } from './keyValueStore';
import { loadPlanning, PLANNING_STORAGE_KEY, savePlanning } from './planningRepository';

const VALID_RECORD = {
  schemaVersion: 1,
  session: { phase: 2, suggestedDishIds: ['d1', 'd2'] },
  plan: {
    startDate: '2026-12-28',
    days: [
      { date: '2026-12-28', entries: [{ kind: 'dish', dishId: 'd1' }] },
      {
        date: '2026-12-29',
        entries: [
          { kind: 'dish', dishId: 'd2' },
          { kind: 'leftover', dishId: 'd1' },
        ],
      },
    ],
  },
};

const VALID_STATE: PlanningState = {
  session: { phase: 2, suggestedDishIds: ['d1' as DishId, 'd2' as DishId] },
  plan: {
    startDate: '2026-12-28' as IsoDate,
    days: [
      { date: '2026-12-28' as IsoDate, entries: [{ kind: 'dish', dishId: 'd1' as DishId }] },
      {
        date: '2026-12-29' as IsoDate,
        entries: [
          { kind: 'dish', dishId: 'd2' as DishId },
          { kind: 'leftover', dishId: 'd1' as DishId },
        ],
      },
    ],
  },
};

function storeWith(record: unknown): KeyValueStore {
  return createMemoryStore({ [PLANNING_STORAGE_KEY]: JSON.stringify(record) });
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe('loadPlanning', () => {
  it('starts in phase 1 without a plan when nothing is stored', () => {
    expect(loadPlanning(createMemoryStore())).toEqual({
      ok: true,
      value: createInitialPlanningState(),
    });
  });

  it('loads a stored session and plan', () => {
    expect(loadPlanning(storeWith(VALID_RECORD))).toEqual({ ok: true, value: VALID_STATE });
  });

  it('loads a session without a plan', () => {
    const record = { ...VALID_RECORD, plan: null };

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: true,
      value: { session: VALID_STATE.session, plan: null },
    });
  });

  it('reports data that is not valid JSON', () => {
    const store = createMemoryStore({ [PLANNING_STORAGE_KEY]: '{broken' });

    expect(loadPlanning(store)).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'stored data is not valid JSON' },
    });
  });

  it('reports an unknown schema version', () => {
    expect(loadPlanning(storeWith({ ...VALID_RECORD, schemaVersion: 7 }))).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: 7 },
    });
  });

  it('reports an invalid phase', () => {
    const record = { ...VALID_RECORD, session: { ...VALID_RECORD.session, phase: 5 } };

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'session has an invalid phase' },
    });
  });

  it('reports suggestions that are not a list of ids', () => {
    const record = {
      ...VALID_RECORD,
      session: { ...VALID_RECORD.session, suggestedDishIds: [1] },
    };

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'session has invalid suggestedDishIds' },
    });
  });

  it('reports an invalid date in the plan', () => {
    const record = clone(VALID_RECORD);
    record.plan.days[1].date = '2026-02-30';

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'plan days entry 1: has an invalid date "2026-02-30"' },
    });
  });

  it('reports a day with more than two entries', () => {
    const record = clone(VALID_RECORD);
    record.plan.days[0].entries.push(
      { kind: 'dish', dishId: 'd3' },
      { kind: 'dish', dishId: 'd4' },
    );

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: false,
      error: {
        code: 'corrupt',
        reason: 'plan days entry 0: has more than two entries',
      },
    });
  });

  it('reports an entry with an unknown kind', () => {
    const record = clone(VALID_RECORD);
    record.plan.days[0].entries[0].kind = 'breakfast';

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: false,
      error: {
        code: 'corrupt',
        reason: 'plan days entry 0: entries entry 0: has an invalid kind',
      },
    });
  });

  it('reports days that skip a date', () => {
    const record = clone(VALID_RECORD);
    record.plan.days[1].date = '2026-12-30';

    expect(loadPlanning(storeWith(record))).toEqual({
      ok: false,
      error: {
        code: 'corrupt',
        reason: 'plan days do not follow the start date without gaps',
      },
    });
  });

  it('reports storage that cannot be read', () => {
    const cause = new Error('SecurityError');
    const store: KeyValueStore = {
      getItem: () => {
        throw cause;
      },
      setItem: () => undefined,
    };

    expect(loadPlanning(store)).toEqual({ ok: false, error: { code: 'unavailable', cause } });
  });
});

describe('savePlanning', () => {
  it('stores the state with its schema version', () => {
    const store = createMemoryStore();

    expect(savePlanning(store, VALID_STATE)).toEqual({ ok: true, value: undefined });
    expect(JSON.parse(store.values.get(PLANNING_STORAGE_KEY) ?? '')).toEqual(VALID_RECORD);
  });

  it('loads back exactly what was saved', () => {
    const store = createMemoryStore();

    savePlanning(store, VALID_STATE);

    expect(loadPlanning(store)).toEqual({ ok: true, value: VALID_STATE });
  });

  it('reports a failed write', () => {
    const cause = new Error('QuotaExceededError');
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw cause;
      },
    };

    expect(savePlanning(store, VALID_STATE)).toEqual({
      ok: false,
      error: { code: 'writeFailed', cause },
    });
  });
});
