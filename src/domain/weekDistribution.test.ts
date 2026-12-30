import { describe, expect, it } from 'vitest';
import type { IsoDate } from './dates';
import type { DishId } from './ids';
import { distributeWeek, type RandomSource, type WeekCandidate } from './weekDistribution';
import { WEEK_LENGTH, type WeekPlan } from './week';

const MONDAY = '2026-12-28' as IsoDate;

function candidate(dishId: string, colourKey: string): WeekCandidate {
  return { dishId: dishId as DishId, colourKey };
}

function seededRandom(seed: number): RandomSource {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function dayColourKeys(week: WeekPlan, candidates: readonly WeekCandidate[]): (string | null)[] {
  const colourByDish = new Map(candidates.map((item) => [item.dishId, item.colourKey]));
  return week.days.map((day) => {
    const keys = new Set(day.dishIds.map((dishId) => colourByDish.get(dishId)));
    return keys.size === 1 ? ([...keys][0] ?? null) : null;
  });
}

function placedDishIds(week: WeekPlan): DishId[] {
  return week.days.flatMap((day) => [...day.dishIds]);
}

function dayCounts(week: WeekPlan): number[] {
  return week.days.map((day) => day.dishIds.length);
}

describe('distributeWeek', () => {
  it('creates an empty week when no dishes are picked', () => {
    const week = distributeWeek(MONDAY, [], seededRandom(1));

    expect(week.days).toHaveLength(WEEK_LENGTH);
    expect(placedDishIds(week)).toEqual([]);
    expect(week.discardedDishIds).toEqual([]);
  });

  it('places every picked dish exactly once', () => {
    const candidates = [
      candidate('a', 'pasta'),
      candidate('b', 'pasta'),
      candidate('c', 'rice'),
      candidate('d', 'potatoes'),
      candidate('e', 'potatoes'),
    ];

    const week = distributeWeek(MONDAY, candidates, seededRandom(7));

    expect(placedDishIds(week).sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('puts only dishes of one colour on each day', () => {
    const candidates = [
      candidate('a', 'pasta'),
      candidate('b', 'pasta'),
      candidate('c', 'pasta'),
      candidate('d', 'rice'),
      candidate('e', 'rice'),
      candidate('f', 'potatoes'),
      candidate('g', 'potatoes'),
      candidate('h', 'potatoes'),
      candidate('i', 'potatoes'),
    ];

    const week = distributeWeek(MONDAY, candidates, seededRandom(3));

    expect(dayColourKeys(week, candidates).every((key) => key !== null)).toBe(true);
  });

  it('uses different colours on consecutive days', () => {
    const candidates = [
      candidate('a', 'pasta'),
      candidate('b', 'pasta'),
      candidate('c', 'rice'),
      candidate('d', 'rice'),
      candidate('e', 'potatoes'),
      candidate('f', 'potatoes'),
    ];

    for (let seed = 1; seed <= 20; seed += 1) {
      const keys = dayColourKeys(
        distributeWeek(MONDAY, candidates, seededRandom(seed)),
        candidates,
      );
      for (let index = 0; index < keys.length - 1; index += 1) {
        if (keys[index] !== null && keys[index + 1] !== null) {
          expect(keys[index]).not.toBe(keys[index + 1]);
        }
      }
    }
  });

  it('puts one dish on each day when there are seven dishes', () => {
    const candidates = [
      candidate('a', 'pasta'),
      candidate('b', 'pasta'),
      candidate('c', 'pasta'),
      candidate('d', 'rice'),
      candidate('e', 'rice'),
      candidate('f', 'potatoes'),
      candidate('g', 'potatoes'),
    ];

    const counts = dayCounts(distributeWeek(MONDAY, candidates, seededRandom(5)));

    expect(counts).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });

  it('differs by at most one dish between days when the count is not a multiple of seven', () => {
    const candidates = [
      candidate('a', 'pasta'),
      candidate('b', 'pasta'),
      candidate('c', 'pasta'),
      candidate('d', 'pasta'),
      candidate('e', 'pasta'),
      candidate('f', 'rice'),
      candidate('g', 'rice'),
      candidate('h', 'rice'),
      candidate('i', 'rice'),
    ];

    const counts = dayCounts(distributeWeek(MONDAY, candidates, seededRandom(8)));

    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it('puts at most one dish on a day when there are fewer dishes than days', () => {
    const candidates = [candidate('a', 'pasta'), candidate('b', 'rice'), candidate('c', 'pasta')];

    const counts = dayCounts(distributeWeek(MONDAY, candidates, seededRandom(9)));

    expect(Math.max(...counts)).toBe(1);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(3);
  });

  it('keeps all dishes when there is only one category', () => {
    const candidates = [candidate('a', 'pasta'), candidate('b', 'pasta'), candidate('c', 'pasta')];

    const week = distributeWeek(MONDAY, candidates, seededRandom(4));

    expect(placedDishIds(week).sort()).toEqual(['a', 'b', 'c']);
    expect(dayCounts(week).reduce((sum, count) => sum + count, 0)).toBe(3);
  });

  it('keeps all dishes when there are more colours than days', () => {
    const candidates = Array.from({ length: WEEK_LENGTH + 1 }, (_, index) =>
      candidate(`d${index}`, `colour${index}`),
    );

    const week = distributeWeek(MONDAY, candidates, seededRandom(6));

    expect(placedDishIds(week)).toHaveLength(WEEK_LENGTH + 1);
    expect(new Set(placedDishIds(week)).size).toBe(WEEK_LENGTH + 1);
  });

  it('gives the same week for the same random source', () => {
    const candidates = [
      candidate('a', 'pasta'),
      candidate('b', 'rice'),
      candidate('c', 'potatoes'),
      candidate('d', 'rice'),
    ];

    expect(distributeWeek(MONDAY, candidates, seededRandom(11))).toEqual(
      distributeWeek(MONDAY, candidates, seededRandom(11)),
    );
  });

  it('starts the week at the given date', () => {
    const week = distributeWeek(MONDAY, [candidate('a', 'pasta')], seededRandom(2));

    expect(week.startDate).toBe(MONDAY);
    expect(week.days[0].date).toBe(MONDAY);
  });
});
