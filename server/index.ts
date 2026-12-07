/**
 * FHM Studio CMS API
 * - Public:  GET  /api/content           → all saved website content
 * - Admin:   PUT  /api/content/:key      → save one section (login required)
 *            DELETE /api/content/:key    → reset one section to the original
 * - Auth:    GET  /api/auth/status       → { needsSetup, user }
 *            POST /api/auth/setup        → create the first admin (only when none exist)
 *            POST /api/auth/login | /logout
 *
 * Secrets come from .env (never committed). Sessions are httpOnly cookies.
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { getAllContent, saveContent, deleteContent, importContent, onDatabaseConnected, contentSource, StoreUnavailable, type SectionValues } from './contentStore.js';
import { countAdmins, createAdmin, findByEmail, findById, setPassword, type AdminRecord, type Role } from './userStore.js';

/** On Vercel the API runs as a serverless function (no app.listen, files only in /tmp) */
const ON_VERCEL = !!process.env.VERCEL;
const { MONGODB_URI, MONGODB_DB = 'bb11', API_PORT = '4000' } = process.env;
const JWT_SECRET = process.env.JWT_SECRET ?? '';
const CONFIG_ERROR = JWT_SECRET.length < 32 ? 'Missing JWT_SECRET (at least 32 characters) in .env / environment variables' : null;
if (CONFIG_ERROR && !ON_VERCEL) {
  console.error(CONFIG_ERROR);
  process.exit(1);
}
if (!MONGODB_URI) console.warn('[api] MONGODB_URI not set - edit history is off (content is still saved on the server)');
const COOKIE = 'bb11_admin';

/* ───────────────── Models ───────────────── */


const RevisionSchema = new Schema(
  {
    key: { type: String, required: true, index: true },
    action: { type: String, enum: ['save', 'reset'], required: true },
    values: { type: Schema.Types.Mixed },
    author: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
const Revision = mongoose.model('Revision', RevisionSchema);



/* ───────────────── App ───────────────── */

const app = express();
app.disable('x-powered-by');
// behind Coolify/Traefik (HTTPS proxy): trust its X-Forwarded-* headers
app.set('trust proxy', 1);
// strict security headers for the API; the website pages get them without a CSP
// (the site loads Cloudinary images, Google fonts and inline styles)
app.use('/api', helmet());
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '25mb' })); // content can hold compressed data-URL images (fallback when Cloudinary is unavailable)
app.use(cookieParser());

// Serverless (Vercel): set up the admin account + database on the first request, then reuse
let ready: Promise<void> | null = null;
app.use('/api', async (_req, res, next) => {
  if (CONFIG_ERROR) return res.status(503).json({ error: `Server not configured: ${CONFIG_ERROR}` });
  if (!ON_VERCEL) return next();
  try {
    await (ready ??= initServerless());
  } catch (e) {
    console.error('[api] startup failed:', (e as Error).message);
  }
  // database not reachable yet: try again on the next request
  if (MONGODB_URI && mongoose.connection.readyState !== 1) ready = null;
  next();
});

const KEY_RE = /^[a-z0-9][a-z0-9.\-]{0,79}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Session {
  sub: string;
  email: string;
  name: string;
  role: Role;
  pwd: string;
}

const setSession = (res: Response, u: AdminRecord) => {
  const s: Session = { sub: u.id, email: u.email, name: u.name, role: u.role, pwd: u.passwordChangedAt };
  const token = jwt.sign(s, JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    // HTTPS-only cookie when the site is served over HTTPS
    secure: res.req.secure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

const readSession = (req: Request): Session | null => {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    const s = jwt.verify(token, JWT_SECRET) as Session;
    const u = findById(s.sub);
    // signed out everywhere once the password changes
    return u && u.passwordChangedAt === s.pwd ? s : null;
  } catch {
    return null;
  }
};

/** Which roles may write which content keys (enforced on the server) */
const canWrite = (role: Role, key: string) => {
  if (role === 'demo') return false; // demo account is view-only
  if (role === 'super_admin') return true;
  if (key.startsWith('seo.')) return role === 'seo_manager';
  return role === 'content_manager' || role === 'editor';
};

const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const s = readSession(req);
  if (!s) return res.status(401).json({ error: 'Please sign in.' });
  (req as Request & { session: Session }).session = s;
  next();
};

