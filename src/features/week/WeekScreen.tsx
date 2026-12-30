import { useId, useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import type { WeekPlan } from '../../domain/week';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import { ChipList } from './WeekChip';
import { WeekDayRow } from './WeekDayRow';
import { WEEK_TEXT } from './messages';
import { discardedDishes, weekDayViews } from './weekView';
import styles from './WeekScreen.module.css';

interface WeekScreenProps {
  readonly catalogue: Catalogue;
  readonly week: WeekPlan | null;
  readonly onBack: () => void;
  readonly onFinish: () => void;
}

export function WeekScreen({ catalogue, week, onBack, onFinish }: WeekScreenProps) {
  const headingId = useId();
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);

  return (
    <section className={styles.screen} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {WEEK_TEXT.title}
      </h2>

      {week === null ? (
        <p className={styles.empty}>{WEEK_TEXT.empty}</p>
      ) : (
        <>
          <ol className={styles.days}>
            {weekDayViews(catalogue, week).map((day) => (
              <WeekDayRow key={day.date} day={day} catalogue={catalogue} />
            ))}
          </ol>
          <section className={styles.discard} aria-label={WEEK_TEXT.discardArea}>
            <h3 className={styles.discardTitle}>{WEEK_TEXT.discardArea}</h3>
            {week.discardedDishIds.length === 0 ? (
              <p className={styles.muted}>{WEEK_TEXT.discardEmpty}</p>
            ) : (
              <ChipList dishes={discardedDishes(catalogue, week)} catalogue={catalogue} />
            )}
          </section>
        </>
      )}

      <div className={styles.actionBar}>
        <button type="button" onClick={onBack}>
          {WEEK_TEXT.back}
        </button>
        <button
          type="button"
          className={styles.primary}
          disabled={week === null}
          onClick={() => setIsConfirmingFinish(true)}
        >
          {WEEK_TEXT.done}
        </button>
      </div>

      {isConfirmingFinish && (
        <ConfirmDialog
          title={WEEK_TEXT.doneTitle}
          message={WEEK_TEXT.doneMessage}
          confirmLabel={WEEK_TEXT.doneConfirm}
          cancelLabel={WEEK_TEXT.cancel}
          onConfirm={() => {
            setIsConfirmingFinish(false);
            onFinish();
          }}
          onCancel={() => setIsConfirmingFinish(false)}
        />
      )}
    </section>
  );
}
