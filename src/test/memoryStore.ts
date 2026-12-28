import type { KeyValueStore } from '../storage/catalogueRepository';

export interface MemoryStore extends KeyValueStore {
  readonly values: Map<string, string>;
}

export function createMemoryStore(initial: Record<string, string> = {}): MemoryStore {
  const values = new Map<string, string>(Object.entries(initial));
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}
