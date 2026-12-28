import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import { ok } from '../../shared/result';
import { PLANNING_STORAGE_KEY } from '../../storage/planningRepository';
import { createMemoryStore } from '../../test/memoryStore';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { usePlanning } from './usePlanning';

function renderWithStore(store: KeyValueStore) {
  return renderHook(() => usePlanning(ok(store)));
}

describe('usePlanning', () => {
  it('starts in phase 1 without a plan and writes nothing until a change is made', () => {
    const store = createMemoryStore();

    const { result } = renderWithStore(store);

    expect(result.current.state).toEqual({
      session: { phase: 1, suggestedDishIds: [] },
      plan: null,
    });
    expect(result.current.loadError).toBeNull();
    expect(store.values.size).toBe(0);
  });

  it('loads the planning state stored on the device', () => {
    const store = createMemoryStore({
      [PLANNING_STORAGE_KEY]: JSON.stringify({
        schemaVersion: 1,
        session: { phase: 3, suggestedDishIds: ['d1'] },
        plan: null,
      }),
    });

    const { result } = renderWithStore(store);

    expect(result.current.state.session.phase).toBe(3);
  });

  it('applies a change to the state and persists it', () => {
    const store = createMemoryStore();
    const { result } = renderWithStore(store);

    let outcome;
    act(() => {
      outcome = result.current.update((state) =>
        ok({ ...state, session: { ...state.session, phase: 2 } }),
      );
    });

    expect(outcome).toEqual({ ok: true, value: undefined });
    expect(result.current.state.session.phase).toBe(2);
    expect(store.values.get(PLANNING_STORAGE_KEY)).toContain('"phase":2');
  });

  it('keeps the state and storage when the change is rejected', () => {
    const store = createMemoryStore();
    const { result } = renderWithStore(store);
    const rejection = { code: 'tooManyEntries' as const, date: '2026-12-28' as IsoDate };

    let outcome;
    act(() => {
      outcome = result.current.update(() => ({ ok: false, error: rejection }));
    });

    expect(outcome).toEqual({ ok: false, error: rejection });
    expect(result.current.state.session.phase).toBe(1);
    expect(store.values.size).toBe(0);
  });

  it('blocks changes while the stored planning data is corrupt', () => {
    const store = createMemoryStore({ [PLANNING_STORAGE_KEY]: '{broken' });
    const { result } = renderWithStore(store);

    let outcome;
    act(() => {
      outcome = result.current.update((state) => ok(state));
    });

    expect(outcome).toEqual({ ok: false, error: result.current.loadError });
    expect(result.current.loadError?.code).toBe('corrupt');
    expect(store.values.get(PLANNING_STORAGE_KEY)).toBe('{broken');
  });
});
