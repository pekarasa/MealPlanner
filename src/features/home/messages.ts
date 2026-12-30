import { format, liveTexts } from '../../i18n/translator';

export const HOME_TEXT = liveTexts((messages) => messages.home);

export function pickMealLabel(title: string): string {
  return format(HOME_TEXT.pickLabel, { title });
}
