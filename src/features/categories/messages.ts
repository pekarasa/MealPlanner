import { format, liveTexts } from '../../i18n/translator';

export const CATEGORY_TEXT = liveTexts((messages) => messages.categories);

export function renameCategoryLabel(name: string): string {
  return format(CATEGORY_TEXT.renameLabel, { name });
}

export function deleteCategoryLabel(name: string): string {
  return format(CATEGORY_TEXT.deleteLabel, { name });
}
