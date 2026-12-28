import { useEffect, useState } from 'react';
import { readRecord, writeRecord } from '../../storage/keyValueStore';
import type { StorageError } from '../../storage/storageError';
import type { StorageResult } from '../../storage/usePersistedState';
import { isThemePreference, resolveTheme, THEME_STORAGE_KEY, type ThemePreference } from './theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export interface ThemeController {
  readonly preference: ThemePreference;
  readonly saveError: StorageError | null;
  setPreference(preference: ThemePreference): void;
}

export function useTheme(storage: StorageResult): ThemeController {
  const [preference, setPreferenceState] = useState(() => loadPreference(storage));
  const [prefersDark, setPrefersDark] = useState(() => systemPrefersDark());
  const [saveError, setSaveError] = useState<StorageError | null>(null);

  useEffect(() => {
    const query = systemQuery();
    if (query === null) {
      return;
    }
    const handleChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(preference, prefersDark);
  }, [preference, prefersDark]);

  function setPreference(next: ThemePreference) {
    setPreferenceState(next);
    if (!storage.ok) {
      setSaveError(storage.error);
      return;
    }
    const saved = writeRecord(storage.value, THEME_STORAGE_KEY, next);
    setSaveError(saved.ok ? null : saved.error);
  }

  return { preference, saveError, setPreference };
}

function loadPreference(storage: StorageResult): ThemePreference {
  if (!storage.ok) {
    return 'system';
  }
  const stored = readRecord(storage.value, THEME_STORAGE_KEY);
  return stored.ok && isThemePreference(stored.value) ? stored.value : 'system';
}

function systemQuery(): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null;
}

function systemPrefersDark(): boolean {
  return systemQuery()?.matches ?? false;
}
