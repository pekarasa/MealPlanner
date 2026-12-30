import type { Catalogue, Dish } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import type { WeekPlan } from '../../domain/week';
import {
  distributeWeek,
  type RandomSource,
  type WeekCandidate,
} from '../../domain/weekDistribution';
import { addToDiscardArea, removeDishFromWeek } from '../../domain/weekMoves';
import { primaryCategory } from '../home/categoryColours';

const UNCATEGORISED_COLOUR_KEY = 'uncategorised';

export function prepareWeek(
  catalogue: Catalogue,
  week: WeekPlan | null,
  pickedDishIds: readonly DishId[],
  today: IsoDate,
  random: RandomSource,
): WeekPlan | null {
  if (week !== null) {
    return addToDiscardArea(week, pickedDishIds);
  }
  if (pickedDishIds.length === 0) {
    return null;
  }
  return distributeWeek(today, candidatesFor(catalogue, pickedDishIds), random);
}

export function dropDishFromWeek(week: WeekPlan | null, dishId: DishId): WeekPlan | null {
  return week === null ? null : removeDishFromWeek(week, dishId);
}

function candidatesFor(catalogue: Catalogue, pickedDishIds: readonly DishId[]): WeekCandidate[] {
  return pickedDishIds.flatMap((dishId) => {
    const dish = catalogue.dishes.find((candidate) => candidate.id === dishId);
    return dish === undefined ? [] : [{ dishId, colourKey: colourKeyOf(catalogue, dish) }];
  });
}

function colourKeyOf(catalogue: Catalogue, dish: Dish): string {
  return primaryCategory(catalogue, dish)?.id ?? UNCATEGORISED_COLOUR_KEY;
}
