import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import { createEmptyWeekPlan } from '../../domain/week';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { WEEK_STORAGE_KEY } from '../../storage/weekRepository';
import { ok } from '../../shared/result';
import { createMemoryStore } from '../../test/memoryStore';
import { useWeekPlan } from './useWeekPlan';

const MONDAY = '2026-12-28' as IsoDate;

function renderWithStore(store: KeyValueStore) {
  return renderHook(() => useWeekPlan(ok(store)));
}

describe('useWeekPlan', () => {
  it('starts without a week and writes nothing until a change is made', () => {
    const store = createMemoryStore();

    const { result } = renderWithStore(store);

    expect(result.current.state).toBeNull();
    expect(result.current.loadError).toBeNull();
    expect(store.values.size).toBe(0);
  });

  it('loads the week stored on the device', () => {
    const store = createMemoryStore({
      [WEEK_STORAGE_KEY]: JSON.stringify({
        schemaVersion: 1,
        week: {
          startDate: MONDAY,
          dayDishIds: [[], [], [], [], [], [], []],
          discardedDishIds: ['d1'],
        },
      }),
    });

    const { result } = renderWithStore(store);

    expect(result.current.state?.discardedDishIds).toEqual(['d1']);
  });

  it('applies a new week to the state and persists it', () => {
    const store = createMemoryStore();
    const { result } = renderWithStore(store);
    const week = createEmptyWeekPlan(MONDAY);

    let outcome;
    act(() => {
      outcome = result.current.update(() => ok(week));
    });

    expect(outcome).toEqual({ ok: true, value: undefined });
    expect(result.current.state).toEqual(week);
    expect(store.values.get(WEEK_STORAGE_KEY)).toContain(MONDAY);
  });

  it('blocks changes while the stored week is corrupt', () => {
    const store = createMemoryStore({ [WEEK_STORAGE_KEY]: '{broken' });
    const { result } = renderWithStore(store);

    let outcome;
    act(() => {
      outcome = result.current.update(() => ok(createEmptyWeekPlan(MONDAY)));
    });

    expect(outcome).toEqual({ ok: false, error: result.current.loadError });
    expect(result.current.loadError?.code).toBe('corrupt');
    expect(store.values.get(WEEK_STORAGE_KEY)).toBe('{broken');
  });
});
