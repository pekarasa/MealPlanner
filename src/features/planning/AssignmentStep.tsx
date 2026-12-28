import { useId, useState } from 'react';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import type { Catalogue } from '../../domain/catalogue';
import { parseIsoDate, type IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import {
  leftoverCandidates,
  unassignedSuggestions,
  type AssignmentError,
} from '../../domain/planEditing';
import type { PlanEntry, PlanningState } from '../../domain/plan';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { ok, type Result } from '../../shared/result';
import {
  addPlanDay,
  beginPlanning,
  changePlanStart,
  placeDish,
  placeLeftover,
  removePlanDay,
  unplaceDish,
  unplaceLeftover,
} from './planningActions';
import { DayCard } from './DayCard';
import { dishTitle } from './dishTitle';
import { placementFromDrop } from './dragDrop';
import { UnplacedDish } from './UnplacedDish';
import type { PlanningController } from './usePlanning';
import { describePlanningError, PLANNING_TEXT } from './messages';
import styles from './AssignmentStep.module.css';

interface AssignmentStepProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

type PlanningChange = (state: PlanningState) => Result<PlanningState, AssignmentError>;

function removeEntry(
  state: PlanningState,
  entry: PlanEntry,
  date: IsoDate,
): Result<PlanningState, AssignmentError> {
  return entry.kind === 'dish'
    ? unplaceDish(state, entry.dishId)
    : unplaceLeftover(state, date, entry.dishId);
}

export function AssignmentStep({ catalogue, planning }: AssignmentStepProps) {
  const headingId = useId();
  const startInputId = useId();
  const { state } = planning;
  const plan = state.plan;
  const [startText, setStartText] = useState(plan?.startDate ?? '');
  const [selectedDishId, setSelectedDishId] = useState<DishId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  function run(change: PlanningChange): boolean {
    const result = planning.update(change);
    setError(result.ok ? null : describePlanningError(result.error));
    return result.ok;
  }

  function readStartDate(): IsoDate | null {
    const parsed = parseIsoDate(startText);
    if (!parsed.ok) {
      setError(PLANNING_TEXT.invalidDate);
      return null;
    }
    return parsed.value;
  }

  function handleStartPlanning() {
    const startDate = readStartDate();
    if (startDate !== null) {
      run((current) => ok(beginPlanning(current, startDate)));
    }
  }

  function handleChangeStart() {
    const startDate = readStartDate();
    if (startDate !== null) {
      run((current) => changePlanStart(current, startDate));
    }
  }

  function placeOnDay(dishId: DishId, date: IsoDate): boolean {
    return run((current) => placeDish(current, dishId, date));
  }

  function handlePlaceSelected(date: IsoDate) {
    if (selectedDishId !== null && placeOnDay(selectedDishId, date)) {
      setSelectedDishId(null);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const placement = placementFromDrop(event.active.data.current, event.over?.data.current);
    if (placement !== null && placeOnDay(placement.dishId, placement.date)) {
      setSelectedDishId(null);
    }
  }

  function toggleSelection(dishId: DishId) {
    setSelectedDishId((current) => (current === dishId ? null : dishId));
  }

  const unplaced = plan === null ? [] : unassignedSuggestions(state);

  return (
    <section className={styles.step} aria-labelledby={headingId}>
      <h3 id={headingId}>{PLANNING_TEXT.assignmentHeading}</h3>

      {error !== null && <ErrorBanner message={error} />}

      <div className={styles.startRow}>
        <label htmlFor={startInputId}>{PLANNING_TEXT.startDateLabel}</label>
        <input
          id={startInputId}
          type="date"
          value={startText}
          onChange={(event) => setStartText(event.target.value)}
        />
        {plan === null ? (
          <button type="button" className={styles.primary} onClick={handleStartPlanning}>
            {PLANNING_TEXT.startPlanning}
          </button>
        ) : (
          <button type="button" onClick={handleChangeStart}>
            {PLANNING_TEXT.changeStart}
          </button>
        )}
      </div>

      {plan !== null && (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          {plan.days.length === 0 && <p>{PLANNING_TEXT.noDays}</p>}
          {selectedDishId !== null && <p className={styles.hint}>{PLANNING_TEXT.selectHint}</p>}

          <ol className={styles.days}>
            {plan.days.map((day) => (
              <DayCard
                key={day.date}
                day={day}
                catalogue={catalogue}
                selectedDishId={selectedDishId}
                leftoverCandidates={leftoverCandidates(plan, day.date)}
                onPlaceSelected={handlePlaceSelected}
                onAddLeftover={(dishId) =>
                  run((current) => placeLeftover(current, dishId, day.date))
                }
                onRemoveEntry={(entry) => run((current) => removeEntry(current, entry, day.date))}
                onRemoveDay={() => run((current) => removePlanDay(current, day.date))}
              />
            ))}
          </ol>

          <button type="button" onClick={() => run(addPlanDay)}>
            {PLANNING_TEXT.addDay}
          </button>

          <section className={styles.unplaced} aria-labelledby={`${headingId}-unplaced`}>
            <h4 id={`${headingId}-unplaced`}>{PLANNING_TEXT.unassignedHeading}</h4>
            {unplaced.length === 0 ? (
              <p>
                {state.session.suggestedDishIds.length === 0
                  ? PLANNING_TEXT.noSuggestions
                  : PLANNING_TEXT.allPlaced}
              </p>
            ) : (
              <ul className={styles.choices}>
                {unplaced.map((dishId) => (
                  <li key={dishId}>
                    <UnplacedDish
                      dishId={dishId}
                      title={dishTitle(catalogue, dishId)}
                      isSelected={selectedDishId === dishId}
                      onToggleSelection={() => toggleSelection(dishId)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </DndContext>
      )}
    </section>
  );
}
