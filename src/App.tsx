import { useState } from 'react';
import type { DishId } from './domain/ids';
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
import { PlanSection } from './features/planning/PlanSection';
import { removeDishFromPlanning } from './features/planning/planningActions';
import { usePlanning, type PlanningController } from './features/planning/usePlanning';
import { ErrorBanner } from './shared/components/ErrorBanner';
import { describeStorageError } from './shared/messages';
import { ok, type Result } from './shared/result';
import { openLocalStorage } from './storage/keyValueStore';
import styles from './App.module.css';

export function App() {
  const [storage] = useState(openLocalStorage);
  const language = useLanguage(storage);
  const catalogue = useCatalogue(storage);
  const planning = usePlanning(storage);
  const theme = useTheme(storage);
  const [screen, setScreen] = useState<Screen>(HOME_SCREEN);
  const [hasNavigated, setHasNavigated] = useState(false);

  function removeDish(dishId: DishId): Result<void, CatalogueError> {
    const removed = catalogue.removeDish(dishId);
    if (!removed.ok) {
      return removed;
    }
    return planning.update((state) => ok(removeDishFromPlanning(state, dishId)));
  }

  function navigate(target: Screen) {
    setHasNavigated(true);
    setScreen(target);
  }

  const controller: CatalogueController = { ...catalogue, removeDish };

  return (
    <main className={styles.app}>
      <h1 className={styles.visuallyHidden}>{APP_TEXT.title}</h1>

      {(controller.loadError !== null || planning.loadError !== null) && (
        <div className={styles.banners}>
          {controller.loadError !== null && (
            <ErrorBanner message={describeCatalogueError(controller.loadError)} />
          )}
          {planning.loadError !== null && (
            <ErrorBanner message={describeStorageError(planning.loadError)} />
          )}
        </div>
      )}

      {renderScreen({ screen, controller, planning, theme, language, hasNavigated, navigate })}
    </main>
  );
}

interface ScreenContext {
  readonly screen: Screen;
  readonly controller: CatalogueController;
  readonly planning: PlanningController;
  readonly theme: ThemeController;
  readonly language: LanguageController;
  readonly hasNavigated: boolean;
  readonly navigate: (target: Screen) => void;
}

function renderScreen({
  screen,
  controller,
  planning,
  theme,
  language,
  hasNavigated,
  navigate,
}: ScreenContext) {
  const goHome = () => navigate(HOME_SCREEN);

  switch (screen.kind) {
    case 'plan':
      return (
        <SubScreen title={SCREEN_TEXT.plan} onBack={goHome}>
          <PlanSection catalogue={controller.catalogue} planning={planning} />
        </SubScreen>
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
      planning={planning}
      focusTitle={hasNavigated}
      onOpenPlan={() => navigate({ kind: 'plan' })}
      onOpenSettings={() => navigate({ kind: 'settings' })}
      onAddDish={() => navigate({ kind: 'newDish' })}
      onEditDish={(dishId) => navigate({ kind: 'editDish', dishId })}
    />
  );
}
