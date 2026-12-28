import { APP_TEXT, TAB_LABELS } from './messages';
import { APP_TABS, panelId, tabId, type AppTab } from './tabs';
import styles from './TabBar.module.css';

interface TabBarProps {
  readonly activeTab: AppTab;
  readonly onSelect: (tab: AppTab) => void;
}

export function TabBar({ activeTab, onSelect }: TabBarProps) {
  return (
    <div role="tablist" aria-label={APP_TEXT.navigationLabel} className={styles.tabBar}>
      {APP_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          id={tabId(tab)}
          aria-selected={tab === activeTab}
          aria-controls={panelId(tab)}
          className={tab === activeTab ? `${styles.tab} ${styles.active}` : styles.tab}
          onClick={() => onSelect(tab)}
        >
          {TAB_LABELS[tab]}
        </button>
      ))}
    </div>
  );
}
