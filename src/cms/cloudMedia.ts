import { useEffect, useSyncExternalStore } from 'react';
import { prepareImage } from './image';

/**
 * Cloudinary media through the CMS API (/api/media).
 * Images, videos and PDFs; delete is permanent on Cloudinary.
 */

export interface CloudMedia {
  id: string; // Cloudinary public_id
  type: 'image' | 'video' | 'pdf' | 'file';
  resourceType: 'image' | 'video' | 'raw';
  name: string;
  url: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
  duration: number;
  createdAt: string;
}

type Status = 'idle' | 'loading' | 'ready' | 'offline';
let items: CloudMedia[] = [];
let status: Status = 'idle';
let error = '';

export interface MediaLimits {
  plan: string;
  imageBytes: number;
  videoBytes: number;
  rawBytes: number;
  imagePixels: number;
}
/** Cloudinary Free-plan defaults until the real values load */
let limits: MediaLimits = { plan: 'Free', imageBytes: 10485760, videoBytes: 104857600, rawBytes: 10485760, imagePixels: 25000000 };
let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};

const readError = async (r: Response) => {
  try {
    return ((await r.json()) as { error?: string }).error ?? `Error ${r.status}`;
  } catch {
    return `Error ${r.status}`;
  }
};

export const refreshCloudMedia = async () => {
  if (status === 'idle') {
    status = 'loading';
    emit();
  }
  try {
    const r = await fetch('/api/media', { credentials: 'same-origin' });
    if (!r.ok) throw new Error(await readError(r));
    items = ((await r.json()) as { items: CloudMedia[] }).items;
    fetch('/api/media/limits', { credentials: 'same-origin' })
      .then((l) => (l.ok ? l.json() : null))
      .then((l) => {
        if (l) {
          limits = l as MediaLimits;
          emit();
        }
      })
      .catch(() => {});
    status = 'ready';
    error = '';
  } catch (e) {
    status = 'offline';
    error = e instanceof Error ? e.message : 'Media server unavailable';
  }
  emit();
};

export const useCloudMedia = () => {
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
  );
  useEffect(() => {
    if (status === 'idle') refreshCloudMedia();
  }, []);
  return { items, status, error, limits, refresh: refreshCloudMedia };
};

export const MEDIA_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime,application/pdf';
const mb = (b: number) => `${Math.round(b / 1024 / 1024)} MB`;

/** Re-encode a large photo so it fits the plan (high quality, transparency kept) */
const optimisePhoto = async (file: File): Promise<File> => {
  const bmp = await createImageBitmap(file);
  const maxBytes = limits.imageBytes * 0.92;
  let scale = Math.min(1, Math.sqrt((limits.imagePixels * 0.9) / (bmp.width * bmp.height)), 6000 / Math.max(bmp.width, bmp.height));
  for (let attempt = 0; attempt < 8; attempt++) {
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
    for (const q of [0.92, 0.86, 0.8, 0.72]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', q));
      if (blob && blob.size <= maxBytes) {
        bmp.close();
        return new File([blob], file.name.replace(/\.[a-z0-9]+$/i, '') + '.webp', { type: 'image/webp' });
      }
    }
    scale *= 0.8;
  }
  bmp.close();
  throw new Error(`${file.name} could not be made small enough to upload.`);
};

/** Check each file against the plan and optimise photos that are too big */
const prepareUploads = async (files: File[], onStage?: (text: string) => void): Promise<File[]> => {
  const out: File[] = [];
  for (const f of files) {
    if (f.type.startsWith('video/')) {
      if (f.size > limits.videoBytes)
        throw new Error(`${f.name} is ${mb(f.size)}. Your Cloudinary ${limits.plan} plan allows videos up to ${mb(limits.videoBytes)}. Compress the video or upgrade the plan.`);
      out.push(f);
    } else if (f.type === 'application/pdf') {
      if (f.size > limits.imageBytes)
        throw new Error(`${f.name} is ${mb(f.size)}. Your Cloudinary ${limits.plan} plan allows PDFs up to ${mb(limits.imageBytes)}.`);
      out.push(f);
    } else if (f.type.startsWith('image/')) {
      let pixels = 0;
      if (f.type !== 'image/gif') {
        try {
          const b = await createImageBitmap(f);
          pixels = b.width * b.height;
          b.close();
        } catch {
          /* unreadable: let the server decide */
        }
      }
      const needs = f.size > limits.imageBytes * 0.95 || pixels > limits.imagePixels;
      if (needs && f.type === 'image/gif') throw new Error(`${f.name} is a GIF over ${mb(limits.imageBytes)}, which your plan doesn’t allow.`);
      if (needs) {
        onStage?.(`Optimising ${f.name}…`);
        out.push(await optimisePhoto(f));
      } else out.push(f);
    } else out.push(f);
  }
  return out;
};

