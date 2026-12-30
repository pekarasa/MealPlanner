import type { Catalogue, Dish } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import type { WeekPlan } from '../../domain/week';
import { DISCARD_AREA, type MoveTarget } from '../../domain/weekMoves';
import { dishColour, type CategoryColour } from '../home/categoryColours';
import { dayTitle, WEEK_TEXT, weekdayAbbreviation } from './messages';

export interface WeekDayView {
  readonly index: number;
  readonly date: IsoDate;
  readonly label: string;
  readonly dishes: readonly Dish[];
  readonly tint: CategoryColour | null;
}

export function weekDayViews(catalogue: Catalogue, week: WeekPlan): WeekDayView[] {
  return week.days.map((day, index) => {
    const dishes = dishesOf(catalogue, day.dishIds);
    return {
      index,
      date: day.date,
      label: index === 0 ? WEEK_TEXT.today : weekdayAbbreviation(day.date),
      dishes,
      tint: dishes.length === 0 ? null : dishColour(catalogue, dishes[0]),
    };
  });
}

export interface MoveOption {
  readonly target: MoveTarget;
  readonly label: string;
}

export function moveOptions(week: WeekPlan, dishId: DishId): MoveOption[] {
  const current = locationOf(week, dishId);
  const dayOptions: MoveOption[] = week.days.map((day, index) => ({
    target: index,
    label: index === 0 ? `${WEEK_TEXT.today}, ${dayTitle(day.date)}` : dayTitle(day.date),
  }));
  const discardOption: MoveOption = { target: DISCARD_AREA, label: WEEK_TEXT.discardArea };
  return [...dayOptions, discardOption].filter((option) => option.target !== current);
}

function locationOf(week: WeekPlan, dishId: DishId): MoveTarget {
  const dayIndex = week.days.findIndex((day) => day.dishIds.includes(dishId));
  return dayIndex < 0 ? DISCARD_AREA : dayIndex;
}

export function discardedDishes(catalogue: Catalogue, week: WeekPlan): Dish[] {
  return dishesOf(catalogue, week.discardedDishIds);
}

function dishesOf(catalogue: Catalogue, dishIds: readonly string[]): Dish[] {
  return dishIds.flatMap((dishId) => {
    const dish = catalogue.dishes.find((candidate) => candidate.id === dishId);
    return dish === undefined ? [] : [dish];
  });
}
