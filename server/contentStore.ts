/**
 * Website content (everything edited in the admin).
 *
 * With MONGODB_URI set (live + local share one MongoDB Atlas database), MongoDB
 * is the single source of truth, so every server and every visitor sees the
 * same content. Saves need the database: if it is unreachable they are refused
 * (never saved somewhere else and lost), while pages keep loading from a
 * backup copy kept in server/data/content.json.
 *
 * Without MONGODB_URI, content lives only in server/data/content.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import mongoose, { Schema } from 'mongoose';

export type SectionValues = Record<string, unknown>;

/** Thrown when a save needs the database and it is not connected */
export class StoreUnavailable extends Error {}

const ContentModel =
  mongoose.models.Content ??
  mongoose.model(
    'Content',
    new Schema(
      {
        key: { type: String, required: true, unique: true, index: true },
        values: { type: Schema.Types.Mixed, required: true },
        updatedBy: { type: String },
      },
      { timestamps: true, minimize: false },
    ),
  );

const useDatabase = () => !!process.env.MONGODB_URI;
const connected = () => mongoose.connection.readyState === 1;

/* ── backup file (and the only store when there is no database) ── */

interface ContentFile {
  items: Record<string, SectionValues>;
  updatedAt: string;
}

// Vercel functions can only write to /tmp (temporary, per instance)
const DIR = process.env.VERCEL ? '/tmp/fhm-data' : path.resolve(process.cwd(), 'server', 'data');
const FILE = path.join(DIR, 'content.json');
let mem: ContentFile | null = null;

const readFile = (): ContentFile => {
  if (mem) return mem;
  try {
    const d = JSON.parse(fs.readFileSync(FILE, 'utf8')) as Partial<ContentFile>;
    mem = { items: d.items ?? {}, updatedAt: d.updatedAt ?? new Date(0).toISOString() };
  } catch {
    mem = { items: {}, updatedAt: new Date(0).toISOString() };
  }
  return mem;
};

const writeFile = (items: Record<string, SectionValues>) => {
  const d = { items, updatedAt: new Date().toISOString() };
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(d), { mode: 0o600 });
    fs.renameSync(tmp, FILE); // atomic replace
  } catch (e) {
    console.error('[api] could not write content backup:', (e as Error).message);
  }
  mem = d;
  return d.updatedAt;
};

/** On Vercel, files are temporary: saving online needs MongoDB */
const requirePersistentStore = () => {
  if (process.env.VERCEL && !useDatabase())
    throw new StoreUnavailable('To save online, add MONGODB_URI (MongoDB Atlas) in Vercel → Settings → Environment Variables, then redeploy.');
};

const requireDatabase = () => {
  if (!connected()) throw new StoreUnavailable('The database is not connected right now, so nothing was saved. Please try again in a moment.');
};

/** Copy the whole database into the backup file */
const refreshBackup = async () => {
  const docs = await ContentModel.find({}, { key: 1, values: 1, _id: 0 }).lean<{ key: string; values: SectionValues }[]>();
  return writeFile(Object.fromEntries(docs.map((d) => [d.key, d.values])));
};

/* ── public API ── */

export const contentSource = () => (!useDatabase() ? 'file' : connected() ? 'database' : 'backup (database offline)');

export const getAllContent = async (): Promise<{ items: Record<string, SectionValues>; updatedAt: string }> => {
  if (useDatabase() && connected()) {
    const docs = await ContentModel.find({}, { key: 1, values: 1, updatedAt: 1, _id: 0 }).lean<
      { key: string; values: SectionValues; updatedAt?: Date }[]
    >();
    const latest = docs.reduce((t, d) => Math.max(t, d.updatedAt ? new Date(d.updatedAt).getTime() : 0), 0);
    return { items: Object.fromEntries(docs.map((d) => [d.key, d.values])), updatedAt: new Date(latest).toISOString() };
  }
  const f = readFile();
  return { items: f.items, updatedAt: f.updatedAt };
};

export const saveContent = async (key: string, values: SectionValues, by: string) => {
  requirePersistentStore();
  if (!useDatabase()) return writeFile({ ...readFile().items, [key]: values });
  requireDatabase();
  await ContentModel.findOneAndUpdate({ key }, { key, values, updatedBy: by }, { upsert: true });
  return refreshBackup();
};

export const deleteContent = async (key: string) => {
  requirePersistentStore();
  if (!useDatabase()) {
    const items = { ...readFile().items };
    delete items[key];
    return writeFile(items);
  }
  requireDatabase();
  await ContentModel.deleteOne({ key });
  return refreshBackup();
};

export const importContent = async (incoming: Record<string, SectionValues>, by: string) => {
  requirePersistentStore();
  if (!useDatabase()) return writeFile({ ...readFile().items, ...incoming });
  requireDatabase();
  await ContentModel.bulkWrite(
    Object.entries(incoming).map(([key, values]) => ({
      updateOne: { filter: { key }, update: { $set: { key, values, updatedBy: by } }, upsert: true },
    })),
  );
  return refreshBackup();
};

/**
 * Run once the database connects: if the database is still empty but this
 * server has content in its backup file, move it in (nothing is lost when
 * switching from file storage to the database). Then refresh the backup.
 */
export const onDatabaseConnected = async () => {
  try {
    const count = await ContentModel.estimatedDocumentCount();
    const file = readFile().items;
    if (count === 0 && Object.keys(file).length) {
      await importContent(file, 'file-backup');
      console.log(`[api] moved ${Object.keys(file).length} content sections from the backup file into the database`);
    } else {
      await refreshBackup();
    }
  } catch (e) {
    console.error('[api] content sync after connect failed:', (e as Error).message);
  }
};
