import { useState } from 'react';
import { useCatalogue } from './features/catalogue/useCatalogue';
import { APP_TEXT, STORAGE_ERROR_MESSAGES, TAB_LABELS } from './features/app/messages';
import { DishList } from './features/dishes/DishList';
import { TabBar } from './features/app/TabBar';
import { APP_TABS, panelId, tabId, type AppTab } from './features/app/tabs';
import { ErrorBanner } from './shared/components/ErrorBanner';
import { openLocalStorage } from './storage/catalogueRepository';
import styles from './App.module.css';

export function App() {
  const [storage] = useState(openLocalStorage);
  const { catalogue, loadError } = useCatalogue(storage);
  const [activeTab, setActiveTab] = useState<AppTab>(APP_TABS[0]);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>{APP_TEXT.title}</h1>
      </header>

      {loadError !== null && <ErrorBanner message={STORAGE_ERROR_MESSAGES[loadError.code]} />}

      <TabBar activeTab={activeTab} onSelect={setActiveTab} />

      <main
        role="tabpanel"
        id={panelId(activeTab)}
        aria-labelledby={tabId(activeTab)}
        className={styles.content}
      >
        <h2>{TAB_LABELS[activeTab]}</h2>
        {activeTab === 'dishes' ? <DishList catalogue={catalogue} /> : <p>{APP_TEXT.comingSoon}</p>}
      </main>
    </div>
  );
}
