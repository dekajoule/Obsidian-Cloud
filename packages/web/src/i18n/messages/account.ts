// Account area: change-password modal, shared Modal chrome. (AuthContext / http
// have no user-visible strings: errors come from the server or are dev-only.)
export const en = {
  'modal.close': 'Close',
  'account.changePassword.title': 'Change password',
  'account.changePassword.done': 'Done',
  'account.changePassword.cancel': 'Cancel',
  'account.changePassword.saving': 'Saving…',
  'account.changePassword.submit': 'Update password',
  'account.changePassword.success': 'Your password has been updated.',
  'account.changePassword.current': 'Current password',
  'account.changePassword.new': 'New password (min 8 characters)',
};

export const de: Record<keyof typeof en, string> = {
  'modal.close': 'Schließen',
  'account.changePassword.title': 'Passwort ändern',
  'account.changePassword.done': 'Fertig',
  'account.changePassword.cancel': 'Abbrechen',
  'account.changePassword.saving': 'Wird gespeichert…',
  'account.changePassword.submit': 'Passwort aktualisieren',
  'account.changePassword.success': 'Dein Passwort wurde aktualisiert.',
  'account.changePassword.current': 'Aktuelles Passwort',
  'account.changePassword.new': 'Neues Passwort (mindestens 8 Zeichen)',
};
