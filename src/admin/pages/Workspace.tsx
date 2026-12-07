import React, { useState } from 'react';
import {
  PencilLine,
  ExternalLink,
  History,
  RotateCcw,
  Save,
  Trash2,
  BookOpen,
  Image as ImageIcon,
  Sparkles,
  Flag,
  MousePointerClick,
  Megaphone,
  PanelBottom,
  MessageCircle,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { getSchema } from '../../cms/schema';
import { hasEdits, useContentVersion, getActivity, clearActivity } from '../../cms/store';
import { SEO_PAGES } from '../../cms/seo';
import { PageHeader, Card, Badge, IconTile, EmptyState } from '../components/ui';
import { SectionEditor } from '../components/SectionEditor';
import type { TileColor } from '../nav';
import { confirmDialog } from '../components/ConfirmDialog';

/* Shared: a list of sections, each opening the section editor */
const SectionList: React.FC<{
  rows: { id: string; label: string; hint: string; icon: LucideIcon; tile: TileColor }[];
}> = ({ rows }) => {
  useContentVersion();
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <button
            key={r.id}
            onClick={() => setEditing(r.id)}
            className="ad-card ad-row-in w-full flex items-center gap-4 p-4 sm:p-5 text-left hover:-translate-y-0.5"
            style={{ animationDelay: `${i * 0.05}s`, transition: 'transform .2s ease' }}
          >
            <IconTile icon={r.icon} color={r.tile} size={44} />
            <div className="flex-1 min-w-0">
              <div className="text-[16.5px] font-bold tracking-[-0.01em]">{r.label}</div>
              <div className="text-[13.5px] ad-muted truncate mt-0.5">{r.hint}</div>
            </div>
            {hasEdits(r.id) && <Badge tone="primary">Edited</Badge>}
            <span className="ad-btn ad-btn-primary shrink-0">
              <PencilLine className="w-4 h-4" /> Edit
            </span>
          </button>
        ))}
      </div>
      {editing && <SectionEditor sectionId={editing} onClose={() => setEditing(null)} />}
    </>
  );
};

/* ───────────── Brand Story (About page) ───────────── */
export const StoryManager: React.FC = () => (
  <div className="ad-enter">
    <PageHeader
      title="Brand Story"
      subtitle="Everything on the Our Story page, plus the Brand Story section on the home page."
      actions={
        <a href="/about" target="_blank" rel="noopener noreferrer" className="ad-btn ad-btn-secondary">
          <ExternalLink className="w-4 h-4" /> View Our Story
        </a>
      }
    />
    <SectionList
      rows={[
        { id: 'about.hero', label: 'Story hero', hint: 'Badge, heading and intro paragraph', icon: BookOpen, tile: 'cocoa' },
        { id: 'about.method', label: 'The Smash Philosophy', hint: 'Heading, two paragraphs and photo', icon: ImageIcon, tile: 'orange' },
        { id: 'about.foundation', label: 'Bun & Sauces', hint: 'Heading, two paragraphs and photo', icon: ImageIcon, tile: 'amber' },
        { id: 'about.pillars', label: 'Four promises', hint: 'Heading and the four promise cards', icon: Flag, tile: 'burgundy' },
        { id: 'about.cta', label: 'Closing call to action', hint: 'Heading, text and button', icon: MousePointerClick, tile: 'green' },
        { id: 'home.brandStory', label: 'Home page · Brand Story', hint: 'Story text, photos and promise cards on the home page', icon: Sparkles, tile: 'wine' },
      ]}
    />
  </div>
);

/* ───────────── Layout (shared on every page) ───────────── */
export const LayoutManager: React.FC = () => (
  <div className="ad-enter">
    <PageHeader title="Header & Footer" subtitle="Parts shown on every page of the website." />
    <SectionList
      rows={[
        { id: 'announcement', label: 'Announcement Bar', hint: 'Message and link at the very top', icon: Megaphone, tile: 'wine' },
        { id: 'footer', label: 'Footer', hint: 'Logo, tagline, buttons, column headings and social links', icon: PanelBottom, tile: 'cocoa' },
        { id: 'whatsapp', label: 'Floating WhatsApp', hint: 'Show/hide, number and ready-made message', icon: MessageCircle, tile: 'green' },
        { id: 'business', label: 'Business Details', hint: 'Phone, email, address and hours used everywhere', icon: Store, tile: 'teal' },
      ]}
    />
  </div>
);

/* ───────────── Activity log ───────────── */
const nameFor = (key: string) => {
  const schema = getSchema(key);
  if (schema) return { name: schema.name, where: schema.where };
  if (key === 'menu.items') return { name: 'Menu items', where: 'Menu' };
  if (key === 'seo.site') return { name: 'Website domain', where: 'SEO' };
  if (key === 'seo.redirects') return { name: 'Redirects', where: 'SEO' };
  if (key.startsWith('seo.')) {
    const p = SEO_PAGES.find((x) => x.id === key.slice(4));
    return { name: `SEO · ${p?.name ?? key.slice(4)}`, where: 'SEO Manager' };
  }
  return { name: key, where: '' };
};

const timeAgo = (t: number) => {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

export const ActivityPage: React.FC = () => {
  useContentVersion();
  const list = getActivity();
  return (
    <div className="ad-enter">
      <PageHeader
        title="Activity"
        subtitle="Every save and reset made in this admin, newest first."
        actions={
          list.length > 0 ? (
            <button
              className="ad-btn ad-btn-secondary"
              onClick={async () =>
                (await confirmDialog({
                  title: 'Clear activity history?',
                  message: 'Only the history list is cleared. Your website content is not affected.',
                  confirmLabel: 'Clear',
                  tone: 'danger',
                })) && clearActivity()
              }
            >
              <Trash2 className="w-4 h-4" /> Clear history
            </button>
          ) : undefined
        }
      />
      <Card padded={false}>
        {list.length === 0 ? (
          <EmptyState icon={History} title="No activity yet" body="When you save or reset any section, it will appear here." />
        ) : (
          <ul>
            {list.map((a, i) => {
              const n = nameFor(a.key);
              const isSave = a.action === 'save';
              return (
                <li key={a.id} className="flex items-center gap-4 px-5 sm:px-6 py-3.5" style={{ borderTop: i ? '1px solid var(--ad-border)' : undefined }}>
                  <IconTile icon={isSave ? Save : RotateCcw} color={isSave ? 'green' : 'graphite'} size={32} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold truncate">
                      {isSave ? 'Saved' : 'Reset to original'} · <span className="font-bold">{n.name}</span>
                    </div>
                    {n.where && <div className="text-[12.5px] ad-muted truncate">{n.where}</div>}
                  </div>
                  <span className="text-[12.5px] ad-muted shrink-0 tabular-nums" title={new Date(a.at).toLocaleString()}>
                    {timeAgo(a.at)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
};
