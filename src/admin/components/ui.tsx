import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { CloudOff } from 'lucide-react';
import type { TileColor } from '../nav';

/**
 * macOS / iOS–style coloured icon tile.
 * `size` is a pixel number, or a CSS length (e.g. a CSS variable) for fluid sizing.
 */
export const IconTile: React.FC<{
  icon: LucideIcon;
  color: TileColor;
  size?: number | string;
}> = ({ icon: Icon, color, size = 26 }) => {
  const s = typeof size === 'number' ? `${size}px` : size;
  return (
    <span
      className={`ad-tile ad-tile-${color}`}
      style={{ width: s, height: s, borderRadius: `calc(${s} * 0.235)` }}
    >
      <Icon
        style={{ width: `calc(${s} * 0.56)`, height: `calc(${s} * 0.56)` }}
        strokeWidth={typeof size === 'number' && size < 30 ? 2.4 : 2.2}
      />
    </span>
  );
};

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
    <div className="min-w-0">
      <h1 className="ad-title">{title}</h1>
      {subtitle && <p className="ad-muted text-[14px] mt-1.5 max-w-2xl leading-relaxed">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
  </div>
);

export const Card: React.FC<{
  className?: string;
  children: React.ReactNode;
  padded?: boolean;
}> = ({ className = '', children, padded = true }) => (
  <div className={`ad-card ${padded ? 'p-5 sm:p-6' : ''} ${className}`}>{children}</div>
);

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between gap-3 mb-4">
    <div className="min-w-0">
      <h3 className="text-[15px] font-bold tracking-tight">{title}</h3>
      {subtitle && <p className="ad-muted text-[12.5px] mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);

type BadgeTone = 'neutral' | 'primary' | 'green' | 'yellow' | 'red';
export const Badge: React.FC<{ tone?: BadgeTone; dot?: boolean; children: React.ReactNode }> = ({
  tone = 'neutral',
  dot,
  children,
}) => (
  <span className={`ad-badge ad-badge-${tone}`}>
    {dot && <span className="ad-dot" />}
    {children}
  </span>
);

export const EmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  body: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, body, action }) => (
  <div className="flex flex-col items-center text-center py-12 px-6">
    <div
      className="r-xl flex items-center justify-center mb-4"
      style={{ width: 56, height: 56, background: 'var(--ad-surface-3)', color: 'var(--ad-muted)' }}
    >
      <Icon className="w-6 h-6" strokeWidth={1.8} />
    </div>
    <h4 className="text-[15px] font-bold">{title}</h4>
    <p className="ad-muted text-[13px] mt-1.5 max-w-sm leading-relaxed">{body}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/**
 * Honest notice shown wherever saving would need the CMS backend.
 * No screen in the admin claims to save until the API exists.
 */
export const BackendNotice: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div
    className={`r-lg flex items-start gap-3 ${compact ? 'p-3' : 'p-4'}`}
    style={{ background: 'var(--ad-yellow-soft)', border: '1px solid var(--ad-border)' }}
  >
    <CloudOff className="w-[18px] h-[18px] shrink-0 mt-0.5" style={{ color: 'var(--ad-yellow)' }} strokeWidth={2} />
    <div className="text-[13px] leading-relaxed">
      <span className="font-bold">Read-only preview.</span>{' '}
      <span className="ad-text-2">
        Content is loaded from the website's current files. Saving and publishing switch on once the CMS backend
        (database, login and media storage) is connected.
      </span>
    </div>
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  /** tile colours, plus premium stat-only colours */
  tile: TileColor | 'black' | 'midnight' | 'violet' | 'gold';
  foot?: React.ReactNode;
  onClick?: () => void;
}> = ({ label, value, icon: Icon, tile, foot, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`ad-stat ad-stat-${tile} p-5 sm:p-6 text-left w-full min-h-[180px] sm:min-h-[196px] flex flex-col cursor-pointer`}
  >
    <div className="flex items-start justify-between gap-3">
      <span className="ad-stat-label text-[15px] font-bold pt-1">{label}</span>
      <span className="ad-stat-icon" style={{ width: 38, height: 38 }}>
        <Icon className="w-[20px] h-[20px]" style={{ color: 'var(--stat-ink)' }} strokeWidth={2.3} />
      </span>
    </div>
    <div className="mt-auto">
      <div className="ad-num text-[38px] sm:text-[42px] leading-none" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.12)' }}>
        {value}
      </div>
      {foot && <div className="ad-stat-foot text-[13.5px] font-semibold mt-3">{foot}</div>}
    </div>
  </button>
);

export const Field: React.FC<{ label: string; hint?: React.ReactNode; children: React.ReactNode }> = ({
  label,
  hint,
  children,
}) => (
  <label className="block">
    <span className="ad-label">{label}</span>
    {children}
    {hint && <span className="block text-[12px] ad-muted mt-1.5">{hint}</span>}
  </label>
);
