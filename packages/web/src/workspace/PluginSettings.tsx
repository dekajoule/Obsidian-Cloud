import { useEffect, useRef, useState } from 'react';
import { pluginRegistry } from '../obsidian/host';
import type { TrustState } from './usePlugins';
import { LIcon } from './Sidebar';
import type { EditorPrefs, EditorPrefsApi } from './editorPrefs';
import { useT } from '../i18n';
import type { Key } from '../i18n';

/** 'editor', 'plugins' (overview) or a plugin id. */
export type SettingsTab = string;

/** Settings dialog: editor options, community plugin overview + each plugin's own tab. */
export function PluginSettings({
  initialTab = 'plugins',
  editorPrefs,
  trust,
  onReset,
  onClose,
}: {
  initialTab?: SettingsTab;
  editorPrefs: EditorPrefsApi;
  trust: TrustState;
  onReset: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const [, setV] = useState(0);
  useEffect(() => pluginRegistry.subscribe(() => setV((v) => v + 1)), []);
  const [tabId, setTabId] = useState<SettingsTab>(initialTab);
  useEffect(() => setTabId(initialTab), [initialTab]);
  const tab = pluginRegistry.settingTabs.get(tabId);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!tab || !ref.current) return;
    const el = ref.current;
    const cleanup = tab.mount(el);
    return () => {
      cleanup();
      el.replaceChildren();
    };
  }, [tab]);

  return (
    <div className="modal-container mod-dim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal mod-settings oc-plugin-settings">
        <div className="modal-close-button" onClick={onClose}>
          <LIcon name="x" size={18} />
        </div>
        <div className="vertical-tabs-container">
          <div className="vertical-tab-header">
            <div className="vertical-tab-header-group-title">{t('wsb.settings.options')}</div>
            <div className={`vertical-tab-nav-item${tabId === 'editor' ? ' is-active' : ''}`} onClick={() => setTabId('editor')}>
              {t('wsb.settings.editor')}
            </div>
            <div className="vertical-tab-header-group-title">{t('wsb.settings.communityPlugins')}</div>
            <div className={`vertical-tab-nav-item${tabId === 'plugins' ? ' is-active' : ''}`} onClick={() => setTabId('plugins')}>
              {t('wsb.settings.overview')}
            </div>
            {[...pluginRegistry.settingTabs.values()].map((st) => (
              <div key={st.id} className={`vertical-tab-nav-item${tabId === st.id ? ' is-active' : ''}`} onClick={() => setTabId(st.id)}>
                {st.name}
              </div>
            ))}
          </div>
          <div className="vertical-tab-content-container">
            <div className="vertical-tab-content">
              {tab ? (
                <div ref={ref} />
              ) : tabId === 'editor' ? (
                <EditorSettings api={editorPrefs} />
              ) : (
                <>
                  <h2>{t('wsb.settings.communityPlugins')}</h2>
                  <p className="oc-faint">
                    {t('wsb.settings.pluginsIntro')}{' '}
                    {trust.kind === 'restricted' && t('wsb.settings.restricted')}
                    {trust.kind === 'none' && t('wsb.settings.noPlugins')}
                  </p>
                  {pluginRegistry.plugins.map((p) => (
                    <div key={p.id} className="setting-item">
                      <div className="setting-item-info">
                        <div className="setting-item-name">
                          {p.name} <span className="oc-faint">{p.version}</span>
                        </div>
                        <div className="setting-item-description">
                          {p.status === 'loaded'
                            ? t('wsb.settings.status.active')
                            : p.status === 'skipped'
                              ? p.error
                                ? t('wsb.settings.status.skippedWithReason', { reason: p.error })
                                : t('wsb.settings.status.skipped')
                              : t('wsb.settings.status.error', { error: p.error ?? '' })}
                        </div>
                      </div>
                      <div className="setting-item-control">
                        {pluginRegistry.settingTabs.has(p.id) && <button onClick={() => setTabId(p.id)}>{t('wsb.settings.options')}</button>}
                      </div>
                    </div>
                  ))}
                  <div className="setting-item">
                    <div className="setting-item-info">
                      <div className="setting-item-name">{t('wsb.settings.resetTrust')}</div>
                      <div className="setting-item-description">{t('wsb.settings.resetTrustDesc')}</div>
                    </div>
                    <div className="setting-item-control">
                      <button onClick={onReset}>{t('wsb.settings.reset')}</button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`checkbox-container${value ? ' is-enabled' : ''}`} onClick={() => onChange(!value)} role="switch" aria-checked={value}>
      <input type="checkbox" checked={value} readOnly tabIndex={-1} />
    </div>
  );
}

