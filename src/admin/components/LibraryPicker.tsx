import React, { useEffect } from 'react';
import { X, Check, Images } from 'lucide-react';
import { AdminPortal } from './AdminPortal';
import { useLibrary, siteImages } from '../../cms/media';
import { useContentVersion } from '../../cms/store';
import { useCloudMedia, thumbUrl } from '../../cms/cloudMedia';
import { demoImages } from '../../cms/demoImages';

/** Pick an image from your uploads or from images already on the website */
export const LibraryPicker: React.FC<{ current?: string; onPick: (src: string) => void; onClose: () => void }> = ({
  current,
  onPick,
  onClose,
}) => {
  useContentVersion();
  const local = useLibrary();
  const cloud = useCloudMedia();
  // Cloudinary photos first, then anything kept in this browser
  const uploads = [
    ...cloud.items.filter((m) => m.type === 'image').map((m) => ({ id: m.id, src: m.url, thumb: thumbUrl(m, 240), name: m.name })),
    ...local.map((u) => ({ id: u.id, src: u.src, thumb: u.src, name: u.name })),
  ];
  const site = siteImages().filter((s) => !uploads.some((u) => u.src === s));
  const demo = demoImages.filter((s) => !site.includes(s) && !uploads.some((u) => u.src === s));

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

  const tile = (src: string, key: string, label?: string, thumb?: string) => {
    const sel = src === current;
    return (
      <button key={key} type="button" className={`ad-pick-tile ${sel ? 'is-selected' : ''}`} onClick={() => onPick(src)} title={label}>
        <img src={thumb ?? src} alt={label ?? ''} loading="lazy" />
        {sel && (
          <span className="ad-pick-check">
            <Check className="w-3.5 h-3.5" strokeWidth={3} />
          </span>
        )}
      </button>
    );
  };

  return (
    <AdminPortal>
      <div className="ad-confirm-wrap" role="dialog" aria-modal="true" aria-label="Choose an image" style={{ zIndex: 85 }}>
        <div className="ad-confirm-overlay" onClick={onClose} />
        <div className="ad-picker">
          <header className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--ad-border)' }}>
            <Images className="w-5 h-5 ad-muted" />
            <h2 className="text-[16px] font-extrabold flex-1">Choose an image</h2>
            <button className="ad-icon-btn" onClick={onClose} aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto ad-scroll p-5 space-y-6">
            <section>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] ad-muted mb-3">Your uploads · {uploads.length}</h3>
              {uploads.length ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {uploads.map((u) => tile(u.src, u.id, u.name, u.thumb))}
                </div>
              ) : (
                <p className="text-[13px] ad-muted">No uploads yet. Upload photos in Media, or use Replace image here.</p>
              )}
            </section>
            <section>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] ad-muted mb-3">On the website · {site.length}</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {site.map((s, i) => tile(s, `site-${i}`))}
              </div>
            </section>
            {demo.length > 0 && (
              <section>
                <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] ad-muted mb-3">Demo images · {demo.length}</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {demo.map((s) => tile(s, `demo-${s}`, s.split('/').pop()))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </AdminPortal>
  );
};
