import { useId } from 'react';
import { describeStorageError } from '../../shared/messages';
import type { ThemeController } from './useTheme';
import { THEME_PREFERENCES, type ThemePreference } from './theme';
import { THEME_TEXT } from './messages';
import styles from './SettingSelect.module.css';

interface ThemeSelectProps {
  readonly theme: ThemeController;
}

export function ThemeSelect({ theme }: ThemeSelectProps) {
  const selectId = useId();

  return (
    <div className={styles.wrapper}>
      <label htmlFor={selectId}>{THEME_TEXT.label}</label>
      <select
        id={selectId}
        className={styles.select}
        value={theme.preference}
        onChange={(event) => theme.setPreference(event.target.value as ThemePreference)}
      >
        {THEME_PREFERENCES.map((preference) => (
          <option key={preference} value={preference}>
            {THEME_TEXT.options[preference]}
          </option>
        ))}
      </select>
      {theme.saveError !== null && (
        <p role="alert" className={styles.error}>
          {describeStorageError(theme.saveError)}
        </p>
      )}
    </div>
  );
}
