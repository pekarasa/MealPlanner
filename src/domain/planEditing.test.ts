import { describe, expect, it } from 'vitest';
import type { IsoDate } from './dates';
import type { DishId } from './ids';
import {
  addDay,
  addLeftover,
  assignDish,
  changeStartDate,
  discardSuggestion,
  discardUnassignedSuggestions,
  leftoverCandidates,
  removeDay,
  removeLeftover,
  startPlan,
  unassignDish,
  unassignedSuggestions,
} from './planEditing';
import type { Plan, PlanningState } from './plan';

const MONDAY = '2026-12-28' as IsoDate;
const TUESDAY = '2026-12-29' as IsoDate;
const WEDNESDAY = '2026-12-30' as IsoDate;
const THURSDAY = '2026-12-31' as IsoDate;
const D1 = 'd1' as DishId;
const D2 = 'd2' as DishId;
const D3 = 'd3' as DishId;

function planWithDays(count: number): Plan {
  let plan = startPlan(MONDAY);
  for (let index = 0; index < count; index += 1) {
    plan = addDay(plan);
  }
  return plan;
}

function stateWith(plan: Plan | null, suggested: DishId[] = [D1, D2, D3]): PlanningState {
  return { session: { phase: 2, suggestedDishIds: suggested }, plan };
}

function assigned(result: ReturnType<typeof assignDish>): PlanningState {
  if (!result.ok) {
    throw new Error(`expected assignment to succeed: ${JSON.stringify(result.error)}`);
  }
  return result.value;
}

describe('startPlan and addDay', () => {
  it('starts a plan without days', () => {
    expect(startPlan(MONDAY)).toEqual({ startDate: MONDAY, days: [] });
  });

  it('adds days on consecutive dates after the start date', () => {
    const plan = planWithDays(3);

    expect(plan.days.map((day) => day.date)).toEqual([MONDAY, TUESDAY, WEDNESDAY]);
    expect(plan.days.every((day) => day.entries.length === 0)).toBe(true);
  });
});

describe('changeStartDate', () => {
  it('moves all days to the new start date and keeps their entries', () => {
    const plan = assigned(assignDish(stateWith(planWithDays(2)), D1, TUESDAY)).plan;
    if (plan === null) {
      throw new Error('plan missing');
    }

    const moved = changeStartDate(plan, THURSDAY);

    expect(moved.startDate).toBe(THURSDAY);
    expect(moved.days.map((day) => day.date)).toEqual([THURSDAY, '2027-01-01']);
    expect(moved.days[1].entries).toEqual([{ kind: 'dish', dishId: D1 }]);
  });
});

describe('removeDay', () => {
  it('removes the day and closes the gap by moving later days up', () => {
    const plan = planWithDays(3);

    const result = removeDay(plan, TUESDAY);

    expect(result.ok && result.value.days.map((day) => day.date)).toEqual([MONDAY, TUESDAY]);
  });

  it('keeps the start date when the first day is removed', () => {
    const result = removeDay(planWithDays(2), MONDAY);

    expect(result.ok && result.value.startDate).toBe(MONDAY);
    expect(result.ok && result.value.days.map((day) => day.date)).toEqual([MONDAY]);
  });

  it('returns the dishes of a removed day to the unassigned suggestions', () => {
    const state = assigned(assignDish(stateWith(planWithDays(2)), D1, TUESDAY));

    const result = removeDay(state.plan ?? planWithDays(0), TUESDAY);

    expect(result.ok && unassignedSuggestions({ ...state, plan: result.value })).toEqual([
      D1,
      D2,
      D3,
    ]);
  });

  it('rejects a date that is not part of the plan', () => {
    expect(removeDay(planWithDays(1), WEDNESDAY)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', date: WEDNESDAY },
    });
  });
});

describe('assignDish', () => {
  it('puts a suggested dish on the given day', () => {
    const state = assigned(assignDish(stateWith(planWithDays(2)), D1, MONDAY));

    expect(state.plan?.days[0].entries).toEqual([{ kind: 'dish', dishId: D1 }]);
  });

  it('allows two dishes on one day but not a third', () => {
    let state = assigned(assignDish(stateWith(planWithDays(1)), D1, MONDAY));
    state = assigned(assignDish(state, D2, MONDAY));

    expect(assignDish(state, D3, MONDAY)).toEqual({
      ok: false,
      error: { code: 'dayFull', date: MONDAY },
    });
  });

  it('does not assign a dish that is not a suggestion', () => {
    const state = stateWith(planWithDays(1), [D1]);

    expect(assignDish(state, D2, MONDAY)).toEqual({
      ok: false,
      error: { code: 'dishNotSuggested', dishId: D2 },
    });
  });

  it('does not assign the same dish to two days', () => {
    const state = assigned(assignDish(stateWith(planWithDays(2)), D1, MONDAY));

    expect(assignDish(state, D1, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'dishAlreadyAssigned', dishId: D1 },
    });
  });

  it('rejects a day that is not part of the plan', () => {
    expect(assignDish(stateWith(planWithDays(1)), D1, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', date: TUESDAY },
    });
  });

  it('rejects assignments while there is no plan', () => {
    expect(assignDish(stateWith(null), D1, MONDAY)).toEqual({
      ok: false,
      error: { code: 'noPlan' },
    });
  });
});

