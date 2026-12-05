import { useAuth } from './auth/AuthContext';
import { LoginForm } from './auth/LoginForm';
import { Workspace } from './components/Workspace';
import { useT } from './i18n';

export default function App() {
  const { user, loading } = useAuth();
  const t = useT();
  if (loading) return <div className="oc-spinner-screen">{t('common.loading')}</div>;
  return user ? <Workspace /> : <LoginForm />;
}
