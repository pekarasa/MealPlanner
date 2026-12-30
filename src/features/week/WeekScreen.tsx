import { useId, useState } from 'react';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import type { WeekPlan } from '../../domain/week';
import type { MoveTarget } from '../../domain/weekMoves';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { useDragSensors } from '../../shared/dragSensors';
import type { Result } from '../../shared/result';
import { describeWeekActionError, WEEK_TEXT } from './messages';
import { WeekDayRow } from './WeekDayRow';
import { WeekDiscardArea } from './WeekDiscardArea';
import { weekMoveFromDrop } from './weekDragDrop';
import type { WeekActionError } from './weekActions';
import { discardedDishes, weekDayViews } from './weekView';
import styles from './WeekScreen.module.css';

interface WeekScreenProps {
  readonly catalogue: Catalogue;
  readonly week: WeekPlan | null;
  readonly onMove: (dishId: DishId, target: MoveTarget) => Result<void, WeekActionError>;
  readonly onBack: () => void;
  readonly onFinish: () => void;
}

export function WeekScreen({ catalogue, week, onMove, onBack, onFinish }: WeekScreenProps) {
  const headingId = useId();
  const sensors = useDragSensors();
  const [error, setError] = useState<string | null>(null);
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);

  function handleDragEnd(event: DragEndEvent) {
    const move = weekMoveFromDrop(event.active.data.current, event.over?.data.current);
    if (move === null) {
      return;
    }
    const outcome = onMove(move.dishId, move.target);
    setError(outcome.ok ? null : describeWeekActionError(outcome.error));
  }

  return (
    <section className={styles.screen} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {WEEK_TEXT.title}
      </h2>

      {error !== null && <ErrorBanner message={error} />}

      {week === null ? (
        <p className={styles.empty}>{WEEK_TEXT.empty}</p>
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <ol className={styles.days}>
            {weekDayViews(catalogue, week).map((day) => (
              <WeekDayRow key={day.date} day={day} catalogue={catalogue} />
            ))}
          </ol>
          <WeekDiscardArea dishes={discardedDishes(catalogue, week)} catalogue={catalogue} />
        </DndContext>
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
