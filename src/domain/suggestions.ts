import { err, ok, type Result } from '../shared/result';
import type { Category, Catalogue, Dish } from './catalogue';
import type { DishId } from './ids';
import type { PlanningSession } from './plan';

export type SuggestionError = { readonly code: 'dishNotFound'; readonly dishId: DishId };

export interface SuggestionOption {
  readonly dish: Dish;
  readonly isSuggested: boolean;
}

export interface SuggestionGroup {
  readonly category: Category | null;
  readonly options: readonly SuggestionOption[];
}

export function selectSuggestion(
  catalogue: Catalogue,
  session: PlanningSession,
  dishId: DishId,
): Result<PlanningSession, SuggestionError> {
  if (!catalogue.dishes.some((dish) => dish.id === dishId)) {
    return err({ code: 'dishNotFound', dishId });
  }
  if (session.suggestedDishIds.includes(dishId)) {
    return ok(session);
  }
  return ok({ ...session, suggestedDishIds: [...session.suggestedDishIds, dishId] });
}

export function deselectSuggestion(session: PlanningSession, dishId: DishId): PlanningSession {
  return {
    ...session,
    suggestedDishIds: session.suggestedDishIds.filter((id) => id !== dishId),
  };
}

export function groupSuggestionOptions(
  catalogue: Catalogue,
  session: PlanningSession,
): SuggestionGroup[] {
  const categoryGroups = catalogue.categories.map((category) =>
    buildGroup(
      category,
      catalogue.dishes.filter((dish) => dish.categoryIds.includes(category.id)),
      session,
    ),
  );
  const uncategorised = catalogue.dishes.filter((dish) => dish.categoryIds.length === 0);

  return [
    ...categoryGroups.filter((group) => group.options.length > 0),
    ...(uncategorised.length > 0 ? [buildGroup(null, uncategorised, session)] : []),
  ];
}

function buildGroup(
  category: Category | null,
  dishes: readonly Dish[],
  session: PlanningSession,
): SuggestionGroup {
  const options = [...dishes]
    .sort((first, second) => first.title.localeCompare(second.title))
    .map((dish) => ({ dish, isSuggested: session.suggestedDishIds.includes(dish.id) }));
  return { category, options };
}
