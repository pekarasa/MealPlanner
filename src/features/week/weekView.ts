import type { Catalogue, Dish } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { WeekPlan } from '../../domain/week';
import { dishColour, type CategoryColour } from '../home/categoryColours';
import { WEEK_TEXT, weekdayAbbreviation } from './messages';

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

export function discardedDishes(catalogue: Catalogue, week: WeekPlan): Dish[] {
  return dishesOf(catalogue, week.discardedDishIds);
}

function dishesOf(catalogue: Catalogue, dishIds: readonly string[]): Dish[] {
  return dishIds.flatMap((dishId) => {
    const dish = catalogue.dishes.find((candidate) => candidate.id === dishId);
    return dish === undefined ? [] : [dish];
  });
}
