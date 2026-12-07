import { useRef, useState } from 'react';
import { ImageIcon, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { SAMPLE_PHOTOS, type ImageSelection, type SamplePhoto } from '../types/caption';
import { formatBytes } from '../utils/image';

interface ImageUploaderProps {
  image: ImageSelection | null;
  isLoadingSample: boolean;
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SamplePhoto) => void;
  onRemoveImage: () => void;
}

export function ImageUploader({
  image,
  isLoadingSample,
  onFileSelected,
  onSampleSelected,
  onRemoveImage,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [brokenSamples, setBrokenSamples] = useState<Record<string, boolean>>({});
  const [previewBroken, setPreviewBroken] = useState(false);

  const handleOpenPicker = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewBroken(false);
      onFileSelected(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setPreviewBroken(false);
      onFileSelected(file);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Upload image file"
      />

      {image ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
            {previewBroken ? (
              <div className="flex h-64 w-full flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
                <ImageIcon className="h-8 w-8" aria-hidden="true" />
                <span className="text-sm font-medium">{image.fileName}</span>
              </div>
            ) : (
              <img
                src={image.previewUrl}
                alt={`Preview of ${image.fileName}`}
                referrerPolicy="no-referrer"
                onError={() => setPreviewBroken(true)}
                className="mx-auto max-h-72 w-full object-contain"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {image.fileName}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                <span>{image.mimeType.replace('image/', '').toUpperCase()}</span>
                {image.width && image.height && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {image.width}×{image.height}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{formatBytes(image.fileSizeBytes)}</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenPicker}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                onClick={onRemoveImage}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-red-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={handleOpenPicker}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenPicker();
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            aria-label="Upload an image by clicking, dragging and dropping, or pasting from clipboard"
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-9 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isDragging
                ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 hover:bg-zinc-100/70 dark:border-zinc-700 dark:bg-zinc-950/60 dark:hover:border-zinc-600 dark:hover:bg-zinc-900/60'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-transform duration-150 group-hover:scale-105 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Drop an image here, or click to browse
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              JPG, PNG, or WEBP up to 10 MB · Paste anywhere with Ctrl+V or Cmd+V
            </p>
          </div>

          <div id="samples">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Or start with a sample image
              </span>
              <span>One-click preview</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isLoadingSample}
                  onClick={() => {
                    setPreviewBroken(false);
                    onSampleSelected(sample);
                  }}
                  className="group overflow-hidden rounded-lg border border-zinc-200 bg-white text-left transition-colors hover:border-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                    {brokenSamples[sample.id] ? (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-200 to-zinc-100 text-zinc-500 dark:from-zinc-800 dark:to-zinc-900 dark:text-zinc-400">
                        <ImageIcon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    ) : (
                      <img
                        src={sample.src}
                        alt={sample.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenSamples((prev) => ({ ...prev, [sample.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <p className="truncate px-2 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {sample.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
