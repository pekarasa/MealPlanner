import { useEffect, useState } from 'react';
import { setActiveLanguage } from '../../i18n/translator';
import { readRecord, writeRecord } from '../../storage/keyValueStore';
import type { StorageError } from '../../storage/storageError';
import type { StorageResult } from '../../storage/usePersistedState';
import {
  isLanguagePreference,
  LANGUAGE_STORAGE_KEY,
  resolveLanguage,
  SYSTEM_LANGUAGE,
  type LanguagePreference,
} from './language';

export interface LanguageController {
  readonly preference: LanguagePreference;
  readonly language: string;
  readonly saveError: StorageError | null;
  setPreference(preference: LanguagePreference): void;
}

export function useLanguage(storage: StorageResult): LanguageController {
  const [preference, setPreferenceState] = useState(() => loadPreference(storage));
  const [systemLanguages, setSystemLanguages] = useState(readSystemLanguages);
  const [saveError, setSaveError] = useState<StorageError | null>(null);
  const language = resolveLanguage(preference, systemLanguages);

  // The texts are read while rendering, so the language has to be active before the children render.
  setActiveLanguage(language);

  useEffect(() => {
    const handleChange = () => setSystemLanguages(readSystemLanguages());
    window.addEventListener('languagechange', handleChange);
    return () => window.removeEventListener('languagechange', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function setPreference(next: LanguagePreference) {
    setPreferenceState(next);
    if (!storage.ok) {
      setSaveError(storage.error);
      return;
    }
    const saved = writeRecord(storage.value, LANGUAGE_STORAGE_KEY, next);
    setSaveError(saved.ok ? null : saved.error);
  }

  return { preference, language, saveError, setPreference };
}

function loadPreference(storage: StorageResult): LanguagePreference {
  if (!storage.ok) {
    return SYSTEM_LANGUAGE;
  }
  const stored = readRecord(storage.value, LANGUAGE_STORAGE_KEY);
  return stored.ok && isLanguagePreference(stored.value) ? stored.value : SYSTEM_LANGUAGE;
}

function readSystemLanguages(): readonly string[] {
  if (navigator.languages.length > 0) {
    return navigator.languages;
  }
  return navigator.language ? [navigator.language] : [];
}
