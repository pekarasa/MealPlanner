import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DishId } from '../../domain/ids';
import { ok } from '../../shared/result';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { PICKS_STORAGE_KEY } from '../../storage/picksRepository';
import { createMemoryStore } from '../../test/memoryStore';
import { usePicks } from './usePicks';

function renderWithStore(store: KeyValueStore) {
  return renderHook(() => usePicks(ok(store)));
}

describe('usePicks', () => {
  it('starts without picks and writes nothing until a change is made', () => {
    const store = createMemoryStore();

    const { result } = renderWithStore(store);

    expect(result.current.state).toEqual([]);
    expect(result.current.loadError).toBeNull();
    expect(store.values.size).toBe(0);
  });

  it('loads the picks stored on the device', () => {
    const store = createMemoryStore({
      [PICKS_STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, pickedDishIds: ['d1'] }),
    });

    const { result } = renderWithStore(store);

    expect(result.current.state).toEqual(['d1']);
  });

  it('applies a change to the picks and persists it', () => {
    const store = createMemoryStore();
    const { result } = renderWithStore(store);

    act(() => {
      result.current.update(() => ok(['d2' as DishId]));
    });

    expect(result.current.state).toEqual(['d2']);
    expect(store.values.get(PICKS_STORAGE_KEY)).toContain('"d2"');
  });

  it('blocks changes while the stored picks are corrupt', () => {
    const store = createMemoryStore({ [PICKS_STORAGE_KEY]: '{broken' });
    const { result } = renderWithStore(store);

    let outcome;
    act(() => {
      outcome = result.current.update((state) => ok(state));
    });

    expect(outcome).toEqual({ ok: false, error: result.current.loadError });
    expect(result.current.loadError?.code).toBe('corrupt');
    expect(store.values.get(PICKS_STORAGE_KEY)).toBe('{broken');
  });
});
