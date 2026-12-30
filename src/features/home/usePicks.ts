import type { DishId } from '../../domain/ids';
import { loadPicks, savePicks } from '../../storage/picksRepository';
import {
  usePersistedState,
  type PersistedState,
  type StateCodec,
  type StorageResult,
} from '../../storage/usePersistedState';

const picksCodec: StateCodec<DishId[]> = {
  load: loadPicks,
  save: savePicks,
  createInitial: () => [],
};

export type PicksController = PersistedState<DishId[]>;

export function usePicks(storage: StorageResult): PicksController {
  return usePersistedState(storage, picksCodec);
}
