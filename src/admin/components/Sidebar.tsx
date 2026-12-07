import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { navGroups } from '../nav';
import { IconTile } from './ui';
import { BRAND } from '../brand';

export const SIDEBAR_WIDTH = 248;
export const SIDEBAR_COLLAPSED = 100;

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/** iOS-style app icon + wordmark */
const BrandMark: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
  <div className={`flex items-center gap-3.5 h-[76px] ${collapsed ? 'justify-center' : 'px-6'}`}>
    <span
      className="ad-tile ad-tile-burgundy"
      style={{ width: 44, height: 44, borderRadius: 11 }}
      aria-hidden="true"
    >
      <span className="relative font-display font-black text-[15px] tracking-[-0.04em] leading-none" style={{ color: '#FFF4E4' }}>
        {BRAND.mark}
      </span>
    </span>
    {!collapsed && (
      <div className="min-w-0 leading-none">
        <div className="text-[18px] font-extrabold tracking-[-0.03em]">
          {BRAND.first} <span className="ad-primary-text">{BRAND.second}</span>
        </div>
        <div className="text-[12px] font-semibold ad-muted mt-1.5">{BRAND.tagline}</div>
      </div>
    )}
  </div>
);

/** Collapsed rail: icons only, sized from window height and spread evenly, no scrollbar */
const NavRail: React.FC = () => (
  <nav className="ad-rail flex-1 min-h-0 overflow-y-auto flex flex-col justify-evenly py-2" aria-label="Admin navigation">
    {navGroups.map((group, gi) => (
      <React.Fragment key={group.label}>
        {gi > 0 && <div className="ad-rail-divider" aria-hidden="true" />}
        {group.items.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/admin'}
            title={item.label}
            aria-label={item.label}
            className={({ isActive }) => `ad-nav-item ${isActive ? 'is-active' : ''} ${item.id === 'seo' ? 'ad-nav-pulse' : ''}`}
          >
            <IconTile icon={item.icon} color={item.tile} size="var(--rail-tile)" />
          </NavLink>
        ))}
      </React.Fragment>
    ))}
  </nav>
);

const NavList: React.FC<{ collapsed: boolean; onNavigate?: () => void }> = ({ collapsed, onNavigate }) => (
  <nav className="flex-1 overflow-y-auto ad-scroll px-3.5 pb-4" aria-label="Admin navigation">
    {navGroups.map((group, gi) => (
      <div key={group.label} className={gi === 0 ? 'mt-1' : 'mt-5'}>
        {!collapsed ? (
          <div className="px-3 mb-2 text-[11.5px] font-bold uppercase tracking-[0.09em] ad-muted">{group.label}</div>
        ) : (
          gi > 0 && <div className="ad-divider mx-3 mb-3" />
        )}
        <ul className="space-y-1">
          {group.items.map((item) => (
            <li key={item.id}>
              <NavLink
                to={item.path}
                end={item.path === '/admin'}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-label={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `ad-nav-item ${isActive ? 'is-active' : ''} ${item.id === 'seo' ? 'ad-nav-pulse' : ''} ${collapsed ? 'justify-center' : ''}`
                }
              >
                <IconTile icon={item.icon} color={item.tile} size={42} />
                {!collapsed && <span className="ad-nav-label truncate">{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
);

const SidebarFooter: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
  <div className="p-3.5 border-t" style={{ borderColor: 'var(--ad-border)' }}>
    {collapsed ? (
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="ad-nav-item justify-center"
        title="View live website"
        aria-label="View live website"
      >
        <ArrowUpRight className="w-5 h-5" />
      </a>
    ) : (
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 p-3 r-lg border hover:-translate-y-0.5"
        style={{ background: 'var(--ad-surface)', borderColor: 'var(--ad-border)', boxShadow: 'var(--ad-shadow)' }}
      >
        <img src={BRAND.logo} alt="" className="w-10 h-10 object-contain shrink-0" />
        <span className="flex-1 min-w-0 leading-tight">
          <span className="block text-[13.5px] font-bold">View live website</span>
          <span className="block text-[12px] ad-muted mt-0.5">Opens in a new tab</span>
        </span>
        <ArrowUpRight className="w-[18px] h-[18px] ad-muted shrink-0" />
      </a>
    )}
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, mobileOpen, onCloseMobile }) => (
  <>
    {/* Desktop */}
    <aside
      className="ad-sidebar hidden lg:flex flex-col fixed inset-y-0 left-0 z-30"
      style={{
        width: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH,
        transition: 'width .25s cubic-bezier(.22,1,.36,1)',
      }}
    >
      <BrandMark collapsed={collapsed} />
      {collapsed ? <NavRail /> : <NavList collapsed={false} />}
      <SidebarFooter collapsed={collapsed} />
    </aside>

    {/* Mobile / tablet drawer */}
    <div className={`lg:hidden fixed inset-0 z-50 ${mobileOpen ? '' : 'pointer-events-none'}`}>
      <div
        className="ad-overlay absolute inset-0"
        style={{ opacity: mobileOpen ? 1 : 0, transition: 'opacity .2s ease' }}
        onClick={onCloseMobile}
      />
      <aside
        className="ad-sidebar absolute inset-y-0 left-0 flex flex-col w-[300px] max-w-[88vw]"
        style={{
          transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform .28s cubic-bezier(.22,1,.36,1)',
        }}
        aria-hidden={!mobileOpen}
      >
        <div className="flex items-center justify-between pr-3">
          <BrandMark collapsed={false} />
          <button className="ad-icon-btn" onClick={onCloseMobile} aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>
        <NavList collapsed={false} onNavigate={onCloseMobile} />
        <SidebarFooter collapsed={false} />
      </aside>
    </div>
  </>
);
