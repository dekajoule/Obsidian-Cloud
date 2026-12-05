import { useEffect, useState } from 'react';
import type { TreeNodeDto } from '@oc/shared';
import { useAuth } from '../auth/AuthContext';
import { FileExplorer } from './FileExplorer';
import { EditorPane } from './EditorPane';
import { AdminPanel } from '../admin/AdminPanel';
import { Modal } from './Modal';
import { Icon } from './Icon';
import { ChangePasswordModal } from '../account/ChangePasswordModal';
import { useE2ee } from '../e2ee/E2eeContext';
import { EncryptionModal } from '../e2ee/EncryptionModal';
import { useOnlineStatus } from '../useOnlineStatus';
import { useT } from '../i18n';
import { useVaults } from '../vault/VaultContext';
import { VaultWorkspace } from '../workspace/VaultWorkspace';
import { VaultSwitcher, VaultOnboarding } from '../workspace/VaultSwitcher';
import { getThemeOverride, setThemeOverride, applyBaseTheme, type ThemeChoice } from '../workspace/appearance';

/** 'files' = the Obsidian-like vault workspace; 'legacy' = the raw tree
 *  (content outside any vault); 'admin'. */
type View = 'files' | 'admin' | 'legacy';

const E2EE_LABEL_KEY = {
  loading: 'components.workspace.e2ee.loading',
  'not-setup': 'components.workspace.e2ee.notSetup',
  locked: 'components.workspace.e2ee.locked',
  unlocked: 'components.workspace.e2ee.unlocked',
} as const;

