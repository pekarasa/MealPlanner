import { useId } from 'react';
import type { CatalogueController } from '../catalogue/useCatalogue';
import { CategoryManager } from '../categories/CategoryManager';
import { DataSection } from '../exchange/DataSection';
import { LanguageSelect } from './LanguageSelect';
import { SCREEN_TEXT } from './messages';
import { ThemeSelect } from './ThemeSelect';
import type { LanguageController } from './useLanguage';
import type { ThemeController } from './useTheme';
import styles from './SettingsScreen.module.css';

interface SettingsScreenProps {
  readonly controller: CatalogueController;
  readonly theme: ThemeController;
  readonly language: LanguageController;
}

export function SettingsScreen({ controller, theme, language }: SettingsScreenProps) {
  const appearanceHeadingId = useId();
  const languageHeadingId = useId();

  return (
    <>
      <section aria-labelledby={appearanceHeadingId} className={styles.card}>
        <h3 id={appearanceHeadingId}>{SCREEN_TEXT.appearanceHeading}</h3>
        <ThemeSelect theme={theme} />
      </section>
      <section aria-labelledby={languageHeadingId} className={styles.card}>
        <h3 id={languageHeadingId}>{SCREEN_TEXT.languageHeading}</h3>
        <LanguageSelect language={language} />
      </section>
      <CategoryManager controller={controller} />
      <DataSection controller={controller} />
    </>
  );
}
