import { useState, type FormEvent } from 'react';
import { useAuth } from './AuthContext';
import { Icon } from '../components/Icon';
import { useT } from '../i18n';
import { LanguageSelect } from '../i18n/LanguageSelect';

export function LoginForm() {
  const { login } = useAuth();
  const t = useT();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="oc-login">
      <form className="oc-login-card" onSubmit={onSubmit}>
        <div className="oc-login-brand">
          <span className="oc-logo">
            <Icon name="cloud" size={18} />
          </span>
          Obsidian Cloud
        </div>
        <div className="oc-login-sub">{t('auth.login.subtitle')}</div>

        {error && <div className="oc-error">{error}</div>}

        <div className="oc-field">
          <label>{t('auth.login.username')}</label>
          <input className="oc-input" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus required />
        </div>
        <div className="oc-field">
          <label>{t('auth.login.password')}</label>
          <input
            className="oc-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button className="oc-btn oc-btn-accent" type="submit" disabled={busy} style={{ width: '100%', marginTop: 6 }}>
          {busy ? t('auth.login.busy') : t('auth.login.submit')}
        </button>
        <div className="oc-field" style={{ marginTop: 12 }}>
          <LanguageSelect />
        </div>
      </form>
    </div>
  );
}
