import { useState } from 'react';
import type { DishId } from './domain/ids';
import type { MoveTarget } from './domain/weekMoves';
import { isoDateOf } from './domain/dates';
import { unpickDish } from './domain/picks';
import { describeCatalogueError } from './features/catalogue/messages';
import {
  useCatalogue,
  type CatalogueController,
  type CatalogueError,
} from './features/catalogue/useCatalogue';
import { APP_TEXT, SCREEN_TEXT } from './features/app/messages';
import { HOME_SCREEN, type Screen } from './features/app/screens';
import { SettingsScreen } from './features/app/SettingsScreen';
import { SubScreen } from './features/app/SubScreen';
import { useLanguage, type LanguageController } from './features/app/useLanguage';
import { useTheme, type ThemeController } from './features/app/useTheme';
import { DishEditor } from './features/dishes/DishEditor';
import { HomeScreen } from './features/home/HomeScreen';
import { usePicks, type PicksController } from './features/home/usePicks';
import {
  dropDishFromWeek,
  moveDishInWeek,
  prepareWeek,
  type WeekActionError,
} from './features/week/weekActions';
import { WeekScreen } from './features/week/WeekScreen';
import { useWeekPlan, type WeekPlanController } from './features/week/useWeekPlan';
import { ErrorBanner } from './shared/components/ErrorBanner';
import { describeStorageError } from './shared/messages';
import { ok, type Result } from './shared/result';
import type { StorageError } from './storage/storageError';
import { openLocalStorage } from './storage/keyValueStore';
import styles from './App.module.css';

export function App() {
  const [storage] = useState(openLocalStorage);
  const language = useLanguage(storage);
  const catalogue = useCatalogue(storage);
  const picks = usePicks(storage);
  const week = useWeekPlan(storage);
  const theme = useTheme(storage);
  const [screen, setScreen] = useState<Screen>(HOME_SCREEN);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  function removeDish(dishId: DishId): Result<void, CatalogueError> {
    const removed = catalogue.removeDish(dishId);
    if (!removed.ok) {
      return removed;
    }
    const unpicked = picks.update((state) => ok(unpickDish(state, dishId)));
    if (!unpicked.ok) {
      return unpicked;
    }
    return week.update((state) => ok(dropDishFromWeek(state, dishId)));
  }

  function navigate(target: Screen) {
    setHasNavigated(true);
    setScreen(target);
  }

  function reportOutcome(outcome: Result<void, StorageError>): boolean {
    setActionError(outcome.ok ? null : describeStorageError(outcome.error));
    return outcome.ok;
  }

  function moveWeekDish(dishId: DishId, target: MoveTarget): Result<void, WeekActionError> {
    return week.update((state) => moveDishInWeek(state, dishId, target));
  }

  function openWeek() {
    const today = isoDateOf(new Date());
    const picked = picks.state;
    reportOutcome(
      week.update((state) =>
        ok(prepareWeek(catalogue.catalogue, state, picked, today, Math.random)),
      ),
    );
    navigate({ kind: 'week' });
  }

  function finishWeek() {
    if (!reportOutcome(week.update(() => ok(null)))) {
      return;
    }
    reportOutcome(picks.update(() => ok([])));
    navigate(HOME_SCREEN);
  }

  const controller: CatalogueController = { ...catalogue, removeDish };

  return (
    <main className={styles.app}>
      <h1 className={styles.visuallyHidden}>{APP_TEXT.title}</h1>

      {(controller.loadError !== null ||
        picks.loadError !== null ||
        week.loadError !== null ||
        actionError !== null) && (
        <div className={styles.banners}>
          {controller.loadError !== null && (
            <ErrorBanner message={describeCatalogueError(controller.loadError)} />
          )}
          {picks.loadError !== null && (
            <ErrorBanner message={describeStorageError(picks.loadError)} />
          )}
          {week.loadError !== null && (
            <ErrorBanner message={describeStorageError(week.loadError)} />
          )}
          {actionError !== null && <ErrorBanner message={actionError} />}
        </div>
      )}

      {renderScreen({
        screen,
        controller,
        picks,
        week,
        theme,
        language,
        hasNavigated,
        navigate,
        openWeek,
        moveWeekDish,
        finishWeek,
      })}
    </main>
  );
}

interface ScreenContext {
  readonly screen: Screen;
  readonly controller: CatalogueController;
  readonly picks: PicksController;
  readonly week: WeekPlanController;
  readonly theme: ThemeController;
  readonly language: LanguageController;
  readonly hasNavigated: boolean;
  readonly navigate: (target: Screen) => void;
  readonly openWeek: () => void;
  readonly moveWeekDish: (dishId: DishId, target: MoveTarget) => Result<void, WeekActionError>;
  readonly finishWeek: () => void;
}

function renderScreen({
  screen,
  controller,
  picks,
  week,
  theme,
  language,
  hasNavigated,
  navigate,
  openWeek,
  moveWeekDish,
  finishWeek,
}: ScreenContext) {
  const goHome = () => navigate(HOME_SCREEN);

  switch (screen.kind) {
    case 'week':
      return (
        <WeekScreen
          catalogue={controller.catalogue}
          week={week.state}
          onMove={moveWeekDish}
          onBack={goHome}
          onFinish={finishWeek}
        />
      );
    case 'settings':
      return (
        <SubScreen title={SCREEN_TEXT.settings} onBack={goHome}>
          <SettingsScreen controller={controller} theme={theme} language={language} />
        </SubScreen>
      );
    case 'newDish':
      return (
        <SubScreen title={SCREEN_TEXT.newDish} onBack={goHome}>
          <DishEditor controller={controller} onDone={goHome} />
        </SubScreen>
      );
    case 'editDish': {
      const dish = controller.catalogue.dishes.find((candidate) => candidate.id === screen.dishId);
      if (dish !== undefined) {
        return (
          <SubScreen title={SCREEN_TEXT.editDish} onBack={goHome}>
            <DishEditor controller={controller} dish={dish} onDone={goHome} />
          </SubScreen>
        );
      }
      break;
    }
    case 'home':
      break;
  }

  return (
    <HomeScreen
      catalogue={controller.catalogue}
      picks={picks}
      focusTitle={hasNavigated}
      onOpenWeek={openWeek}
      onOpenSettings={() => navigate({ kind: 'settings' })}
      onAddDish={() => navigate({ kind: 'newDish' })}
      onEditDish={(dishId) => navigate({ kind: 'editDish', dishId })}
    />
  );
}
