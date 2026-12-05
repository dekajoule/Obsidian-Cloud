// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  STORAGE_KEY,
  areas,
  detectBrowserLanguage,
  format,
  getLang,
  getPreference,
  relativeTime,
  resolveLanguage,
  setLanguage,
  t,
  translate,
  type Key,
} from '../index';

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('catalogs', () => {
  const entries = Object.entries(areas);

  it.each(entries)('%s: en and de define the same keys', (_name, area) => {
    expect(Object.keys(area.de).sort()).toEqual(Object.keys(area.en).sort());
  });

  it('has no key defined in two areas', () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const [name, area] of entries) {
      for (const key of Object.keys(area.en)) {
        if (seen.has(key)) dupes.push(`${key} (${seen.get(key)}, ${name})`);
        seen.set(key, name);
      }
    }
    expect(dupes).toEqual([]);
  });

  it.each(entries)('%s: de uses the same placeholders as en and no value is empty', (_name, area) => {
    const en = area.en as Record<string, string>;
    const de = area.de as Record<string, string>;
    for (const key of Object.keys(en)) {
      expect(en[key]!.trim(), `en ${key}`).not.toBe('');
      expect(de[key]!.trim(), `de ${key}`).not.toBe('');
      expect(placeholders(de[key]!), `placeholders of ${key}`).toEqual(placeholders(en[key]!));
    }
  });
});

describe('detectBrowserLanguage', () => {
  it.each([
    [['de-DE', 'en-US'], 'de'],
    [['de'], 'de'],
    [['en-GB'], 'en'],
    [['fr-FR', 'de-AT'], 'de'],
    [['fr-FR', 'es'], 'en'],
    [['DE_ch'], 'de'],
    [[], 'en'],
  ])('%j -> %s', (languages, expected) => {
    expect(detectBrowserLanguage(languages)).toBe(expected);
  });

  it('falls back to English without a language list', () => {
    expect(detectBrowserLanguage(undefined)).toBe('en');
  });
});

describe('language preference', () => {
  beforeEach(() => {
    localStorage.clear();
    setLanguage('auto');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    setLanguage('auto');
  });

  it('a stored preference wins over the browser language', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);
    setLanguage('de');
    expect(getLang()).toBe('de');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('de');
    expect(getPreference()).toBe('de');
  });

  it('auto clears the stored value and follows the browser', () => {
    setLanguage('de');
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);
    setLanguage('auto');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(getPreference()).toBe('auto');
    expect(getLang()).toBe('en');
  });

  it('ignores an invalid stored value', () => {
    localStorage.setItem(STORAGE_KEY, 'klingon');
    expect(getPreference()).toBe('auto');
    expect(resolveLanguage()).toBe(detectBrowserLanguage());
  });

  it('sets the document language and switches translations', () => {
    setLanguage('de');
    expect(document.documentElement.lang).toBe('de');
    expect(t('auth.login.submit')).toBe('Anmelden');
    setLanguage('en');
    expect(document.documentElement.lang).toBe('en');
    expect(t('auth.login.submit')).toBe('Sign in');
  });
});

describe('translate', () => {
  it('fills placeholders and keeps unknown ones', () => {
    expect(format('Hi {name}, {n} left, {x}', { name: 'Ann', n: 3 })).toBe('Hi Ann, 3 left, {x}');
    expect(format('plain')).toBe('plain');
  });

  it('falls back to the key for an unknown key', () => {
    expect(translate('en', 'nope.missing' as Key)).toBe('nope.missing');
  });
});

describe('relativeTime', () => {
  const now = Date.UTC(2026, 0, 1, 12);

  it('says "just now" for recent times in the requested language', () => {
    expect(relativeTime(now - 5_000, now, 'en')).toBe('just now');
    expect(relativeTime(now - 5_000, now, 'de')).toBe('gerade eben');
  });

  it('formats minutes and days with Intl in the UI language', () => {
    expect(relativeTime(now - 5 * 60_000, now, 'en')).toBe('5 minutes ago');
    expect(relativeTime(now - 5 * 60_000, now, 'de')).toBe('vor 5 Minuten');
    expect(relativeTime(now - 86_400_000, now, 'de')).toBe('gestern');
  });
});