function EditorSettings({ api }: { api: EditorPrefsApi }) {
  const t = useT();
  const { prefs, vault, overridden, set, reset } = api;
  const fromVault = (k: keyof EditorPrefs): string | null =>
    overridden.includes(k) ? t('wsb.settings.fromVault', { value: describe(t, k, vault[k]) }) : null;
  const item = (k: keyof EditorPrefs, name: string, desc: string, control: React.ReactNode) => (
    <div className="setting-item" key={k}>
      <div className="setting-item-info">
        <div className="setting-item-name">{name}</div>
        <div className="setting-item-description">
          {desc}
          {fromVault(k) && <div className="oc-faint">{fromVault(k)}</div>}
        </div>
      </div>
      <div className="setting-item-control">{control}</div>
    </div>
  );
  return (
    <>
      <h2>{t('wsb.settings.editor')}</h2>
      <p className="oc-faint">{t('wsb.settings.editorIntro')}</p>
      <div className="setting-item setting-item-heading">
        <div className="setting-item-info">
          <div className="setting-item-name">{t('wsb.settings.general')}</div>
        </div>
      </div>
      {item(
        'defaultViewMode',
        t('wsb.settings.defaultView'),
        t('wsb.settings.defaultViewDesc'),
        <select value={prefs.defaultViewMode} onChange={(e) => set({ defaultViewMode: e.target.value as EditorPrefs['defaultViewMode'] })}>
          <option value="source">{t('wsb.settings.mode.edit')}</option>
          <option value="preview">{t('wsb.settings.mode.read')}</option>
        </select>,
      )}
      {item(
        'livePreview',
        t('wsb.settings.editMode'),
        t('wsb.settings.editModeDesc'),
        <select value={prefs.livePreview ? 'live' : 'source'} onChange={(e) => set({ livePreview: e.target.value === 'live' })}>
          <option value="live">{t('wsb.settings.mode.live')}</option>
          <option value="source">{t('wsb.settings.mode.sourceCode')}</option>
        </select>,
      )}
      <div className="setting-item setting-item-heading">
        <div className="setting-item-info">
          <div className="setting-item-name">{t('wsb.settings.appearance')}</div>
        </div>
      </div>
      {item(
        'readableLineLength',
        t('wsb.settings.readableLineLength'),
        t('wsb.settings.readableLineLengthDesc'),
        <Toggle value={prefs.readableLineLength} onChange={(v) => set({ readableLineLength: v })} />,
      )}
      {item(
        'showLineNumber',
        t('wsb.settings.lineNumbers'),
        t('wsb.settings.lineNumbersDesc'),
        <Toggle value={prefs.showLineNumber} onChange={(v) => set({ showLineNumber: v })} />,
      )}
      {overridden.length > 0 && (
        <div className="setting-item">
          <div className="setting-item-info">
            <div className="setting-item-name">{t('wsb.settings.resetToVault')}</div>
            <div className="setting-item-description">{t('wsb.settings.resetToVaultDesc')}</div>
          </div>
          <div className="setting-item-control">
            <button onClick={reset}>{t('wsb.settings.reset')}</button>
          </div>
        </div>
      )}
    </>
  );
}

function describe(t: (key: Key) => string, k: keyof EditorPrefs, v: EditorPrefs[keyof EditorPrefs]): string {
  if (k === 'defaultViewMode') return v === 'preview' ? t('wsb.settings.mode.read') : t('wsb.settings.mode.edit');
  if (k === 'livePreview') return v ? t('wsb.settings.mode.live') : t('wsb.settings.mode.sourceCode');
  if (typeof v === 'boolean') return v ? t('wsb.settings.on') : t('wsb.settings.off');
  return String(v);
}