/* ── Health ── */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', content: contentSource() });
});

/* ── Auth ── */
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false }); // only failed attempts count

const userView = (u: AdminRecord) => ({ email: u.email, name: u.name, role: u.role });

app.get('/api/auth/status', (req, res) => {
  const s = readSession(req);
  const u = s ? findById(s.sub) : undefined;
  res.set('Cache-Control', 'no-store');
  res.json({ needsSetup: countAdmins() === 0, user: u ? userView(u) : null });
});

app.post('/api/auth/setup', loginLimiter, async (req, res) => {
  if (ON_VERCEL) return res.status(400).json({ error: 'On Vercel, set ADMIN_EMAIL and ADMIN_PASSWORD in Settings → Environment Variables, then redeploy.' });
  if (countAdmins() > 0) return res.status(403).json({ error: 'An admin already exists.' });
  const { email, name, password } = req.body ?? {};
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  if (typeof name !== 'string' || name.trim().length < 2) return res.status(400).json({ error: 'Enter your name.' });
  if (typeof password !== 'string' || password.length < 10)
    return res.status(400).json({ error: 'Password must be at least 10 characters.' });
  const user = createAdmin({ email, name: name.trim(), role: 'super_admin', passwordHash: await bcrypt.hash(password, 12) });
  setSession(res, user);
  res.status(201).json({ user: userView(user) });
});

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password)
    return res.status(400).json({ error: 'Enter your email and password.' });
  const user = findByEmail(email);
  // compare against a dummy hash when the user is unknown (same timing either way)
  const ok = await bcrypt.compare(password, user?.passwordHash ?? '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5sD8vQnrlIsM1Pq9h0o4Yl6CJmFgS2e');
  if (!user || !ok) return res.status(401).json({ error: 'Email or password is incorrect.' });
  setSession(res, user);
  res.json({ user: userView(user) });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
});

app.post('/api/auth/password', loginLimiter, requireAuth, async (req, res) => {
  if (ON_VERCEL) return res.status(400).json({ error: 'On Vercel, change ADMIN_PASSWORD in Settings → Environment Variables, then redeploy.' });
  const s = (req as Request & { session: Session }).session;
  if (s.role === 'demo') return res.status(403).json({ error: 'The demo account is view-only.' });
  const user = findById(s.sub);
  if (!user) return res.status(401).json({ error: 'Please sign in again.' });
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, user.passwordHash)))
    return res.status(400).json({ error: 'Your current password is not correct.' });
  if (typeof newPassword !== 'string' || newPassword.length < 10)
    return res.status(400).json({ error: 'The new password must be at least 10 characters.' });
  if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword))
    return res.status(400).json({ error: 'Use letters and at least one number.' });
  if (await bcrypt.compare(newPassword, user.passwordHash))
    return res.status(400).json({ error: 'The new password must be different from the current one.' });
  const updated = setPassword(user.id, await bcrypt.hash(newPassword, 12));
  setSession(res, updated); // this device stays signed in; older sessions stop working
  res.json({ ok: true });
});

/* ── Content ──
 * Saved in server/data/content.json (persistent volume) — the single source
 * of truth that every visitor's browser loads. MongoDB, when connected, only
 * keeps an edit history.
 */
const isValues = (v: unknown): v is SectionValues => !!v && typeof v === 'object' && !Array.isArray(v);
const logRevision = (key: string, action: 'save' | 'reset', author: string, values?: SectionValues) => {
  if (mongoose.connection.readyState !== 1) return;
  Revision.create({ key, action, values, author }).catch(() => {});
};

app.get('/api/content', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(await getAllContent());
});

app.put('/api/content/:key', requireAuth, async (req, res) => {
  const key = String(req.params.key);
  const s = (req as Request & { session: Session }).session;
  if (!KEY_RE.test(key)) return res.status(400).json({ error: 'Invalid section.' });
  if (!canWrite(s.role, key)) return res.status(403).json({ error: 'Your role cannot change this.' });
  const values = req.body?.values;
  if (!isValues(values)) return res.status(400).json({ error: 'Nothing to save.' });
  const updatedAt = await saveContent(key, values, s.email);
  logRevision(key, 'save', s.email, values);
  res.json({ ok: true, updatedAt });
});

