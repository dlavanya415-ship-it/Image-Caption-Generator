import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, Pencil, RotateCcw, X } from 'lucide-react';
import type { GeneratedCaption, PlatformMeta } from '../types/caption';

interface CaptionCardProps {
  caption: GeneratedCaption;
  index: number;
  platformMeta: PlatformMeta;
  onUpdateText: (id: string, nextText: string) => void;
  onCopied: () => void;
}

export function CaptionCard({
  caption,
  index,
  platformMeta,
  onUpdateText,
  onCopied,
}: CaptionCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(caption.text);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraftText(caption.text);
  }, [caption.text]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  const activeText = isEditing ? draftText : caption.text;
  const charCount = activeText.length;
  const isOverLimit = charCount > platformMeta.charLimit;
  const isEdited = caption.text !== caption.originalText;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      onCopied();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea
      const el = document.createElement('textarea');
      el.value = activeText;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      onCopied();
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveEdit = () => {
    const trimmed = draftText.trim();
    if (trimmed) {
      onUpdateText(caption.id, trimmed);
    } else {
      setDraftText(caption.text);
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setDraftText(caption.text);
    setIsEditing(false);
  };

  const handleResetOriginal = () => {
    onUpdateText(caption.id, caption.originalText);
    setDraftText(caption.originalText);
    setIsEditing(false);
  };

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-150 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span className="font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-zinc-700 dark:text-zinc-300">{caption.angle}</span>
          {isEdited && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-blue-600 dark:text-blue-400">Edited</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              {isEdited && (
                <button
                  type="button"
                  onClick={handleResetOriginal}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-3.5">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={4}
            aria-label={`Edit caption ${index + 1}`}
            className="w-full resize-y rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-[15px] leading-relaxed text-zinc-900 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-blue-500 dark:focus:bg-zinc-950"
          />
        ) : (
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-800 dark:text-zinc-200">
            {caption.text}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{charCount} chars</span>
          <span aria-hidden="true">·</span>
          <span>{activeText.trim() ? activeText.trim().split(/\s+/).length : 0} words</span>
        </div>

        <div className="flex items-center gap-1.5">
          {isOverLimit ? (
            <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                Exceeds {platformMeta.limitLabel}
              </span>
            </span>
          ) : (
            <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              Fits {platformMeta.limitLabel}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
