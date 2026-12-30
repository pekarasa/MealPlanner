import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import type { PlanningState } from '../../domain/plan';
import { removeDishFromPlanning } from './planningActions';

const DAY_ONE = '2026-01-05' as IsoDate;
const DAY_TWO = '2026-01-06' as IsoDate;
const DAY_THREE = '2026-01-07' as IsoDate;
const KEEP = 'keep' as DishId;
const GONE = 'gone' as DishId;

describe('removeDishFromPlanning', () => {
  it('removes the dish from the picked suggestions and keeps the others', () => {
    const state: PlanningState = {
      session: { phase: 1, suggestedDishIds: [GONE, KEEP] },
      plan: null,
    };

    const result = removeDishFromPlanning(state, GONE);

    expect(result.session.suggestedDishIds).toEqual([KEEP]);
    expect(result.plan).toBeNull();
  });

  it('removes the dish from its day in the plan', () => {
    const state: PlanningState = {
      session: { phase: 2, suggestedDishIds: [GONE, KEEP] },
      plan: {
        startDate: DAY_ONE,
        days: [
          { date: DAY_ONE, entries: [{ kind: 'dish', dishId: GONE }] },
          { date: DAY_TWO, entries: [{ kind: 'dish', dishId: KEEP }] },
        ],
      },
    };

    const result = removeDishFromPlanning(state, GONE);

    expect(result.plan?.days).toEqual([
      { date: DAY_ONE, entries: [] },
      { date: DAY_TWO, entries: [{ kind: 'dish', dishId: KEEP }] },
    ]);
  });

  it('removes leftovers of the dish on later days', () => {
    const state: PlanningState = {
      session: { phase: 2, suggestedDishIds: [GONE, KEEP] },
      plan: {
        startDate: DAY_ONE,
        days: [
          { date: DAY_ONE, entries: [{ kind: 'dish', dishId: GONE }] },
          {
            date: DAY_TWO,
            entries: [
              { kind: 'dish', dishId: KEEP },
              { kind: 'leftover', dishId: GONE },
            ],
          },
          { date: DAY_THREE, entries: [{ kind: 'leftover', dishId: GONE }] },
        ],
      },
    };

    const result = removeDishFromPlanning(state, GONE);

    expect(result.plan?.days).toEqual([
      { date: DAY_ONE, entries: [] },
      { date: DAY_TWO, entries: [{ kind: 'dish', dishId: KEEP }] },
      { date: DAY_THREE, entries: [] },
    ]);
  });

  it('keeps the plan days when the removed dish was not placed', () => {
    const state: PlanningState = {
      session: { phase: 2, suggestedDishIds: [GONE, KEEP] },
      plan: {
        startDate: DAY_ONE,
        days: [{ date: DAY_ONE, entries: [{ kind: 'dish', dishId: KEEP }] }],
      },
    };

    const result = removeDishFromPlanning(state, GONE);

    expect(result.session.suggestedDishIds).toEqual([KEEP]);
    expect(result.plan).toEqual(state.plan);
  });
});
