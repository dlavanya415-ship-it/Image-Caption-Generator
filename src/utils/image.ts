import type { ImageSelection, SamplePhoto } from '../types/caption';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const VALID_MIME_MAP: Record<string, 'image/jpeg' | 'image/png' | 'image/webp'> = {
  'image/jpeg': 'image/jpeg',
  'image/jpg': 'image/jpeg',
  'image/png': 'image/png',
  'image/webp': 'image/webp',
};

export function validateImageFile(file: File): {
  valid: boolean;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
  error?: string;
} {
  const mime = VALID_MIME_MAP[file.type.toLowerCase()];
  if (!mime) {
    return {
      valid: false,
      error: 'Unsupported format. Please choose a JPG, PNG, or WEBP image.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image is ${formatBytes(file.size)}, which exceeds the 10 MB limit.`,
    };
  }

  return { valid: true, mimeType: mime };
}

function loadDimensions(dataUrl: string): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({});
    img.src = dataUrl;
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

export async function fileToImageSelection(file: File): Promise<ImageSelection> {
  const check = validateImageFile(file);
  if (!check.valid || !check.mimeType) {
    throw new Error(check.error || 'Invalid image file.');
  }

  const dataUrl = await readBlobAsDataUrl(file);
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const dims = await loadDimensions(dataUrl);

  return {
    previewUrl: dataUrl,
    base64,
    mimeType: check.mimeType,
    fileName: file.name || 'pasted-image',
    fileSizeBytes: file.size,
    width: dims.width,
    height: dims.height,
  };
}

export async function sampleToImageSelection(sample: SamplePhoto): Promise<ImageSelection> {
  const response = await fetch(sample.src);
  if (!response.ok) {
    throw new Error('Could not load sample image.');
  }

  const blob = await response.blob();
  const mimeType = VALID_MIME_MAP[blob.type.toLowerCase()] || 'image/jpeg';
  const dataUrl = await readBlobAsDataUrl(blob);
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const dims = await loadDimensions(dataUrl);

  return {
    previewUrl: dataUrl,
    base64,
    mimeType,
    fileName: `${sample.title.toLowerCase().replace(/\s+/g, '-')}.jpg`,
    fileSizeBytes: blob.size,
    width: dims.width,
    height: dims.height,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
