import { useEffect, useRef, useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { CalendarIcon, GearIcon, PlusIcon } from '../../shared/components/icons';
import { planButtonLabel, SCREEN_TEXT } from '../app/messages';
import { describePlanningError } from '../planning/messages';
import { toggleSuggestion } from '../planning/planningActions';
import type { PlanningController } from '../planning/usePlanning';
import { MealList } from './MealList';
import styles from './HomeScreen.module.css';

interface HomeScreenProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
  readonly focusTitle: boolean;
  readonly onOpenWeek: () => void;
  readonly onOpenSettings: () => void;
  readonly onAddDish: () => void;
  readonly onEditDish: (dishId: DishId) => void;
}

export function HomeScreen({
  catalogue,
  planning,
  focusTitle,
  onOpenWeek,
  onOpenSettings,
  onAddDish,
  onEditDish,
}: HomeScreenProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<string | null>(null);
  const pickedDishIds = planning.state.session.suggestedDishIds;
  const pickedCount = pickedDishIds.length;

  useEffect(() => {
    if (focusTitle) {
      titleRef.current?.focus();
    }
  }, [focusTitle]);

  function pick(dishId: DishId) {
    const result = planning.update((state) => toggleSuggestion(catalogue, state, dishId, true));
    setError(result.ok ? null : describePlanningError(result.error));
  }

  return (
    <section className={styles.screen} aria-labelledby="home-title">
      <div className={styles.toolbar}>
        <button
          type="button"
          className={styles.toolbarButton}
          aria-label={SCREEN_TEXT.settings}
          onClick={onOpenSettings}
        >
          <GearIcon className={styles.icon} />
        </button>
        <button
          type="button"
          className={styles.toolbarButton}
          aria-label={planButtonLabel(pickedCount)}
          onClick={onOpenWeek}
        >
          <CalendarIcon className={styles.icon} />
          {pickedCount > 0 && (
            <span className={styles.badge} aria-hidden="true">
              {pickedCount}
            </span>
          )}
        </button>
      </div>

      <h2 id="home-title" ref={titleRef} tabIndex={-1} className={styles.title}>
        {SCREEN_TEXT.meals}
      </h2>

      <div className={styles.content}>
        {error !== null && <ErrorBanner message={error} />}
        <MealList
          catalogue={catalogue}
          pickedDishIds={pickedDishIds}
          onPick={pick}
          onOpen={onEditDish}
        />
      </div>

      <button
        type="button"
        className={styles.addButton}
        aria-label={SCREEN_TEXT.addMeal}
        onClick={onAddDish}
      >
        <PlusIcon className={styles.addIcon} />
      </button>
    </section>
  );
}
