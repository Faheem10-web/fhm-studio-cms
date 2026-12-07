import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  ExternalLink,
  ImageUp,
  RotateCcw,
  Plus,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Type,
  MousePointerClick,
  Image as ImageIcon,
  Link2,
  Eye,
  ListOrdered,
  PencilLine,
  AlignLeft,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { getSchema, type Field, type ListField, type ListItem, type SectionValues } from '../../cms/schema';
import { getSection, saveSection, resetSection, hasEdits } from '../../cms/store';
import { IMAGE_ACCEPT } from '../../cms/image';
import { uploadImageForSite } from '../../cms/cloudMedia';
import { ImageUrlInput } from './ImageUrlInput';
import { AdminPortal } from './AdminPortal';
import { LibraryPicker } from './LibraryPicker';
import { IconTile } from './ui';
import type { TileColor } from '../nav';
import { confirmDialog } from './ConfirmDialog';
import { showToast } from './Toast';

/* ───────────────── Look-up helpers ───────────────── */


const groupStyle = (name: string): { icon: LucideIcon; tile: TileColor } => {
  const n = name.toLowerCase();
  if (/button|link|cta/.test(n)) return { icon: MousePointerClick, tile: 'orange' };
  if (/photo|image|logo|illustration/.test(n)) return { icon: ImageIcon, tile: 'teal' };
  if (/visib/.test(n)) return { icon: Eye, tile: 'green' };
  if (/heading|brand|content|message/.test(n)) return { icon: Type, tile: 'burgundy' };
  if (/column|label|step|form|summary|card|confirmation|empty|after/.test(n)) return { icon: AlignLeft, tile: 'wine' };
  return { icon: PencilLine, tile: 'graphite' };
};

const typeIcon: Record<Field['type'], LucideIcon> = {
  text: Type,
  textarea: AlignLeft,
  image: ImageIcon,
  link: Link2,
  toggle: Eye,
};

/* ───────────────── Field controls ───────────────── */

