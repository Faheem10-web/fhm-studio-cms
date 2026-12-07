import React, { useEffect, useState } from 'react';
import { X, Link2, Copy, Check, ExternalLink, ImageUp, Info } from 'lucide-react';
import { AdminPortal } from './AdminPortal';
import { showToast } from './Toast';

/** Absolute, shareable address for an image (data URLs are kept as-is) */
export const absoluteUrl = (src: string) =>
  src.startsWith('data:') || /^https?:/.test(src) ? src : `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`;

/** Copy an image's URL and confirm with a toast */
export const copyImageUrl = async (src: string) => {
  try {
    await navigator.clipboard.writeText(absoluteUrl(src));
    showToast(
      src.startsWith('data:') ? 'Image data copied' : 'Image URL copied',
      src.startsWith('data:') ? 'Stored in this browser until media storage is connected' : 'Paste it anywhere',
    );
  } catch {
    showToast('Could not copy', 'Your browser blocked copying', 'error');
  }
};

const kindOf = (src: string) => {
  if (src.startsWith('data:')) return (src.match(/^data:image\/(\w+)/)?.[1] ?? 'image').toUpperCase() + ' · uploaded';
  if (src.includes('res.cloudinary.com')) return 'Cloudinary · auto format';
  return (src.split('?')[0].split('.').pop() ?? 'image').toUpperCase();
};

/** Small hover buttons shown on image cards */
export const ImageCardActions: React.FC<{ src: string; onDetails: () => void }> = ({ src, onDetails }) => (
  <div className="ad-media-actions">
    <button type="button" onClick={onDetails} aria-label="Image details" title="Details">
      <Info className="w-4 h-4" />
    </button>
    <button type="button" onClick={() => copyImageUrl(src)} aria-label="Copy image URL" title="Copy URL">
      <Link2 className="w-4 h-4" />
    </button>
  </div>
);

/** Premium details panel for one image */
export const ImageDetails: React.FC<{
  src: string;
  title: string;
  usedIn?: string[];
  kind?: 'image' | 'video' | 'pdf' | 'file';
  meta?: string;
  onReplace?: () => void;
  onClose: () => void;
}> = ({ src, title, usedIn = [], kind = 'image', meta, onReplace, onClose }) => {
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const url = absoluteUrl(src);
  const isData = src.startsWith('data:');
  const sizeKb = isData ? Math.round((src.length * 0.75) / 1024) : null;

  useEffect(() => {
    if (kind !== 'image') return;
    const img = new Image();
    img.onload = () => setDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = src;
  }, [src, kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const copy = async () => {
    await copyImageUrl(src);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const rows: [string, React.ReactNode][] = [
    ...(kind === 'image'
      ? ([['Dimensions', dims ? `${dims.w} × ${dims.h} px` : '…']] as [string, React.ReactNode][])
      : ([['Details', meta ?? '']] as [string, React.ReactNode][])),
    ['Type', kind === 'video' ? 'Video · Cloudinary' : kind === 'pdf' ? 'PDF · Cloudinary' : kindOf(src)],
    ...(sizeKb ? ([['Size', `${sizeKb} KB`]] as [string, React.ReactNode][]) : []),
    ['Used in', usedIn.length ? `${usedIn.length} place${usedIn.length === 1 ? '' : 's'}` : 'Not used on the website'],
  ];

  return (
    <AdminPortal>
      <div className="ad-confirm-wrap" role="dialog" aria-modal="true" aria-label={`Image details: ${title}`} style={{ zIndex: 85 }}>
        <div className="ad-confirm-overlay" onClick={onClose} />
        <div className="ad-picker ad-img-details">
          <header className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--ad-border)' }}>
            <div className="flex-1 min-w-0">
              <div className="ad-eyebrow">Image details</div>
              <h2 className="text-[16px] font-extrabold truncate">{title}</h2>
            </div>
            <button className="ad-icon-btn" onClick={onClose} aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto ad-scroll grid grid-cols-1 md:grid-cols-5">
            <div className="md:col-span-3 p-5">
              <div className="ad-img-frame" style={{ aspectRatio: '4 / 3', cursor: 'default' }}>
                {kind === 'video' ? (
                  <video src={src} controls className="w-full h-full object-contain" style={{ background: '#000' }} />
                ) : kind === 'pdf' ? (
                  <img src={src.replace('/upload/', '/upload/pg_1,w_900,q_auto/').replace(/\.pdf$/i, '.jpg')} alt={title} className="w-full h-full object-contain" />
                ) : (
                  <img src={src} alt={title} className="w-full h-full object-contain" />
                )}
              </div>
            </div>
            <div className="md:col-span-2 p-5 md:pl-0 space-y-5">
              <dl className="ad-group">
                {rows.map(([k, v]) => (
                  <div key={k} className="ad-group-row flex items-center justify-between gap-3" style={{ paddingTop: 11, paddingBottom: 11 }}>
                    <dt className="text-[13px] ad-muted font-semibold">{k}</dt>
                    <dd className="text-[13.5px] font-bold text-right">{v}</dd>
                  </div>
                ))}
              </dl>

              {usedIn.length > 0 && (
                <div>
                  <div className="ad-eyebrow mb-2">Where it’s used</div>
                  <div className="flex flex-wrap gap-1.5">
                    {usedIn.map((u) => (
                      <span key={u} className="ad-badge ad-badge-neutral" style={{ height: 'auto', padding: '4px 10px', whiteSpace: 'normal' }}>
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="ad-eyebrow mb-2">Image URL</div>
                <div className="ad-input-prefix">
                  <span>
                    <Link2 className="w-3.5 h-3.5" />
                  </span>
                  <input readOnly value={isData ? 'Uploaded image (stored in this browser)' : url} className="font-mono" style={{ fontSize: 12.5, height: 40 }} onFocus={(e) => e.target.select()} aria-label="Image URL" />
                </div>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={copy}>
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy URL'}
                  </button>
                  {!isData && (
                    <a className="ad-btn ad-btn-ghost ad-btn-sm" href={url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" /> Open
                    </a>
                  )}
                </div>
                {isData && (
                  <p className="text-[12px] ad-muted mt-2 leading-relaxed">
                    Uploaded images get a public web address once media storage (Cloudinary) is connected.
                  </p>
                )}
              </div>

              {onReplace && (
                <button className="ad-btn ad-btn-primary w-full" onClick={onReplace}>
                  <ImageUp className="w-4 h-4" /> Replace image
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminPortal>
  );
};
