interface CaptionSkeletonProps {
  count?: number;
}

export function CaptionSkeleton({ count = 4 }: CaptionSkeletonProps) {
  return (
    <div className="flex flex-col gap-4" aria-label="Generating captions" role="status">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
              <div className="h-8 w-20 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/80" />
            <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/80" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/80" />
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div className="h-3.5 w-28 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-3.5 w-24 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
