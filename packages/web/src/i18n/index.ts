import { useCallback, useSyncExternalStore } from 'react';
import * as account from './messages/account';
import * as acl from './messages/acl';
import * as admin from './messages/admin';
import * as auth from './messages/auth';
import * as components from './messages/components';
import * as e2ee from './messages/e2ee';
import * as editor from './messages/editor';
import * as panels from './messages/panels';
import * as vault from './messages/vault';
import * as workspace from './messages/workspace';

/**
 * UI strings for the web app. English is the source of truth and the fallback;
 * every area file exports `en` and a `de` that must define exactly the same keys.
 * `{name}` placeholders are filled from `vars`.
 *
 * Language selection: a stored preference (`en` / `de`) wins, otherwise the
 * browser's language list (`navigator.languages`) decides, otherwise English.
 */
export type Lang = 'en' | 'de';
export type LangPreference = Lang | 'auto';

export const SUPPORTED_LANGS: readonly Lang[] = ['en', 'de'];
export const STORAGE_KEY = 'oc.lang';

export const areas = { account, acl, admin, auth, components, e2ee, editor, panels, vault, workspace };

const en = {
  ...account.en,
  ...acl.en,
  ...admin.en,
  ...auth.en,
  ...components.en,
  ...e2ee.en,
  ...editor.en,
  ...panels.en,
  ...vault.en,
  ...workspace.en,
};
const de: Record<keyof typeof en, string> = {
  ...account.de,
  ...acl.de,
  ...admin.de,
  ...auth.de,
  ...components.de,
  ...e2ee.de,
  ...editor.de,
  ...panels.de,
  ...vault.de,
  ...workspace.de,
};

export type Key = keyof typeof en;
export type Vars = Record<string, string | number>;

const dictionaries: Record<Lang, Record<Key, string>> = { en, de };

function toLang(tag: string | null | undefined): Lang | null {
  const primary = tag?.toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_LANGS.find((l) => l === primary) ?? null;
}

function readStorage(): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
  } catch {
    // storage can be blocked (private mode, sandboxed iframes)
    return null;
  }
}

/** The stored preference, `auto` when none or invalid. */
export function getPreference(): LangPreference {
  return toLang(readStorage()) ?? 'auto';
}

/** First supported language from the browser's preference list, else English. */
export function detectBrowserLanguage(
  languages: readonly string[] | undefined = typeof navigator === 'undefined'
    ? undefined
    : navigator.languages?.length
      ? navigator.languages
      : [navigator.language],
): Lang {
  for (const tag of languages ?? []) {
    const lang = toLang(tag);
    if (lang) return lang;
  }
  return 'en';
}

export function resolveLanguage(pref: LangPreference = getPreference()): Lang {
  return pref === 'auto' ? detectBrowserLanguage() : pref;
}

let current: Lang = resolveLanguage();
const listeners = new Set<() => void>();

function applyDocumentLanguage(): void {
  if (typeof document !== 'undefined') document.documentElement.lang = current;
}
applyDocumentLanguage();

/** Current UI language (also a valid BCP 47 tag for `Intl`). */
export function getLang(): Lang {
  return current;
}

/** Sets and persists the preference; `auto` clears it and follows the browser. */
export function setLanguage(pref: LangPreference): void {
  try {
    if (pref === 'auto') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // preference then only lasts for this page load
  }
  const next = resolveLanguage(pref);
  if (next === current) return;
  current = next;
  applyDocumentLanguage();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function format(template: string, vars?: Vars): string {
  return vars ? template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : template;
}

export function translate(lang: Lang, key: Key, vars?: Vars): string {
  return format(dictionaries[lang][key] ?? en[key] ?? key, vars);
}

/** Translate outside React (events, notices). Components should use `useT()` so they re-render on change. */
export function t(key: Key, vars?: Vars): string {
  return translate(current, key, vars);
}

/** Subscribes the component to language changes and returns a translate function. */
export function useT(): (key: Key, vars?: Vars) => string {
  const lang = useSyncExternalStore(subscribe, getLang, getLang);
  return useCallback((key: Key, vars?: Vars) => translate(lang, key, vars), [lang]);
}

/** Subscribes to language changes; use where the language itself is needed (Intl, date formats). */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang);
}

/** "just now", "5 minutes ago", "yesterday", … in the UI language. */
export function relativeTime(ms: number, now = Date.now(), lang: Lang = current): string {
  const s = Math.round((ms - now) / 1000);
  if (Math.abs(s) < 45) return translate(lang, 'common.justNow');
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const m = Math.round(s / 60);
  if (Math.abs(m) < 60) return rtf.format(m, 'minute');
  const h = Math.round(m / 60);
  if (Math.abs(h) < 24) return rtf.format(h, 'hour');
  return rtf.format(Math.round(h / 24), 'day');
}
