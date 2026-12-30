import { describeStorageError } from '../../shared/messages';
import { activeLanguage, liveTexts } from '../../i18n/translator';
import type { IsoDate } from '../../domain/dates';
import type { WeekActionError } from './weekActions';

export const WEEK_TEXT = liveTexts((messages) => messages.week);

export function weekdayAbbreviation(date: IsoDate): string {
  const weekday = new Intl.DateTimeFormat(activeLanguage().code, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
  return weekday.slice(0, 2);
}

export function describeWeekActionError(error: WeekActionError): string {
  switch (error.code) {
    case 'dishNotInWeek':
      return WEEK_TEXT.errors.dishNotInWeek;
    case 'dayNotFound':
      return WEEK_TEXT.errors.dayNotFound;
    default:
      return describeStorageError(error);
  }
}
