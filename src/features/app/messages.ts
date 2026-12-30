import { format, liveTexts } from '../../i18n/translator';

export const APP_TEXT = liveTexts((messages) => messages.app);

export const SCREEN_TEXT = liveTexts((messages) => messages.screen);

export function planButtonLabel(pickedCount: number): string {
  return pickedCount === 0
    ? SCREEN_TEXT.plan
    : format(SCREEN_TEXT.planWithPicked, { count: pickedCount });
}

export const THEME_TEXT = liveTexts((messages) => messages.theme);

export const LANGUAGE_TEXT = liveTexts((messages) => messages.language);
