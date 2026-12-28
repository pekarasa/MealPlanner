import { createInitialPlanningState, type PlanningState } from '../../domain/plan';
import { loadPlanning, savePlanning } from '../../storage/planningRepository';
import {
  usePersistedState,
  type PersistedState,
  type StateCodec,
  type StorageResult,
} from '../../storage/usePersistedState';

const planningCodec: StateCodec<PlanningState> = {
  load: loadPlanning,
  save: savePlanning,
  createInitial: createInitialPlanningState,
};

export type PlanningController = PersistedState<PlanningState>;

export function usePlanning(storage: StorageResult): PlanningController {
  return usePersistedState(storage, planningCodec);
}
