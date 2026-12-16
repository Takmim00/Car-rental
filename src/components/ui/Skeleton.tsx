export interface SkeletonProps {
  className?: string;
}

/**
 * Low-contrast Atelier Nocturne loading block (respects prefers-reduced-motion).
 */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse border border-hairline bg-surface-2 ${className}`}
    />
  );
}

export function CarCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border border-hairline bg-surface"
    >
      <Skeleton className="aspect-[16/10] w-full border-x-0 border-t-0" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <div className="flex items-center justify-between border-t border-hairline px-5 py-4">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  );
}

export function TableSkeleton({
  rows = 4,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="w-full border border-hairline bg-surface"
    >
      <div className="grid grid-cols-5 gap-4 border-b border-hairline bg-inset px-4 py-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-20" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid grid-cols-5 gap-4 border-b border-hairline px-4 py-4 last:border-b-0"
        >
          {Array.from({ length: columns }).map((_, cIdx) => (
            <Skeleton key={cIdx} className="h-4 w-full max-w-[140px]" />
          ))}
        </div>
      ))}
    </div>
  );
}
