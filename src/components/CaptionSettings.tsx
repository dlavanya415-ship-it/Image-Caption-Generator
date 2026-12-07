import { Loader2, Sparkles } from 'lucide-react';
import {
  LENGTHS,
  PLATFORMS,
  TONES,
  type LengthOption,
  type PlatformOption,
  type ToneOption,
} from '../types/caption';

interface CaptionSettingsProps {
  platform: PlatformOption;
  tone: ToneOption;
  length: LengthOption;
  includeEmojis: boolean;
  includeHashtags: boolean;
  context: string;
  variationCount: number;
  hasImage: boolean;
  isGenerating: boolean;
  onPlatformChange: (value: PlatformOption) => void;
  onToneChange: (value: ToneOption) => void;
  onLengthChange: (value: LengthOption) => void;
  onIncludeEmojisChange: (value: boolean) => void;
  onIncludeHashtagsChange: (value: boolean) => void;
  onContextChange: (value: string) => void;
  onVariationCountChange: (value: number) => void;
  onGenerate: () => void;
}

export function CaptionSettings({
  platform,
  tone,
  length,
  includeEmojis,
  includeHashtags,
  context,
  variationCount,
  hasImage,
  isGenerating,
  onPlatformChange,
  onToneChange,
  onLengthChange,
  onIncludeEmojisChange,
  onIncludeHashtagsChange,
  onContextChange,
  onVariationCountChange,
  onGenerate,
}: CaptionSettingsProps) {
  const isAltText = platform === 'General / SEO Alt-Text';

  return (
    <div className="space-y-5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
      {/* Platform Selector */}
      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold tracking-wide text-zinc-700 dark:text-zinc-300">
            Platform
          </label>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Optimizes hook &amp; length
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Target platform">
          {PLATFORMS.map((item) => {
            const active = platform === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onPlatformChange(item.id)}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500 dark:text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tone Selector */}
      <div>
        <label className="text-xs font-semibold tracking-wide text-zinc-700 dark:text-zinc-300">
          Tone of Voice
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Caption tone">
          {TONES.map((item) => {
            const active = tone === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => onToneChange(item)}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Caption Length */}
      <div>
        <label className="text-xs font-semibold tracking-wide text-zinc-700 dark:text-zinc-300">
          Caption Length
        </label>
        <div
          className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-950"
          role="group"
          aria-label="Caption length"
        >
          {LENGTHS.map((item) => {
            const active = length === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onLengthChange(item.id)}
                className={`rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <span className="block text-xs font-semibold whitespace-nowrap">{item.label}</span>
                <span className="block text-[11px] text-zinc-500 whitespace-nowrap dark:text-zinc-400">
                  {item.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Emojis, Hashtags & Variation Count */}
      <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Include Emojis
            </span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isAltText ? 'Omitted for SEO Alt-Text' : 'Add expressive inline accents'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isAltText ? false : includeEmojis}
            aria-label="Include Emojis"
            disabled={isAltText}
            onClick={() => onIncludeEmojisChange(!includeEmojis)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-45 ${
              includeEmojis && !isAltText
                ? 'bg-blue-600 dark:bg-blue-500'
                : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
                includeEmojis && !isAltText ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Include Relevant Hashtags
            </span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isAltText ? 'Omitted for SEO Alt-Text' : 'Append 3–5 niche discovery tags'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isAltText ? false : includeHashtags}
            aria-label="Include Relevant Hashtags"
            disabled={isAltText}
            onClick={() => onIncludeHashtagsChange(!includeHashtags)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-45 ${
              includeHashtags && !isAltText
                ? 'bg-blue-600 dark:bg-blue-500'
                : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
                includeHashtags && !isAltText ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Variations per Click
          </span>
          <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-950">
            {[3, 4, 5].map((count) => {
              const active = variationCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onVariationCountChange(count)}
                  className={`min-w-8 rounded-md px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Optional Context Input */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="caption-context"
            className="text-xs font-semibold tracking-wide text-zinc-700 dark:text-zinc-300"
          >
            Optional Context or Keywords
          </label>
          <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
            {context.length}/400
          </span>
        </div>
        <input
          id="caption-context"
          type="text"
          maxLength={400}
          value={context}
          onChange={(e) => onContextChange(e.target.value)}
          placeholder="e.g., Launching my new coffee brand in Hyderabad"
          className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-blue-500"
        />
      </div>

      {/* Primary Generate CTA */}
      <button
        type="button"
        disabled={!hasImage || isGenerating}
        onClick={onGenerate}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 dark:bg-blue-500 dark:text-zinc-950 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-zinc-900 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Analyzing Image &amp; Writing Captions...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Generate {variationCount} Captions</span>
          </>
        )}
      </button>
    </div>
  );
}