app.delete('/api/content/:key', requireAuth, async (req, res) => {
  const key = String(req.params.key);
  const s = (req as Request & { session: Session }).session;
  if (!KEY_RE.test(key)) return res.status(400).json({ error: 'Invalid section.' });
  if (!canWrite(s.role, key)) return res.status(403).json({ error: 'Your role cannot change this.' });
  const updatedAt = await deleteContent(key);
  logRevision(key, 'reset', s.email);
  res.json({ ok: true, updatedAt });
});

/** One-time upload of edits that were saved only in a browser (before server saving) */
app.post('/api/content/import', requireAuth, async (req, res) => {
  const s = (req as Request & { session: Session }).session;
  const items = req.body?.items;
  if (!isValues(items)) return res.status(400).json({ error: 'Nothing to upload.' });
  const clean: Record<string, SectionValues> = {};
  for (const [key, values] of Object.entries(items)) {
    if (!KEY_RE.test(key) || !isValues(values)) return res.status(400).json({ error: `Invalid section: ${key}` });
    if (!canWrite(s.role, key)) return res.status(403).json({ error: 'Your role cannot change this.' });
    clean[key] = values;
  }
  const updatedAt = await importContent(clean, s.email);
  for (const [key, values] of Object.entries(clean)) logRevision(key, 'save', s.email, values);
  res.json({ ok: true, count: Object.keys(clean).length, updatedAt });
});

/* ── Media (Cloudinary) ──
 * Images, videos and PDFs live in Cloudinary under "bb11/uploads".
 * Access: signed-in admins only.
 */
const MEDIA_FOLDER = 'bb11/uploads';

/** Cloudinary reads CLOUDINARY_URL from the environment; without it every media call fails */
const cloudinaryReady = () => {
  const c = cloudinary.config();
  return !!(c.cloud_name && c.api_key && c.api_secret);
};

const mediaAccess = (req: Request, res: Response, next: NextFunction) => {
  const ms = readSession(req);
  if (!ms) return res.status(401).json({ error: 'Please sign in to manage media.' });
  if (ms.role === 'demo' && req.method !== 'GET') return res.status(403).json({ error: 'The demo account is view-only.' });
  if (!cloudinaryReady())
    return res.status(503).json({ error: 'Cloudinary is not set up yet. Add CLOUDINARY_URL to .env, then restart “npm run api”.' });
  return next();
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 * 1024, files: 10 }, // the Cloudinary plan decides the real per-file limit
  fileFilter: (_req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|gif|avif)$/.test(file.mimetype) || /^video\/(mp4|webm|quicktime)$/.test(file.mimetype) || file.mimetype === 'application/pdf';
    if (ok) cb(null, true);
    else cb(new Error('UNSUPPORTED_TYPE'));
  },
});

type CloudAsset = {
  public_id: string;
  resource_type: 'image' | 'video' | 'raw';
  format?: string;
  secure_url: string;
  bytes: number;
  width?: number;
  height?: number;
  duration?: number;
  created_at: string;
  original_filename?: string;
  context?: { custom?: { name?: string } };
};

const toItem = (a: CloudAsset) => ({
  id: a.public_id,
  type: a.resource_type === 'video' ? 'video' : a.format === 'pdf' ? 'pdf' : a.resource_type === 'raw' ? 'file' : 'image',
  resourceType: a.resource_type,
  name: a.context?.custom?.name || a.original_filename || a.public_id.split('/').pop(),
  url: a.secure_url,
  format: a.format ?? '',
  bytes: a.bytes,
  width: a.width ?? 0,
  height: a.height ?? 0,
  duration: a.duration ?? 0,
  createdAt: a.created_at,
});

/** The Cloudinary plan's per-file limits (cached 10 min) */
let limitsCache: { at: number; data: unknown } | null = null;
app.get('/api/media/limits', mediaAccess, async (_req, res) => {
  if (!limitsCache || Date.now() - limitsCache.at > 10 * 60 * 1000) {
    const u = await cloudinary.api.usage();
    const m = (u.media_limits ?? {}) as Record<string, number>;
    limitsCache = {
      at: Date.now(),
      data: {
        plan: u.plan,
        imageBytes: m.image_max_size_bytes ?? 10 * 1024 * 1024,
        videoBytes: m.video_max_size_bytes ?? 100 * 1024 * 1024,
        rawBytes: m.raw_max_size_bytes ?? 10 * 1024 * 1024,
        imagePixels: m.image_max_px ?? 25_000_000,
      },
    };
  }
  res.json(limitsCache.data);
});

