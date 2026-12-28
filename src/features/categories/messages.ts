export const CATEGORY_TEXT = {
  heading: 'Categories',
  emptyState: 'No categories yet.',
  newCategoryLabel: 'New category name',
  addCategory: 'Add category',
  rename: 'Rename',
  delete: 'Delete',
  save: 'Save',
  cancel: 'Cancel',
  deleteConfirmTitle: 'Delete this category?',
  deleteConfirmMessage: 'The category is removed from all dishes. The dishes themselves are kept.',
  deleteConfirm: 'Delete category',
} as const;

export function renameCategoryLabel(name: string): string {
  return `${CATEGORY_TEXT.rename} ${name}`;
}

export function deleteCategoryLabel(name: string): string {
  return `${CATEGORY_TEXT.delete} ${name}`;
}
