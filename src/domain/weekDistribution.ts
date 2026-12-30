import type { IsoDate } from './dates';
import type { DishId } from './ids';
import { buildWeekPlan, WEEK_LENGTH, type WeekPlan } from './week';

export interface WeekCandidate {
  readonly dishId: DishId;
  readonly colourKey: string;
}

export type RandomSource = () => number;

type Violations = readonly [
  offColourDishes: number,
  sameColourNeighbours: number,
  imbalance: number,
];

interface Arrangement {
  readonly days: readonly (readonly DishId[])[];
  readonly violations: Violations;
}

const SAMPLE_COUNT = 500;

export function distributeWeek(
  startDate: IsoDate,
  candidates: readonly WeekCandidate[],
  random: RandomSource,
): WeekPlan {
  if (candidates.length === 0) {
    return buildWeekPlan(startDate, emptyDays(), []);
  }

  const groups = groupByColourKey(candidates);
  const idealImbalance = candidates.length % WEEK_LENGTH === 0 ? 0 : 1;
  let best = arrangeOnce(groups, random);
  for (let sample = 1; sample < SAMPLE_COUNT && !isIdeal(best, idealImbalance); sample += 1) {
    const candidate = arrangeOnce(groups, random);
    if (compareViolations(candidate.violations, best.violations) < 0) {
      best = candidate;
    }
  }

  return buildWeekPlan(startDate, best.days, []);
}

function groupByColourKey(candidates: readonly WeekCandidate[]): Map<string, DishId[]> {
  const groups = new Map<string, DishId[]>();
  for (const candidate of candidates) {
    const dishIds = groups.get(candidate.colourKey) ?? [];
    dishIds.push(candidate.dishId);
    groups.set(candidate.colourKey, dishIds);
  }
  return groups;
}

function arrangeOnce(
  groups: ReadonlyMap<string, readonly DishId[]>,
  random: RandomSource,
): Arrangement {
  const dayColourKeys = sampleDayColourKeys([...groups.keys()], random);
  const days = emptyDays();
  const unplaced: DishId[] = [];

  for (const [colourKey, dishIds] of groups) {
    const colourDays = dayIndexesWithColour(dayColourKeys, colourKey);
    const shuffled = shuffle(dishIds, random);
    if (colourDays.length === 0) {
      unplaced.push(...shuffled);
      continue;
    }
    shuffled.forEach((dishId, position) => {
      days[colourDays[position % colourDays.length]].push(dishId);
    });
  }

  for (const dishId of unplaced) {
    leastFilledDay(days).push(dishId);
  }

  const violations: Violations = [
    unplaced.length,
    countSameColourNeighbours(days, dayColourKeys),
    imbalance(days),
  ];
  return { days, violations };
}

function sampleDayColourKeys(colourKeys: readonly string[], random: RandomSource): string[] {
  const covering = shuffle(colourKeys, random).slice(0, WEEK_LENGTH);
  const filler = Array.from({ length: WEEK_LENGTH - covering.length }, () =>
    pickOne(colourKeys, random),
  );
  return shuffle([...covering, ...filler], random);
}

function dayIndexesWithColour(dayColourKeys: readonly string[], colourKey: string): number[] {
  return dayColourKeys.flatMap((candidate, index) => (candidate === colourKey ? [index] : []));
}

function countSameColourNeighbours(
  days: readonly (readonly DishId[])[],
  dayColourKeys: readonly string[],
): number {
  let count = 0;
  for (let index = 0; index < WEEK_LENGTH - 1; index += 1) {
    const bothFilled = days[index].length > 0 && days[index + 1].length > 0;
    if (bothFilled && dayColourKeys[index] === dayColourKeys[index + 1]) {
      count += 1;
    }
  }
  return count;
}

function imbalance(days: readonly (readonly DishId[])[]): number {
  const sizes = days.map((dishIds) => dishIds.length);
  return Math.max(...sizes) - Math.min(...sizes);
}

function isIdeal(arrangement: Arrangement, idealImbalance: number): boolean {
  const [offColourDishes, sameColourNeighbours, dayImbalance] = arrangement.violations;
  return offColourDishes === 0 && sameColourNeighbours === 0 && dayImbalance <= idealImbalance;
}

function compareViolations(first: Violations, second: Violations): number {
  for (let index = 0; index < first.length; index += 1) {
    const difference = first[index] - second[index];
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}

function leastFilledDay(days: DishId[][]): DishId[] {
  const sizes = days.map((dishIds) => dishIds.length);
  return days[sizes.indexOf(Math.min(...sizes))];
}

function pickOne<T>(items: readonly T[], random: RandomSource): T {
  return items[Math.floor(random() * items.length)];
}

function shuffle<T>(items: readonly T[], random: RandomSource): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function emptyDays(): DishId[][] {
  return Array.from({ length: WEEK_LENGTH }, () => []);
}
