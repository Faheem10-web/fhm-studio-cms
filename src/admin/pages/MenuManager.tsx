import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Plus, LayoutGrid, List, X, Star, Flame, ImageIcon, UtensilsCrossed, Trash2, Tags, CheckSquare, Check, CheckCircle2, AlertTriangle, Loader2, Link2, Images, ArrowRight } from 'lucide-react';
import { useMenuItems, useCategories, saveMenuItems, toSlug } from '../../cms/menuData';
import { IMAGE_ACCEPT } from '../../cms/image';
import { uploadImageForSite } from '../../cms/cloudMedia';
import { getSection, saveSection, type SaveResult } from '../../cms/store';
import type { ListItem } from '../../cms/schema';
import type { MenuItem } from '../../types/menu';
import { formatPrice } from '../../utils/formatPrice';
import { PageHeader, Badge, Card, Field, EmptyState } from '../components/ui';
import { AdminPortal } from '../components/AdminPortal';
import { ImageUrlInput } from '../components/ImageUrlInput';
import { LibraryPicker } from '../components/LibraryPicker';
import { SectionEditor } from '../components/SectionEditor';
import { AdSelect } from '../components/AdSelect';
import { confirmDialog, alertDialog } from '../components/ConfirmDialog';
import { showToast } from '../components/Toast';

type Cat = { id: string; name: string; image?: string };
const categoryNameIn = (cats: Cat[], id: string) => cats.find((c) => c.id === id)?.name ?? id;

