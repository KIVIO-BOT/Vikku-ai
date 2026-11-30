import type { UploadedScreenshot } from '../types/nexora';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_DIMENSION = 1600;

export function isSupportedImageFile(file: File): boolean {
  return ALLOWED_TYPES.has(file.type);
}

function normalizeMimeType(mime: string): 'image/png' | 'image/jpeg' | 'image/webp' {
  if (mime === 'image/png') return 'image/png';
  if (mime === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image dimensions.'));
    img.src = src;
  });
}

export async function processImageDataUrl(
  rawDataUrl: string,
  name: string,
  mimeType: string,
  sizeBytes?: number
): Promise<UploadedScreenshot> {
  const safeMime = normalizeMimeType(mimeType);
  const img = await loadImage(rawDataUrl);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  let finalDataUrl = rawDataUrl;
  let finalMime = safeMime;
  let finalW = origW;
  let finalH = origH;

  if (origW > MAX_DIMENSION || origH > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / origW, MAX_DIMENSION / origH);
    finalW = Math.round(origW * scale);
    finalH = Math.round(origH * scale);
    const canvas = document.createElement('canvas');
    canvas.width = finalW;
    canvas.height = finalH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, finalW, finalH);
      finalMime = safeMime === 'image/png' ? 'image/png' : 'image/jpeg';
      finalDataUrl = canvas.toDataURL(finalMime, 0.9);
    }
  }

  const base64 = finalDataUrl.split(',')[1] ?? '';

  return {
    id: `scr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    mimeType: finalMime,
    dataUrl: finalDataUrl,
    base64,
    width: finalW,
    height: finalH,
    sizeBytes,
    addedAt: Date.now(),
  };
}

export async function fileToUploadedScreenshot(file: File): Promise<UploadedScreenshot> {
  if (!isSupportedImageFile(file)) {
    throw new Error(`"${file.name}" is not a supported PNG, JPG, or WEBP image.`);
  }
  const dataUrl = await readBlobAsDataUrl(file);
  return processImageDataUrl(dataUrl, file.name, file.type, file.size);
}

export async function urlToUploadedScreenshot(
  url: string,
  name: string
): Promise<UploadedScreenshot> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load sample screenshot (${response.status}).`);
  }
  const blob = await response.blob();
  const dataUrl = await readBlobAsDataUrl(blob);
  return processImageDataUrl(dataUrl, name, blob.type || 'image/jpeg', blob.size);
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'Image';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
