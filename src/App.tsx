import { useState } from 'react';
import { describeCatalogueError } from './features/catalogue/messages';
import { useCatalogue, type CatalogueController } from './features/catalogue/useCatalogue';
import { APP_TEXT, TAB_LABELS } from './features/app/messages';
import { DishesSection } from './features/dishes/DishesSection';
import { DataSection } from './features/exchange/DataSection';
import { PlanSection } from './features/planning/PlanSection';
import { usePlanning, type PlanningController } from './features/planning/usePlanning';
import { TabBar } from './features/app/TabBar';
import { ThemeSelect } from './features/app/ThemeSelect';
import { useTheme } from './features/app/useTheme';
import { APP_TABS, panelId, tabId, type AppTab } from './features/app/tabs';
import { ErrorBanner } from './shared/components/ErrorBanner';
import { describeStorageError } from './shared/messages';
import { openLocalStorage } from './storage/keyValueStore';
import styles from './App.module.css';

export function App() {
  const [storage] = useState(openLocalStorage);
  const controller = useCatalogue(storage);
  const planning = usePlanning(storage);
  const theme = useTheme(storage);
  const [activeTab, setActiveTab] = useState<AppTab>(APP_TABS[0]);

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
