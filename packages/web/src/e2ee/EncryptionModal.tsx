import { useState } from 'react';
import { useE2ee } from './E2eeContext';
import { Modal } from '../components/Modal';
import { useT } from '../i18n';

export function EncryptionModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { status, setup, unlock } = useE2ee();
  const isSetup = status === 'not-setup';
  const [passphrase, setPassphrase] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    if (passphrase.length < 8) {
      setError(t('e2ee.modal.tooShort'));
      return;
    }
    if (isSetup && passphrase !== confirm) {
      setError(t('e2ee.modal.mismatch'));
      return;
    }
    setBusy(true);
    try {
      if (isSetup) await setup(passphrase);
      else await unlock(passphrase);
      onClose();
    } catch (e) {
      setError(isSetup ? (e as Error).message : t('e2ee.modal.wrongPassphrase'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={isSetup ? t('e2ee.modal.titleSetup') : t('e2ee.modal.titleUnlock')}
      onClose={onClose}
      footer={
        <>
          <button className="oc-btn" onClick={onClose}>
            {t('e2ee.modal.cancel')}
          </button>
          <button className="oc-btn oc-btn-accent" disabled={busy} onClick={() => void submit()}>
            {busy ? t('e2ee.modal.working') : isSetup ? t('e2ee.modal.setup') : t('e2ee.modal.unlock')}
          </button>
        </>
      }
    >
      {isSetup ? (
        <p className="oc-faint">
          {t('e2ee.modal.introSetup.a')}
          <strong>{t('e2ee.modal.introSetup.b')}</strong>
          {t('e2ee.modal.introSetup.c')}
          <strong>{t('e2ee.modal.introSetup.d')}</strong>
          {t('e2ee.modal.introSetup.e')}
        </p>
      ) : (
        <p className="oc-faint">{t('e2ee.modal.introUnlock')}</p>
      )}
      {error && <div className="oc-error">{error}</div>}
      <div className="oc-field">
        <label>{t('e2ee.modal.passphrase')}</label>
        <input
          className="oc-input"
          type="password"
          value={passphrase}
          autoFocus
          onChange={(e) => setPassphrase(e.target.value)}
        />
      </div>
      {isSetup && (
        <div className="oc-field">
          <label>{t('e2ee.modal.confirm')}</label>
          <input
            className="oc-input"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
      )}
    </Modal>
  );
}
