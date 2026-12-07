import React, { useState } from 'react';
import { CloudUpload, Loader2, Trash2 } from 'lucide-react';
import { getLegacyEdits, uploadLegacyEdits, discardLegacyEdits, useContentVersion } from '../../cms/store';
import { getSchema } from '../../cms/schema';
import { confirmDialog } from './ConfirmDialog';
import { showToast } from './Toast';

/** Friendly name for a saved section key */
const label = (k: string) =>
  getSchema(k)?.name ??
  (k === 'menu.items' ? 'Menu items' : k === 'media.library' ? 'Media library' : k === 'seo.site' ? 'SEO settings' : k === 'seo.redirects' ? 'Redirects' : k.startsWith('seo.') ? `SEO · ${k.slice(4)}` : k);

/**
 * Shown when this browser still holds edits from before content was saved on
 * the server. One click moves them to the server so every visitor sees them.
 */
export const LegacyEditsBanner: React.FC = () => {
  useContentVersion();
  const [busy, setBusy] = useState(false);
  const edits = getLegacyEdits();
  if (!edits) return null;
  const keys = Object.keys(edits);
  const names = keys.map(label);

  const upload = async () => {
    setBusy(true);
    const err = await uploadLegacyEdits();
    setBusy(false);
    if (err) showToast('Not uploaded', err, 'error');
    else showToast('Changes are live', 'Every visitor now sees them');
  };

  const discard = async () => {
    const ok = await confirmDialog({
      title: 'Discard these changes?',
      message: 'They exist only in this browser. The website keeps its current content.',
      confirmLabel: 'Discard',
      tone: 'danger',
    });
    if (ok) discardLegacyEdits();
  };

  return (
    <div className="ad-legacy-bar" role="status">
      <span className="ad-legacy-icon">
        <CloudUpload className="w-5 h-5" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-bold">
          {keys.length} change{keys.length === 1 ? '' : 's'} saved only in this browser
        </div>
        <div className="text-[12.5px] ad-muted truncate" title={names.join(', ')}>
          Other people still see the old website. Upload to make them live: {names.slice(0, 4).join(', ')}
          {names.length > 4 ? ` +${names.length - 4} more` : ''}
        </div>
      </div>
      <button className="ad-btn ad-btn-ghost ad-btn-sm shrink-0" onClick={discard} disabled={busy}>
        <Trash2 className="w-3.5 h-3.5" /> Discard
      </button>
      <button className="ad-btn ad-btn-primary ad-btn-sm shrink-0" onClick={upload} disabled={busy}>
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
        {busy ? 'Uploading…' : 'Upload to website'}
      </button>
    </div>
  );
};
