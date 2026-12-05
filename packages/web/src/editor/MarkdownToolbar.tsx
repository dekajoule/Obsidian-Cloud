import type { EditorView } from '@codemirror/view';
import { Icon } from '../components/Icon';
import { useT } from '../i18n';
import { wrapInline, prefixLines, insertBlock, TABLE } from './editorCommands';

export function MarkdownToolbar({
  view,
  mode,
  onToggleMode,
  disabled,
}: {
  view: EditorView | null;
  mode: 'edit' | 'preview';
  /** Omit to hide the edit/preview toggle (the pane header owns it). */
  onToggleMode?: () => void;
  disabled: boolean;
}) {
  const t = useT();
  const editDisabled = disabled || mode !== 'edit' || !view;
  const run = (fn: (v: EditorView) => void) => () => {
    if (view) fn(view);
  };

  const IconBtn = ({ icon, title, onClick }: { icon: string; title: string; onClick: () => void }) => (
    <button
      className="oc-tb-btn"
      title={title}
      disabled={editDisabled}
      onMouseDown={(e) => e.preventDefault()} // keep the editor selection
      onClick={onClick}
    >
      <Icon name={icon} size={15} />
    </button>
  );
  const TextBtn = ({ label, title, onClick }: { label: string; title: string; onClick: () => void }) => (
    <button
      className="oc-tb-btn oc-tb-text"
      title={title}
      disabled={editDisabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {label}
    </button>
  );

  return (
    <div className="oc-toolbar">
      <IconBtn icon="bold" title={t('editor.toolbar.bold')} onClick={run((v) => wrapInline(v, '**'))} />
      <IconBtn icon="italic" title={t('editor.toolbar.italic')} onClick={run((v) => wrapInline(v, '*'))} />
      <IconBtn icon="strikethrough" title={t('editor.toolbar.strikethrough')} onClick={run((v) => wrapInline(v, '~~'))} />
      <IconBtn icon="code" title={t('editor.toolbar.inlineCode')} onClick={run((v) => wrapInline(v, '`'))} />
      <span className="oc-tb-sep" />
      <TextBtn label="H1" title={t('editor.toolbar.heading1')} onClick={run((v) => prefixLines(v, '# '))} />
      <TextBtn label="H2" title={t('editor.toolbar.heading2')} onClick={run((v) => prefixLines(v, '## '))} />
      <TextBtn label="H3" title={t('editor.toolbar.heading3')} onClick={run((v) => prefixLines(v, '### '))} />
      <span className="oc-tb-sep" />
      <IconBtn icon="list" title={t('editor.toolbar.bulletList')} onClick={run((v) => prefixLines(v, '- '))} />
      <IconBtn icon="listOrdered" title={t('editor.toolbar.numberedList')} onClick={run((v) => prefixLines(v, (i) => `${i + 1}. `))} />
      <IconBtn icon="quote" title={t('editor.toolbar.quote')} onClick={run((v) => prefixLines(v, '> '))} />
      <IconBtn icon="link" title={t('editor.toolbar.link')} onClick={run((v) => insertBlock(v, '[text](https://)'))} />
      <IconBtn icon="table" title={t('editor.toolbar.table')} onClick={run((v) => insertBlock(v, TABLE))} />
      <span className="oc-tb-spacer" />
      {onToggleMode && (
      <button className="oc-tb-btn oc-tb-text" title={mode === 'edit' ? t('editor.toolbar.preview') : t('editor.toolbar.edit')} onClick={onToggleMode}>
        <Icon name={mode === 'edit' ? 'eye' : 'pencil'} size={15} />
        <span style={{ marginLeft: 5 }}>{mode === 'edit' ? t('editor.toolbar.preview') : t('editor.toolbar.edit')}</span>
      </button>
      )}
    </div>
  );
}
