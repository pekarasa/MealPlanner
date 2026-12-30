export const APP_TEXT = {
  title: 'MealPlanner',
} as const;

export const SCREEN_TEXT = {
  meals: 'Meals',
  plan: 'Plan',
  settings: 'Settings',
  newDish: 'New meal',
  editDish: 'Edit meal',
  back: 'Meals',
  addMeal: 'Add meal',
  appearanceHeading: 'Appearance',
} as const;

export function planButtonLabel(pickedCount: number): string {
  return pickedCount === 0 ? SCREEN_TEXT.plan : `${SCREEN_TEXT.plan}, ${pickedCount} picked`;
}

export const THEME_TEXT = {
  label: 'Theme',
  options: {
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
} as const;
