import { useReducer } from 'react';
import { err, ok, type Result } from '../shared/result';
import type { KeyValueStore } from './keyValueStore';
import type { StorageError } from './storageError';

export type StorageResult = Result<KeyValueStore, StorageError>;

export interface StateCodec<S> {
  readonly load: (store: KeyValueStore) => Result<S, StorageError>;
  readonly save: (store: KeyValueStore, state: S) => Result<void, StorageError>;
  readonly createInitial: () => S;
}

export interface PersistedState<S> {
  readonly state: S;
  readonly loadError: StorageError | null;
  update<E>(change: (state: S) => Result<S, E>): Result<void, E | StorageError>;
}

interface LoadedState<S> {
  readonly state: S;
  readonly loadError: StorageError | null;
}

export function usePersistedState<S>(
  storage: StorageResult,
  codec: StateCodec<S>,
): PersistedState<S> {
  const [loaded, replaceState] = useReducer(replaceLoadedState<S>, undefined, () =>
    loadInitialState(storage, codec),
  );

  function update<E>(change: (state: S) => Result<S, E>): Result<void, E | StorageError> {
    if (loaded.loadError !== null) {
      return err(loaded.loadError);
    }
    if (!storage.ok) {
      return err(storage.error);
    }

    const changed = change(loaded.state);
    if (!changed.ok) {
      return changed;
    }

    const saved = codec.save(storage.value, changed.value);
    if (!saved.ok) {
      return saved;
    }

    replaceState(changed.value);
    return ok(undefined);
  }

  return { state: loaded.state, loadError: loaded.loadError, update };
}

function replaceLoadedState<S>(loaded: LoadedState<S>, state: S): LoadedState<S> {
  return { ...loaded, state };
}

function loadInitialState<S>(storage: StorageResult, codec: StateCodec<S>): LoadedState<S> {
  if (!storage.ok) {
    return { state: codec.createInitial(), loadError: storage.error };
  }

  const loaded = codec.load(storage.value);
  if (!loaded.ok) {
    return { state: codec.createInitial(), loadError: loaded.error };
  }
  return { state: loaded.value, loadError: null };
}
