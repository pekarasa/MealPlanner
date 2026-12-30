import type { Catalogue } from '../../domain/catalogue';
import type { WeekPlan } from '../../domain/week';
import type { PlanImageDay } from '../share/planImageDays';
import { dayTitle, WEEK_TEXT } from './messages';
import { weekDayViews } from './weekView';

export function weekImageDays(catalogue: Catalogue, week: WeekPlan): PlanImageDay[] {
  return weekDayViews(catalogue, week).map((day) => ({
    heading: dayTitle(day.date),
    items: day.dishes.length === 0 ? [WEEK_TEXT.dayEmpty] : day.dishes.map((dish) => dish.title),
  }));
}
