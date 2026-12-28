import type { Catalogue } from '../../domain/catalogue';
import { AssignmentStep } from './AssignmentStep';
import { DiscardStep } from './DiscardStep';
import { ReorderStep } from './ReorderStep';
import { SuggestionStep } from './SuggestionStep';
import type { PlanningController } from './usePlanning';

interface PlanSectionProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

export function PlanSection({ catalogue, planning }: PlanSectionProps) {
  return (
    <>
      <SuggestionStep catalogue={catalogue} planning={planning} />
      <AssignmentStep catalogue={catalogue} planning={planning} />
      <DiscardStep catalogue={catalogue} planning={planning} />
      <ReorderStep catalogue={catalogue} planning={planning} />
    </>
  );
}
