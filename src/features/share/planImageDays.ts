import type { Catalogue } from '../../domain/catalogue';
import type { Plan } from '../../domain/plan';
import { dishTitle } from '../planning/dishTitle';
import { dayLabel, PLANNING_TEXT } from '../planning/messages';

export interface PlanImageDay {
  readonly heading: string;
  readonly items: readonly string[];
}

export function planImageDays(plan: Plan, catalogue: Catalogue): PlanImageDay[] {
  return plan.days.map((day) => ({
    heading: dayLabel(day.date),
    items:
      day.entries.length === 0
        ? [PLANNING_TEXT.overviewNothing]
        : day.entries.map((entry) =>
            entry.kind === 'leftover'
              ? `${PLANNING_TEXT.leftover}: ${dishTitle(catalogue, entry.dishId)}`
              : dishTitle(catalogue, entry.dishId),
          ),
  }));
}
