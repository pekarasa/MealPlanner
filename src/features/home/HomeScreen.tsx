import { useEffect, useRef, useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { pickDish } from '../../domain/picks';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { SearchField } from '../../shared/components/SearchField';
import { CalendarIcon, GearIcon, PlusIcon } from '../../shared/components/icons';
import { planButtonLabel, SCREEN_TEXT } from '../app/messages';
import { describeCatalogueError } from '../catalogue/messages';
import type { PicksController } from './usePicks';
import { MealList } from './MealList';
import { HOME_TEXT } from './messages';
import styles from './HomeScreen.module.css';

interface HomeScreenProps {
  readonly catalogue: Catalogue;
  readonly picks: PicksController;
  readonly focusTitle: boolean;
  readonly onOpenWeek: () => void;
  readonly onOpenSettings: () => void;
  readonly onAddDish: () => void;
  readonly onEditDish: (dishId: DishId) => void;
}

export function HomeScreen({
  catalogue,
  picks,
  focusTitle,
  onOpenWeek,
  onOpenSettings,
  onAddDish,
  onEditDish,
}: HomeScreenProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const pickedDishIds = picks.state;
  const pickedCount = pickedDishIds.length;

  useEffect(() => {
    if (focusTitle) {
      titleRef.current?.focus();
    }
  }, [focusTitle]);

  function pick(dishId: DishId) {
    const result = picks.update((state) => pickDish(catalogue, state, dishId));
    setError(result.ok ? null : describeCatalogueError(result.error));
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
        <SearchField id="meal-search" label={HOME_TEXT.search} value={query} onChange={setQuery} />
        {error !== null && <ErrorBanner message={error} />}
        <MealList
          catalogue={catalogue}
          pickedDishIds={pickedDishIds}
          query={query}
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
