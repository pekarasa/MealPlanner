import { useState } from 'react';
import type { DishId } from './domain/ids';
import { describeCatalogueError } from './features/catalogue/messages';
import {
  useCatalogue,
  type CatalogueController,
  type CatalogueError,
} from './features/catalogue/useCatalogue';
import { APP_TEXT, TAB_LABELS } from './features/app/messages';
import { DishesSection } from './features/dishes/DishesSection';
import { DataSection } from './features/exchange/DataSection';
import { PlanSection } from './features/planning/PlanSection';
import { removeDishFromPlanning } from './features/planning/planningActions';
import { usePlanning, type PlanningController } from './features/planning/usePlanning';
import { TabBar } from './features/app/TabBar';
import { ThemeSelect } from './features/app/ThemeSelect';
import { useTheme } from './features/app/useTheme';
import { APP_TABS, panelId, tabId, type AppTab } from './features/app/tabs';
import { ErrorBanner } from './shared/components/ErrorBanner';
import { describeStorageError } from './shared/messages';
import { ok, type Result } from './shared/result';
import { openLocalStorage } from './storage/keyValueStore';
import styles from './App.module.css';

export function App() {
  const [storage] = useState(openLocalStorage);
  const catalogue = useCatalogue(storage);
  const planning = usePlanning(storage);
  const theme = useTheme(storage);
  const [activeTab, setActiveTab] = useState<AppTab>(APP_TABS[0]);

  function removeDish(dishId: DishId): Result<void, CatalogueError> {
    const removed = catalogue.removeDish(dishId);
    if (!removed.ok) {
      return removed;
    }
    return planning.update((state) => ok(removeDishFromPlanning(state, dishId)));
  }

  const controller: CatalogueController = { ...catalogue, removeDish };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>{APP_TEXT.title}</h1>
        <ThemeSelect theme={theme} />
      </header>

      <main className={styles.content}>
        {controller.loadError !== null && (
          <ErrorBanner message={describeCatalogueError(controller.loadError)} />
        )}
        {planning.loadError !== null && (
          <ErrorBanner message={describeStorageError(planning.loadError)} />
        )}

        <TabBar activeTab={activeTab} onSelect={setActiveTab} />

        <div
          role="tabpanel"
          id={panelId(activeTab)}
          aria-labelledby={tabId(activeTab)}
          className={styles.panel}
        >
          <h2>{TAB_LABELS[activeTab]}</h2>
          {renderSection(activeTab, controller, planning)}
        </div>
      </main>
    </div>
  );
}

function renderSection(tab: AppTab, controller: CatalogueController, planning: PlanningController) {
  switch (tab) {
    case 'dishes':
      return <DishesSection controller={controller} />;
    case 'data':
      return <DataSection controller={controller} />;
    case 'plan':
      return <PlanSection catalogue={controller.catalogue} planning={planning} />;
  }
}
