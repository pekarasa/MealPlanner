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
import { WeekMoveDialog } from './WeekMoveDialog';
import { WeekShareButton, type ShareStatus } from './WeekShareButton';
import { weekImageDays } from './weekImage';
import { weekMoveFromDrop } from './weekDragDrop';
import type { WeekActionError } from './weekActions';
import { discardedDishes, moveOptions, weekDayViews } from './weekView';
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
  const [shareStatus, setShareStatus] = useState<ShareStatus | null>(null);
  const [selectedDishId, setSelectedDishId] = useState<DishId | null>(null);
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);
  const selectedDish = catalogue.dishes.find((dish) => dish.id === selectedDishId);

  function moveDish(dishId: DishId, target: MoveTarget) {
    const outcome = onMove(dishId, target);
    setError(outcome.ok ? null : describeWeekActionError(outcome.error));
  }

  function handleDragEnd(event: DragEndEvent) {
    const move = weekMoveFromDrop(event.active.data.current, event.over?.data.current);
    if (move !== null) {
      moveDish(move.dishId, move.target);
    }
  }

  return (
    <section className={styles.screen} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {WEEK_TEXT.title}
      </h2>

      {error !== null && <ErrorBanner message={error} />}
      {shareStatus !== null && (
        <p role={shareStatus.isError ? 'alert' : 'status'} className={styles.status}>
          {shareStatus.text}
        </p>
      )}

      {week === null ? (
        <p className={styles.empty}>{WEEK_TEXT.empty}</p>
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <ol className={styles.days}>
            {weekDayViews(catalogue, week).map((day) => (
              <WeekDayRow
                key={day.date}
                day={day}
                catalogue={catalogue}
                onSelectDish={setSelectedDishId}
              />
            ))}
          </ol>
          <WeekDiscardArea
            dishes={discardedDishes(catalogue, week)}
            catalogue={catalogue}
            onSelectDish={setSelectedDishId}
          />
        </DndContext>
      )}

      <div className={styles.actionBar}>
        <button type="button" onClick={onBack}>
          {WEEK_TEXT.back}
        </button>
        <WeekShareButton
          days={week === null ? [] : weekImageDays(catalogue, week)}
          disabled={week === null}
          onStatus={setShareStatus}
        />
        <button
          type="button"
          className={styles.primary}
          disabled={week === null}
          onClick={() => setIsConfirmingFinish(true)}
        >
          {WEEK_TEXT.done}
        </button>
      </div>

      {week !== null && selectedDish !== undefined && (
        <WeekMoveDialog
          dishTitle={selectedDish.title}
          options={moveOptions(week, selectedDish.id)}
          onChoose={(target) => {
            setSelectedDishId(null);
            moveDish(selectedDish.id, target);
          }}
          onCancel={() => setSelectedDishId(null)}
        />
      )}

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
