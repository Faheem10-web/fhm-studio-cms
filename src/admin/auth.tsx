import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { refreshCloudMedia } from '../cms/cloudMedia';

/** Admin sign-in state (session is an httpOnly cookie set by the API). */

export interface AdminUser {
  email: string;
  name: string;
  role: string;
}

type Status = 'checking' | 'signed-out' | 'signed-in' | 'offline';

interface AuthCtx {
  status: Status;
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  changePassword: (current: string, next: string) => Promise<string | null>;
  recheck: () => void;
  justSignedIn: boolean;
  clearWelcome: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

const post = async (url: string, body?: unknown) => {
  const r = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data: { error?: string; user?: AdminUser } = {};
  try {
    data = await r.json();
  } catch {
    /* empty body */
  }
  return { ok: r.ok, status: r.status, data };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<Status>('checking');
  const [user, setUser] = useState<AdminUser | null>(null);
  /** true only after a fresh sign-in (drives the welcome intro) */
  const [justSignedIn, setJustSignedIn] = useState(false);
  const clearWelcome = useCallback(() => setJustSignedIn(false), []);

  const check = useCallback(async () => {
    try {
      const r = await fetch('/api/auth/status', { credentials: 'same-origin' });
      if (!r.ok) throw new Error();
      const d = (await r.json()) as { user: AdminUser | null };
      setUser(d.user);
      setStatus(d.user ? 'signed-in' : 'signed-out');
    } catch {
      setStatus('offline');
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  // server unreachable → keep retrying quietly so the page recovers by itself
  useEffect(() => {
    if (status !== 'offline') return;
    const t = setInterval(check, 4000);
    return () => clearInterval(t);
  }, [status, check]);

  const login = async (email: string, password: string) => {
    try {
      const r = await post('/api/auth/login', { email, password });
      if (!r.ok) return r.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.' : r.data.error ?? 'Could not sign in.';
      setUser(r.data.user ?? null);
      setJustSignedIn(true);
      setStatus('signed-in');
      refreshCloudMedia();
      return null;
    } catch {
      setStatus('offline');
      return 'Can’t reach the admin server.';
    }
  };

  const logout = async () => {
    await post('/api/auth/logout').catch(() => {});
    setUser(null);
    setStatus('signed-out');
  };

  const changePassword = async (current: string, next: string) => {
    try {
      const r = await post('/api/auth/password', { currentPassword: current, newPassword: next });
      if (r.status === 401) {
        setStatus('signed-out');
        return 'Your session ended. Please sign in again.';
      }
      return r.ok ? null : r.data.error ?? 'Could not change the password.';
    } catch {
      return 'Can’t reach the admin server.';
    }
  };

  return <Ctx.Provider value={{ status, user, login, logout, changePassword, recheck: check, justSignedIn, clearWelcome }}>{children}</Ctx.Provider>;
};

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
};
