import type { Catalogue } from '../../domain/catalogue';
import { SuggestionStep } from './SuggestionStep';
import type { PlanningController } from './usePlanning';

interface PlanSectionProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

export function PlanSection({ catalogue, planning }: PlanSectionProps) {
  return <SuggestionStep catalogue={catalogue} planning={planning} />;
}
