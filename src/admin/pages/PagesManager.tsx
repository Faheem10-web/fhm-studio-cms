import React, { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ExternalLink,
  GripVertical,
  PencilLine,
  Megaphone,
  PanelTop,
  PanelBottom,
  MessageCircle,
  Store,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { sitePages, sharedRegions } from '../content';
import { PageHeader, Card, Badge, IconTile } from '../components/ui';
import { SectionEditor } from '../components/SectionEditor';
import { hasEdits, useContentVersion } from '../../cms/store';
import type { TileColor } from '../nav';
import { pageIcons } from '../pageIcons';
import { smoothScrollTo } from '../../lib/smoothScroll';

const regionIcons: Record<string, { icon: LucideIcon; tile: TileColor }> = {
  'Announcement Bar': { icon: Megaphone, tile: 'wine' },
  'Header & Navigation': { icon: PanelTop, tile: 'graphite' },
  Footer: { icon: PanelBottom, tile: 'cocoa' },
  'Floating WhatsApp': { icon: MessageCircle, tile: 'green' },
  'Business Details': { icon: Store, tile: 'teal' },
};

export const PagesManager: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const pageId = params.get('page') ?? sitePages[0].id;
  const page = sitePages.find((p) => p.id === pageId) ?? sitePages[0];
  const pageMeta = pageIcons[page.id] ?? pageIcons.home;
  const [editing, setEditing] = useState<string | null>(null);
  const navigate = useNavigate();
  const treeRef = useRef<HTMLDivElement>(null);
  /** Switch page: animate the section panel in and bring it into view */
  const goToPage = (id: string) => {
    if (id === page.id) return;
    setParams({ page: id });
    const el = treeRef.current;
    if (el && el.getBoundingClientRect().top < 72) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = window.scrollY + el.getBoundingClientRect().top - 84;
      if (reduce) window.scrollTo({ top }); else smoothScrollTo(top);
    }
  };
  useContentVersion(); // refresh 'Edited' badges after saves

  return (
    <div className="ad-enter">
      <PageHeader
        title="Pages & Sections"
        subtitle="Every public page with its sections in the order visitors see them."
        actions={
          <a href={page.route} target="_blank" rel="noopener noreferrer" className="ad-btn ad-btn-secondary">
            <ExternalLink className="w-4 h-4" /> Open {page.name}
          </a>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Page list */}
        {/* Sticky on desktop: stays in view below the 72px top bar while sections scroll */}
        <Card
          className="lg:col-span-4 xl:col-span-3 self-start lg:sticky lg:top-[96px] lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto ad-scroll"
          padded={false}
        >
          <div className="p-3.5">
            <div className="px-2.5 pt-1 pb-2.5 text-[12px] font-bold uppercase tracking-[0.09em] ad-muted">Pages</div>
            <div className="space-y-1">
              {sitePages.map((p) => {
                const meta = pageIcons[p.id] ?? pageIcons.home;
                const active = p.id === page.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => goToPage(p.id)}
                    className={`ad-nav-item ${active ? 'is-active' : ''}`}
                    style={{ height: 54, gap: 14, padding: '0 10px', fontSize: 16 }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <IconTile icon={meta.icon} color={meta.tile} size={34} />
                    <span className="flex-1 text-left truncate" style={{ fontWeight: active ? 700 : 600 }}>
                      {p.name}
                    </span>
                    <span
                      className="r-full inline-flex items-center justify-center text-[12.5px] font-bold tabular-nums"
                      style={{ minWidth: 26, height: 24, padding: '0 8px', background: 'var(--ad-surface-3)', color: 'var(--ad-text-2)' }}
                    >
                      {p.sections.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="px-2.5 pt-6 pb-2.5 text-[12px] font-bold uppercase tracking-[0.09em] ad-muted">
              Shared on every page
            </div>
            <div className="space-y-1">
              {sharedRegions.map((r) => {
                const meta = regionIcons[r.name] ?? { icon: PanelTop, tile: 'graphite' as TileColor };
                return (
                  <button
                    key={r.name}
                    type="button"
                    className="ad-nav-item"
                    style={{ height: 54, gap: 14, padding: '0 10px', fontSize: 16, opacity: r.cmsId ? 1 : 0.6, cursor: r.cmsId ? 'pointer' : 'default' }}
                    onClick={() => r.cmsId && setEditing(r.cmsId)}
                    disabled={!r.cmsId}
                    title={r.cmsId ? `Edit ${r.name}` : 'Editing coming soon'}
                  >
                    <IconTile icon={meta.icon} color={meta.tile} size={34} />
                    <span className="flex-1 text-left truncate font-semibold">{r.name}</span>
                    {r.cmsId && hasEdits(r.cmsId) && <span className="ad-dot" style={{ color: 'var(--ad-primary)' }} title="Edited" />}
                    {r.cmsId ? <PencilLine className="w-4 h-4 ad-muted" /> : <ChevronRight className="w-4 h-4 ad-muted" />}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Section tree */}
        <div ref={treeRef} key={page.id} className="lg:col-span-8 xl:col-span-9 space-y-4 ad-page-switch">
          <div className="r-lg flex items-start gap-3 p-4" style={{ background: 'var(--ad-green-soft)', border: '1px solid var(--ad-border)' }}>
            <PencilLine className="w-[18px] h-[18px] shrink-0 mt-0.5" style={{ color: 'var(--ad-green)' }} />
            <p className="text-[13px] leading-relaxed">
              <span className="font-bold">Every section is editable.</span>{' '}
              <span className="ad-text-2">
                Changes save in this browser and appear on the website straight away. They go live for every visitor once
                the backend is connected.
              </span>
            </p>
          </div>
          <Card>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4 min-w-0">
                <span className="ad-page-pop inline-flex"><IconTile icon={pageMeta.icon} color={pageMeta.tile} size={52} /></span>
                <div className="min-w-0">
                  <h2 className="text-[26px] font-extrabold tracking-[-0.02em] leading-tight">{page.name}</h2>
                  <div className="text-[14px] ad-muted font-mono mt-1">{page.route}</div>
                </div>
              </div>
              <Badge tone="green" dot>
                Published
              </Badge>
            </div>

            <ol className="space-y-3">
              {page.sections.map((s, i) => (
                <li key={s.name} style={{ animationDelay: `${0.08 + i * 0.05}s` }} className="ad-row-in ad-card-flat flex items-center gap-4 px-4 py-4 sm:px-5 sm:py-[18px]">
                  <GripVertical className="w-5 h-5 ad-muted shrink-0 hidden sm:block" />
                  <span
                    className="r-md flex items-center justify-center text-[15px] font-extrabold shrink-0"
                    style={{ width: 40, height: 40, background: 'var(--ad-primary-soft)', color: 'var(--ad-primary-text)' }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[17px] font-bold tracking-[-0.01em]">{s.name}</div>
                    <div className="text-[14px] ad-muted truncate mt-0.5">{s.contains}</div>
                  </div>
                  {s.cmsId && !s.cmsId.includes(':') && s.cmsId !== 'auto' && hasEdits(s.cmsId) && <span className="ad-badge ad-badge-primary shrink-0">Edited</span>}
                  {s.cmsId === 'auto' ? (
                    <span className="ad-badge ad-badge-green shrink-0" title="Built automatically from your menu and categories">Automatic</span>
                  ) : s.cmsId?.startsWith('link:') ? (
                    <button className="ad-btn ad-btn-secondary shrink-0" onClick={() => navigate(s.cmsId!.slice(5))}>
                      <PencilLine className="w-4 h-4" /> Edit in Menu
                    </button>
                  ) : s.cmsId ? (
                    <button className="ad-btn ad-btn-primary shrink-0" onClick={() => setEditing(s.cmsId!)}>
                      <PencilLine className="w-4 h-4" /> Edit
                    </button>
                  ) : (
                    <span className="ad-badge ad-badge-neutral shrink-0" title="This section will be connected next">
                      Coming soon
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
      {editing && <SectionEditor sectionId={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};
