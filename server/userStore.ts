/**
 * Admin accounts.
 * Stored in server/data/admins.json (private, git-ignored) until MongoDB is
 * connected. Passwords are bcrypt hashes only — never plain text.
 */
import fs from 'node:fs';
import path from 'node:path';

/** 'demo' = view-only account (from DEMO_EMAIL / DEMO_PASSWORD), can't change anything */
export type Role = 'super_admin' | 'content_manager' | 'seo_manager' | 'editor' | 'demo';

export interface AdminRecord {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
  passwordChangedAt: string;
  /** fingerprint of the .env password last applied (not the password) */
  envSeed?: string;
}

// Vercel functions can only write to /tmp (temporary, per instance)
const DIR = process.env.VERCEL ? '/tmp/fhm-data' : path.resolve(process.cwd(), 'server', 'data');
const FILE = path.join(DIR, 'admins.json');

const read = (): AdminRecord[] => {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as AdminRecord[];
  } catch {
    return [];
  }
};

const write = (list: AdminRecord[]) => {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE); // atomic replace
};

export const countAdmins = () => read().length;

export const findByEmail = (email: string) => read().find((a) => a.email === email.trim().toLowerCase());

export const findById = (id: string) => read().find((a) => a.id === id);

export const createAdmin = (
  a: Omit<AdminRecord, 'id' | 'createdAt' | 'passwordChangedAt' | 'envSeed'> & { envSeed?: string; id?: string; passwordChangedAt?: string },
) => {
  const list = read();
  if (list.some((x) => x.email === a.email)) throw new Error('An admin with this email already exists.');
  const now = new Date().toISOString();
  const rec: AdminRecord = {
    ...a,
    email: a.email.trim().toLowerCase(),
    id: a.id ?? `adm_${Date.now().toString(36)}`,
    createdAt: now,
    passwordChangedAt: a.passwordChangedAt ?? now,
  };
  write([...list, rec]);
  return rec;
};

export const setPassword = (id: string, passwordHash: string, extra: Partial<Pick<AdminRecord, 'envSeed' | 'name'>> = {}) => {
  const list = read();
  const i = list.findIndex((a) => a.id === id);
  if (i < 0) throw new Error('Account not found.');
  list[i] = { ...list[i], ...extra, passwordHash, passwordChangedAt: new Date().toISOString() };
  write(list);
  return list[i];
};
