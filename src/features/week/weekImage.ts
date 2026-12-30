import type { Catalogue, Dish } from '../../domain/catalogue';
import type { WeekPlan } from '../../domain/week';
import { format } from '../../i18n/translator';
import type { PlanImageDay, PlanImageMenu } from '../share/imageLayout';
import { SHARE_TEXT } from '../share/messages';
import { dayTitle } from './messages';
import { weekDayViews } from './weekView';

export function weekImageDays(catalogue: Catalogue, week: WeekPlan): PlanImageDay[] {
  return weekDayViews(catalogue, week)
    .filter((day) => day.dishes.length > 0)
    .map((day) => ({
      heading: dayTitle(day.date),
      menus: day.dishes.map(imageMenuOf),
    }));
}

function imageMenuOf(dish: Dish): PlanImageMenu {
  return {
    title: dish.title,
    ...(dish.source === null ? {} : { source: dish.source }),
    ingredients: [...dish.ingredients],
    ...(dish.variant === null
      ? {}
      : { variant: format(SHARE_TEXT.imageVariant, { variant: dish.variant }) }),
  };
}
