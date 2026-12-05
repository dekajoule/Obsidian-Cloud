import { useState } from 'react';
import { hasCapability } from '@oc/shared';
import { useVaults } from '../vault/VaultContext';
import { useT } from '../i18n';
import { LanguageSelect } from '../i18n/LanguageSelect';
import { AclPanel } from '../acl/AclPanel';
import { ContextMenu, LIcon, type MenuItem } from './Sidebar';

/** Obsidian's vault switcher (bottom of the left sidebar) + account access. */
export function VaultSwitcher({
  onAccount,
  onAdmin,
  onLegacy,
  onError,
}: {
  onAccount: () => void;
  onAdmin?: () => void;
  onLegacy: () => void;
  onError: (msg: string) => void;
}) {
  const t = useT();
  const { vaults, currentVaultId, selectVault, createVault, renameVault, deleteVault, hasLegacyContent } = useVaults();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [share, setShare] = useState(false);
  const current = vaults.find((v) => v.id === currentVaultId);

  const items: MenuItem[] = [
    ...vaults.map((v) => ({
      label: `${v.id === currentVaultId ? '✓ ' : ''}${v.name}`,
      icon: 'vault',
      onClick: () => selectVault(v.id),
    })),
    {
      label: t('ws.vault.create'),
      icon: 'plus',
      onClick: () => {
        const name = window.prompt(t('ws.vault.createPrompt'));
        if (name?.trim()) createVault(name.trim()).catch((e) => onError((e as Error).message));
      },
    },
  ];
  if (current && hasCapability(current.node.capabilities, 'edit')) {
    items.push({
      label: t('ws.vault.rename'),
      icon: 'pencil',
      onClick: () => {
        const name = window.prompt(t('ws.vault.renamePrompt'), current.name);
        if (name?.trim() && name !== current.name) renameVault(current.id, name.trim()).catch((e) => onError((e as Error).message));
      },
    });
  }
  if (current && hasCapability(current.node.capabilities, 'share')) {
    items.push({ label: t('ws.vault.share'), icon: 'link', onClick: () => setShare(true) });
  }
  if (hasLegacyContent || onAdmin) items.push({ label: t('ws.vault.legacyTree'), icon: 'list-tree', onClick: onLegacy });
  if (onAdmin) items.push({ label: t('ws.vault.userAdmin'), icon: 'settings', onClick: onAdmin });
  if (current && hasCapability(current.node.capabilities, 'delete')) {
    items.push({
      label: t('ws.vault.delete'),
      icon: 'trash',
      danger: true,
      onClick: () => {
        const typed = window.prompt(
          t('ws.vault.deletePrompt', { name: current.name }),
        );
        if (typed === current.name) deleteVault(current.id).catch((e) => onError((e as Error).message));
      },
    });
  }

  return (
    <div className="workspace-sidedock-vault-profile">
      <div
        className="workspace-drawer-vault-switcher is-clickable"
        onClick={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          setMenu({ x: r.left, y: Math.max(8, r.top - 36 * items.length - 12) });
        }}
        title={t('ws.vault.switch')}
      >
        <LIcon name="vault" size={15} />
        <span className="workspace-drawer-vault-name">{current?.name ?? '—'}</span>
        <LIcon name="chevron-down" size={14} />
      </div>
      <LanguageSelect className="oc-input oc-lang-select" />
      <button className="clickable-icon" title={t('ws.account.title')} onClick={onAccount}>
        <LIcon name="settings" size={16} />
      </button>
      {menu && <ContextMenu x={menu.x} y={menu.y} items={items} onClose={() => setMenu(null)} />}
      {share && current && <AclPanel node={current.node} onClose={() => setShare(false)} />}
    </div>
  );
}

/** First run without any vault: create one (or look at the legacy tree). */
export function VaultOnboarding({
  onLegacy,
  onAccount,
  onError,
}: {
  onLegacy: () => void;
  onAccount: () => void;
  onError: (msg: string) => void;
}) {
  const t = useT();
  const { createVault, hasLegacyContent } = useVaults();
  const [name, setName] = useState(() => t('ws.onboarding.defaultName'));
  const [busy, setBusy] = useState(false);
  return (
    <div className="oc-empty oc-onboarding">
      <LIcon name="vault" size={40} />
      <h2>{t('ws.onboarding.title')}</h2>
      <p className="oc-faint">
        {t('ws.onboarding.body')}
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="oc-input" value={name} onChange={(e) => setName(e.target.value)} />
        <button
          className="oc-btn oc-btn-primary"
          disabled={busy || !name.trim()}
          onClick={() => {
            setBusy(true);
            createVault(name.trim())
              .catch((e) => onError((e as Error).message))
              .finally(() => setBusy(false));
          }}
        >
          {t('ws.onboarding.create')}
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        {hasLegacyContent && (
          <button className="oc-btn" onClick={onLegacy}>
            {t('ws.onboarding.legacy')}
          </button>
        )}
        <button className="oc-btn" onClick={onAccount}>
          {t('ws.onboarding.account')}
        </button>
      </div>
    </div>
  );
}
