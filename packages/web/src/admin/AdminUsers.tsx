import { useCallback, useEffect, useMemo, useState } from 'react';
import type { UserDto } from '@oc/shared';
import { useAuth } from '../auth/AuthContext';
import { usersApi } from '../api/endpoints';
import { Modal } from '../components/Modal';
import { Icon } from '../components/Icon';
import { useT } from '../i18n';

function CreateUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const t = useT();
  const { authFetch } = useAuth();
  const api = useMemo(() => usersApi(authFetch), [authFetch]);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPluginAdmin, setIsPluginAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await api.create({ email: email.trim(), displayName: displayName.trim(), password, isAdmin, isPluginAdmin });
      onCreated();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={t('admin.users.createTitle')}
      onClose={onClose}
      footer={
        <>
          <button className="oc-btn" onClick={onClose}>
            {t('admin.users.cancel')}
          </button>
          <button className="oc-btn oc-btn-accent" disabled={busy} onClick={() => void submit()}>
            {busy ? t('admin.users.creating') : t('admin.users.create')}
          </button>
        </>
      }
    >
      {error && <div className="oc-error">{error}</div>}
      <div className="oc-field">
        <label>{t('admin.users.email')}</label>
        <input className="oc-input" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="oc-field">
        <label>{t('admin.users.displayName')}</label>
        <input className="oc-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
      </div>
      <div className="oc-field">
        <label>{t('admin.users.password')}</label>
        <input
          className="oc-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
        <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} />
        {t('admin.users.administrator')}
      </label>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
        <input type="checkbox" checked={isPluginAdmin} onChange={(e) => setIsPluginAdmin(e.target.checked)} />
        {t('admin.users.pluginAdminOption')}
      </label>
    </Modal>
  );
}

export function AdminUsers() {
  const t = useT();
  const { authFetch, user: me } = useAuth();
  const api = useMemo(() => usersApi(authFetch), [authFetch]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const reload = useCallback(async () => {
    try {
      setUsers(await api.list());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [api]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function act(fn: () => Promise<unknown>) {
    try {
      await fn();
      await reload();
    } catch (e) {
      window.alert((e as Error).message);
    }
  }

  function resetPassword(u: UserDto) {
    const pw = window.prompt(t('admin.users.resetPrompt', { email: u.email }));
    if (!pw) return;
    void api
      .update(u.id, { password: pw })
      .then(() => window.alert(t('admin.users.passwordUpdated')))
      .catch((e: Error) => window.alert(e.message));
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="oc-section-title">{t('admin.users.title')}</h2>
        <button
          className="oc-btn oc-btn-accent"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => setShowCreate(true)}
        >
          <Icon name="plus" size={15} /> {t('admin.users.newUser')}
        </button>
      </div>
      <p className="oc-faint" style={{ marginTop: 4 }}>
        {t('admin.users.intro')}
      </p>
      {error && <div className="oc-error">{error}</div>}

      <table className="oc-table" style={{ marginTop: 14 }}>
        <thead>
          <tr>
            <th>{t('admin.users.colName')}</th>
            <th>{t('admin.users.colEmail')}</th>
            <th>{t('admin.users.colSource')}</th>
            <th>{t('admin.users.colRole')}</th>
            <th title={t('admin.users.colPluginsTitle')}>
              {t('admin.users.colPlugins')}
            </th>
            <th style={{ textAlign: 'right' }}>{t('admin.users.colActions')}</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                {u.displayName}
                {u.id === me?.id && <span className="oc-faint">{t('admin.users.you')}</span>}
              </td>
              <td className="oc-muted">{u.email}</td>
              <td>
                <span className="oc-badge">{u.authSource}</span>
              </td>
              <td>
                {u.isAdmin ? (
                  <span className="oc-badge is-accent">{t('admin.users.roleAdmin')}</span>
                ) : (
                  <span className="oc-badge">{t('admin.users.roleUser')}</span>
                )}
              </td>
              <td>
                <label
                  className="oc-plugin-admin-toggle"
                  title={
                    u.isAdmin
                      ? t('admin.users.pluginTitleAdmin')
                      : u.isPluginAdmin
                        ? t('admin.users.pluginTitleRevoke')
                        : t('admin.users.pluginTitleGrant')
                  }
                >
                  <input
                    type="checkbox"
                    checked={u.isAdmin || u.isPluginAdmin}
                    disabled={u.isAdmin}
                    onChange={() => void act(() => api.update(u.id, { isPluginAdmin: !u.isPluginAdmin }))}
                  />
                  <span className={u.isAdmin ? 'oc-faint' : ''}>
                    {u.isAdmin
                      ? t('admin.users.pluginAlways')
                      : u.isPluginAdmin
                        ? t('admin.users.pluginAdmin')
                        : t('admin.users.pluginNo')}
                  </span>
                </label>
              </td>
              <td>
                <div className="oc-row-actions">
                  {/* Revoking your own admin is a lockout risk (and the server
                      blocks demoting the last admin) — hide it for yourself. */}
                  {!(u.id === me?.id && u.isAdmin) && (
                    <button
                      className="oc-btn oc-btn-sm"
                      onClick={() => void act(() => api.update(u.id, { isAdmin: !u.isAdmin }))}
                    >
                      {u.isAdmin ? t('admin.users.revokeAdmin') : t('admin.users.makeAdmin')}
                    </button>
                  )}
                  {u.authSource === 'local' && (
                    <button className="oc-btn oc-btn-sm" onClick={() => resetPassword(u)}>
                      {t('admin.users.resetPassword')}
                    </button>
                  )}
                  {u.id !== me?.id && (
                    <button
                      className="oc-btn oc-btn-sm oc-btn-danger"
                      onClick={() => {
                        if (window.confirm(t('admin.users.deleteConfirm', { email: u.email }))) void act(() => api.remove(u.id));
                      }}
                    >
                      {t('admin.users.delete')}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showCreate && (
        <CreateUserModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            void reload();
          }}
        />
      )}
    </>
  );
}
