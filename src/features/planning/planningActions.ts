import type { Catalogue } from '../../domain/catalogue';
import type { PlanningState } from '../../domain/plan';
import type { DishId } from '../../domain/ids';
import {
  deselectSuggestion,
  selectSuggestion,
  type SuggestionError,
} from '../../domain/suggestions';
import { ok, type Result } from '../../shared/result';

export function toggleSuggestion(
  catalogue: Catalogue,
  state: PlanningState,
  dishId: DishId,
  isSuggested: boolean,
): Result<PlanningState, SuggestionError> {
  if (!isSuggested) {
    return ok({ ...state, session: deselectSuggestion(state.session, dishId) });
  }

  const selection = selectSuggestion(catalogue, state.session, dishId);
  if (!selection.ok) {
    return selection;
  }
  return ok({ ...state, session: selection.value });
}
