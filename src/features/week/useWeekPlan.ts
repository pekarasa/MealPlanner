import type { WeekPlan } from '../../domain/week';
import { loadWeek, saveWeek } from '../../storage/weekRepository';
import {
  usePersistedState,
  type PersistedState,
  type StateCodec,
  type StorageResult,
} from '../../storage/usePersistedState';

const weekCodec: StateCodec<WeekPlan | null> = {
  load: loadWeek,
  save: saveWeek,
  createInitial: () => null,
};

export type WeekPlanController = PersistedState<WeekPlan | null>;

export function useWeekPlan(storage: StorageResult): WeekPlanController {
  return usePersistedState(storage, weekCodec);
}