app.get('/api/media', mediaAccess, async (_req, res) => {
  // Admin API listing is instant (search has an indexing delay)
  const lists = await Promise.all(
    (['image', 'video', 'raw'] as const).map((resource_type) =>
      cloudinary.api
        .resources({ type: 'upload', prefix: `${MEDIA_FOLDER}/`, resource_type, max_results: 200, context: true })
        .then((r) => r.resources as CloudAsset[])
        .catch(() => [] as CloudAsset[]),
    ),
  );
  const all = lists.flat().sort((a, b) => b.created_at.localeCompare(a.created_at));
  res.set('Cache-Control', 'no-store');
  res.json({ items: all.map(toItem) });
});

app.post('/api/media', mediaAccess, upload.array('files', 10), async (req, res) => {
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (!files.length) return res.status(400).json({ error: 'Choose at least one file.' });
  const uploaded = [];
  for (const file of files) {
    const isVideo = file.mimetype.startsWith('video/');
    const asset = await new Promise<CloudAsset>((resolve, reject) => {
      // large videos go up in 20 MB chunks
      const stream = (isVideo ? cloudinary.uploader.upload_chunked_stream : cloudinary.uploader.upload_stream)(
        {
          folder: MEDIA_FOLDER,
          resource_type: isVideo ? 'video' : 'auto',
          ...(isVideo ? { chunk_size: 20 * 1024 * 1024 } : {}),
          use_filename: true,
          unique_filename: true,
          context: { name: file.originalname.replace(/[|=]/g, ' ') },
        },
        (err, result) => (err || !result ? reject(err ?? new Error('Upload failed')) : resolve(result as unknown as CloudAsset)),
      );
      stream.end(file.buffer);
    });
    uploaded.push(toItem({ ...asset, context: { custom: { name: file.originalname } } }));
  }
  res.status(201).json({ items: uploaded });
});

/** Add an image from a web link: Cloudinary downloads it into the library */
app.post('/api/media/url', mediaAccess, async (req, res) => {
  const raw = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return res.status(400).json({ error: 'Paste a full image link starting with https://' });
  }
  if (!['http:', 'https:'].includes(url.protocol) || raw.length > 2048)
    return res.status(400).json({ error: 'Paste a full image link starting with https://' });
  const name = decodeURIComponent(url.pathname.split('/').pop() || 'image').replace(/[|=]/g, ' ').slice(0, 120) || 'image';
  try {
    const asset = (await cloudinary.uploader.upload(url.href, {
      folder: MEDIA_FOLDER,
      resource_type: 'image',
      unique_filename: true,
      context: { name },
    })) as unknown as CloudAsset;
    res.status(201).json({ item: toItem({ ...asset, context: { custom: { name } } }) });
  } catch (e) {
    const msg = (e as { message?: string }).message ?? '';
    console.warn('[api] image from url failed:', msg);
    res.status(400).json({ error: 'Couldn’t get an image from that link. Make sure it opens a picture (JPG, PNG, WebP).' });
  }
});

app.delete('/api/media', mediaAccess, async (req, res) => {
  const id = String(req.query.id ?? '');
  const type = String(req.query.type ?? 'image');
  if (!id.startsWith(`${MEDIA_FOLDER}/`)) return res.status(400).json({ error: 'Only uploaded media can be deleted.' });
  if (!['image', 'video', 'raw'].includes(type)) return res.status(400).json({ error: 'Unknown media type.' });
  const r = await cloudinary.uploader.destroy(id, { resource_type: type, invalidate: true });
  if (r.result !== 'ok' && r.result !== 'not found') return res.status(502).json({ error: 'Cloudinary could not delete it.' });
  res.json({ ok: true, result: r.result });
});

