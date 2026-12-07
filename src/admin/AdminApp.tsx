import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { BRAND } from './brand';
import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import './admin.css';
import { AdminThemeProvider, useAdminTheme } from './theme';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { CommandMenu } from './components/CommandMenu';
import { Overview } from './pages/Overview';
import { MenuManager } from './pages/MenuManager';
import { PagesManager } from './pages/PagesManager';
import { SeoManager } from './pages/SeoManager';
import {
  OffersManager,
  FaqManager,
  TestimonialsManager,
  MediaLibrary,
  ContactManager,
} from './pages/Collections';
import { SettingsPage, UsersPage, ComingNext } from './pages/Settings';
import { StoryManager, LayoutManager, ActivityPage } from './pages/Workspace';
import { findNavItem } from './nav';
import { AuthProvider, useAuth } from './auth';
import { LoginPage } from './pages/LoginPage';
import { WelcomeIntro } from './components/WelcomeIntro';
import { LegacyEditsBanner } from './components/LegacyEditsBanner';
import { loadContent } from '../cms/store';
import { scrollToTopNow } from '../lib/smoothScroll';
import { intros } from './intros';
import { PageLoader, IntroProvider } from './components/PageLoader';
import { ConfirmHost } from './components/ConfirmDialog';
import { ToastHost, showToast } from './components/Toast';

const COLLAPSE_KEY = 'bb11-admin-sidebar-collapsed';

const Shell: React.FC = () => {
  const { resolved } = useAdminTheme();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  // Always edit the latest live content, and say so if a save is refused
  useEffect(() => {
    loadContent();
    const onError = (e: Event) => showToast('Not saved', (e as CustomEvent<string>).detail, 'error');
    window.addEventListener('bb11-save-error', onError);
    return () => window.removeEventListener('bb11-save-error', onError);
  }, []);

  // Ctrl/Cmd + K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Tab title + scroll to top on navigation
  useEffect(() => {
    const item = findNavItem(pathname);
    document.title = `${item && item.id !== 'overview' ? item.label + ' · ' : ''}${BRAND.name}`;
    scrollToTopNow();
  }, [pathname]);

  // Welcome loader: plays every time a section that has one is opened (only SEO today).
  // Set before paint so the page never flashes first.
  const pendingIntro = (path: string) => {
    const id = findNavItem(path)?.id;
    return id && intros[id] ? id : null;
  };
  const [introId, setIntroId] = useState<string | null>(() => pendingIntro(pathname));
  useLayoutEffect(() => {
    setIntroId(pendingIntro(pathname));
  }, [pathname]);
  const finishIntro = useCallback(() => setIntroId(null), []);
  const introApi = useMemo(
    () => ({
      active: introId !== null,
      replay: () => {
        const id = findNavItem(pathname)?.id;
        if (id && intros[id]) setIntroId(id);
      },
    }),
    [pathname, introId],
  );
  const introItem = introId ? findNavItem(pathname) : undefined;

  // Keep page background matching the admin theme (avoids beige flashes on overscroll)
  useEffect(() => {
    const prev = document.body.style.backgroundColor;
    document.body.style.backgroundColor = resolved === 'dark' ? '#121010' : '#F5EFE4';
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, [resolved]);

  return (
    <div className="bb-admin" data-theme={resolved}>
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div
        className={`flex flex-col min-h-screen ${collapsed ? 'lg:pl-[100px]' : 'lg:pl-[248px]'}`}
        style={{ transition: 'padding .25s cubic-bezier(.22,1,.36,1)' }}
      >
        <Topbar
          onToggleSidebar={() => setCollapsed((c) => !c)}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />
        <main className="flex-1 w-full max-w-[1760px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <LegacyEditsBanner />
          <IntroProvider value={introApi}>
          <Routes>
            <Route index element={<Overview />} />
            <Route path="pages" element={<PagesManager />} />
            <Route path="menu" element={<MenuManager />} />
            <Route path="offers" element={<OffersManager />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="contact" element={<ContactManager />} />
            <Route path="faqs" element={<FaqManager />} />
            <Route path="testimonials" element={<TestimonialsManager />} />
            <Route path="seo" element={<SeoManager />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="story" element={<StoryManager />} />
            <Route path="layout" element={<LayoutManager />} />
            <Route path="activity" element={<ActivityPage />} />
            <Route path="*" element={<ComingNext />} />
          </Routes>
          </IntroProvider>
        </main>
      </div>
      <CommandMenu open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ConfirmHost />
      <ToastHost />
      {introId && introItem && (
        <PageLoader
          key={introId}
          config={intros[introId]}
          icon={introItem.icon}
          tile={introItem.tile}
          onDone={finishIntro}
        />
      )}
    </div>
  );
};

/** Shows the login page until the admin is signed in */
const Gate: React.FC = () => {
  const { status, user, justSignedIn, clearWelcome } = useAuth();
  const { resolved } = useAdminTheme();
  const signedIn = status === 'signed-in';
  const [introCovering, setIntroCovering] = useState(false);
  useEffect(() => {
    if (justSignedIn) setIntroCovering(true);
  }, [justSignedIn]);
  const revealDashboard = useCallback(() => setIntroCovering(false), []);
  const endIntro = useCallback(() => {
    setIntroCovering(false);
    clearWelcome();
  }, [clearWelcome]);
  useEffect(() => {
    const prev = document.body.style.backgroundColor;
    // login and dashboard both follow the chosen theme
    document.body.style.backgroundColor = signedIn ? (resolved === 'dark' ? '#121010' : '#F4F3EE') : resolved === 'dark' ? '#050913' : '#F4FAFE';
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, [resolved, signedIn]);
  if (signedIn)
    return (
      <>
        {/* dashboard stays hidden (no painting/animation cost) while the intro writes */}
        <div style={introCovering ? { visibility: 'hidden' } : undefined}>
          <Shell />
        </div>
        {justSignedIn && (
          <WelcomeIntro
            name={user?.name}
            onLeave={revealDashboard}
            onDone={endIntro}
          />
        )}
      </>
    );
  return (
    <div className="bb-admin" data-theme={resolved}>
      {status === 'checking' ? (
        <div className="min-h-screen flex items-center justify-center" aria-busy="true">
          <span className="ad-spinner" style={{ width: 28, height: 28 }} />
        </div>
      ) : (
        <LoginPage />
      )}
      <ToastHost />
    </div>
  );
};

/** Dashboard lives under /admin (its links use /admin/...); any other URL goes there. */
const AdminApp: React.FC = () => (
  <BrowserRouter>
    <AdminThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/admin/*" element={<Gate />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AuthProvider>
    </AdminThemeProvider>
  </BrowserRouter>
);

export default AdminApp;
