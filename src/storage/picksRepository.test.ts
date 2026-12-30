import { describe, expect, it } from 'vitest';
import type { DishId } from '../domain/ids';
import { createMemoryStore } from '../test/memoryStore';
import { loadPicks, PICKS_STORAGE_KEY, savePicks } from './picksRepository';

const GNOCCHI = 'd1' as DishId;

function storeWith(record: unknown) {
  return createMemoryStore({ [PICKS_STORAGE_KEY]: JSON.stringify(record) });
}

describe('loadPicks', () => {
  it('starts without picks when nothing is stored', () => {
    expect(loadPicks(createMemoryStore())).toEqual({ ok: true, value: [] });
  });

  it('loads the stored picks', () => {
    expect(loadPicks(storeWith({ schemaVersion: 1, pickedDishIds: ['d1'] }))).toEqual({
      ok: true,
      value: [GNOCCHI],
    });
  });

  it('reports data that is not valid JSON', () => {
    const store = createMemoryStore({ [PICKS_STORAGE_KEY]: '{broken' });

    expect(loadPicks(store)).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'stored data is not valid JSON' },
    });
  });

  it('reports an unknown schema version', () => {
    expect(loadPicks(storeWith({ schemaVersion: 4, pickedDishIds: [] }))).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: 4 },
    });
  });

  it('reports picks that are not a list of dish ids', () => {
    expect(loadPicks(storeWith({ schemaVersion: 1, pickedDishIds: [1] }))).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'pickedDishIds must be a list of dish ids' },
    });
  });
});

describe('savePicks', () => {
  it('stores the picks and loads them again', () => {
    const store = createMemoryStore();

    savePicks(store, [GNOCCHI]);

    expect(loadPicks(store)).toEqual({ ok: true, value: [GNOCCHI] });
  });
});
