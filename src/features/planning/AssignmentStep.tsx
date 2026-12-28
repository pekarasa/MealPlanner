import { useId, useState } from 'react';
import type { Catalogue } from '../../domain/catalogue';
import { parseIsoDate, type IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { unassignedSuggestions, type AssignmentError } from '../../domain/planEditing';
import type { PlanDay, PlanningState } from '../../domain/plan';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { ok, type Result } from '../../shared/result';
import {
  addPlanDay,
  beginPlanning,
  changePlanStart,
  placeDish,
  removePlanDay,
  unplaceDish,
} from './planningActions';
import type { PlanningController } from './usePlanning';
import { dayLabel, describePlanningError, PLANNING_TEXT } from './messages';
import styles from './AssignmentStep.module.css';

interface AssignmentStepProps {
  readonly catalogue: Catalogue;
  readonly planning: PlanningController;
}

type PlanningChange = (state: PlanningState) => Result<PlanningState, AssignmentError>;

export function AssignmentStep({ catalogue, planning }: AssignmentStepProps) {
  const headingId = useId();
  const startInputId = useId();
  const { state } = planning;
  const plan = state.plan;
  const [startText, setStartText] = useState(plan?.startDate ?? '');
  const [selectedDishId, setSelectedDishId] = useState<DishId | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  function handlePlaceSelected(date: IsoDate) {
    if (selectedDishId === null) {
      return;
    }
    if (run((current) => placeDish(current, selectedDishId, date))) {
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
        <>
          {plan.days.length === 0 && <p>{PLANNING_TEXT.noDays}</p>}
          {selectedDishId !== null && <p className={styles.hint}>{PLANNING_TEXT.selectHint}</p>}

          <ol className={styles.days}>
            {plan.days.map((day) => (
              <DayCard
                key={day.date}
                day={day}
                catalogue={catalogue}
                selectedDishId={selectedDishId}
                onPlaceSelected={() => handlePlaceSelected(day.date)}
                onRemoveEntry={(dishId) => run((current) => unplaceDish(current, dishId))}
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
                    <button
                      type="button"
                      aria-pressed={selectedDishId === dishId}
                      className={selectedDishId === dishId ? styles.selected : undefined}
                      onClick={() => toggleSelection(dishId)}
                    >
                      {dishTitle(catalogue, dishId)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}

interface DayCardProps {
  readonly day: PlanDay;
  readonly catalogue: Catalogue;
  readonly selectedDishId: DishId | null;
  readonly onPlaceSelected: () => void;
  readonly onRemoveEntry: (dishId: DishId) => void;
  readonly onRemoveDay: () => void;
}

function DayCard({
  day,
  catalogue,
  selectedDishId,
  onPlaceSelected,
  onRemoveEntry,
  onRemoveDay,
}: DayCardProps) {
  const label = dayLabel(day.date);

  return (
    <li className={styles.day}>
      <h4>{label}</h4>
      <ul className={styles.entries}>
        {day.entries.map((entry) => {
          const title = dishTitle(catalogue, entry.dishId);
          return (
            <li key={`${entry.kind}-${entry.dishId}`} className={styles.entry}>
              <span>{title}</span>
              <button
                type="button"
                aria-label={`${PLANNING_TEXT.remove} ${title} from ${label}`}
                onClick={() => onRemoveEntry(entry.dishId)}
              >
                {PLANNING_TEXT.remove}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={styles.dayActions}>
        {selectedDishId !== null && (
          <button type="button" className={styles.primary} onClick={onPlaceSelected}>
            {`${PLANNING_TEXT.placeOn} ${label}`}
          </button>
        )}
        <button
          type="button"
          aria-label={`${PLANNING_TEXT.removeDay} ${label}`}
          onClick={onRemoveDay}
        >
          {PLANNING_TEXT.removeDay}
        </button>
      </div>
    </li>
  );
}

function dishTitle(catalogue: Catalogue, dishId: DishId): string {
  return (
    catalogue.dishes.find((dish) => dish.id === dishId)?.title ?? PLANNING_TEXT.dishNoLongerExists
  );
}