const ImageInput: React.FC<{ value: string; original?: string; onChange: (v: string) => void }> = ({ value, original, onChange }) => {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [picking, setPicking] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const up = await uploadImageForSite(file);
      onChange(up.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not use this image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <input
        ref={ref}
        type="file"
        accept={IMAGE_ACCEPT}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className="ad-img-frame group w-full"
        style={{ outline: over ? '2px solid var(--ad-primary)' : undefined }}
        aria-label="Replace image"
      >
        {value ? (
          <img src={value} alt="" className="w-full h-full object-contain" />
        ) : (
          <span className="flex flex-col items-center gap-2 ad-muted">
            <ImageUp className="w-7 h-7" />
            <span className="text-[13px] font-semibold">Add an image</span>
          </span>
        )}
        <span className="ad-img-hover">
          {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageUp className="w-5 h-5" />}
          {busy ? 'Preparing…' : 'Replace image'}
        </span>
      </button>
      <div className="flex items-center justify-between gap-3 mt-2.5">
        <span className="text-[12px] ad-muted">Click or drop a photo</span>
        <span className="flex items-center gap-3 shrink-0">
          <button type="button" className="text-[12.5px] font-bold ad-primary-text hover:underline" onClick={() => setUrlOpen((v) => !v)}>
            Image URL
          </button>
          <button type="button" className="text-[12.5px] font-bold ad-primary-text hover:underline" onClick={() => setPicking(true)}>
            Choose from library
          </button>
          {original !== undefined && value !== original && (
            <button type="button" className="text-[12.5px] font-bold ad-muted hover:underline" onClick={() => onChange(original)}>
              Use original
            </button>
          )}
        </span>
      </div>
      {urlOpen && <ImageUrlInput onUse={onChange} onClose={() => setUrlOpen(false)} />}
      {error && (
        <div className="text-[12.5px] font-semibold mt-2" style={{ color: 'var(--ad-red)' }}>
          {error}
        </div>
      )}
      {picking && (
        <LibraryPicker
          current={value}
          onPick={(src) => {
            onChange(src);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
};

const FieldControl: React.FC<{
  field: Field;
  value: string | boolean;
  original?: string | boolean;
  onChange: (v: string | boolean) => void;
}> = ({ field, value, original, onChange }) => {
  const Icon = typeIcon[field.type];
  if (field.type === 'toggle') {
    return (
      <div className="ad-group-row flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Icon className="w-4 h-4 ad-muted" />
          <span className="text-[14.5px] font-semibold">{field.label}</span>
        </div>
        <button type="button" role="switch" aria-checked={!!value} aria-label={field.label} className="ad-switch" onClick={() => onChange(!value)} />
      </div>
    );
  }
  const str = String(value ?? '');
  const changed = original !== undefined && str !== String(original ?? '');
  return (
    <div className="ad-group-row">
      <div className="flex items-center justify-between gap-3 mb-2">
        <label className="flex items-center gap-2 text-[13.5px] font-bold">
          <Icon className="w-4 h-4 ad-muted" />
          {field.label}
          {changed && <span className="ad-dot" style={{ color: 'var(--ad-yellow)' }} title="Changed" />}
        </label>
        {(field.type === 'text' || field.type === 'textarea') && (
          <span className="text-[11.5px] ad-muted tabular-nums">{str.length}</span>
        )}
      </div>
      {field.type === 'image' ? (
        <ImageInput value={str} original={original as string | undefined} onChange={onChange} />
      ) : field.type === 'textarea' ? (
        <textarea className="ad-field" rows={3} style={{ resize: 'vertical' }} value={str} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === 'link' ? (
        <>
          <div className="ad-input-prefix">
            <span>
              <Link2 className="w-3.5 h-3.5" />
            </span>
            <input className="font-mono" style={{ fontSize: 13.5 }} placeholder="/menu or https://…" value={str} onChange={(e) => onChange(e.target.value)} />
          </div>
        </>
      ) : (
        <input className="ad-field" value={str} onChange={(e) => onChange(e.target.value)} />
      )}
      {field.hint && <p className="text-[12px] ad-muted mt-2 leading-relaxed">{field.hint}</p>}
    </div>
  );
};

/* ───────────────── List editor ───────────────── */

const ListEditor: React.FC<{ list: ListField; items: ListItem[]; onChange: (items: ListItem[]) => void }> = ({ list, items, onChange }) => {
  const [open, setOpen] = useState<number | null>(null);
  const max = list.max ?? 50;
  const min = list.min ?? 0;
  const imageKey = list.fields.find((f) => f.type === 'image')?.key;

  const update = (i: number, key: string, v: string) => onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(j);
  };
  const duplicate = (i: number) => {
    if (items.length >= max) return;
    const next = [...items];
    next.splice(i + 1, 0, { ...items[i], id: `item-${Date.now()}` });
    onChange(next);
    setOpen(i + 1);
  };
  const remove = async (i: number) => {
    if (items.length <= min) return;
    const ok = await confirmDialog({
      title: `Remove “${items[i][list.titleKey] || list.itemLabel}”?`,
      message: 'It disappears from the website when you save.',
      confirmLabel: 'Remove',
      tone: 'danger',
    });
    if (!ok) return;
    onChange(items.filter((_, idx) => idx !== i));
    setOpen(null);
  };
  const add = () => {
    if (items.length >= max) return;
    const blank: ListItem = { id: `item-${Date.now()}` };
    list.fields.forEach((f) => (blank[f.key] = ''));
    blank[list.titleKey] = `New ${list.itemLabel.toLowerCase()}`;
    onChange([...items, blank]);
    setOpen(items.length);
  };

  return (
    <div className="space-y-2.5">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.id || i} className={`ad-list-card ${isOpen ? 'is-open' : ''}`}>
            <div className="flex items-center gap-3 p-2.5 pl-3">
              <button type="button" className="flex-1 min-w-0 flex items-center gap-3 text-left" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                {imageKey ? (
                  <span className="r-md overflow-hidden shrink-0 ad-checker" style={{ width: 48, height: 48 }}>
                    {it[imageKey] && <img src={it[imageKey]} alt="" className="w-full h-full object-contain" />}
                  </span>
                ) : (
                  <span className="ad-list-num">{i + 1}</span>
                )}
                <span className="min-w-0">
                  <span className="block text-[14px] font-bold truncate">{it[list.titleKey] || `${list.itemLabel} ${i + 1}`}</span>
                  <span className="block text-[12px] ad-muted">{isOpen ? 'Editing' : `${list.itemLabel} ${i + 1} · tap to edit`}</span>
                </span>
              </button>
              <div className="flex items-center gap-0.5 shrink-0">
                <button type="button" className="ad-icon-btn" style={{ width: 30, height: 30 }} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button type="button" className="ad-icon-btn" style={{ width: 30, height: 30 }} onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down">
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button type="button" className="ad-icon-btn" style={{ width: 30, height: 30 }} onClick={() => duplicate(i)} disabled={items.length >= max} aria-label="Duplicate">
                  <Copy className="w-4 h-4" />
                </button>
                <button type="button" className="ad-icon-btn" style={{ width: 30, height: 30, color: 'var(--ad-red)' }} onClick={() => remove(i)} disabled={items.length <= min} aria-label="Remove">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            {isOpen && (
              <div className="ad-group mx-2.5 mb-2.5 ad-enter">
                {list.fields.map((f) => (
                  <FieldControl key={f.key} field={f} value={it[f.key] ?? ''} onChange={(v) => update(i, f.key, String(v))} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      <button type="button" className="ad-add-row" onClick={add} disabled={items.length >= max}>
        <Plus className="w-4 h-4" /> Add {list.itemLabel.toLowerCase()}
      </button>
    </div>
  );
};

/* ───────────────── Drawer ───────────────── */

const GroupCard: React.FC<{ id: string; title: string; count: number; children: React.ReactNode }> = ({ id, title, count, children }) => {
  const g = groupStyle(title);
  return (
    <section id={id} className="ad-editor-group scroll-mt-4">
      <header className="flex items-center gap-3 mb-3 px-1">
        <IconTile icon={g.icon} color={g.tile} size={28} />
        <h4 className="text-[15px] font-extrabold tracking-[-0.01em] flex-1">{title}</h4>
        <span className="text-[12px] ad-muted font-semibold">{count}</span>
      </header>
      {children}
    </section>
  );
};

export const SectionEditor: React.FC<{ sectionId: string; onClose: () => void }> = ({ sectionId, onClose }) => {
  const schema = getSchema(sectionId)!;
  const [saved, setSaved] = useState<SectionValues>(() => getSection(sectionId));
  const [draft, setDraft] = useState<SectionValues>(saved);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const edited = hasEdits(sectionId);

  const groups = useMemo(() => {
    const map = new Map<string, Field[]>();
    schema.fields.forEach((f) => {
      const g = f.group ?? 'Content';
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(f);
    });
    return Array.from(map);
  }, [schema]);

  const jumps = [...groups.map(([g]) => g), ...(schema.lists ?? []).map((l) => l.label)];
  const anchor = (name: string) => `sec-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const close = async () => {
    if (
      dirty &&
      !(await confirmDialog({
        title: 'Discard your changes?',
        message: 'You have unsaved changes in this section.',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep editing',
        tone: 'danger',
        icon: 'warning',
      }))
    )
      return;
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (dirty) save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const set = (key: string, v: SectionValues[string]) => {
    setStatus(null);
    setDraft((d) => ({ ...d, [key]: v }));
  };

  const save = () => {
    const r = saveSection(sectionId, draft);
    if (r.ok) {
      setSaved(draft);
      showToast('Saved', `${schema.name} is live on the website`);
      onClose();
    } else setStatus({ tone: 'error', text: r.error });
  };

  const reset = async () => {
    const ok = await confirmDialog({
      title: `Reset “${schema.name}”?`,
      message: 'This brings back the original website content for this section.',
      confirmLabel: 'Reset',
      icon: 'reset',
    });
    if (!ok) return;
    const r = resetSection(sectionId);
    if (r.ok) {
      const fresh = getSection(sectionId);
      setSaved(fresh);
      setDraft(fresh);
      setStatus({ tone: 'ok', text: 'Restored the original content.' });
    } else setStatus({ tone: 'error', text: r.error });
  };

  return (
    <AdminPortal>
      <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Edit ${schema.name}`}>
        <div className="ad-overlay absolute inset-0 ad-fade-in" onClick={close} />
        <aside className="ad-editor-panel relative h-full w-full sm:w-[640px] flex flex-col">
          {/* Brand header */}
          <div className="ad-editor-hero shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="ad-editor-badge">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-semibold truncate leading-tight" style={{ color: 'rgba(255,241,220,0.75)' }}>
                  {schema.where}
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[17px] font-extrabold tracking-[-0.02em] truncate leading-tight">{schema.name}</h3>
                  {edited && <span className="ad-editor-pill">Edited</span>}
                  {dirty && <span className="ad-editor-pill is-warn">Unsaved</span>}
                </div>
              </div>
              <a href={schema.previewPath} target="_blank" rel="noopener noreferrer" className="ad-editor-ghost-btn">
                <ExternalLink className="w-3.5 h-3.5" /> View
              </a>
              <button className="ad-editor-ghost-btn" style={{ width: 30, padding: 0 }} onClick={close} aria-label="Close editor">
                <X className="w-[18px] h-[18px]" />
              </button>
            </div>
            {jumps.length > 1 && (
              <div className="flex gap-1.5 mt-2.5 overflow-x-auto no-scrollbar">
                {jumps.map((j) => (
                  <button
                    key={j}
                    type="button"
                    className="ad-editor-chip"
                    onClick={() => document.getElementById(anchor(j))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  >
                    {j}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Body */}
          <div ref={bodyRef} className="flex-1 overflow-y-auto ad-scroll px-5 sm:px-6 py-6 space-y-7">
            {groups.map(([g, fields]) => (
              <GroupCard key={g} id={anchor(g)} title={g} count={fields.length}>
                <div className="ad-group">
                  {fields.map((f) => (
                    <FieldControl
                      key={f.key}
                      field={f}
                      value={draft[f.key] as string | boolean}
                      original={schema.defaults[f.key] as string | boolean}
                      onChange={(v) => set(f.key, v)}
                    />
                  ))}
                </div>
              </GroupCard>
            ))}
            {schema.lists?.map((l) => {
              const items = (draft[l.key] as ListItem[]) ?? [];
              return (
                <section key={l.key} id={anchor(l.label)} className="scroll-mt-4">
                  <header className="flex items-center gap-3 mb-3 px-1">
                    <IconTile icon={ListOrdered} color="amber" size={28} />
                    <h4 className="text-[15px] font-extrabold tracking-[-0.01em] flex-1">{l.label}</h4>
                    <span className="text-[12px] ad-muted font-semibold">{items.length}</span>
                  </header>
                  <ListEditor list={l} items={items} onChange={(next) => set(l.key, next)} />
                </section>
              );
            })}
          </div>

          {/* Save bar */}
          <div className="ad-editor-footer shrink-0">
            <div className="flex items-center gap-2">
              <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={reset} disabled={!edited} title="Back to the original website content">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <div className="flex-1 min-w-0 px-1">
                {status && (
                  <span
                    className="flex items-center gap-1.5 text-[12.5px] font-semibold truncate"
                    style={{ color: status.tone === 'ok' ? 'var(--ad-green)' : 'var(--ad-red)' }}
                    role="status"
                    title={status.text}
                  >
                    {status.tone === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{status.tone === 'ok' ? 'Saved' : status.text}</span>
                  </span>
                )}
              </div>
              <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={() => setDraft(saved)} disabled={!dirty}>
                Discard
              </button>
              <button
                className="ad-btn ad-btn-primary ad-save-btn"
                onClick={save}
                disabled={!dirty}
                title="Saved in this browser and shown on the website straight away (Ctrl+S)"
              >
                <CheckCircle2 className="w-4 h-4" /> Save & publish
              </button>
            </div>
          </div>
        </aside>
      </div>
    </AdminPortal>
  );
};
