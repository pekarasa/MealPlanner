import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { err, ok } from '../../shared/result';
import { THEME_STORAGE_KEY } from './theme';
import { createMemoryStore } from '../../test/memoryStore';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { useTheme } from './useTheme';

interface FakeSystemTheme {
  setPrefersDark(prefersDark: boolean): void;
}

function stubSystemTheme(prefersDark: boolean): FakeSystemTheme {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  const query = {
    matches: prefersDark,
    addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
      listeners.delete(listener);
    },
  };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => query),
  );

  return {
    setPrefersDark(next: boolean) {
      query.matches = next;
      listeners.forEach((listener) => listener({ matches: next }));
    },
  };
}

function appliedTheme(): string | undefined {
  return document.documentElement.dataset.theme;
}

beforeEach(() => {
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useTheme', () => {
  it('follows a dark system setting by default', () => {
    stubSystemTheme(true);

    const { result } = renderHook(() => useTheme(ok(createMemoryStore())));

    expect(result.current.preference).toBe('system');
    expect(appliedTheme()).toBe('dark');
  });

  it('follows a light system setting by default', () => {
    stubSystemTheme(false);

    renderHook(() => useTheme(ok(createMemoryStore())));

    expect(appliedTheme()).toBe('light');
  });

  it('follows a change of the system setting while the choice is system', () => {
    const system = stubSystemTheme(false);
    renderHook(() => useTheme(ok(createMemoryStore())));

    act(() => system.setPrefersDark(true));

    expect(appliedTheme()).toBe('dark');
  });

  it('applies a chosen theme even if the system prefers the other one, and stores it', () => {
    stubSystemTheme(false);
    const store = createMemoryStore();
    const { result } = renderHook(() => useTheme(ok(store)));

    act(() => result.current.setPreference('dark'));

    expect(result.current.preference).toBe('dark');
    expect(appliedTheme()).toBe('dark');
    expect(store.values.get(THEME_STORAGE_KEY)).toBe('"dark"');
  });

  it('keeps the chosen theme when the system setting changes', () => {
    const system = stubSystemTheme(false);
    const { result } = renderHook(() => useTheme(ok(createMemoryStore())));
    act(() => result.current.setPreference('light'));

    act(() => system.setPrefersDark(true));

    expect(appliedTheme()).toBe('light');
  });

  it('loads the stored choice when the app starts', () => {
    stubSystemTheme(false);
    const store = createMemoryStore({ [THEME_STORAGE_KEY]: '"dark"' });

    const { result } = renderHook(() => useTheme(ok(store)));

    expect(result.current.preference).toBe('dark');
    expect(appliedTheme()).toBe('dark');
  });

  it('falls back to the system setting for a stored value it does not know', () => {
    stubSystemTheme(false);
    const store = createMemoryStore({ [THEME_STORAGE_KEY]: '"blue"' });

    const { result } = renderHook(() => useTheme(ok(store)));

    expect(result.current.preference).toBe('system');
  });

  it('reports a choice that cannot be stored but still applies it', () => {
    stubSystemTheme(false);
    const cause = new Error('QuotaExceededError');
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw cause;
      },
    };
    const { result } = renderHook(() => useTheme(ok(store)));

    act(() => result.current.setPreference('dark'));

    expect(result.current.saveError).toEqual({ code: 'writeFailed', cause });
    expect(appliedTheme()).toBe('dark');
  });

  it('works without a usable storage and reports it when a choice is made', () => {
    stubSystemTheme(false);
    const cause = new Error('SecurityError');
    const { result } = renderHook(() => useTheme(err({ code: 'unavailable', cause })));

    act(() => result.current.setPreference('dark'));

    expect(result.current.saveError).toEqual({ code: 'unavailable', cause });
    expect(appliedTheme()).toBe('dark');
  });
});
