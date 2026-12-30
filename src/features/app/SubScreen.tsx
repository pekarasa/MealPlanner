import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ChevronLeftIcon } from '../../shared/components/icons';
import { SCREEN_TEXT } from './messages';
import styles from './SubScreen.module.css';

interface SubScreenProps {
  readonly title: string;
  readonly onBack: () => void;
  readonly children: ReactNode;
}

export function SubScreen({ title, onBack, children }: SubScreenProps) {
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className={styles.screen} aria-labelledby={headingId}>
      <div className={styles.navigationBar}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          <ChevronLeftIcon className={styles.backIcon} />
          {SCREEN_TEXT.back}
        </button>
      </div>
      <h2 id={headingId} ref={headingRef} tabIndex={-1} className={styles.title}>
        {title}
      </h2>
      <div className={styles.content}>{children}</div>
    </section>
  );
}
