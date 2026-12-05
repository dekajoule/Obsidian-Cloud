import { useMemo, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { accountApi } from '../api/endpoints';
import { Modal } from '../components/Modal';
import { useT } from '../i18n';

export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { authFetch } = useAuth();
  const api = useMemo(() => accountApi(authFetch), [authFetch]);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await api.changePassword({ currentPassword: current, newPassword: next });
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={t('account.changePassword.title')}
      onClose={onClose}
      footer={
        done ? (
          <button className="oc-btn oc-btn-accent" onClick={onClose}>
            {t('account.changePassword.done')}
          </button>
        ) : (
          <>
            <button className="oc-btn" onClick={onClose}>
              {t('account.changePassword.cancel')}
            </button>
            <button
              className="oc-btn oc-btn-accent"
              disabled={busy || current.length < 1 || next.length < 8}
              onClick={() => void submit()}
            >
              {busy ? t('account.changePassword.saving') : t('account.changePassword.submit')}
            </button>
          </>
        )
      }
    >
      {done ? (
        <p>{t('account.changePassword.success')}</p>
      ) : (
        <>
          {error && <div className="oc-error">{error}</div>}
          <div className="oc-field">
            <label>{t('account.changePassword.current')}</label>
            <input
              className="oc-input"
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </div>
          <div className="oc-field">
            <label>{t('account.changePassword.new')}</label>
            <input
              className="oc-input"
              type="password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
          </div>
        </>
      )}
    </Modal>
  );
}
