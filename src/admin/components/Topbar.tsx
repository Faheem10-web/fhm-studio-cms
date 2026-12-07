import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  PanelLeft,
  Search,
  Bell,
  Sun,
  Moon,
  Monitor,
  ChevronRight,
  BellOff,
  KeyRound,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../auth';
import { ChangePasswordDialog } from './ChangePassword';
import { confirmDialog } from './ConfirmDialog';
import { findNavItem } from '../nav';
import { useAdminTheme, type ThemePref } from '../theme';
import { EmptyState } from './ui';
import { TopbarClock } from './DeskClock';
import { BRAND } from '../brand';

interface TopbarProps {
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
  onOpenSearch: () => void;
}

const themeIcons: Record<ThemePref, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };
const themeOrder: ThemePref[] = ['light', 'dark'];

/** Closes a popover when clicking outside it */
const useOutside = (open: boolean, close: () => void) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open, close]);
  return ref;
};

export const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar, onOpenMobile, onOpenSearch }) => {
  const { pathname } = useLocation();
  const current = findNavItem(pathname);
  const { pref, setPref } = useAdminTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useOutside(notifOpen, () => setNotifOpen(false));
  const profileRef = useOutside(profileOpen, () => setProfileOpen(false));
  const { user, logout } = useAuth();
  const [pwOpen, setPwOpen] = useState(false);
  const closePw = React.useCallback(() => setPwOpen(false), []);
  const initials =
    (user?.name ?? 'Admin')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'A';

  const ThemeIcon = themeIcons[pref];
  const cycleTheme = () => setPref(themeOrder[(themeOrder.indexOf(pref) + 1) % themeOrder.length]);

  return (
    <header
      className="sticky top-0 z-20 h-[72px] flex items-center gap-2 sm:gap-3 px-4 sm:px-6 border-b"
      style={{ background: 'var(--ad-bg)', borderColor: 'var(--ad-border)' }}
    >
      <button className="ad-icon-btn ad-hide-lg" onClick={onOpenMobile} aria-label="Open menu">
        <Menu className="w-5 h-5" />
      </button>
      <button className="ad-icon-btn ad-show-lg" onClick={onToggleSidebar} aria-label="Toggle sidebar">
        <PanelLeft className="w-[19px] h-[19px]" strokeWidth={1.9} />
      </button>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[13.5px] min-w-0">
        <Link to="/admin" className="ad-muted hover:opacity-80 font-semibold">
          {BRAND.name}
        </Link>
        {current && current.id !== 'overview' && (
          <>
            <ChevronRight className="w-3.5 h-3.5 ad-muted shrink-0" />
            <span className="font-bold truncate">{current.label}</span>
          </>
        )}
      </nav>

      <div className="flex-1" />

      {/* Clock + battery */}
      <TopbarClock />

      <button className="ad-icon-btn ad-hide-md" onClick={onOpenSearch} aria-label="Search">
        <Search className="w-5 h-5" />
      </button>

      <button
        className="ad-icon-btn"
        onClick={cycleTheme}
        aria-label={`Theme: ${pref}. Click to change`}
        title={`Theme: ${pref[0].toUpperCase() + pref.slice(1)}`}
      >
        <ThemeIcon className="w-[19px] h-[19px]" strokeWidth={1.9} />
      </button>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button className="ad-icon-btn" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications" aria-expanded={notifOpen}>
          <Bell className="w-[19px] h-[19px]" strokeWidth={1.9} />
        </button>
        {notifOpen && (
          <div className="ad-popover ad-enter absolute right-0 top-12 w-[320px] max-w-[calc(100vw-2rem)]">
            <div className="px-4 py-3 border-b text-[14px] font-bold" style={{ borderColor: 'var(--ad-border)' }}>
              Notifications
            </div>
            <EmptyState
              icon={BellOff}
              title="Nothing new"
              body="Publishing, enquiry and team alerts will appear here once the backend is connected."
            />
          </div>
        )}
      </div>

      {/* Profile */}
      <div className="relative" ref={profileRef}>
        <button
          onClick={() => setProfileOpen((o) => !o)}
          className="r-full flex items-center justify-center text-[13px] font-extrabold ml-1"
          style={{ width: 36, height: 36, background: 'var(--ad-primary)', color: 'var(--ad-on-primary)' }}
          aria-label="Account"
          aria-expanded={profileOpen}
        >
          {initials}
        </button>
        {profileOpen && (
          <div className="ad-popover ad-enter absolute right-0 top-12 w-[260px] p-2">
            <div className="px-3 py-2.5">
              <div className="text-[14px] font-bold truncate">{user?.name ?? 'Admin'}</div>
              <div className="text-[12px] ad-muted truncate">{user?.email}</div>
              {user?.role && (
                <span className="ad-badge mt-1.5 inline-flex" style={{ fontSize: 11 }}>
                  {user.role.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <div className="ad-divider my-1" />
            <div className="px-3 py-2">
              <div className="ad-eyebrow mb-2">Appearance</div>
              <div className="ad-segmented w-full">
                {themeOrder.map((t) => {
                  const I = themeIcons[t];
                  return (
                    <button key={t} className={`flex-1 justify-center ${pref === t ? 'is-active' : ''}`} onClick={() => setPref(t)}>
                      <I className="w-3.5 h-3.5" />
                      {t[0].toUpperCase() + t.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="ad-divider my-1" />
            <button
              className="ad-nav-item"
              onClick={() => {
                setProfileOpen(false);
                setPwOpen(true);
              }}
            >
              <KeyRound className="w-4 h-4" />
              Change password
            </button>
            <button
              className="ad-nav-item"
              style={{ color: 'var(--ad-red)' }}
              onClick={async () => {
                setProfileOpen(false);
                const ok = await confirmDialog({
                  title: 'Sign out?',
                  message: 'You’ll need your email and password to come back in.',
                  confirmLabel: 'Sign out',
                  tone: 'danger',
                });
                if (ok) logout();
              }}
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
      {pwOpen && <ChangePasswordDialog onClose={closePw} />}
    </header>
  );
};
