import { activeLanguage, liveTexts } from '../../i18n/translator';
import type { IsoDate } from '../../domain/dates';

export const WEEK_TEXT = liveTexts((messages) => messages.week);

export function weekdayAbbreviation(date: IsoDate): string {
  const weekday = new Intl.DateTimeFormat(activeLanguage().code, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
  return weekday.slice(0, 2);
}
