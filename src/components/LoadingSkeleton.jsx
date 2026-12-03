export function CardSkeleton({ shape = 'square' }) {
  return (
    <div className="rounded-xl bg-surface p-3" aria-hidden="true">
      <div
        className={`skeleton w-full ${shape === 'round' ? 'aspect-square rounded-full' : 'aspect-square rounded-lg'}`}
      />
      <div className="skeleton mt-3 h-4 w-3/4" />
      <div className="skeleton mt-2 h-3 w-1/2" />
    </div>
  );
}

export function CardsGridSkeleton({ count = 8, shape = 'square' }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} shape={shape} />
      ))}
    </div>
  );
}

export function RowsSkeleton({ count = 6 }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-lg bg-surface p-3">
          <div className="skeleton h-12 w-12 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton mt-2 h-3 w-1/3" />
          </div>
          <div className="skeleton h-3 w-10" />
        </div>
      ))}
    </div>
  );
}

export function DetailHeaderSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton h-40 w-40 rounded-full md:h-56 md:w-56" />
      <div className="skeleton mt-6 h-10 w-1/2" />
      <div className="skeleton mt-3 h-4 w-1/3" />
    </div>
  );
}

export default function LoadingSkeleton({ children }) {
  return (
    <div
      className="animate-pulse"
      role="status"
      aria-label="Loading content"
    >
      {children}
    </div>
  );
}