export function Workspace() {
  const t = useT();
  const { user, logout } = useAuth();
  const { status: e2eeStatus, lock } = useE2ee();
  const { store, vaults } = useVaults();
  const online = useOnlineStatus();
  const [view, setView] = useState<View>('files');
  const [openNode, setOpenNode] = useState<TreeNodeDto | null>(null);
  const [showAccount, setShowAccount] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);
  const [showEncryption, setShowEncryption] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>(getThemeOverride());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Prompt to set up / unlock encryption automatically after sign-in.
  useEffect(() => {
    if (e2eeStatus === 'not-setup' || e2eeStatus === 'locked') setShowEncryption(true);
  }, [e2eeStatus]);

  const chooseTheme = (choice: ThemeChoice): void => {
    setThemeOverride(choice);
    setTheme(choice);
    applyBaseTheme();
  };

  const modals = (
    <>
      {showAccount && (
        <Modal
          title={t('components.workspace.account')}
          onClose={() => setShowAccount(false)}
          footer={
            <button className="oc-btn" onClick={() => setShowAccount(false)}>
              {t('components.workspace.close')}
            </button>
          }
        >
          <p>
            {t('components.workspace.signedInAs')} <strong>{user?.email}</strong>
            {user?.isAdmin && <span className="oc-badge is-accent" style={{ marginLeft: 8 }}>admin</span>}
          </p>

          <div className="oc-account-section">
            <strong>{t('components.workspace.e2ee.title')}</strong>
            <div className="oc-faint" style={{ fontSize: 13, margin: '2px 0 8px' }}>
              {t(E2EE_LABEL_KEY[e2eeStatus])}
            </div>
            {e2eeStatus !== 'unlocked' && e2eeStatus !== 'loading' ? (
              <button
                className="oc-btn"
                onClick={() => {
                  setShowAccount(false);
                  setShowEncryption(true);
                }}
              >
                {e2eeStatus === 'not-setup' ? t('components.workspace.e2ee.setup') : t('components.workspace.e2ee.unlock')}
              </button>
            ) : (
              e2eeStatus === 'unlocked' && (
                <button className="oc-btn" onClick={() => lock()}>
                  {t('components.workspace.e2ee.lockDevice')}
                </button>
              )
            )}
          </div>

          <div className="oc-account-section">
            <strong>{t('components.workspace.appearance')}</strong>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              {(['vault', 'light', 'dark'] as const).map((choice) => (
                <button key={choice} className={`oc-btn${theme === choice ? ' oc-btn-primary' : ''}`} onClick={() => chooseTheme(choice)}>
                  {choice === 'vault'
                    ? t('components.workspace.theme.vault')
                    : choice === 'light'
                      ? t('components.workspace.theme.light')
                      : t('components.workspace.theme.dark')}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
            {user?.isAdmin && (
              <button
                className="oc-btn"
                onClick={() => {
                  setShowAccount(false);
                  setView('admin');
                }}
              >
                {t('components.workspace.userAdmin')}
              </button>
            )}
            <button
              className="oc-btn"
              onClick={() => {
                setShowAccount(false);
                setShowChangePw(true);
              }}
            >
              {t('components.workspace.changePassword')}
            </button>
            <button className="oc-btn oc-btn-danger" onClick={() => void logout()}>
              {t('components.workspace.logout')}
            </button>
          </div>
        </Modal>
      )}
      {showChangePw && <ChangePasswordModal onClose={() => setShowChangePw(false)} />}
      {showEncryption && <EncryptionModal onClose={() => setShowEncryption(false)} />}
      {toast && (
        <div className="notice-container">
          <div className="notice" onClick={() => setToast(null)}>
            {toast}
          </div>
        </div>
      )}
    </>
  );

  // ── the Obsidian-like vault workspace (default) ────────────────────────────
  if (view === 'files') {
    const switcher = (
      <VaultSwitcher
        onAccount={() => setShowAccount(true)}
        onAdmin={user?.isAdmin ? () => setView('admin') : undefined}
        onLegacy={() => setView('legacy')}
        onError={setToast}
      />
    );
    return (
      <div className="oc-app-vault app-container">
        {e2eeStatus === 'unlocked' && store ? (
          <VaultWorkspace key={store.vaultId} store={store} vaultSwitcher={switcher} onError={setToast} />
        ) : e2eeStatus === 'unlocked' && vaults.length === 0 ? (
          <VaultOnboarding onLegacy={() => setView('legacy')} onAccount={() => setShowAccount(true)} onError={setToast} />
        ) : (
          <div className="oc-empty oc-locked-screen">
            <Icon name="key" size={28} />
            <p>
              {e2eeStatus === 'unlocked'
                ? t('components.workspace.vaultLoading')
                : e2eeStatus === 'loading'
                  ? t('common.loading')
                  : t('components.workspace.vaultsLocked')}
            </p>
            {e2eeStatus !== 'unlocked' && e2eeStatus !== 'loading' && (
              <button className="oc-btn oc-btn-primary" onClick={() => setShowEncryption(true)}>
                {e2eeStatus === 'not-setup' ? t('components.workspace.e2ee.setup') : t('components.workspace.e2ee.unlock')}
              </button>
            )}
            <button className="oc-btn" onClick={() => setShowAccount(true)}>
              {t('components.workspace.account')}
            </button>
          </div>
        )}
        {modals}
      </div>
    );
  }

  // ── admin panel / legacy tree ──────────────────────────────────────────────
  const sidebarHidden = view !== 'legacy';
  return (
    <div className={`oc-app${sidebarHidden ? ' oc-sidebar-hidden' : ''}`}>
      <nav className="oc-ribbon">
        <button className="oc-ribbon-item" title={t('components.workspace.vaults')} onClick={() => setView('files')}>
          <Icon name="cloud" size={19} />
        </button>
        <button
          className={`oc-ribbon-item${view === 'legacy' ? ' is-active' : ''}`}
          title={t('components.workspace.serverTreeNoVault')}
          onClick={() => setView('legacy')}
        >
          <Icon name="files" size={19} />
        </button>
        {user?.isAdmin && (
          <button
            className={`oc-ribbon-item${view === 'admin' ? ' is-active' : ''}`}
            title={t('components.workspace.users')}
            onClick={() => setView('admin')}
          >
            <Icon name="users" size={19} />
          </button>
        )}
        <span className="oc-ribbon-spacer" />
        <button className="oc-ribbon-item" title={t('components.workspace.account')} onClick={() => setShowAccount(true)}>
          <Icon name="settings" size={19} />
        </button>
      </nav>

      {!sidebarHidden && (
        <aside className="oc-sidebar">
          <div className="oc-brand">
            <Icon name="cloud" size={16} />
            <span>{t('components.workspace.serverTree')}</span>
          </div>
          <FileExplorer selectedId={openNode?.id ?? null} onOpen={(n) => setOpenNode(n)} />
        </aside>
      )}

      <main className="oc-main">
        {view === 'admin' ? (
          <AdminPanel />
        ) : openNode ? (
          <EditorPane node={openNode} onClose={() => setOpenNode(null)} />
        ) : (
          <div className="oc-empty">
            <div className="oc-empty-icon">
              <Icon name="cloud" size={44} />
            </div>
            <div>{t('components.workspace.legacyEmpty')}</div>
            <div className="oc-faint">{t('components.workspace.legacyHint')}</div>
          </div>
        )}
      </main>

      <footer className="oc-statusbar">
        <span className="oc-status-item">
          <span className={`oc-dot${online ? ' is-online' : ''}`} /> {online ? t('components.workspace.connected') : t('components.workspace.offline')}
        </span>
        <span
          className="oc-status-item"
          style={{ cursor: e2eeStatus === 'unlocked' ? 'default' : 'pointer' }}
          onClick={() => e2eeStatus !== 'unlocked' && e2eeStatus !== 'loading' && setShowEncryption(true)}
        >
          <Icon name="key" size={12} /> {t(E2EE_LABEL_KEY[e2eeStatus])}
        </span>
        <span className="oc-status-item">
          {user?.displayName}
          {user?.isAdmin ? ' · admin' : ''}
        </span>
      </footer>
      {modals}
    </div>
  );
}
