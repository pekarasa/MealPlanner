export const DISH_TEXT = {
  uncategorisedGroup: 'Uncategorised',
  emptyState: 'No dishes yet.',
  searchLabel: 'Search by title or ingredient',
  noMatches: 'No dishes match your search.',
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
  delete: 'Delete dish',
  deleteConfirmTitle: 'Delete this dish?',
  deleteConfirmMessage: 'The dish is removed from the catalogue. This cannot be undone.',
  deleteConfirm: 'Delete',
} as const;

export function editDishLabel(title: string): string {
  return `${DISH_TEXT.editDish} ${title}`;
}