describe('unassignDish', () => {
  it('removes the dish from its day and makes it a suggestion again', () => {
    const state = assigned(assignDish(stateWith(planWithDays(2)), D1, MONDAY));

    const plan = unassignDish(state.plan ?? planWithDays(0), D1);

    expect(plan.days[0].entries).toEqual([]);
    expect(unassignedSuggestions({ ...state, plan })).toEqual([D1, D2, D3]);
  });

  it('keeps the other dishes of the day', () => {
    let state = assigned(assignDish(stateWith(planWithDays(1)), D1, MONDAY));
    state = assigned(assignDish(state, D2, MONDAY));

    const plan = unassignDish(state.plan ?? planWithDays(0), D1);

    expect(plan.days[0].entries).toEqual([{ kind: 'dish', dishId: D2 }]);
  });
});

describe('unassignedSuggestions', () => {
  it('lists all suggestions while there is no plan', () => {
    expect(unassignedSuggestions(stateWith(null))).toEqual([D1, D2, D3]);
  });

  it('keeps the order of the suggestions', () => {
    const state = assigned(assignDish(stateWith(planWithDays(1)), D2, MONDAY));

    expect(unassignedSuggestions(state)).toEqual([D1, D3]);
  });
});

describe('leftovers', () => {
  function placedOnMonday(): PlanningState {
    return assigned(assignDish(stateWith(planWithDays(3)), D1, MONDAY));
  }

  it('offers dishes of earlier days only', () => {
    const plan = placedOnMonday().plan ?? planWithDays(0);

    expect(leftoverCandidates(plan, MONDAY)).toEqual([]);
    expect(leftoverCandidates(plan, TUESDAY)).toEqual([D1]);
    expect(leftoverCandidates(plan, WEDNESDAY)).toEqual([D1]);
  });

  it('adds a leftover that refers to a dish of an earlier day', () => {
    const state = assigned(addLeftover(placedOnMonday(), D1, TUESDAY));

    expect(state.plan?.days[1].entries).toEqual([{ kind: 'leftover', dishId: D1 }]);
  });

  it('does not add a leftover on the day of its dish', () => {
    expect(addLeftover(placedOnMonday(), D1, MONDAY)).toEqual({
      ok: false,
      error: { code: 'leftoverNotAvailable', dishId: D1, date: MONDAY },
    });
  });

  it('does not add a leftover for a dish that is not placed', () => {
    expect(addLeftover(placedOnMonday(), D2, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'leftoverNotAvailable', dishId: D2, date: TUESDAY },
    });
  });

  it('does not add the same leftover twice to one day', () => {
    const state = assigned(addLeftover(placedOnMonday(), D1, TUESDAY));

    expect(addLeftover(state, D1, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'leftoverNotAvailable', dishId: D1, date: TUESDAY },
    });
  });

  it('counts a leftover towards the two entries of its day', () => {
    let state = placedOnMonday();
    state = assigned(assignDish(state, D2, TUESDAY));
    state = assigned(assignDish(state, D3, TUESDAY));

    expect(addLeftover(state, D1, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'dayFull', date: TUESDAY },
    });
  });

  it('removes only the given leftover', () => {
    const state = assigned(addLeftover(placedOnMonday(), D1, TUESDAY));

    const plan = removeLeftover(state.plan ?? planWithDays(0), TUESDAY, D1);

    expect(plan.days[1].entries).toEqual([]);
    expect(plan.days[0].entries).toEqual([{ kind: 'dish', dishId: D1 }]);
  });

  it('removes the leftovers of a dish when the dish is unassigned', () => {
    const state = assigned(addLeftover(placedOnMonday(), D1, TUESDAY));

    const plan = unassignDish(state.plan ?? planWithDays(0), D1);

    expect(plan.days.flatMap((day) => day.entries)).toEqual([]);
  });

  it('removes the leftovers of a dish when the day of the dish is removed', () => {
    const state = assigned(addLeftover(placedOnMonday(), D1, TUESDAY));

    const result = removeDay(state.plan ?? planWithDays(0), MONDAY);

    expect(result.ok && result.value.days.flatMap((day) => day.entries)).toEqual([]);
  });
});

describe('discarding suggestions', () => {
  it('discards a dish that is not placed', () => {
    const result = discardSuggestion(stateWith(planWithDays(1)), D2);

    expect(result.ok && result.value.session.suggestedDishIds).toEqual([D1, D3]);
  });

  it('does not discard a dish that is placed on a day', () => {
    const state = assigned(assignDish(stateWith(planWithDays(1)), D1, MONDAY));

    expect(discardSuggestion(state, D1)).toEqual({
      ok: false,
      error: { code: 'dishAlreadyAssigned', dishId: D1 },
    });
  });

  it('discards all dishes that are not placed and keeps the placed ones', () => {
    const state = assigned(assignDish(stateWith(planWithDays(1)), D2, MONDAY));

    expect(discardUnassignedSuggestions(state).session.suggestedDishIds).toEqual([D2]);
  });

  it('discards every suggestion when there is no plan', () => {
    expect(discardUnassignedSuggestions(stateWith(null)).session.suggestedDishIds).toEqual([]);
  });
});

describe('leftover edge cases', () => {
  it('offers no candidates for a day that is not part of the plan', () => {
    expect(leftoverCandidates(planWithDays(1), TUESDAY)).toEqual([]);
  });

  it('rejects a leftover while there is no plan', () => {
    expect(addLeftover(stateWith(null), D1, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'noPlan' },
    });
  });

  it('rejects a leftover on a day that is not part of the plan', () => {
    const state = assigned(assignDish(stateWith(planWithDays(1)), D1, MONDAY));

    expect(addLeftover(state, D1, WEDNESDAY)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', date: WEDNESDAY },
    });
  });
});
