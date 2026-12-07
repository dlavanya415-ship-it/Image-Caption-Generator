import { useCallback, useEffect, useMemo, useState } from 'react';
import { ImagePlus, Moon, RefreshCw, Sun } from 'lucide-react';
import { CaptionCard } from './components/CaptionCard';
import { CaptionSettings } from './components/CaptionSettings';
import { CaptionSkeleton } from './components/CaptionSkeleton';
import { ImageUploader } from './components/ImageUploader';
import { ToastContainer } from './components/ToastContainer';
import {
  PLATFORMS,
  SAMPLE_PHOTOS,
  type GeneratedCaption,
  type ImageSelection,
  type LengthOption,
  type PlatformOption,
  type SamplePhoto,
  type ToastMessage,
  type ToneOption,
} from './types/caption';
import { fileToImageSelection, sampleToImageSelection } from './utils/image';

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('framenote-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [image, setImage] = useState<ImageSelection | null>(null);
  const [isLoadingSample, setIsLoadingSample] = useState(false);

  const [platform, setPlatform] = useState<PlatformOption>('Instagram');
  const [tone, setTone] = useState<ToneOption>('Casual');
  const [length, setLength] = useState<LengthOption>('Medium');
  const [includeEmojis, setIncludeEmojis] = useState(true);
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [context, setContext] = useState('');
  const [variationCount, setVariationCount] = useState(4);

  const [captions, setCaptions] = useState<GeneratedCaption[]>([]);
  const [sceneSummary, setSceneSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const platformMeta = useMemo(
    () => PLATFORMS.find((p) => p.id === platform) || PLATFORMS[0],
    [platform]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('framenote-theme', theme);
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      try {
        const selection = await fileToImageSelection(file);
        setImage(selection);
        setCaptions([]);
        setSceneSummary('');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to load the selected image.';
        pushToast({
          type: 'error',
          title: 'Image could not be loaded',
          description: message,
        });
      }
    },
    [pushToast]
  );

  const handleSampleSelected = useCallback(
    async (sample: SamplePhoto) => {
      setIsLoadingSample(true);
      try {
        const selection = await sampleToImageSelection(sample);
        setImage(selection);
        setCaptions([]);
        setSceneSummary('');
        setContext((prev) => (prev.trim() ? prev : sample.suggestedContext));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to load sample image.';
        pushToast({
          type: 'error',
          title: 'Sample unavailable',
          description: message,
        });
      } finally {
        setIsLoadingSample(false);
      }
    },
    [pushToast]
  );

  const handleRemoveImage = () => {
    setImage(null);
    setCaptions([]);
    setSceneSummary('');
  };

  // Global clipboard paste support (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleFileSelected(file).then(() => {
              pushToast({
                type: 'info',
                title: 'Image pasted from clipboard',
                description: 'Ready to generate captions.',
              });
            });
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFileSelected, pushToast]);

  const handleGenerate = useCallback(async () => {
    if (!image) {
      pushToast({
        type: 'error',
        title: 'No image selected',
        description: 'Upload, paste, or pick a sample image first.',
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: image.base64,
          mimeType: image.mimeType,
          platform,
          tone,
          length,
          includeEmojis,
          includeHashtags,
          context: context.trim(),
          variationCount,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        sceneSummary?: string;
        captions?: Array<{ id: string; angle: string; text: string }>;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Caption generation failed.');
      }

      const formatted: GeneratedCaption[] = (data.captions || []).map((item) => ({
        id: item.id,
        angle: item.angle,
        text: item.text,
        originalText: item.text,
      }));

      setCaptions(formatted);
      setSceneSummary(data.sceneSummary || '');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong while generating captions.';
      pushToast({
        type: 'error',
        title: 'Generation failed',
        description: message,
      });
    } finally {
      setIsGenerating(false);
    }
  }, [
    context,
    image,
    includeEmojis,
    includeHashtags,
    length,
    platform,
    pushToast,
    tone,
    variationCount,
  ]);

  // Ctrl+Enter / Cmd+Enter quick generate shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && image && !isGenerating) {
        e.preventDefault();
        handleGenerate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGenerate, image, isGenerating]);

  const handleUpdateCaptionText = (id: string, nextText: string) => {
    setCaptions((prev) =>
      prev.map((cap) => (cap.id === id ? { ...cap, text: nextText } : cap))
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-150 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#studio"
            className="text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 dark:text-zinc-100"
          >
            FrameNote
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="#studio"
              className="transition-colors hover:text-zinc-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-zinc-100"
            >
              Studio
            </a>
            <a
              href="#samples"
              onClick={(e) => {
                if (image) {
                  e.preventDefault();
                  handleRemoveImage();
                }
              }}
              className="transition-colors hover:text-zinc-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-zinc-100"
            >
              Sample Photos
            </a>
            <a
              href="#shortcuts"
              className="transition-colors hover:text-zinc-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-zinc-100"
            >
              Shortcuts
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span>Dark mode</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Light mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main id="studio" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-balance text-zinc-900 sm:text-3xl dark:text-zinc-100">
            Turn any photo into tailored social captions
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-400">
            Upload, drop, or paste an image from your clipboard, choose your platform and voice, and
            edit ready-to-publish caption variations in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Image Upload & Customization */}
          <section
            aria-label="Image upload and caption settings"
            className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="space-y-6">
              <ImageUploader
                image={image}
                isLoadingSample={isLoadingSample}
                onFileSelected={handleFileSelected}
                onSampleSelected={handleSampleSelected}
                onRemoveImage={handleRemoveImage}
              />

              <CaptionSettings
                platform={platform}
                tone={tone}
                length={length}
                includeEmojis={includeEmojis}
                includeHashtags={includeHashtags}
                context={context}
                variationCount={variationCount}
                hasImage={Boolean(image)}
                isGenerating={isGenerating}
                onPlatformChange={setPlatform}
                onToneChange={setTone}
                onLengthChange={setLength}
                onIncludeEmojisChange={setIncludeEmojis}
                onIncludeHashtagsChange={setIncludeHashtags}
                onContextChange={setContext}
                onVariationCountChange={setVariationCount}
                onGenerate={handleGenerate}
              />
            </div>
          </section>

          {/* Right Column: Generated Caption Cards */}
          <section aria-label="Generated captions" className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Generated Captions
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{platformMeta.shortLabel}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{tone}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{length}</span>
                </p>
              </div>

              {image && (
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerate}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{captions.length > 0 ? 'Regenerate' : 'Generate'}</span>
                </button>
              )}
            </div>

            {sceneSummary && !isGenerating && (
              <div className="mb-4 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                  Visual context:{' '}
                </span>
                {sceneSummary}
              </div>
            )}

            {isGenerating ? (
              <CaptionSkeleton count={variationCount} />
            ) : captions.length > 0 ? (
              <div className="flex flex-col gap-4">
                {captions.map((caption, index) => (
                  <CaptionCard
                    key={caption.id}
                    caption={caption}
                    index={index}
                    platformMeta={platformMeta}
                    onUpdateText={handleUpdateCaptionText}
                    onCopied={() =>
                      pushToast({
                        type: 'success',
                        title: 'Caption copied to clipboard',
                      })
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {image ? 'Ready to write captions' : 'Your captions will appear here'}
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {image
                    ? 'Adjust platform, tone, and length on the left, then click Generate Captions or press Ctrl+Enter.'
                    : 'Upload a JPG, PNG, or WEBP photo, paste directly from your clipboard, or try one of the sample scenes.'}
                </p>
                {!image && (
                  <button
                    type="button"
                    disabled={isLoadingSample}
                    onClick={() => handleSampleSelected(SAMPLE_PHOTOS[0])}
                    className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  >
                    Try with Artisan Coffee sample
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Clean Footer with Shortcuts */}
      <footer
        id="shortcuts"
        className="mt-12 border-t border-zinc-200 bg-white/70 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-zinc-400">
          <p>FrameNote · AI Image Caption Studio</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>
              <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                Ctrl / Cmd + V
              </kbd>{' '}
              Paste image
            </span>
            <span>
              <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                Ctrl / Cmd + Enter
              </kbd>{' '}
              Generate captions
            </span>
          </div>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
