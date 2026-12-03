import { Loader2 } from 'lucide-react';

export default function LoadMore({ onClick, loading, disabled, hasMore }) {
  if (!hasMore) return null;
  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className="flex items-center gap-2 rounded-full border border-zinc-700 bg-surface px-6 py-2.5 text-sm text-zinc-200 transition hover:border-zinc-500 hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && <Loader2 className="animate-spin" size={15} aria-hidden="true" />}
        {loading ? 'Loading…' : 'Load more'}
      </button>
    </div>
  );
}
