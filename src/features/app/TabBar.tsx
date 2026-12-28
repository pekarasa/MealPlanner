import type { KeyboardEvent } from 'react';
import { APP_TEXT, TAB_LABELS } from './messages';
import { APP_TABS, panelId, tabId, type AppTab } from './tabs';
import styles from './TabBar.module.css';

interface TabBarProps {
  readonly activeTab: AppTab;
  readonly onSelect: (tab: AppTab) => void;
}

export function TabBar({ activeTab, onSelect }: TabBarProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = tabForKey(event.key, activeTab);
    if (target === null) {
      return;
    }
    event.preventDefault();
    onSelect(target);
    document.getElementById(tabId(target))?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={APP_TEXT.navigationLabel}
      className={styles.tabBar}
      onKeyDown={handleKeyDown}
    >
      {APP_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          id={tabId(tab)}
          aria-selected={tab === activeTab}
          aria-controls={panelId(tab)}
          tabIndex={tab === activeTab ? 0 : -1}
          className={tab === activeTab ? `${styles.tab} ${styles.active}` : styles.tab}
          onClick={() => onSelect(tab)}
        >
          {TAB_LABELS[tab]}
        </button>
      ))}
    </div>
  );
}

function tabForKey(key: string, activeTab: AppTab): AppTab | null {
  const index = APP_TABS.indexOf(activeTab);
  switch (key) {
    case 'ArrowRight':
      return APP_TABS[(index + 1) % APP_TABS.length];
    case 'ArrowLeft':
      return APP_TABS[(index - 1 + APP_TABS.length) % APP_TABS.length];
    case 'Home':
      return APP_TABS[0];
    case 'End':
      return APP_TABS[APP_TABS.length - 1];
    default:
      return null;
  }
}
