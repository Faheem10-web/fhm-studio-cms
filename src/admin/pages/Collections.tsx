import React, { useMemo, useState } from 'react';
import {
  Plus,
  Star,
  ChevronDown,
  Search,
  Phone,
  Mail,
  MapPin,
  Clock,
  PencilLine,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Truck,
  Trash2,
  ImageUp,
  Loader2,
  Play,
  FileText,
  Check,
  CheckSquare,
  Lock,
} from 'lucide-react';
import { useSection, hasEdits, saveSection, getSection, useContentVersion } from '../../cms/store';
import { sectionSchemas, type ListItem } from '../../cms/schema';
import { useMenuItems } from '../../cms/menuData';
import { usageCount, replaceImageEverywhere, planRemoveImage, canRemoveImage, removeImagesEverywhere } from '../../cms/media';
import { useCloudMedia, uploadCloudMedia, deleteCloudMedia, thumbUrl, uploadImageForSite, formatBytes, MEDIA_ACCEPT, type CloudMedia } from '../../cms/cloudMedia';
import { IMAGE_ACCEPT } from '../../cms/image';
import { PageHeader, Card, CardHeader, Badge, IconTile, EmptyState } from '../components/ui';
import { SectionEditor } from '../components/SectionEditor';
import { ImageDetails, ImageCardActions } from '../components/ImageDetails';
import { confirmDialog, alertDialog } from '../components/ConfirmDialog';
import { showToast } from '../components/Toast';
import { AdminPortal } from '../components/AdminPortal';
import type { TileColor } from '../nav';

/** Opens the section editor for a CMS section id */
const useEditor = () => {
  const [editing, setEditing] = useState<string | null>(null);
  const editor = editing ? <SectionEditor sectionId={editing} onClose={() => setEditing(null)} /> : null;
  return { open: setEditing, editor };
};

/** Remove one card from a section's list, with confirmation and a toast */
const removeFromList = async (sectionId: string, listKey: string, id: string, title: string, what: string, min = 0) => {
  const sec = getSection(sectionId);
  const list = (sec[listKey] as ListItem[]) ?? [];
  if (list.length <= min) {
    await alertDialog({ title: `At least ${min} ${what} is needed`, message: 'Add another one first, then delete this.', tone: 'warning' });
    return;
  }
  const ok = await confirmDialog({
    title: `Delete “${title || what}”?`,
    message: `This ${what} will be removed from the website.`,
    confirmLabel: 'Delete',
    tone: 'danger',
  });
  if (!ok) return;
  const r = saveSection(sectionId, { ...sec, [listKey]: list.filter((x) => x.id !== id) });
  if (r.ok) showToast('Deleted', `${title || 'It'} was removed from the website`);
  else showToast('Could not delete', r.error, 'error');
};

const EditedBadge: React.FC<{ id: string }> = ({ id }) => (hasEdits(id) ? <Badge tone="primary">Edited</Badge> : null);

/* ───────────── Offers ───────────── */
export const OffersManager: React.FC = () => {
  useContentVersion();
  const { open, editor } = useEditor();
  const c = useSection('offers.campaigns');
  const head = useSection('offers.header');
  const items = (c.campaigns as ListItem[]) ?? [];
  return (
    <div className="ad-enter">
      <PageHeader
        title="Offers & Campaigns"
        subtitle="Campaign cards shown on the Offers page. Click any card to edit it."
        actions={
          <>
            <button className="ad-btn ad-btn-secondary" onClick={() => open('offers.header')}>
              <PencilLine className="w-4 h-4" /> Page heading
            </button>
            <button className="ad-btn ad-btn-primary" onClick={() => open('offers.campaigns')}>
              <Plus className="w-4 h-4" /> New campaign
            </button>
          </>
        }
      />
      <button
        className="ad-card w-full text-left p-4 sm:p-5 mb-5 flex items-center gap-4 hover:-translate-y-0.5"
        style={{ transition: 'transform .2s ease' }}
        onClick={() => open('offers.header')}
      >
        <IconTile icon={PencilLine} color="amber" size={36} />
        <div className="flex-1 min-w-0">
          <div className="ad-eyebrow">{String(head.badge)}</div>
          <div className="text-[16px] font-extrabold truncate">{String(head.title)}</div>
        </div>
        <EditedBadge id="offers.header" />
      </button>
      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={Plus}
            title="No campaigns yet"
            body="Add your first campaign card."
            action={
              <button className="ad-btn ad-btn-primary" onClick={() => open('offers.campaigns')}>
                <Plus className="w-4 h-4" /> New campaign
              </button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((it) => (
            <div key={it.id} className="relative group">
            <button
              onClick={() => open('offers.campaigns')}
              className="ad-card overflow-hidden flex flex-col text-left hover:-translate-y-0.5 w-full h-full"
              style={{ padding: 0, transition: 'transform .2s ease' }}
            >
              <div className="relative aspect-[16/9] w-full" style={{ borderRadius: '22px 22px 0 0', overflow: 'hidden' }}>
                {it.image ? <img src={it.image} alt={it.title} className="ad-thumb w-full h-full" loading="lazy" /> : <div className="w-full h-full ad-checker" />}
                <span className="absolute top-3 left-3 ad-badge opacity-0 group-hover:opacity-100" style={{ background: 'var(--ad-surface)', color: 'var(--ad-text)', transition: 'opacity .2s' }}>
                  <PencilLine className="w-3 h-3" /> Edit
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                {it.badge && <div className="ad-eyebrow ad-primary-text">{it.badge}</div>}
                <h3 className="text-[16px] font-extrabold tracking-tight mt-1">{it.title}</h3>
                <p className="text-[13px] ad-muted mt-1.5 leading-relaxed line-clamp-3">{it.description}</p>
                <div className="flex items-center justify-between gap-3 mt-auto pt-4">
                  <span className="text-[12.5px] font-bold">{it.ctaText}</span>
                  <span className="text-[12px] ad-muted font-mono truncate">{it.ctaLink}</span>
                </div>
              </div>
            </button>
            <button
              type="button"
              className="ad-card-del"
              onClick={() => removeFromList('offers.campaigns', 'campaigns', it.id, it.title, 'campaign')}
              aria-label={`Delete ${it.title}`}
              title="Delete campaign"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            </div>
          ))}
        </div>
      )}
      {editor}
    </div>
  );
};

