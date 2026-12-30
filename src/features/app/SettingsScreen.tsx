import { useId } from 'react';
import type { CatalogueController } from '../catalogue/useCatalogue';
import { CategoryManager } from '../categories/CategoryManager';
import { DataSection } from '../exchange/DataSection';
import { SCREEN_TEXT } from './messages';
import { ThemeSelect } from './ThemeSelect';
import type { ThemeController } from './useTheme';
import styles from './SettingsScreen.module.css';

interface SettingsScreenProps {
  readonly controller: CatalogueController;
  readonly theme: ThemeController;
}

export function SettingsScreen({ controller, theme }: SettingsScreenProps) {
  const appearanceHeadingId = useId();

  return (
    <>
      <section aria-labelledby={appearanceHeadingId} className={styles.card}>
        <h3 id={appearanceHeadingId}>{SCREEN_TEXT.appearanceHeading}</h3>
        <ThemeSelect theme={theme} />
      </section>
      <CategoryManager controller={controller} />
      <DataSection controller={controller} />
    </>
  );
}
