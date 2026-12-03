import { AlertTriangle, SearchX } from 'lucide-react';

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
      <AlertTriangle className="text-red-400" size={40} aria-hidden="true" />
      <div>
        <h3 className="text-lg font-semibold text-red-300">Something went wrong</h3>
        <p className="mt-1 max-w-md text-sm text-zinc-400">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg bg-accent-2 px-5 py-2 text-sm font-medium text-white transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-2"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, icon: Icon = SearchX }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-zinc-800 bg-surface px-6 py-12 text-center">
      <Icon className="text-zinc-600" size={40} aria-hidden="true" />
      <h3 className="text-lg font-semibold text-zinc-200">{title}</h3>
      {message && <p className="max-w-md text-sm text-zinc-500">{message}</p>}
    </div>
  );
}
