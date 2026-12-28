import { useId, useMemo } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import type { Plan } from '../../domain/plan';
import { PlanImagePreview } from '../share/PlanImagePreview';
import { planImageDays } from '../share/planImageDays';
import { dishTitle } from './dishTitle';
import { dayLabel, PLANNING_TEXT } from './messages';
import styles from './PlanOverview.module.css';

interface PlanOverviewProps {
  readonly catalogue: Catalogue;
  readonly plan: Plan | null;
}

export function PlanOverview({ catalogue, plan }: PlanOverviewProps) {
  const headingId = useId();
  const days = plan?.days ?? [];
  const imageDays = useMemo(
    () => (plan === null ? [] : planImageDays(plan, catalogue)),
    [plan, catalogue],
  );

  return (
    <section className={styles.overview} aria-labelledby={headingId}>
      <h3 id={headingId}>{PLANNING_TEXT.overviewHeading}</h3>

      {days.length === 0 ? (
        <p>{PLANNING_TEXT.overviewEmpty}</p>
      ) : (
        <ol className={styles.days}>
          {days.map((day) => (
            <li key={day.date} className={styles.day}>
              <span className={styles.label}>{dayLabel(day.date)}</span>
              {day.entries.length === 0 ? (
                <span className={styles.nothing}>{PLANNING_TEXT.overviewNothing}</span>
              ) : (
                <ul className={styles.entries}>
                  {day.entries.map((entry) => (
                    <li key={`${entry.kind}-${entry.dishId}`}>
                      {entry.kind === 'leftover'
                        ? `${PLANNING_TEXT.leftover}: ${dishTitle(catalogue, entry.dishId)}`
                        : dishTitle(catalogue, entry.dishId)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}

      {imageDays.length > 0 && <PlanImagePreview days={imageDays} />}
    </section>
  );
}
