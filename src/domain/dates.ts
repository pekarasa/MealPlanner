import { err, ok, type Result } from '../shared/result';

export type IsoDate = string & { readonly __brand: 'IsoDate' };

export interface InvalidDateError {
  readonly code: 'invalidDate';
  readonly value: string;
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDate(value: string): Result<IsoDate, InvalidDateError> {
  if (!ISO_DATE_PATTERN.test(value)) {
    return err({ code: 'invalidDate', value });
  }

  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return err({ code: 'invalidDate', value });
  }
  return ok(value as IsoDate);
}

export function isoDateOf(date: Date): IsoDate {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}` as IsoDate;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const shifted = new Date(`${date}T00:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10) as IsoDate;
}

/** Day of the week from 0 (Sunday) to 6 (Saturday). */
export function weekdayIndex(date: IsoDate): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}
