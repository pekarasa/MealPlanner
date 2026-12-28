import { useId, useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import {
  discardSuggestion,
  discardUnassignedSuggestions,
  unassignedSuggestions,
} from '../../domain/planEditing';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { ok } from '../../shared/result';
import { dishTitle } from './dishTitle';
import { describePlanningError, PLANNING_TEXT } from './messages';
import type { PlanningController } from './usePlanning';
import styles from './SuggestionStep.module.css';

interface DiscardStepProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

export function DiscardStep({ catalogue, planning }: DiscardStepProps) {
  const headingId = useId();
  const [error, setError] = useState<string | null>(null);
  const remaining = unassignedSuggestions(planning.state);

  function handleDiscard(dishId: DishId) {
    const result = planning.update((state) => discardSuggestion(state, dishId));
    setError(result.ok ? null : describePlanningError(result.error));
  }

  function handleDiscardAll() {
    planning.update((state) => ok(discardUnassignedSuggestions(state)));
    setError(null);
  }

  return (
    <section className={styles.step} aria-labelledby={headingId}>
      <h3 id={headingId}>{PLANNING_TEXT.discardHeading}</h3>

      {error !== null && <ErrorBanner message={error} />}

      {remaining.length === 0 ? (
        <p>{PLANNING_TEXT.discardEmpty}</p>
      ) : (
        <>
          <ul className={styles.options}>
            {remaining.map((dishId) => {
              const title = dishTitle(catalogue, dishId);
              return (
                <li key={dishId} className={styles.option}>
                  <span>{title}</span>
                  <button
                    type="button"
                    aria-label={`${PLANNING_TEXT.discard} ${title}`}
                    onClick={() => handleDiscard(dishId)}
                  >
                    {PLANNING_TEXT.discard}
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={handleDiscardAll}>
            {PLANNING_TEXT.discardAll}
          </button>
        </>
      )}
    </section>
  );
}
