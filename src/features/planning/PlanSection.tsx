import { useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import { PLANNING_PHASES, type PlanningPhase } from '../../domain/plan';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { ok, type Result } from '../../shared/result';
import { AssignmentStep } from './AssignmentStep';
import { DiscardStep } from './DiscardStep';
import { PlanOverview } from './PlanOverview';
import { ReorderStep } from './ReorderStep';
import { SuggestionStep } from './SuggestionStep';
import { StepIndicator } from './StepIndicator';
import { goToPhase, startNewPlan } from './planningActions';
import { describePlanningError, PLANNING_TEXT } from './messages';
import type { PlanningController } from './usePlanning';
import styles from './PlanSection.module.css';

type PlanningFailure = Parameters<typeof describePlanningError>[0];

interface PlanSectionProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

export function PlanSection({ catalogue, planning }: PlanSectionProps) {
  const { state } = planning;
  const phase = state.session.phase;
  const [error, setError] = useState<string | null>(null);
  const [isConfirmingNewPlan, setIsConfirmingNewPlan] = useState(false);
  const hasContent = state.plan !== null || state.session.suggestedDishIds.length > 0;

  const phaseIndex = PLANNING_PHASES.indexOf(phase);
  const previousPhase = PLANNING_PHASES[phaseIndex - 1];
  const nextPhase = PLANNING_PHASES[phaseIndex + 1];

  function reportOutcome(outcome: Result<void, PlanningFailure>) {
    setError(outcome.ok ? null : describePlanningError(outcome.error));
  }

  function goTo(target: PlanningPhase) {
    reportOutcome(planning.update((current) => ok(goToPhase(current, target))));
  }

  function resetPlan() {
    setIsConfirmingNewPlan(false);
    reportOutcome(planning.update(() => ok(startNewPlan())));
  }

  return (
    <div className={styles.wizard}>
      <StepIndicator current={phase} onSelect={goTo} />

      {error !== null && <ErrorBanner message={error} />}

      {renderStep(phase, catalogue, planning)}

      <div className={styles.navigation}>
        <button
          type="button"
          disabled={previousPhase === undefined}
          onClick={() => previousPhase !== undefined && goTo(previousPhase)}
        >
          {PLANNING_TEXT.back}
        </button>
        <button
          type="button"
          className={styles.primary}
          disabled={nextPhase === undefined}
          onClick={() => nextPhase !== undefined && goTo(nextPhase)}
        >
          {PLANNING_TEXT.next}
        </button>
      </div>

      <button
        type="button"
        className={styles.danger}
        onClick={() => (hasContent ? setIsConfirmingNewPlan(true) : resetPlan())}
      >
        {PLANNING_TEXT.startNewPlan}
      </button>

      {isConfirmingNewPlan && (
        <ConfirmDialog
          title={PLANNING_TEXT.startNewPlanTitle}
          message={PLANNING_TEXT.startNewPlanMessage}
          confirmLabel={PLANNING_TEXT.startNewPlanConfirm}
          cancelLabel={PLANNING_TEXT.cancel}
          onConfirm={resetPlan}
          onCancel={() => setIsConfirmingNewPlan(false)}
        />
      )}
    </div>
  );
}

function renderStep(phase: PlanningPhase, catalogue: Catalogue, planning: PlanningController) {
  switch (phase) {
    case 1:
      return <SuggestionStep catalogue={catalogue} planning={planning} />;
    case 2:
      return <AssignmentStep catalogue={catalogue} planning={planning} />;
    case 3:
      return <DiscardStep catalogue={catalogue} planning={planning} />;
    case 4:
      return (
        <>
          <ReorderStep catalogue={catalogue} planning={planning} />
          <PlanOverview catalogue={catalogue} plan={planning.state.plan} />
        </>
      );
  }
}