/* ───────────── FAQs ───────────── */

interface FaqDraft {
  question: string;
  answer: string;
  category: string;
}

const FaqForm: React.FC<{
  initial: FaqDraft;
  categories: string[];
  submitLabel: string;
  onSubmit: (d: FaqDraft) => boolean;
  onCancel: () => void;
}> = ({ initial, categories, submitLabel, onSubmit, onCancel }) => {
  const [d, setD] = useState<FaqDraft>(initial);
  const [error, setError] = useState<string | null>(null);
  const qRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    qRef.current?.focus();
  }, []);
  const submit = () => {
    if (!d.question.trim()) return setError('Write the question.');
    if (!d.answer.trim()) return setError('Write the answer.');
    if (onSubmit({ question: d.question.trim(), answer: d.answer.trim(), category: d.category.trim() || 'General' })) setError(null);
  };
  return (
    <div
      className="space-y-4"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit();
        if (e.key === 'Escape') onCancel();
      }}
    >
      <label className="block">
        <span className="ad-label">Question</span>
        <input
          ref={qRef}
          className="ad-field"
          placeholder="e.g. Do you deliver to Thalassery?"
          value={d.question}
          onChange={(e) => {
            setError(null);
            setD({ ...d, question: e.target.value });
          }}
        />
      </label>
      <label className="block">
        <span className="ad-label">Answer</span>
        <textarea
          className="ad-field"
          rows={3}
          style={{ resize: 'vertical' }}
          placeholder="A short, friendly answer."
          value={d.answer}
          onChange={(e) => {
            setError(null);
            setD({ ...d, answer: e.target.value });
          }}
        />
      </label>
      <div>
        <span className="ad-label">Category</span>
        <input className="ad-field" placeholder="e.g. Orders & Delivery" value={d.category} onChange={(e) => setD({ ...d, category: e.target.value })} />
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {categories.map((c) => (
              <button key={c} type="button" className="ad-quick-link" aria-pressed={d.category === c} onClick={() => setD({ ...d, category: c })}>
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: 'var(--ad-red)' }}>
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" className="ad-btn ad-btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="ad-btn ad-btn-primary" onClick={submit}>
          <CheckCircle2 className="w-4 h-4" /> {submitLabel}
        </button>
      </div>
    </div>
  );
};

