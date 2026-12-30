import { useId } from 'react';
import { LANGUAGES } from '../../i18n/languages';
import { describeStorageError } from '../../shared/messages';
import { SYSTEM_LANGUAGE } from './language';
import { LANGUAGE_TEXT } from './messages';
import type { LanguageController } from './useLanguage';
import styles from './SettingSelect.module.css';

interface LanguageSelectProps {
  readonly language: LanguageController;
}

export function LanguageSelect({ language }: LanguageSelectProps) {
  const selectId = useId();

  return (
    <div className={styles.wrapper}>
      <label htmlFor={selectId}>{LANGUAGE_TEXT.label}</label>
      <select
        id={selectId}
        className={styles.select}
        value={language.preference}
        onChange={(event) => language.setPreference(event.target.value)}
      >
        <option value={SYSTEM_LANGUAGE}>{LANGUAGE_TEXT.system}</option>
        {LANGUAGES.map((option) => (
          <option key={option.code} value={option.code} lang={option.code}>
            {option.name}
          </option>
        ))}
      </select>
      {language.saveError !== null && (
        <p role="alert" className={styles.error}>
          {describeStorageError(language.saveError)}
        </p>
      )}
    </div>
  );
}
