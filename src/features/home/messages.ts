export const HOME_TEXT = {
  listLabel: 'Meals',
  emptyCatalogue: 'No meals yet. Tap + to add your first meal.',
  allPicked: 'All meals are picked for the plan.',
  pick: 'Pick',
  swipeHint: 'Swipe a meal to the right to pick it for the plan.',
} as const;

export function pickMealLabel(title: string): string {
  return `${HOME_TEXT.pick} ${title}`;
}
