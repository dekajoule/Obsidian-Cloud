import { getPreference, setLanguage, useLang, useT, type LangPreference } from './index';

/** Language picker: Auto follows the browser, otherwise the choice is stored in localStorage. */
export function LanguageSelect({ className = 'oc-input' }: { className?: string }) {
  const t = useT();
  useLang(); // re-render so the stored preference is re-read after a change
  return (
    <select
      className={className}
      aria-label={t('common.language')}
      value={getPreference()}
      onChange={(e) => setLanguage(e.target.value as LangPreference)}
    >
      <option value="auto">{t('common.language.auto')}</option>
      <option value="en">English</option>
      <option value="de">Deutsch</option>
    </select>
  );
}
