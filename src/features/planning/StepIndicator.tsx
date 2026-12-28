import { PLANNING_PHASES, type PlanningPhase } from '../../domain/plan';
import { PLANNING_TEXT, stepButtonLabel } from './messages';
import styles from './StepIndicator.module.css';

interface StepIndicatorProps {
  readonly current: PlanningPhase;
  readonly onSelect: (phase: PlanningPhase) => void;
}

export function StepIndicator({ current, onSelect }: StepIndicatorProps) {
  return (
    <nav aria-label={PLANNING_TEXT.stepsLabel}>
      <ol className={styles.steps}>
        {PLANNING_PHASES.map((phase) => (
          <li key={phase}>
            <button
              type="button"
              aria-current={phase === current ? 'step' : undefined}
              className={phase === current ? `${styles.step} ${styles.current}` : styles.step}
              onClick={() => onSelect(phase)}
            >
              {stepButtonLabel(phase)}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
