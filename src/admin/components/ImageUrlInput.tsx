import React, { useEffect, useRef, useState } from 'react';
import { Link2, Loader2, X, Check } from 'lucide-react';
import { importImageFromUrl } from '../../cms/cloudMedia';
import { showToast } from './Toast';

/** "Use image URL" — paste a link, it's copied into the media library and used. */
export const ImageUrlInput: React.FC<{ onUse: (url: string) => void; onClose: () => void }> = ({ onUse, onClose }) => {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = async () => {
    if (busy) return;
    if (!value.trim()) return setError('Paste an image link first.');
    setBusy(true);
    setError(null);
    try {
      const r = await importImageFromUrl(value);
      onUse(r.url);
      showToast('Image added', r.cloud ? 'Saved to your media library' : 'Using the link directly');
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not use that link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-url-input mt-3">
      <div className="flex items-center gap-2">
        <span className="ad-url-field">
          <Link2 className="w-4 h-4 ad-muted shrink-0" />
          <input
            ref={inputRef}
            type="url"
            inputMode="url"
            placeholder="https://example.com/burger.jpg"
            value={value}
            onChange={(e) => {
              setError(null);
              setValue(e.target.value);
            }}
            onPaste={(e) => {
              const t = e.clipboardData.getData('text').trim();
              if (/^https?:\/\//i.test(t)) {
                e.preventDefault();
                setValue(t);
                setError(null);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
              if (e.key === 'Escape') {
                e.stopPropagation();
                onClose();
              }
            }}
            aria-label="Image link"
            aria-invalid={!!error}
            disabled={busy}
          />
        </span>
        <button type="button" className="ad-btn ad-btn-primary ad-btn-sm shrink-0" onClick={submit} disabled={busy}>
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
          {busy ? 'Adding…' : 'Use'}
        </button>
        <button type="button" className="ad-icon-btn shrink-0" style={{ width: 34, height: 34 }} onClick={onClose} aria-label="Cancel image link" disabled={busy}>
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="text-[12px] mt-1.5 font-semibold" style={{ color: error ? 'var(--ad-red)' : 'var(--ad-muted)' }}>
        {error ?? 'Paste a link to a JPG, PNG or WebP — it’s copied to your media library.'}
      </div>
    </div>
  );
};