export const FaqManager: React.FC = () => {
  useContentVersion();
  const { open: openEditor, editor } = useEditor();
  const c = useSection('home.faq');
  const faqs = (c.faqs as ListItem[]) ?? [];
  const categories = useMemo(() => Array.from(new Set(faqs.map((f) => f.category).filter(Boolean))), [faqs]);
  const [filter, setFilter] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const shown = filter === 'All' ? faqs : faqs.filter((f) => f.category === filter);

  const writeList = (next: ListItem[], title: string, detail: string) => {
    const r = saveSection('home.faq', { ...getSection('home.faq'), faqs: next });
    if (r.ok) showToast(title, detail);
    else showToast('Could not save', r.error, 'error');
    return r.ok;
  };

  const addFaq = (d: FaqDraft) => {
    const id = `faq-${Date.now()}`;
    const ok = writeList([...faqs, { id, ...d }], 'Question added', 'Live on the home page FAQ');
    if (ok) {
      setAdding(false);
      setFilter('All');
      setOpenId(id);
    }
    return ok;
  };

  const updateFaq = (id: string, d: FaqDraft) => {
    const ok = writeList(faqs.map((f) => (f.id === id ? { ...f, ...d } : f)), 'Saved', 'Question updated on the website');
    if (ok) setEditingId(null);
    return ok;
  };

  return (
    <div className="ad-enter">
      <PageHeader
        title="FAQs"
        subtitle={`${faqs.length} question${faqs.length === 1 ? '' : 's'} in ${categories.length} categor${categories.length === 1 ? 'y' : 'ies'}, shown on the home page.`}
        actions={
          <>
            <button className="ad-btn ad-btn-secondary" onClick={() => openEditor('home.faq')}>
              <PencilLine className="w-4 h-4" /> Section heading
            </button>
            <button
              className="ad-btn ad-btn-primary"
              onClick={() => {
                setEditingId(null);
                setAdding(true);
              }}
            >
              <Plus className="w-4 h-4" /> New question
            </button>
          </>
        }
      />

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-5">
        {['All', ...categories].map((cat) => {
          const count = cat === 'All' ? faqs.length : faqs.filter((f) => f.category === cat).length;
          return (
            <button key={cat} className={`ad-faq-filter ${filter === cat ? 'is-active' : ''}`} onClick={() => setFilter(cat)} aria-pressed={filter === cat}>
              {cat}
              <span className="ad-faq-filter-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* New question form */}
      {adding && (
        <div className="ad-faq-card is-form ad-enter mb-4">
          <div className="flex items-center gap-3 mb-5">
            <IconTile icon={Plus} color="burgundy" size={34} />
            <div>
              <div className="text-[16px] font-extrabold tracking-[-0.01em]">New question</div>
              <div className="text-[12.5px] ad-muted">Appears at the end of the FAQ list · Ctrl+Enter to add</div>
            </div>
          </div>
          <FaqForm
            initial={{ question: '', answer: '', category: filter !== 'All' ? filter : categories[0] ?? '' }}
            categories={categories}
            submitLabel="Add question"
            onSubmit={addFaq}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      {/* Cards */}
      {shown.length === 0 && !adding ? (
        <Card>
          <EmptyState
            icon={Plus}
            title="No questions here yet"
            body="Add the first question for this category."
            action={
              <button className="ad-btn ad-btn-primary" onClick={() => setAdding(true)}>
                <Plus className="w-4 h-4" /> New question
              </button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.map((f) => {
            const isOpen = openId === f.id || editingId === f.id;
            const number = faqs.findIndex((x) => x.id === f.id) + 1;
            return (
              <div key={f.id} className={`ad-faq-card ${isOpen ? 'is-open' : ''}`}>
                {editingId === f.id ? (
                  <>
                    <div className="flex items-center gap-3 mb-5">
                      <span className="ad-faq-num">{number}</span>
                      <div className="text-[15px] font-extrabold">Edit question</div>
                    </div>
                    <FaqForm
                      initial={{ question: f.question ?? '', answer: f.answer ?? '', category: f.category ?? '' }}
                      categories={categories}
                      submitLabel="Save & publish"
                      onSubmit={(d) => updateFaq(f.id, d)}
                      onCancel={() => setEditingId(null)}
                    />
                  </>
                ) : (
                  <>
                    <button className="w-full flex items-center gap-4 text-left" onClick={() => setOpenId(isOpen ? null : f.id)} aria-expanded={isOpen}>
                      <span className="ad-faq-num">{number}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[15px] font-bold leading-snug">{f.question}</span>
                        {f.category && <span className="ad-faq-tag">{f.category}</span>}
                      </span>
                      <span className="ad-faq-chevron">
                        <ChevronDown className="w-4 h-4" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .25s ease' }} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="ad-faq-answer ad-enter">
                        <p className="text-[14px] ad-text-2 leading-relaxed">{f.answer}</p>
                        <div className="flex items-center gap-2 mt-4">
                          <button
                            className="ad-btn ad-btn-secondary ad-btn-sm"
                            onClick={() => {
                              setAdding(false);
                              setEditingId(f.id);
                            }}
                          >
                            <PencilLine className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            className="ad-btn ad-btn-ghost ad-btn-sm"
                            style={{ color: 'var(--ad-red)' }}
                            onClick={() => removeFromList('home.faq', 'faqs', f.id, f.question, 'question', 1)}
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
          {!adding && (
            <button className="ad-add-row" style={{ height: 54, borderRadius: 18 }} onClick={() => setAdding(true)}>
              <Plus className="w-4 h-4" /> Add a question
            </button>
          )}
        </div>
      )}
      {editor}
    </div>
  );
};

/* ───────────── Testimonials ───────────── */
export const TestimonialsManager: React.FC = () => {
  useContentVersion();
  const { open, editor } = useEditor();
  const c = useSection('home.testimonials');
  const reviews = (c.reviews as ListItem[]) ?? [];
  return (
    <div className="ad-enter">
      <PageHeader
        title="Reviews"
        subtitle="Guest reviews shown on the home page. Click any review to edit."
        actions={
          <>
            <EditedBadge id="home.testimonials" />
            <button className="ad-btn ad-btn-primary" onClick={() => open('home.testimonials')}>
              <Plus className="w-4 h-4" /> New review
            </button>
          </>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviews.map((t) => {
          const rating = Math.max(0, Math.min(5, Number(t.rating) || 5));
          return (
            <div key={t.id} className="relative group">
            <button onClick={() => open('home.testimonials')} className="ad-card p-5 sm:p-6 flex flex-col text-left hover:-translate-y-0.5 w-full h-full" style={{ transition: 'transform .2s ease' }}>
              <div className="flex items-center gap-1 mb-3" aria-label={`${rating} out of 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="w-4 h-4" style={{ color: i < rating ? 'var(--ad-yellow)' : 'var(--ad-border-strong)' }} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="text-[14px] leading-relaxed flex-1">“{t.comment}”</p>
              <div className="flex items-center gap-3 mt-5">
                <span className="r-full flex items-center justify-center text-[13px] font-extrabold shrink-0" style={{ width: 38, height: 38, background: 'var(--ad-primary-soft)', color: 'var(--ad-primary-text)' }}>
                  {(t.name || '?').split(' ').map((p) => p[0]).join('').slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-bold">{t.name}</div>
                  <div className="text-[12px] ad-muted truncate">{[t.location, t.date].filter(Boolean).join(' · ')}</div>
                </div>
                {t.favoriteItem && <Badge tone="primary">{t.favoriteItem}</Badge>}
              </div>
            </button>
            <button
              type="button"
              className="ad-card-del"
              onClick={() => removeFromList('home.testimonials', 'reviews', t.id, t.name, 'review', 1)}
              aria-label={`Delete review by ${t.name}`}
              title="Delete review"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            </div>
          );
        })}
      </div>
      {editor}
    </div>
  );
};

/* ───────────── Media ───────────── */

/** Every image currently used by site content (originals and uploads) */
export const collectImages = (menuImages: { src: string; where: string }[]) => {
  const map = new Map<string, Set<string>>();
  const add = (src: unknown, where: string) => {
    if (typeof src !== 'string' || !src) return;
    if (!/^(data:image|https?:|\/)/.test(src) || !/(data:image|\.(png|jpe?g|webp|gif|svg)|res\.cloudinary)/i.test(src)) return;
    if (!map.has(src)) map.set(src, new Set());
    map.get(src)!.add(where);
  };
  sectionSchemas.forEach((schema) => {
    const v = getSection(schema.id);
    schema.fields.filter((f) => f.type === 'image').forEach((f) => add(v[f.key], `${schema.name}`));
    schema.lists?.forEach((l) => {
      const imgKeys = l.fields.filter((f) => f.type === 'image').map((f) => f.key);
      ((v[l.key] as ListItem[]) ?? []).forEach((it) => imgKeys.forEach((k) => add(it[k], `${schema.name} · ${it[l.titleKey] ?? ''}`)));
    });
  });
  menuImages.forEach((m) => add(m.src, m.where));
  return Array.from(map, ([src, set]) => ({ src, usedIn: Array.from(set) }));
};

export const MediaLibrary: React.FC = () => {
  useContentVersion();
  const items = useMenuItems();
  const cloud = useCloudMedia();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video' | 'pdf'>('all');
  const uploadRef = React.useRef<HTMLInputElement>(null);
  const replaceRef = React.useRef<HTMLInputElement>(null);
  const [replaceTarget, setReplaceTarget] = useState<{ src: string; label: string } | null>(null);
  const [details, setDetails] = useState<{
    src: string;
    title: string;
    usedIn: string[];
    canReplace: boolean;
    kind?: 'image' | 'video' | 'pdf' | 'file';
    meta?: string;
  } | null>(null);

  const all = collectImages(items.map((m) => ({ src: m.image, where: `Menu · ${m.name}` })));
  const match = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase());
  const list = all.filter((m) => m.usedIn.some(match) || match(m.src));
  const uploads = cloud.items.filter((m) => (typeFilter === 'all' || m.type === typeFilter) && match(m.name));
  const online = cloud.status === 'ready';
  const counts = {
    image: cloud.items.filter((m) => m.type === 'image').length,
    video: cloud.items.filter((m) => m.type === 'video').length,
    pdf: cloud.items.filter((m) => m.type === 'pdf').length,
  };

  const startReplace = (src: string, usedIn: string[]) => {
    setReplaceTarget({ src, label: usedIn.slice(0, 2).join(', ') + (usedIn.length > 2 ? '…' : '') });
    replaceRef.current?.click();
  };

  /* Upload images, videos and PDFs to Cloudinary */
  const upload = async (files: FileList | File[] | null) => {
    const arr = Array.from(files ?? []);
    if (!arr.length) return;
    if (!online) {
      const noCloud = /Cloudinary is not set up/i.test(cloud.error);
      await alertDialog({
        title: noCloud ? 'Cloud uploads are not set up' : 'Media server is not running',
        message: noCloud ? cloud.error : 'Start it with “npm run api” in the project folder, then try again.',
        tone: 'warning',
      });
      return;
    }
    setBusy('Uploading 0%');
    try {
      const done = await uploadCloudMedia(arr, (pct) => setBusy(`Uploading ${pct}%`), (stage) => setBusy(stage));
      showToast(`${done.length} file${done.length === 1 ? '' : 's'} uploaded`, 'Saved to Cloudinary');
    } catch (e) {
      await alertDialog({ title: 'Upload failed', message: e instanceof Error ? e.message : '', tone: 'warning' });
    } finally {
      setBusy(null);
    }
  };

  /* Replace an image everywhere it is used (new photo goes to Cloudinary) */
  const replaceWith = async (file?: File) => {
    if (!file || !replaceTarget) return;
    const places = usageCount(replaceTarget.src);
    const ok = await confirmDialog({
      title: 'Replace this image?',
      message: `The new photo will be used in ${places} place${places === 1 ? '' : 's'} (${replaceTarget.label}) and shown on the website straight away.`,
      confirmLabel: 'Replace',
      icon: 'info',
    });
    if (!ok) return;
    setBusy('Uploading 0%');
    try {
      const { url, cloud: inCloud } = await uploadImageForSite(file, (pct) => setBusy(`Uploading ${pct}%`));
      const r = replaceImageEverywhere(replaceTarget.src, url);
      if (r.ok) showToast('Image replaced', `Updated in ${r.count} place${r.count === 1 ? '' : 's'}${inCloud ? ' · saved to Cloudinary' : ''}`);
      else showToast('Could not replace', r.error ?? '', 'error');
    } catch (e) {
      showToast('Could not replace', e instanceof Error ? e.message : '', 'error');
    } finally {
      setBusy(null);
      setReplaceTarget(null);
    }
  };

  /* ── Select mode (pick several images, remove in one go) ── */
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const lastPick = React.useRef<number | null>(null);
  const removable = new Map(all.map((m) => [m.src, canRemoveImage(m.src)]));
  const removableCount = all.filter((m) => removable.get(m.src)).length;
  const picked = all.filter((m) => selected.has(m.src)).map((m) => m.src);

  const stopSelecting = React.useCallback(() => {
    setSelecting(false);
    setSelected(new Set());
    lastPick.current = null;
  }, []);

  /** click = toggle one; shift-click = select (or clear) everything between */
  const pick = (idx: number, range: boolean) => {
    const src = list[idx]?.src;
    if (!src || !removable.get(src)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (range && lastPick.current !== null) {
        const on = !prev.has(src);
        const [a, b] = [Math.min(lastPick.current, idx), Math.max(lastPick.current, idx)];
        for (let i = a; i <= b; i++) {
          const s = list[i].src;
          if (removable.get(s)) (on ? next.add(s) : next.delete(s));
        }
      } else if (next.has(src)) next.delete(src);
      else next.add(src);
      return next;
    });
    lastPick.current = idx;
  };
  const selectAllShown = () => setSelected(new Set(list.filter((m) => removable.get(m.src)).map((m) => m.src)));

  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

  /** Undo toast after a removal */
  const toastRemoved = (r: ReturnType<typeof removeImagesEverywhere>) =>
    showToast(r.removed === 1 ? 'Image removed' : `${r.removed} images removed`, `Updated ${plural(r.places, 'place')} on the website`, 'ok', {
      label: 'Undo',
      onClick: () => {
        const u = r.undo();
        if (u.ok) showToast('Restored', `${plural(r.removed, 'image')} back on the website`);
        else showToast('Could not undo', u.error ?? '', 'error');
      },
    });

  /** Remove the selected images (one confirm, then Undo is available) */
  const removeSelected = async () => {
    if (!picked.length) return;
    let cards = 0, menuPhotos = 0, restored = 0;
    picked.forEach((s) => {
      const p = planRemoveImage(s);
      cards += p.cards.length;
      menuPhotos += p.menuItems.length;
      restored += p.restored.length;
    });
    const what = [
      cards ? `${plural(cards, 'card')} will be removed` : '',
      menuPhotos ? `${plural(menuPhotos, 'menu item')} will lose ${menuPhotos === 1 ? 'its' : 'their'} photo (items stay on the menu)` : '',
      restored ? `${plural(restored, 'place')} will go back to the original image` : '',
    ].filter(Boolean);
    const ok = await confirmDialog({
      title: `Remove ${plural(picked.length, 'image')} from the website?`,
      message: `${what.join('. ')}. You can undo this straight after.`,
      confirmLabel: `Remove ${picked.length}`,
      tone: 'danger',
    });
    if (!ok) return;
    const r = removeImagesEverywhere(picked);
    if (!r.ok) return showToast('Could not remove', r.error ?? '', 'error');
    stopSelecting();
    toastRemoved(r);
  };

  // keyboard: Esc = done, Ctrl/Cmd+A = select all shown, Delete = remove selected
  React.useEffect(() => {
    if (!selecting) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable="true"], .ad-confirm-wrap')) return;
      if (e.key === 'Escape') stopSelecting();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        selectAllShown();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeSelected();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /** Remove one image straight away (Undo in the toast) */
  const removeFromSite = async (src: string) => {
    if (!canRemoveImage(src)) {
      await alertDialog({
        title: 'This image can’t be removed',
        message: `It is required in: ${planRemoveImage(src).blocked.join(', ')}. Use Replace to change it instead.`,
        tone: 'warning',
      });
      return;
    }
    const r = removeImagesEverywhere([src]);
    if (!r.ok) return showToast('Could not remove', r.error ?? '', 'error');
    toastRemoved(r);
  };

  /* Permanently delete an upload from Cloudinary */
  const deleteUpload = async (m: CloudMedia) => {
    const used = usageCount(m.url);
    const ok = await confirmDialog({
      title: `Delete “${m.name}” permanently?`,
      message: used
        ? `It is used in ${used} place${used === 1 ? '' : 's'} on the website, which will show a broken image. It will be deleted from Cloudinary and cannot be undone.`
        : 'It will be deleted from Cloudinary and cannot be undone.',
      confirmLabel: 'Delete forever',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await deleteCloudMedia(m);
      showToast('Deleted from Cloudinary', m.name);
    } catch (e) {
      showToast('Could not delete', e instanceof Error ? e.message : '', 'error');
    }
  };

  const metaOf = (m: CloudMedia) =>
    [m.type === 'video' && m.duration ? `${Math.round(m.duration)}s` : '', m.width ? `${m.width} × ${m.height}` : '', formatBytes(m.bytes)]
      .filter(Boolean)
      .join(' · ');

  return (
    <div className={`ad-enter ${selecting ? 'pb-24' : ''}`}>
      <input ref={uploadRef} type="file" accept={MEDIA_ACCEPT} multiple className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      <input ref={replaceRef} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => { replaceWith(e.target.files?.[0]); e.target.value = ''; }} />

      <PageHeader
        title="Media"
        subtitle={`${all.length} images on the website · ${cloud.items.length} uploads on Cloudinary`}
        actions={
          <>
            <button
              className={`ad-btn ${selecting ? 'ad-btn-primary' : 'ad-btn-secondary'}`}
              onClick={() => (selecting ? stopSelecting() : setSelecting(true))}
              aria-pressed={selecting}
              disabled={!removableCount && !selecting}
            >
              <CheckSquare className="w-4 h-4" /> {selecting ? 'Done' : 'Select'}
            </button>
            <button className="ad-btn ad-btn-primary" onClick={() => uploadRef.current?.click()} disabled={!!busy || !online}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageUp className="w-4 h-4" />}
              {busy ?? 'Upload files'}
            </button>
          </>
        }
      />

      <div className="relative mb-6">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ad-muted" />
        <input className="ad-input" style={{ paddingLeft: 36 }} placeholder="Search media…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search media" />
      </div>

      {/* Your uploads (Cloudinary) */}
      <section className="mb-8">
        <div className="flex items-center justify-between gap-3 mb-3 px-0.5 flex-wrap">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] ad-muted flex items-center gap-2">
            Your uploads · {cloud.items.length}
            <span className={`ad-badge ${online ? 'ad-badge-green' : cloud.status === 'offline' ? 'ad-badge-red' : 'ad-badge-neutral'}`} style={{ textTransform: 'none', letterSpacing: 0 }}>
              <span className="ad-dot" /> {online ? 'Cloudinary connected' : cloud.status === 'offline' ? 'Media server offline' : 'Connecting…'}
            </span>
          </h2>
          <div className="flex gap-1.5">
            {(['all', 'image', 'video', 'pdf'] as const).map((t) => (
              <button key={t} className={`ad-faq-filter ${typeFilter === t ? 'is-active' : ''}`} style={{ height: 32 }} onClick={() => setTypeFilter(t)}>
                {t === 'all' ? 'All' : t === 'image' ? 'Images' : t === 'video' ? 'Videos' : 'PDFs'}
                <span className="ad-faq-filter-count">{t === 'all' ? cloud.items.length : counts[t]}</span>
              </button>
            ))}
          </div>
        </div>

        {cloud.status === 'offline' ? (
          <div className="ad-dropbar" style={{ cursor: 'default', borderStyle: 'solid' }}>
            <span className="ad-dropbar-icon" style={{ background: 'var(--ad-red)' }}>
              <AlertTriangle className="w-5 h-5" />
            </span>
            <span className="flex-1 min-w-0">
              {/Cloudinary is not set up/i.test(cloud.error) ? (
                <>
                  <span className="block text-[14.5px] font-bold">Cloud uploads are not set up</span>
                  <span className="block text-[12.5px] ad-muted mt-0.5">{cloud.error} The images below still work.</span>
                </>
              ) : (
                <>
                  <span className="block text-[14.5px] font-bold">Media server is not running</span>
                  <span className="block text-[12.5px] ad-muted mt-0.5">Start it with “npm run api” in the project folder. {cloud.error}</span>
                </>
              )}
            </span>
            <button className="ad-btn ad-btn-secondary ad-btn-sm shrink-0" onClick={() => cloud.refresh()}>
              Try again
            </button>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            className={`ad-dropbar ${over ? 'is-over' : ''}`}
            onClick={() => !busy && uploadRef.current?.click()}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), uploadRef.current?.click())}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
            aria-label="Upload files"
          >
            <span className="ad-dropbar-icon">
              {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageUp className="w-5 h-5" strokeWidth={2.4} />}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14.5px] font-bold">{busy ?? (over ? 'Drop to upload' : 'Drop images, videos or PDFs here')}</span>
              <span className="block text-[12.5px] ad-muted mt-0.5">
                Photos of any size (big ones are optimised automatically) · videos up to {Math.round(cloud.limits.videoBytes / 1048576)} MB · PDFs up to {Math.round(cloud.limits.imageBytes / 1048576)} MB · saved to Cloudinary
              </span>
            </span>
            <span className="ad-btn ad-btn-secondary ad-btn-sm shrink-0">Browse</span>
          </div>
        )}

        {uploads.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4 mt-4">
            {uploads.map((m) => (
              <figure key={m.id} className="ad-card overflow-hidden relative group" style={{ padding: 0 }}>
                <div className="aspect-square overflow-hidden ad-checker relative" style={{ borderRadius: '22px 22px 0 0' }}>
                  <img src={thumbUrl(m)} alt={m.name} className="w-full h-full object-cover" loading="lazy" />
                  {m.type !== 'image' && (
                    <span className="ad-media-kind">
                      {m.type === 'video' ? <Play className="w-3.5 h-3.5" fill="currentColor" /> : <FileText className="w-3.5 h-3.5" />}
                      {m.type === 'video' ? 'Video' : 'PDF'}
                    </span>
                  )}
                </div>
                <figcaption className="p-3">
                  <div className="text-[12.5px] font-semibold truncate" title={m.name}>{m.name}</div>
                  <div className="text-[11.5px] ad-muted mt-0.5 flex items-center gap-1.5 truncate">
                    {metaOf(m)}
                    {m.type === 'image' && usageCount(m.url) > 0 && <Badge tone="green">In use</Badge>}
                  </div>
                </figcaption>
                <ImageCardActions
                  src={m.url}
                  onDetails={() =>
                    setDetails({
                      src: m.url,
                      title: m.name,
                      usedIn: all.find((x) => x.src === m.url)?.usedIn ?? [],
                      canReplace: false,
                      kind: m.type,
                      meta: metaOf(m),
                    })
                  }
                />
                <button type="button" className="ad-card-del" onClick={() => deleteUpload(m)} aria-label={`Delete ${m.name}`} title="Delete permanently">
                  <Trash2 className="w-4 h-4" />
                </button>
              </figure>
            ))}
          </div>
        )}
      </section>

      {details && (
        <ImageDetails
          src={details.src}
          title={details.title}
          usedIn={details.usedIn}
          kind={details.kind}
          meta={details.meta}
          onClose={() => setDetails(null)}
          onReplace={
            details.canReplace
              ? () => {
                  const d = details;
                  setDetails(null);
                  startReplace(d.src, d.usedIn);
                }
              : undefined
          }
        />
      )}

      {/* On the website */}
      <div className="flex items-center justify-between gap-3 mb-3 px-0.5">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">On the website · {all.length}</h2>
        {selecting && (
          <span className="text-[12.5px] ad-muted font-semibold">Click images to select · Shift-click for a range</span>
        )}
      </div>
      {list.length === 0 ? (
        <Card>
          <EmptyState icon={Search} title="No images found" body="Try another search term." />
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4">
          {list.map((m, idx) => {
            const can = !!removable.get(m.src);
            const on = selected.has(m.src);
            const name = m.usedIn[0] ?? 'image';
            return (
            <figure
              key={m.src.slice(0, 120) + m.usedIn[0]}
              className={`ad-card overflow-hidden relative group ${selecting ? `ad-media-sel ${on ? 'is-selected' : ''} ${can ? '' : 'is-locked'}` : ''}`}
              style={{ padding: 0 }}
              {...(selecting
                ? {
                    role: 'checkbox',
                    'aria-checked': on,
                    'aria-disabled': !can,
                    'aria-label': can ? `Select ${name}` : `${name} (required, can’t be removed)`,
                    tabIndex: 0,
                    title: can ? undefined : 'Required on the website. Use Replace to change it.',
                    onClick: (e: React.MouseEvent) => pick(idx, e.shiftKey),
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        pick(idx, e.shiftKey);
                      }
                    },
                  }
                : {})}
            >
              <div className="aspect-square overflow-hidden ad-checker relative" style={{ borderRadius: '22px 22px 0 0' }}>
                <img src={m.src} alt="" className="w-full h-full object-cover" loading="lazy" draggable={false} />
                {!selecting && (
                  <button type="button" className="ad-media-replace" onClick={() => startReplace(m.src, m.usedIn)} disabled={!!busy}>
                    <ImageUp className="w-4 h-4" /> Replace
                  </button>
                )}
              </div>
              {selecting ? (
                can ? (
                  <span className="ad-sel-check" aria-hidden="true">
                    {on && <Check className="w-4 h-4" strokeWidth={3.2} />}
                  </span>
                ) : (
                  <span className="ad-media-lock" aria-hidden="true">
                    <Lock className="w-3 h-3" /> Required
                  </span>
                )
              ) : (
                <>
                  <ImageCardActions
                    src={m.src}
                    onDetails={() => setDetails({ src: m.src, title: m.usedIn[0] ?? 'Image', usedIn: m.usedIn, canReplace: true })}
                  />
                  <button
                    type="button"
                    className="ad-card-del"
                    onClick={() => removeFromSite(m.src)}
                    aria-label={`Remove ${name} from the website`}
                    title={can ? 'Remove from website' : 'Required, use Replace instead'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
              <figcaption className="p-3">
                <div className="text-[12.5px] font-semibold truncate" title={m.usedIn.join(', ')}>{m.usedIn[0]}</div>
                <div className="text-[11.5px] ad-muted truncate mt-0.5 flex items-center gap-1.5">
                  {m.src.startsWith('data:') ? <Badge tone="primary">Uploaded</Badge> : m.usedIn.length > 1 ? `+${m.usedIn.length - 1} more places` : m.src.split('/').pop()}
                </div>
              </figcaption>
            </figure>
            );
          })}
        </div>
      )}

      {selecting && (
        <AdminPortal>
          <div className="ad-sel-bar" role="toolbar" aria-label="Selected images">
            <span className="text-[14px] font-bold tabular-nums whitespace-nowrap">
              {picked.length} of {removableCount} selected
            </span>
            <span className="ad-tb-sep" />
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={selectAllShown}>
              Select all{q ? ' shown' : ''}
            </button>
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => setSelected(new Set())} disabled={!picked.length}>
              Clear
            </button>
            <span className="flex-1" />
            <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={stopSelecting}>
              Done
            </button>
            <button className="ad-btn ad-btn-sm" style={{ background: 'var(--ad-red)', color: '#fff' }} onClick={removeSelected} disabled={!picked.length}>
              <Trash2 className="w-3.5 h-3.5" /> Remove{picked.length ? ` ${picked.length}` : ''}
            </button>
          </div>
        </AdminPortal>
      )}
    </div>
  );
};

/* ───────────── Contact (live form → Business Details) ───────────── */
export const ContactManager: React.FC = () => {
  const saved = useSection<Record<string, string>>('business');
  const [draft, setDraft] = useState<Record<string, string>>(saved);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const { open, editor } = useEditor();
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const rows: { key: string; label: string; icon: typeof Phone; tile: TileColor; multiline?: boolean; hint?: string }[] = [
    { key: 'phone', label: 'Phone number', icon: Phone, tile: 'green', hint: 'With country code. Used for calls and WhatsApp.' },
    { key: 'phoneDisplay', label: 'Phone as shown', icon: Phone, tile: 'green' },
    { key: 'email', label: 'Email', icon: Mail, tile: 'teal' },
    { key: 'location', label: 'Address', icon: MapPin, tile: 'burgundy', multiline: true },
    { key: 'hours', label: 'Opening hours', icon: Clock, tile: 'amber', hint: 'Like “Daily: 12:00 PM – 02:00 AM” so Google can read it.' },
    { key: 'deliveryHours', label: 'Delivery hours', icon: Truck, tile: 'orange' },
  ];

  const save = () => {
    const r = saveSection('business', draft);
    setStatus(r.ok ? { tone: 'ok', text: 'Saved. Updated on Contact, footer, mobile menu and WhatsApp.' } : { tone: 'error', text: r.error });
  };

  return (
    <div className="ad-enter">
      <PageHeader
        title="Contact & Location"
        subtitle="Business details used across the website: Contact page, footer, mobile menu, WhatsApp button and Google."
        actions={
          <a href="/contact" target="_blank" rel="noopener noreferrer" className="ad-btn ad-btn-secondary">
            <ExternalLink className="w-4 h-4" /> View Contact page
          </a>
        }
      />
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <Card className="xl:col-span-7">
          <CardHeader title="Business details" action={<EditedBadge id="business" />} />
          <div className="space-y-4">
            {rows.map((r) => (
              <div key={r.key} className="flex items-start gap-3.5">
                <IconTile icon={r.icon} color={r.tile} size={32} />
                <label className="flex-1 min-w-0 block">
                  <span className="ad-label">{r.label}</span>
                  {r.multiline ? (
                    <textarea className="ad-input" rows={2} value={draft[r.key] ?? ''} onChange={(e) => { setStatus(null); setDraft((d) => ({ ...d, [r.key]: e.target.value })); }} />
                  ) : (
                    <input className="ad-input" value={draft[r.key] ?? ''} onChange={(e) => { setStatus(null); setDraft((d) => ({ ...d, [r.key]: e.target.value })); }} />
                  )}
                  {r.hint && <span className="block text-[12px] ad-muted mt-1.5">{r.hint}</span>}
                </label>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 mt-6">
            {status ? (
              <span className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: status.tone === 'ok' ? 'var(--ad-green)' : 'var(--ad-red)' }} role="status">
                {status.tone === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {status.text}
              </span>
            ) : (
              <span className="text-[12.5px] ad-muted">{dirty ? 'Unsaved changes' : 'Saved in this browser'}</span>
            )}
            <div className="flex gap-2 shrink-0">
              <button className="ad-btn ad-btn-secondary" disabled={!dirty} onClick={() => { setStatus(null); setDraft(saved); }}>
                Discard
              </button>
              <button className="ad-btn ad-btn-primary" disabled={!dirty} onClick={save}>
                Save
              </button>
            </div>
          </div>
        </Card>
        <Card className="xl:col-span-5">
          <CardHeader title="Contact page sections" subtitle="Headings, labels, map card and form" />
          <div className="ad-group">
            {[
              ['contact.header', 'Page header'],
              ['contact.cards', 'Contact card labels'],
              ['contact.map', 'Map card'],
              ['contact.form', 'Contact form'],
              ['whatsapp', 'Floating WhatsApp'],
            ].map(([id, label]) => (
              <button key={id} className="ad-group-row w-full flex items-center gap-3 text-left" onClick={() => open(id)}>
                <span className="flex-1 text-[14px] font-semibold">{label}</span>
                <EditedBadge id={id} />
                <PencilLine className="w-4 h-4 ad-muted" />
              </button>
            ))}
          </div>
        </Card>
      </div>
      {editor}
    </div>
  );
};
