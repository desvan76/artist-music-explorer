import { Link } from 'react-router-dom';
import { ExternalLink, Play } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { formatDuration } from '../utils/formatters';

// Row-style track card with inline 30s preview player.
export default function TrackCard({ track, playingId, onPlay }) {
  if (!track || track.id == null) return null;
  const isPlaying = String(playingId) === String(track.id);
  const hasPreview = Boolean(track.preview);

  const main = (
    <>
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md">
        <ImageWithFallback
          src={track.album?.cover_small || track.album?.cover}
          alt=""
          className="h-12 w-12 object-cover"
          iconSize={20}
        />
        {hasPreview && (
          <span
            className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity ${
              isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <Play size={18} className="text-white" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate text-sm font-medium text-zinc-100">
          <span className="truncate">{track.title}</span>
          {track.explicit_lyrics && (
            <span
              className="shrink-0 rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300"
              title="Explicit"
            >
              E
            </span>
          )}
        </p>
        <p className="truncate text-xs text-zinc-500">
          {track.artist?.name || 'Unknown artist'}
        </p>
      </div>
      <span className="shrink-0 text-xs tabular-nums text-zinc-500">
        {formatDuration(track.duration)}
      </span>
      {track.link && (
        <a
          href={track.link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="hidden shrink-0 text-zinc-500 transition hover:text-zinc-200 sm:block"
          aria-label={`Open ${track.title} on Deezer (opens in a new tab)`}
        >
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
    </>
  );

  const hoverArea = hasPreview ? 'cursor-pointer' : '';

  return (
    <div
      role={hasPreview ? 'button' : undefined}
      tabIndex={hasPreview ? 0 : undefined}
      onClick={() => hasPreview && onPlay?.(track)}
      onKeyDown={(e) => {
        if (hasPreview && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onPlay?.(track);
        }
      }}
      aria-label={hasPreview ? `Play preview of ${track.title}` : track.title}
      className={`group flex w-full items-center gap-4 rounded-lg border border-zinc-800/50 bg-surface p-3 transition hover:border-zinc-700 hover:bg-surface-2 ${hoverArea}`}
    >
      {main}
    </div>
  );
}
