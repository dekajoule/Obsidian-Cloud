// Shared strings use the `common.` prefix and live in this file.
export const en = {
  'common.loading': 'Loading…',
  'common.justNow': 'just now',
  'common.language': 'Language',
  'common.language.auto': 'Automatic (browser)',
  'auth.login.subtitle': 'Sign in to your vault',
  'auth.login.username': 'Username or email',
  'auth.login.password': 'Password',
  'auth.login.submit': 'Sign in',
  'auth.login.busy': 'Signing in…',
};

export const de: Record<keyof typeof en, string> = {
  'common.loading': 'Wird geladen…',
  'common.justNow': 'gerade eben',
  'common.language': 'Sprache',
  'common.language.auto': 'Automatisch (Browser)',
  'auth.login.subtitle': 'Melde dich bei deinem Vault an',
  'auth.login.username': 'Benutzername oder E-Mail',
  'auth.login.password': 'Passwort',
  'auth.login.submit': 'Anmelden',
  'auth.login.busy': 'Anmeldung läuft…',
};
