import { useId, useState } from 'react';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Catalogue } from '../../domain/catalogue';
import type { ReorderError } from '../../domain/planReordering';
import type { PlanDay, PlanningState } from '../../domain/plan';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import type { Result } from '../../shared/result';
import { dishTitle } from './dishTitle';
import { readDayDragData } from './dragDrop';
import { movePlanDayContents, swapPlanDays } from './planningActions';
import { describePlanningError, dayLabel, PLANNING_TEXT } from './messages';
import type { PlanningController } from './usePlanning';
import { usePlanningSensors } from './sensors';
import styles from './ReorderStep.module.css';

interface ReorderStepProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

type ReorderChange = (state: PlanningState) => Result<PlanningState, ReorderError>;

export function ReorderStep({ catalogue, planning }: ReorderStepProps) {
  const headingId = useId();
  const sensors = usePlanningSensors();
  const [error, setError] = useState<string | null>(null);
  const days = planning.state.plan?.days ?? [];

  function run(change: ReorderChange) {
    const result = planning.update(change);
    setError(result.ok ? null : describePlanningError(result.error));
  }

  function handleDragEnd(event: DragEndEvent) {
    const fromDate = readDayDragData(event.active.data.current);
    const toDate = readDayDragData(event.over?.data.current);
    if (fromDate === null || toDate === null || fromDate === toDate) {
      return;
    }
    run((state) => movePlanDayContents(state, fromDate, toDate));
  }

  return (
    <section className={styles.step} aria-labelledby={headingId}>
      <h3 id={headingId}>{PLANNING_TEXT.reorderHeading}</h3>

      {error !== null && <ErrorBanner message={error} />}

      {days.length === 0 ? (
        <p>{PLANNING_TEXT.reorderEmpty}</p>
      ) : (
        <>
          <p className={styles.hint}>{PLANNING_TEXT.reorderHint}</p>
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <SortableContext
              items={days.map((day) => day.date)}
              strategy={verticalListSortingStrategy}
            >
              <ol className={styles.slots}>
                {days.map((day, index) => (
                  <li key={day.date} className={styles.slot}>
                    <span className={styles.slotLabel}>{dayLabel(day.date)}</span>
                    <SortableDay
                      day={day}
                      catalogue={catalogue}
                      hasPrevious={index > 0}
                      hasNext={index < days.length - 1}
                      onSwapWithPrevious={() =>
                        run((state) => swapPlanDays(state, day.date, days[index - 1].date))
                      }
                      onSwapWithNext={() =>
                        run((state) => swapPlanDays(state, day.date, days[index + 1].date))
                      }
                    />
                  </li>
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        </>
      )}
    </section>
  );
}

interface SortableDayProps {
  readonly day: PlanDay;
  readonly catalogue: Catalogue;
  readonly hasPrevious: boolean;
  readonly hasNext: boolean;
  readonly onSwapWithPrevious: () => void;
  readonly onSwapWithNext: () => void;
}

function SortableDay({
  day,
  catalogue,
  hasPrevious,
  hasNext,
  onSwapWithPrevious,
  onSwapWithNext,
}: SortableDayProps) {
  const label = dayLabel(day.date);
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: day.date,
    data: { kind: 'day', date: day.date },
  });

  return (
    <div
      ref={setNodeRef}
      className={isDragging ? `${styles.card} ${styles.dragging}` : styles.card}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <ul className={styles.entries}>
        {day.entries.map((entry) => {
          const prefix = entry.kind === 'leftover' ? `${PLANNING_TEXT.leftover}: ` : '';
          return (
            <li key={`${entry.kind}-${entry.dishId}`}>
              {`${prefix}${dishTitle(catalogue, entry.dishId)}`}
            </li>
          );
        })}
      </ul>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.handle}
          aria-label={`${PLANNING_TEXT.moveHandle} ${label}`}
          {...attributes}
          {...listeners}
        >
          {PLANNING_TEXT.moveHandle}
        </button>
        {hasPrevious && (
          <button
            type="button"
            aria-label={`${PLANNING_TEXT.swapPrevious} for ${label}`}
            onClick={onSwapWithPrevious}
          >
            {PLANNING_TEXT.swapPrevious}
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            aria-label={`${PLANNING_TEXT.swapNext} for ${label}`}
            onClick={onSwapWithNext}
          >
            {PLANNING_TEXT.swapNext}
          </button>
        )}
      </div>
    </div>
  );
}
