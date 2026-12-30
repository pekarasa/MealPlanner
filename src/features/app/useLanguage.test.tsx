import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { activeLanguage } from '../../i18n/translator';
import { err, ok } from '../../shared/result';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { createMemoryStore } from '../../test/memoryStore';
import { LANGUAGE_STORAGE_KEY } from './language';
import { useLanguage } from './useLanguage';

function stubSystemLanguages(languages: readonly string[]) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLanguage', () => {
  it('follows the system language by default', () => {
    stubSystemLanguages(['de-CH', 'en']);

    const { result } = renderHook(() => useLanguage(ok(createMemoryStore())));

    expect(result.current.preference).toBe('system');
    expect(result.current.language).toBe('de');
    expect(activeLanguage().code).toBe('de');
    expect(document.documentElement.lang).toBe('de');
  });

  it('follows a change of the system language while the choice is system', () => {
    stubSystemLanguages(['en']);
    const { result } = renderHook(() => useLanguage(ok(createMemoryStore())));

    stubSystemLanguages(['de']);
    act(() => {
      window.dispatchEvent(new Event('languagechange'));
    });

    expect(result.current.language).toBe('de');
  });

  it('applies and stores a chosen language', () => {
    stubSystemLanguages(['en']);
    const store = createMemoryStore();
    const { result } = renderHook(() => useLanguage(ok(store)));

    act(() => result.current.setPreference('de'));

    expect(result.current.language).toBe('de');
    expect(activeLanguage().code).toBe('de');
    expect(store.values.get(LANGUAGE_STORAGE_KEY)).toBe('"de"');
  });

  it('loads the stored choice when the app starts', () => {
    stubSystemLanguages(['en']);
    const store = createMemoryStore({ [LANGUAGE_STORAGE_KEY]: '"de"' });

    const { result } = renderHook(() => useLanguage(ok(store)));

    expect(result.current.preference).toBe('de');
    expect(result.current.language).toBe('de');
  });

  it('falls back to the system language for a stored value it does not know', () => {
    stubSystemLanguages(['en']);
    const store = createMemoryStore({ [LANGUAGE_STORAGE_KEY]: '"xx"' });

    const { result } = renderHook(() => useLanguage(ok(store)));

    expect(result.current.preference).toBe('system');
    expect(result.current.language).toBe('en');
  });

  it('reports a choice that cannot be stored but still applies it', () => {
    stubSystemLanguages(['en']);
    const cause = new Error('QuotaExceededError');
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw cause;
      },
    };
    const { result } = renderHook(() => useLanguage(ok(store)));

    act(() => result.current.setPreference('de'));

    expect(result.current.saveError).toEqual({ code: 'writeFailed', cause });
    expect(result.current.language).toBe('de');
  });

  it('works without a usable storage and reports it when a choice is made', () => {
    stubSystemLanguages(['en']);
    const cause = new Error('SecurityError');
    const { result } = renderHook(() => useLanguage(err({ code: 'unavailable', cause })));

    act(() => result.current.setPreference('de'));

    expect(result.current.saveError).toEqual({ code: 'unavailable', cause });
    expect(result.current.language).toBe('de');
  });
});
