export const DISH_TEXT = {
  uncategorisedGroup: 'Uncategorised',
  emptyState: 'No dishes yet.',
  addDish: 'Add dish',
  newDishHeading: 'New dish',
  editDishHeading: 'Edit dish',
  editDish: 'Edit',
  titleLabel: 'Title',
  categoriesLegend: 'Categories',
  ingredientsLabel: 'Ingredients',
  ingredientsHint: 'One ingredient per line.',
  sourceLabel: 'Source',
  variantLabel: 'Variant',
  save: 'Save',
  cancel: 'Cancel',
} as const;

export function editDishLabel(title: string): string {
  return `${DISH_TEXT.editDish} ${title}`;
}
