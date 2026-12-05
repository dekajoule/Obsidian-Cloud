export const en = {
  'acl.cap.read': 'Read',
  'acl.cap.create': 'Create',
  'acl.cap.edit': 'Edit',
  'acl.cap.delete': 'Delete',
  'acl.cap.share': 'Share',
  'acl.role.viewer': 'Viewer',
  'acl.role.editor': 'Editor',
  'acl.role.owner': 'Owner',
  'acl.error.treeLoad': 'Could not load the folder tree — close and reopen this dialog.',
  'acl.error.keyChanged':
    "This user's encryption key changed — verify and trust the new key before sharing.",
  'acl.granted': 'Access granted.',
  'acl.grantedLocked':
    'Access granted — unlock encryption to share the note keys, then grant again.',
  'acl.grantedShared': 'Access granted; shared keys for {shared} note(s).',
  'acl.grantedSharedSkipped':
    'Access granted; shared keys for {shared} note(s), {skipped} skipped (you have no key for them).',
  'acl.title': 'Share “{name}”',
  'acl.remove': 'Remove',
  'acl.noGrants': 'No direct grants. Access may be inherited from a parent folder.',
  'acl.user': 'User',
  'acl.selectUser': 'Select user…',
  'acl.keyFingerprint': 'Key fingerprint: ',
  'acl.keyNew': ' · new — verify it with them out of band',
  'acl.keyTrusted': ' · trusted ✓',
  'acl.keyChangedWarning':
    'This key changed since you last shared with this user. If you did not expect that, it may be a server key-substitution attack — confirm the fingerprint with them before trusting it.',
  'acl.trustKey': 'Trust this key',
  'acl.permissions': 'Permissions',
  'acl.working': 'Working…',
  'acl.grant': 'Grant access',
};

export const de: Record<keyof typeof en, string> = {
  'acl.cap.read': 'Lesen',
  'acl.cap.create': 'Erstellen',
  'acl.cap.edit': 'Bearbeiten',
  'acl.cap.delete': 'Löschen',
  'acl.cap.share': 'Teilen',
  'acl.role.viewer': 'Betrachter',
  'acl.role.editor': 'Bearbeiter',
  'acl.role.owner': 'Eigentümer',
  'acl.error.treeLoad':
    'Der Ordnerbaum konnte nicht geladen werden — schließe diesen Dialog und öffne ihn erneut.',
  'acl.error.keyChanged':
    'Der Verschlüsselungsschlüssel dieses Benutzers hat sich geändert — prüfe den neuen Schlüssel und vertraue ihm, bevor du teilst.',
  'acl.granted': 'Zugriff gewährt.',
  'acl.grantedLocked':
    'Zugriff gewährt — entsperre die Verschlüsselung, um die Notizschlüssel zu teilen, und gewähre den Zugriff dann erneut.',
  'acl.grantedShared': 'Zugriff gewährt; Schlüssel für {shared} Notiz(en) geteilt.',
  'acl.grantedSharedSkipped':
    'Zugriff gewährt; Schlüssel für {shared} Notiz(en) geteilt, {skipped} übersprungen (du hast keinen Schlüssel dafür).',
  'acl.title': '„{name}“ teilen',
  'acl.remove': 'Entfernen',
  'acl.noGrants': 'Keine direkten Freigaben. Der Zugriff kann von einem übergeordneten Ordner geerbt sein.',
  'acl.user': 'Benutzer',
  'acl.selectUser': 'Benutzer auswählen…',
  'acl.keyFingerprint': 'Schlüssel-Fingerabdruck: ',
  'acl.keyNew': ' · neu — prüfe ihn gemeinsam mit dem Benutzer über einen anderen Kanal',
  'acl.keyTrusted': ' · vertrauenswürdig ✓',
  'acl.keyChangedWarning':
    'Dieser Schlüssel hat sich seit deiner letzten Freigabe für diesen Benutzer geändert. Falls du das nicht erwartet hast, könnte es ein Schlüsselaustausch-Angriff über den Server sein — bestätige den Fingerabdruck mit dem Benutzer, bevor du ihm vertraust.',
  'acl.trustKey': 'Diesem Schlüssel vertrauen',
  'acl.permissions': 'Berechtigungen',
  'acl.working': 'Wird bearbeitet…',
  'acl.grant': 'Zugriff gewähren',
};