const ItemEditor: React.FC<{
  item: MenuItem;
  isNew: boolean;
  cats: Cat[];
  onSave: (next: MenuItem, originalId: string | null) => SaveResult;
  onDelete: (id: string) => SaveResult;
  onClose: () => void;
}> = ({ item, isNew, cats, onSave, onDelete, onClose }) => {
  const [draft, setDraft] = useState(item);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  useEffect(() => setDraft(item), [item]);
  const set = <K extends keyof MenuItem>(k: K, v: MenuItem[K]) => {
    setStatus(null);
    setDraft((d) => ({ ...d, [k]: v }));
  };
  const dirty = isNew || JSON.stringify(draft) !== JSON.stringify(item);

  const save = () => {
    if (!draft.name.trim()) return setStatus({ tone: 'error', text: 'Give the item a name.' });
    if (!(draft.price >= 0)) return setStatus({ tone: 'error', text: 'Price must be 0 or more.' });
    const r = onSave(draft, isNew ? null : item.id);
    if (r.ok) {
      showToast(isNew ? 'Added to the menu' : 'Saved', `${draft.name.trim()} is live on the website`);
      onClose();
    } else setStatus({ tone: 'error', text: r.error });
  };
  const remove = async () => {
    const ok = await confirmDialog({
      title: `Delete “${item.name}”?`,
      message: 'It will be removed from the menu on the website.',
      confirmLabel: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    const r = onDelete(item.id);
    if (!r.ok) setStatus({ tone: 'error', text: r.error });
  };
  const [urlOpen, setUrlOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const pickImage = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    try {
      const up = await uploadImageForSite(file);
      set('image', up.url);
    } catch (e) {
      setStatus({ tone: 'error', text: e instanceof Error ? e.message : 'Could not use this image.' });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <AdminPortal>
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Edit ${item.name}`}>
      <div className="ad-overlay absolute inset-0" onClick={onClose} />
      <aside
        className="relative h-full w-full sm:w-[520px] flex flex-col ad-enter"
        style={{ background: 'var(--ad-surface)', borderLeft: '1px solid var(--ad-border)' }}
      >
        <div className="flex items-center justify-between h-16 px-5 border-b shrink-0" style={{ borderColor: 'var(--ad-border)' }}>
          <div className="min-w-0">
            <div className="ad-eyebrow">{isNew ? 'New menu item' : 'Menu item'}</div>
            <div className="text-[15px] font-bold truncate">{draft.name || 'Untitled'}</div>
          </div>
          <button className="ad-icon-btn" onClick={onClose} aria-label="Close editor">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto ad-scroll p-5 space-y-5">
          <input ref={fileRef} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => { pickImage(e.target.files?.[0]); e.target.value = ''; }} />

          {/* Image */}
          <div>
            <span className="ad-label">Product image</span>
            <div className="ad-card-flat p-3 flex items-center gap-4">
              {draft.image ? (
                <img src={draft.image} alt={draft.name} className="ad-thumb r-md w-24 h-24 shrink-0" />
              ) : (
                <button type="button" className="ad-thumb r-md w-24 h-24 shrink-0 flex items-center justify-center hover:opacity-80" onClick={() => setLibraryOpen(true)} aria-label="Choose from media library" title="Choose from media library"><ImageIcon className="w-6 h-6 ad-muted" /></button>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] ad-muted truncate">{draft.image ? (draft.image.startsWith('data:') ? 'New photo (not saved yet)' : draft.image.split('/').pop()) : 'No photo yet'}</div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={() => setLibraryOpen(true)} disabled={busy}>
                    <Images className="w-3.5 h-3.5" />
                    Media library
                  </button>
                  <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={() => fileRef.current?.click()} disabled={busy}>
                    {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
                    {busy ? 'Preparing…' : draft.image ? 'Replace photo' : 'Upload photo'}
                  </button>
                  {!urlOpen && (
                    <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={() => setUrlOpen(true)} disabled={busy}>
                      <Link2 className="w-3.5 h-3.5" />
                      Image URL
                    </button>
                  )}
                  {!isNew && draft.image !== item.image && (
                    <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => set('image', item.image)}>
                      Undo photo
                    </button>
                  )}
                </div>
              </div>
            </div>
            {urlOpen && <ImageUrlInput onUse={(u) => set('image', u)} onClose={() => setUrlOpen(false)} />}
            {libraryOpen && (
              <LibraryPicker
                current={draft.image}
                onPick={(src) => {
                  set('image', src);
                  setLibraryOpen(false);
                }}
                onClose={() => setLibraryOpen(false)}
              />
            )}
          </div>

          <Field label="Name">
            <input className="ad-input" value={draft.name} onChange={(e) => set('name', e.target.value)} />
          </Field>

          <Field label="Description" hint={`${draft.description.length} characters`}>
            <textarea
              className="ad-input"
              rows={4}
              value={draft.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹)">
              <input
                className="ad-input"
                type="number"
                min={0}
                value={draft.price}
                onChange={(e) => set('price', Number(e.target.value))}
              />
            </Field>
            <Field label="Category">
              <AdSelect
                value={draft.category}
                onChange={(v) => set('category', v)}
                ariaLabel="Category"
                placeholder="Choose a category"
                options={cats.map((c) => ({ value: c.id, label: c.name, image: c.image ?? '' }))}
              />
            </Field>
            <Field label="Badge">
              <input
                className="ad-input"
                value={draft.badge ?? ''}
                placeholder="e.g. Bestseller"
                onChange={(e) => set('badge', e.target.value || undefined)}
              />
            </Field>
            <Field label="Calories">
              <input
                className="ad-input"
                value={draft.calories ?? ''}
                placeholder="e.g. 680 kcal"
                onChange={(e) => set('calories', e.target.value || undefined)}
              />
            </Field>
          </div>

          <div className="ad-card-flat divide-y" style={{ borderColor: 'var(--ad-border)' }}>
            {(
              [
                ['available', 'Available to order', 'Hidden from the menu when off'],
                ['isFeatured', 'Featured on home page', 'Appears in Featured Burgers'],
                ['isSignature', 'Signature item', 'Appears in Signature Burgers'],
              ] as const
            ).map(([key, label, hint]) => (
              <label key={key} className="flex items-center justify-between gap-4 p-3.5 cursor-pointer" style={{ borderColor: 'var(--ad-border)' }}>
                <span>
                  <span className="block text-[13.5px] font-semibold">{label}</span>
                  <span className="block text-[12px] ad-muted">{hint}</span>
                </span>
                <input
                  type="checkbox"
                  className="w-5 h-5 shrink-0"
                  style={{ accentColor: 'var(--ad-primary)' }}
                  checked={!!draft[key]}
                  onChange={(e) => set(key, e.target.checked)}
                />
              </label>
            ))}
          </div>

          {draft.availableAddons && draft.availableAddons.length > 0 && (
            <div>
              <span className="ad-label">Add-ons ({draft.availableAddons.length})</span>
              <div className="flex flex-wrap gap-2">
                {draft.availableAddons.map((a) => (
                  <Badge key={a.id}>
                    {a.name} · +{formatPrice(a.price)}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky actions */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-t" style={{ borderColor: 'var(--ad-border)' }}>
          <div className="min-w-0">
            {status ? (
              <span className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: status.tone === 'ok' ? 'var(--ad-green)' : 'var(--ad-red)' }} role="status">
                {status.tone === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {status.text}
              </span>
            ) : (
              <span className="text-[12.5px] ad-muted">{isNew ? 'New item' : dirty ? 'Unsaved changes' : 'No changes'}</span>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            {!isNew && (
              <button className="ad-icon-btn" style={{ color: 'var(--ad-red)' }} onClick={remove} aria-label="Delete item" title="Delete item">
                <Trash2 className="w-[18px] h-[18px]" />
              </button>
            )}
            {!isNew && (
              <button className="ad-btn ad-btn-secondary" disabled={!dirty} onClick={() => { setStatus(null); setDraft(item); }}>
                Discard
              </button>
            )}
            <button className="ad-btn ad-btn-primary" disabled={!dirty || busy} onClick={save}>
              {isNew ? 'Add to menu' : 'Save & publish'}
            </button>
          </div>
        </div>
      </aside>
    </div>
    </AdminPortal>
  );
};

export const MenuManager: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const menuItems = useMenuItems();
  const realCategories = useCategories().filter((c) => c.id !== 'all');
  const [creating, setCreating] = useState<MenuItem | null>(null);
  const [editingCats, setEditingCats] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggleSel = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const stopSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
  };
  const bulkDelete = async (ids: Set<string>, label: string) => {
    if (ids.size === 0) return;
    const ok = await confirmDialog({
      title: label,
      message: `${ids.size} item${ids.size === 1 ? '' : 's'} will be removed from the menu on the website.`,
      confirmLabel: `Delete ${ids.size}`,
      tone: 'danger',
    });
    if (!ok) return;
    const r = saveMenuItems(menuItems.filter((m) => !ids.has(m.id)));
    if (!r.ok) return alertDialog({ title: 'Could not delete', message: r.error, tone: 'warning' });
    stopSelecting();
  };
  const [catSelecting, setCatSelecting] = useState(false);
  const [catSelected, setCatSelected] = useState<Set<string>>(new Set());
  const toggleCat = (slug: string) =>
    setCatSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  const stopCatSelecting = () => {
    setCatSelecting(false);
    setCatSelected(new Set());
  };
  const removeCategories = async (slugs: Set<string>, title: string) => {
    if (slugs.size === 0) return;
    const plural = slugs.size === 1 ? 'category' : 'categories';
    const ok = await confirmDialog({
      title,
      message: `${slugs.size} ${plural} will be removed from the website’s menu tabs. You can add categories again any time.`,
      confirmLabel: `Delete ${slugs.size}`,
      tone: 'danger',
    });
    if (!ok) return;
    const affected = menuItems.filter((m) => slugs.has(m.category));
    let deleteItemsToo = false;
    if (affected.length) {
      deleteItemsToo = await confirmDialog({
        title: `Also delete the ${affected.length} item${affected.length === 1 ? '' : 's'} in them?`,
        message: 'If you keep them, they stay on the menu under “All items” without a category tab.',
        confirmLabel: 'Delete items too',
        cancelLabel: 'Keep items',
        tone: 'danger',
      });
    }
    const sec = getSection('menu.categories');
    const r = saveSection('menu.categories', {
      ...sec,
      items: ((sec.items as ListItem[]) ?? []).filter((it) => !slugs.has(it.slug)),
    });
    if (!r.ok) return alertDialog({ title: 'Could not delete', message: r.error, tone: 'warning' });
    if (deleteItemsToo) {
      const r2 = saveMenuItems(menuItems.filter((m) => !slugs.has(m.category)));
      if (!r2.ok) return alertDialog({ title: 'Could not delete the items', message: r2.error, tone: 'warning' });
    }
    if (slugs.has(cat)) setCat('all');
    stopCatSelecting();
  };
  const deleteSelected = () =>
    bulkDelete(selected, `Delete ${selected.size} selected item${selected.size === 1 ? '' : 's'} from the menu?`);
  const keepSelected = () => {
    const rest = new Set(menuItems.filter((m) => !selected.has(m.id)).map((m) => m.id));
    bulkDelete(rest, `Keep only the ${selected.size} selected item${selected.size === 1 ? '' : 's'} and delete the other ${rest.size}?`);
  };
  const confirmDelete = async (m: MenuItem) => {
    const ok = await confirmDialog({
      title: `Delete “${m.name}”?`,
      message: 'It will be removed from the menu on the website.',
      confirmLabel: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    const r = deleteItem(m.id);
    if (!r.ok) alertDialog({ title: 'Could not delete', message: r.error, tone: 'warning' });
  };

  const saveItem = (next: MenuItem, originalId: string | null): SaveResult => {
    let item: MenuItem = { ...next, name: next.name.trim() };
    if (!originalId) {
      const base = toSlug(item.name) || 'item';
      let id = base;
      for (let n = 2; menuItems.some((m) => m.id === id); n++) id = `${base}-${n}`;
      item = { ...item, id };
    }
    const list = originalId ? menuItems.map((m) => (m.id === originalId ? item : m)) : [...menuItems, item];
    const r = saveMenuItems(list);
    if (r.ok && !originalId) setCreating(null);
    return r;
  };
  const deleteItem = (id: string): SaveResult => {
    const r = saveMenuItems(menuItems.filter((m) => m.id !== id));
    if (r.ok) setParams({});
    return r;
  };
  const newItem = () =>
    setCreating({
      id: '',
      name: '',
      category: cat !== 'all' ? cat : realCategories[0]?.id ?? '',
      price: 0,
      description: '',
      image: '',
      available: true,
    });

  const openId = params.get('item');
  const openItem = menuItems.find((m) => m.id === openId) ?? null;
  const open = (id: string) =>
    setParams((p) => {
      p.set('item', id);
      return p;
    });
  const close = () =>
    setParams((p) => {
      p.delete('item');
      return p;
    });
  // ?need=image|calories (from Overview → Content health → Fix) shows only items missing it
  const needRaw = params.get('need');
  const need = needRaw === 'image' || needRaw === 'calories' ? needRaw : null;
  const clearNeed = () =>
    setParams((p) => {
      p.delete('need');
      return p;
    });
  // ?cats=1 opens the category editor (to add category descriptions)
  useEffect(() => {
    if (params.get('cats')) {
      setEditingCats(true);
      setParams((p) => {
        p.delete('cats');
        return p;
      }, { replace: true });
    }
  }, [params, setParams]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return menuItems.filter(
      (m) =>
        (cat === 'all' || m.category === cat) &&
        (!need || (need === 'image' ? !m.image : !m.calories)) &&
        (!t || m.name.toLowerCase().includes(t) || m.description.toLowerCase().includes(t)),
    );
  }, [menuItems, q, cat, need]);
  const needCount = need ? menuItems.filter((m) => (need === 'image' ? !m.image : !m.calories)).length : 0;

  return (
    <div className="ad-enter">
      <PageHeader
        title="Menu & Categories"
        subtitle="Every product on your menu. Open an item to edit it, or add a new one."
        actions={
          <>
            <button
              className={`ad-btn ${selecting ? 'ad-btn-primary' : 'ad-btn-secondary'}`}
              onClick={() => (selecting ? stopSelecting() : (stopCatSelecting(), setSelecting(true)))}
              aria-pressed={selecting}
            >
              <CheckSquare className="w-4 h-4" /> {selecting ? 'Done' : 'Select'}
            </button>
            <button className="ad-btn ad-btn-secondary" onClick={() => setEditingCats(true)}>
              <Tags className="w-4 h-4" /> Categories
            </button>
            <button className="ad-btn ad-btn-primary" onClick={newItem}>
              <Plus className="w-4 h-4" /> New item
            </button>
          </>
        }
      />

      {need && (
        <div className="ad-need-bar mb-5" role="status">
          {needCount ? (
            <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: 'var(--ad-yellow)' }} />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--ad-green)' }} />
          )}
          <span className="flex-1 min-w-0">
            {needCount
              ? `Showing ${needCount} item${needCount === 1 ? '' : 's'} without ${need === 'image' ? 'a photo' : 'calories'} — open one to add it.`
              : `All items have ${need === 'image' ? 'a photo' : 'calories'}. Nice work!`}
          </span>
          <button className="ad-btn ad-btn-secondary ad-btn-sm shrink-0" onClick={clearNeed}>
            Show all items
          </button>
        </div>
      )}

      {/* Category cards */}
      <div className="flex items-center justify-between gap-3 mb-2.5 px-0.5">
        <span className="text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">
          Categories · {realCategories.length}
        </span>
        <button
          className={`ad-btn ad-btn-sm ${catSelecting ? 'ad-btn-primary' : 'ad-btn-ghost'}`}
          onClick={() => (catSelecting ? stopCatSelecting() : (stopSelecting(), setCatSelecting(true)))}
          aria-pressed={catSelecting}
        >
          <CheckSquare className="w-3.5 h-3.5" /> {catSelecting ? 'Done' : 'Select categories'}
        </button>
      </div>
      <div className="ad-cat-bar mb-5">
        {[{ id: 'all', name: 'All items', image: '', count: menuItems.length }, ...realCategories.map((c) => ({
          ...c,
          count: menuItems.filter((m) => m.category === c.id).length,
        }))].filter((c) => !catSelecting || c.id !== 'all').map((c) => {
          const picked = catSelecting && catSelected.has(c.id);
          const active = catSelecting ? picked : cat === c.id;
          return (
            <button
              key={c.id}
              onClick={() => (catSelecting ? toggleCat(c.id) : setCat(c.id))}
              className={`ad-cat-pill ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              title={`${c.name} · ${c.count} item${c.count === 1 ? '' : 's'}`}
            >
              <span className="ad-cat-img">
                {c.image ? (
                  <img src={c.image} alt="" loading="lazy" />
                ) : (
                  <UtensilsCrossed className="w-4 h-4" />
                )}
                {catSelecting && (
                  <span className={`ad-cat-tick ${picked ? 'is-on' : ''}`} aria-hidden="true">
                    {picked && <Check className="w-3 h-3" strokeWidth={3.5} />}
                  </span>
                )}
              </span>
              <span className="ad-cat-name">{c.name}</span>
              <span className="ad-cat-count">{c.count}</span>
            </button>
          );
        })}
        {!catSelecting && (
          <button onClick={() => setEditingCats(true)} className="ad-cat-pill is-add">
            <span className="ad-cat-img">
              <Plus className="w-4 h-4" />
            </span>
            <span className="ad-cat-name">New category</span>
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ad-muted" />
          <input
            className="ad-input"
            style={{ paddingLeft: 36 }}
            placeholder="Search menu items…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search menu items"
          />
        </div>
        <div className="ad-segmented self-start">
          <button className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')} aria-label="Grid view">
            <LayoutGrid className="w-4 h-4" /> Grid
          </button>
          <button className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} aria-label="List view">
            <List className="w-4 h-4" /> List
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={Search} title="No items found" body="Try a different search or category." />
        </Card>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
          {!selecting && <button
            onClick={newItem}
            className="ad-add-row flex-col"
            style={{ height: 'auto', minHeight: 280, borderRadius: 22 }}
          >
            <span className="r-full flex items-center justify-center" style={{ width: 48, height: 48, background: 'var(--ad-primary-soft)' }}>
              <Plus className="w-6 h-6" />
            </span>
            <span className="text-[15px] font-bold mt-1">Add menu item</span>
            <span className="text-[12.5px] ad-muted font-medium">{cat !== 'all' ? `In ${categoryNameIn(realCategories, cat)}` : 'Name, price, photo'}</span>
          </button>}
          {filtered.map((m) => (
            <div key={m.id} className={`relative group ${selecting && selected.has(m.id) ? 'is-selected' : ''}`}>
            <button
              onClick={() => (selecting ? toggleSel(m.id) : open(m.id))}
              className={`ad-card ad-sel-card ad-mcard w-full h-full ${m.available ? '' : 'is-off'}`}
              aria-pressed={selecting ? selected.has(m.id) : undefined}
            >
              {/* Image: artwork (svg/png) is shown whole, photos fill the frame */}
              <div className={`ad-mcard-media ${m.image && /\.(svg|png)(\?|$)/i.test(m.image) ? 'is-art' : ''}`}>
                {m.image ? (
                  <img src={m.image} alt={m.name} loading="lazy" draggable={false} />
                ) : (
                  <span className="ad-mcard-empty">
                    <ImageIcon className="w-7 h-7" strokeWidth={1.6} />
                    <span>No photo</span>
                  </span>
                )}
                {m.badge && <span className="ad-mcard-badge">{m.badge}</span>}
              </div>

              <div className="ad-mcard-body">
                <div className="ad-mcard-meta">
                  <span className="truncate">{categoryNameIn(realCategories, m.category)}</span>
                  {m.isFeatured && (
                    <span className="ad-mcard-flag" title="Featured">
                      <Star className="w-3 h-3" fill="currentColor" />
                    </span>
                  )}
                  {!!m.spicyLevel && (
                    <span className="ad-mcard-flag is-hot" title="Spicy">
                      <Flame className="w-3 h-3" fill="currentColor" />
                    </span>
                  )}
                  {!m.available && <span className="ad-mcard-off">Unavailable</span>}
                </div>
                <h3 className="ad-mcard-title">{m.name}</h3>
                {m.description && <p className="ad-mcard-desc">{m.description}</p>}
                <div className="ad-mcard-foot">
                  <span className="ad-mcard-price">{formatPrice(m.price)}</span>
                  {!selecting && (
                    <span className="ad-mcard-edit" aria-hidden="true">
                      Edit <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>
            </button>
            {selecting && (
              <span className="ad-sel-check" aria-hidden="true">
                {selected.has(m.id) && <Check className="w-4 h-4" strokeWidth={3.2} />}
              </span>
            )}
            {!selecting && <button
              type="button"
              onClick={() => confirmDelete(m)}
              className="ad-card-del"
              aria-label={`Delete ${m.name}`}
              title="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </button>}
            </div>
          ))}
        </div>
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="ad-table">
              <thead>
                <tr>
                  {selecting && <th style={{ width: 44 }} aria-label="Select" />}
                  <th>Item</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id} onClick={() => (selecting ? toggleSel(m.id) : open(m.id))} className="group">
                    {selecting && (
                      <td>
                        <input
                          type="checkbox"
                          className="w-[18px] h-[18px]"
                          style={{ accentColor: 'var(--ad-primary)' }}
                          checked={selected.has(m.id)}
                          onChange={() => toggleSel(m.id)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Select ${m.name}`}
                        />
                      </td>
                    )}
                    <td>
                      <div className="flex items-center gap-3 min-w-[220px]">
                        {m.image ? (
                          <img src={m.image} alt="" className="ad-thumb r-sm w-10 h-10 shrink-0" loading="lazy" />
                        ) : (
                          <span className="r-sm w-10 h-10 shrink-0 flex items-center justify-center ad-checker"><ImageIcon className="w-4 h-4 ad-muted" /></span>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{m.name}</div>
                          {m.badge && <div className="text-[12px] ad-muted">{m.badge}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="ad-text-2 whitespace-nowrap">{categoryNameIn(realCategories, m.category)}</td>
                    <td className="font-bold tabular-nums">{formatPrice(m.price)}</td>
                    <td>
                      {m.available ? (
                        <Badge tone="green" dot>Available</Badge>
                      ) : (
                        <Badge tone="red" dot>Hidden</Badge>
                      )}
                    </td>
                    <td className="text-right" style={{ width: 56 }}>
                      <button
                        type="button"
                        className="ad-icon-btn"
                        style={{ width: 32, height: 32, color: 'var(--ad-red)' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          confirmDelete(m);
                        }}
                        aria-label={`Delete ${m.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {openItem && (
        <ItemEditor key={openItem.id} item={openItem} isNew={false} cats={realCategories} onSave={saveItem} onDelete={deleteItem} onClose={close} />
      )}
      {selecting && (
        <AdminPortal>
          <div className="ad-sel-bar" role="toolbar" aria-label="Selected items">
            <span className="text-[14px] font-bold tabular-nums whitespace-nowrap">
              {selected.size} of {menuItems.length} selected
            </span>
            <span className="ad-tb-sep" />
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => setSelected(new Set(filtered.map((m) => m.id)))}>
              Select all{cat !== 'all' || q ? ' shown' : ''}
            </button>
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => setSelected(new Set())} disabled={!selected.size}>
              Clear
            </button>
            <span className="flex-1" />
            <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={keepSelected} disabled={!selected.size || selected.size === menuItems.length}>
              Keep selected, delete the rest
            </button>
            <button className="ad-btn ad-btn-sm" style={{ background: 'var(--ad-red)', color: '#fff' }} onClick={deleteSelected} disabled={!selected.size}>
              <Trash2 className="w-3.5 h-3.5" /> Delete selected
            </button>
          </div>
        </AdminPortal>
      )}
      {catSelecting && (
        <AdminPortal>
          <div className="ad-sel-bar" role="toolbar" aria-label="Selected categories">
            <span className="text-[14px] font-bold tabular-nums whitespace-nowrap">
              {catSelected.size} of {realCategories.length} categories selected
            </span>
            <span className="ad-tb-sep" />
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => setCatSelected(new Set(realCategories.map((c) => c.id)))}>
              Select all
            </button>
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => setCatSelected(new Set())} disabled={!catSelected.size}>
              Clear
            </button>
            <span className="flex-1" />
            <button
              className="ad-btn ad-btn-secondary ad-btn-sm"
              disabled={!catSelected.size || catSelected.size === realCategories.length}
              onClick={() => {
                const rest = new Set(realCategories.filter((c) => !catSelected.has(c.id)).map((c) => c.id));
                removeCategories(rest, `Keep only the ${catSelected.size} selected categor${catSelected.size === 1 ? 'y' : 'ies'}?`);
              }}
            >
              Keep selected, delete the rest
            </button>
            <button
              className="ad-btn ad-btn-sm"
              style={{ background: 'var(--ad-red)', color: '#fff' }}
              disabled={!catSelected.size}
              onClick={() => removeCategories(catSelected, `Delete ${catSelected.size} categor${catSelected.size === 1 ? 'y' : 'ies'}?`)}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete selected
            </button>
          </div>
        </AdminPortal>
      )}
      {editingCats && <SectionEditor sectionId="menu.categories" onClose={() => setEditingCats(false)} />}
      {creating && (
        <ItemEditor item={creating} isNew cats={realCategories} onSave={saveItem} onDelete={deleteItem} onClose={() => setCreating(null)} />
      )}
    </div>
  );
};