/** Upload files with progress (0–100). Resolves with the new items. */
export const uploadCloudMedia = async (
  files: File[],
  onProgress?: (pct: number) => void,
  onStage?: (text: string) => void,
): Promise<CloudMedia[]> => {
  const ready = await prepareUploads(files, onStage);
  return sendUploads(ready, onProgress);
};

const sendUploads = (files: File[], onProgress?: (pct: number) => void): Promise<CloudMedia[]> =>
  new Promise((resolve, reject) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f, f.name));
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/media');
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body: { items?: CloudMedia[]; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && body.items) {
        items = [...body.items, ...items];
        status = 'ready';
        emit();
        resolve(body.items);
      } else reject(new Error(body.error ?? `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error('Could not reach the media server. Is “npm run api” running?'));
    xhr.send(fd);
  });

/** Permanently delete from Cloudinary */
export const deleteCloudMedia = async (m: CloudMedia) => {
  const r = await fetch(`/api/media?id=${encodeURIComponent(m.id)}&type=${m.resourceType}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  if (!r.ok) throw new Error(await readError(r));
  items = items.filter((x) => x.id !== m.id);
  emit();
};

/** Small preview image for any media type (Cloudinary transformations) */
export const thumbUrl = (m: Pick<CloudMedia, 'url' | 'type'>, size = 480) => {
  const t = `c_fill,w_${size},h_${size},q_auto`;
  if (m.type === 'image') return m.url.replace('/upload/', `/upload/${t},f_auto/`);
  if (m.type === 'pdf') return m.url.replace('/upload/', `/upload/pg_1,${t}/`).replace(/\.pdf$/i, '.jpg');
  if (m.type === 'video') return m.url.replace('/upload/', `/upload/so_1,${t}/`).replace(/\.[a-z0-9]+$/i, '.jpg');
  return '';
};

/**
 * Upload one image for use on the website: Cloudinary when the media server
 * is available (real web address), otherwise kept in this browser.
 */
export const uploadImageForSite = async (file: File, onProgress?: (pct: number) => void): Promise<{ url: string; cloud: boolean }> => {
  if (!/^image\//.test(file.type)) throw new Error('Please choose an image (JPG, PNG or WebP).');
  try {
    const [m] = await uploadCloudMedia([file], onProgress);
    return { url: m.url, cloud: true };
  } catch (e) {
    if (e instanceof Error && /plan|Only images|small enough/.test(e.message)) throw e;
    const img = await prepareImage(file);
    return { url: img.dataUrl, cloud: false };
  }
};

/** Check in the browser that a link really shows an image */
const probeImage = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    const t = setTimeout(() => reject(new Error('timeout')), 12000);
    img.onload = () => (clearTimeout(t), img.naturalWidth > 0 ? resolve() : reject(new Error('empty')));
    img.onerror = () => (clearTimeout(t), reject(new Error('not an image')));
    img.src = src;
  });

/**
 * Use an image from a web link. It is copied into the Cloudinary library
 * (so it keeps working even if the other site removes it); if that isn't
 * possible, the link itself is used.
 */
export const importImageFromUrl = async (link: string): Promise<{ url: string; cloud: boolean }> => {
  const url = link.trim();
  if (!/^https?:\/\/\S+$/i.test(url)) throw new Error('Paste a full image link starting with https://');
  let serverError: string | null = null;
  try {
    const r = await fetch('/api/media/url', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const d = (await r.json().catch(() => ({}))) as { item?: CloudMedia; error?: string };
    if (r.ok && d.item) {
      refreshCloudMedia();
      return { url: d.item.url, cloud: true };
    }
    serverError = d.error ?? null;
  } catch {
    /* server unreachable → try the link directly */
  }
  try {
    await probeImage(url);
    return { url, cloud: false };
  } catch {
    throw new Error(serverError ?? 'Couldn’t load an image from that link. Make sure it opens a picture.');
  }
};

export const formatBytes =(b: number) =>
  b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
