import { useId, useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import type { SuggestionOption } from '../../domain/suggestions';
import { groupSuggestionOptions } from '../../domain/suggestions';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { SearchField } from '../../shared/components/SearchField';
import { searchDishes } from '../../domain/search';
import type { PlanningController } from './usePlanning';
import { toggleSuggestion } from './planningActions';
import { describePlanningError, PLANNING_TEXT, pickedCountLabel } from './messages';
import styles from './SuggestionStep.module.css';

interface SuggestionStepProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

export function SuggestionStep({ catalogue, planning }: SuggestionStepProps) {
  const headingId = useId();
  const [error, setError] = useState<string | null>(null);
  const searchId = useId();
  const [query, setQuery] = useState('');
  const { session } = planning.state;
  const matchingDishes = searchDishes(catalogue.dishes, query);
  const groups = groupSuggestionOptions(
    { categories: catalogue.categories, dishes: matchingDishes },
    session,
  );
  const hasNoMatches = query.trim() !== '' && matchingDishes.length === 0;

  function handleToggle(option: SuggestionOption) {
    const result = planning.update((state) =>
      toggleSuggestion(catalogue, state, option.dish.id, !option.isSuggested),
    );
    setError(result.ok ? null : describePlanningError(result.error));
  }

  return (
    <section className={styles.step} aria-labelledby={headingId}>
      <h3 id={headingId}>{PLANNING_TEXT.suggestionsHeading}</h3>
      <p className={styles.counter} aria-live="polite">
        {pickedCountLabel(session.suggestedDishIds.length)}
      </p>

      {error !== null && <ErrorBanner message={error} />}

      <SearchField
        id={searchId}
        label={PLANNING_TEXT.searchLabel}
        value={query}
        onChange={setQuery}
      />

      {hasNoMatches && <p>{PLANNING_TEXT.noMatches}</p>}
      {groups.length === 0 && !hasNoMatches && <p>{PLANNING_TEXT.noDishes}</p>}

      {groups.map((group) => {
        const groupKey = group.category?.id ?? 'uncategorised';
        const groupHeadingId = `${headingId}-${groupKey}`;
        return (
          <section key={groupKey} aria-labelledby={groupHeadingId} className={styles.group}>
            <h4 id={groupHeadingId}>{group.category?.name ?? PLANNING_TEXT.uncategorisedGroup}</h4>
            <ul className={styles.options}>
              {group.options.map((option) => (
                <li key={option.dish.id}>
                  <label className={styles.option}>
                    <input
                      type="checkbox"
                      checked={option.isSuggested}
                      onChange={() => handleToggle(option)}
                    />
                    {option.dish.title}
                  </label>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
