/**
 * Prepare an uploaded image for storage: validate, scale down, and re-encode
 * (WebP keeps transparency). Keeps browser storage small until media
 * storage (Cloudinary) is connected.
 */

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_UPLOAD_MB = 8;

export interface PreparedImage {
  dataUrl: string;
  width: number;
  height: number;
}

export const prepareImage = (file: File, maxSide = 1400): Promise<PreparedImage> =>
  new Promise((resolve, reject) => {
    if (!ACCEPT.includes(file.type)) return reject(new Error('Please choose a JPG, PNG or WebP image.'));
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return reject(new Error(`That image is over ${MAX_UPLOAD_MB} MB.`));

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        return reject(new Error('This browser could not process the image.'));
      }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      let dataUrl = canvas.toDataURL('image/webp', 0.86);
      // Older browsers without WebP encoding fall back to PNG/JPEG
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = file.type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.86);
      }
      resolve({ dataUrl, width: w, height: h });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file could not be read as an image.'));
    };
    img.src = url;
  });

export const IMAGE_ACCEPT = ACCEPT.join(',');