/* ── Website (production): serve the built site from dist/ ── */
const DIST = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(path.join(DIST, 'index.html'))) {
  app.use(
    express.static(DIST, {
      index: false,
      maxAge: '1y',
      immutable: true,
      setHeaders: (res, file) => {
        if (file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );
  app.all(/^\/api(\/.*)?$/, (_req, res) => res.status(404).json({ error: 'Not found' }));
  // every other page → the React app (client-side routing)
  app.get(/.*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST, 'index.html'));
  });
  console.log('[api] serving website from dist/');
}

/* ── Errors ── */
app.use((err: Error & { type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof StoreUnavailable) return res.status(503).json({ error: err.message });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That is too large. Try a smaller image.' });
  if ((err as { code?: string }).code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'That file is too large to upload.' });
  if (err.message === 'UNSUPPORTED_TYPE') return res.status(415).json({ error: 'Only images, videos (MP4, WebM, MOV) and PDFs can be uploaded.' });
  if ((err as { http_code?: number }).http_code) return res.status(502).json({ error: `Cloudinary: ${err.message}` });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

/* ───────────────── Start ───────────────── */

const connect = async () => {
  if (!MONGODB_URI) return;
  try {
    await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB, serverSelectionTimeoutMS: 10000 });
    console.log(`[api] MongoDB connected (db: ${MONGODB_DB})`);
    await onDatabaseConnected();
  } catch (e) {
    console.error('[api] MongoDB connection failed:', (e as Error).name, '- retrying in 15s');
    setTimeout(connect, 15000);
  }
};

/**
 * Admin login from .env (ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME).
 * - No account yet → it is created.
 * - Password in .env edited since last start → the account takes the new password.
 * - Otherwise nothing changes, so a password changed in the dashboard is kept.
 */
const syncAccountFromEnv = async (emailRaw: string | undefined, password: string, name: string, role: Role, label: string) => {
  const email = (emailRaw ?? '').trim().toLowerCase();
  if (!email && !password) return;
  if (!EMAIL_RE.test(email)) return console.error(`[api] ${label}_EMAIL is not a valid email - skipped`);
  if (password.length < 10) return console.error(`[api] ${label}_PASSWORD must be at least 10 characters - skipped`);
  const seed = crypto.createHmac('sha256', JWT_SECRET).update(`${email}\n${password}`).digest('hex');
  const user = findByEmail(email);
  if (!user) {
    createAdmin({
      email,
      name,
      role,
      passwordHash: await bcrypt.hash(password, 12),
      envSeed: seed,
      // same id + session stamp on every server instance (Vercel runs many), so sign-ins stay valid
      id: `adm_${crypto.createHash('sha256').update(email).digest('hex').slice(0, 12)}`,
      passwordChangedAt: `env-${seed.slice(0, 16)}`,
    });
    return console.log(`[api] ${label.toLowerCase()} account created from env (${email})`);
  }
  if (user.envSeed !== seed) {
    setPassword(user.id, await bcrypt.hash(password, 12), { envSeed: seed, name });
    console.log(`[api] ${label.toLowerCase()} password updated from env (${email})`);
  }
};

/**
 * Accounts from env:
 * - ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME → full admin
 * - DEMO_EMAIL / DEMO_PASSWORD (optional)     → view-only demo account (the login page can autofill it)
 * No account yet → created. Password changed in env → account takes it. Otherwise nothing changes.
 */
const syncAdminFromEnv = async () => {
  await syncAccountFromEnv(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD ?? '', (process.env.ADMIN_NAME ?? '').trim() || 'FHM Admin', 'super_admin', 'ADMIN');
  await syncAccountFromEnv(process.env.DEMO_EMAIL, process.env.DEMO_PASSWORD ?? '', 'Demo Viewer', 'demo', 'DEMO');
};

/** First request on a Vercel instance: admin from env + one database connection */
async function initServerless() {
  await syncAdminFromEnv().catch((e) => console.error('[api] admin sync failed:', (e as Error).message));
  if (MONGODB_URI && mongoose.connection.readyState !== 1) {
    try {
      await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB, serverSelectionTimeoutMS: 8000 });
      await onDatabaseConnected();
    } catch (e) {
      console.error('[api] MongoDB connection failed:', (e as Error).name);
    }
  }
}

// Locally / on a normal host: start the server. On Vercel the function runtime calls the app.
if (!ON_VERCEL) {
  // Coolify/hosting sets PORT; locally the API uses API_PORT (4000)
  const PORT = Number(process.env.PORT || API_PORT);
  app.listen(PORT, async () => {
    console.log(`[api] listening on http://localhost:${PORT}`);
    await syncAdminFromEnv().catch((e) => console.error('[api] admin sync failed:', (e as Error).message));
    connect();
  });
}

export default app;
