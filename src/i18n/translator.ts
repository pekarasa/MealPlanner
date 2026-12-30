import { defaultLanguage, findLanguage, type Language, type Messages } from './languages';

export type PluralForms = { readonly one: string; readonly other: string };

type Values = Readonly<Record<string, string | number>>;

let active: Language = defaultLanguage();

export function setActiveLanguage(code: string): void {
  active = findLanguage(code) ?? defaultLanguage();
}

export function activeLanguage(): Language {
  return active;
}

/**
 * Returns a view on a part of the texts that always reads from the active language,
 * so a module can export it once and still follow language changes.
 */
export function liveTexts<T extends object>(select: (messages: Messages) => T): T {
  const current = () => select(active.messages);
  return new Proxy({} as T, {
    get: (_target, key) => Reflect.get(current(), key),
    has: (_target, key) => Reflect.has(current(), key),
    ownKeys: () => Reflect.ownKeys(current()),
    getOwnPropertyDescriptor: (_target, key) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(current(), key);
      return descriptor === undefined ? undefined : { ...descriptor, configurable: true };
    },
  });
}

export function format(template: string, values: Values): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

export function plural(forms: PluralForms, count: number): string {
  const form = new Intl.PluralRules(active.code).select(count) === 'one' ? forms.one : forms.other;
  return format(form, { count });
}
