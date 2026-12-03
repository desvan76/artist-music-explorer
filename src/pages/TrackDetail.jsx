import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Disc3, ExternalLink, Music2, Pause, Play } from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import { DetailHeaderSkeleton } from '../components/LoadingSkeleton.jsx';
import { ErrorState } from '../components/StateMessages.jsx';
import useFetch from '../hooks/useFetch.js';
import { usePreviewPlayer } from '../hooks/usePreviewPlayer.jsx';
import { formatDuration } from '../utils/formatters';
import * as deezer from '../services/deezer.js';

export default function TrackDetail() {
  const { id } = useParams();
  const track = useFetch(() => deezer.getTrack(id), `track-${id}`);
  const { play, current, playing } = usePreviewPlayer();
  const isCurrent = current && String(current.id) === String(id);
  const isPlaying = isCurrent && playing;

  useEffect(() => {
    document.title = track.data
      ? `${track.data.title} — ${track.data.artist?.name ?? 'Track'} — Artist Explorer`
      : 'Track — Artist Explorer';
  }, [track.data]);

  if (track.loading) {
    return (
      <div className="py-10">
        <DetailHeaderSkeleton />
      </div>
    );
  }

  if (track.error) {
    return (
      <div className="py-16">
        <ErrorState message={track.error} onRetry={track.reload} />
      </div>
    );
  }

  const data = track.data;

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-10">
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-zinc-800/60 bg-gradient-to-br from-surface-2 to-surface p-6 sm:p-10">
        <ImageWithFallback
          src={data.album?.cover_xl || data.album?.cover_big || data.album?.cover}
          alt={`${data.album?.title ?? data.title} cover`}
          className="h-44 w-44 rounded-xl object-cover shadow-2xl shadow-black/50"
          iconSize={64}
        />
        <div className="text-center">
          <p className="flex items-center justify-center gap-1.5 text-xs font-medium tracking-widest text-zinc-400 uppercase">
            <Music2 size={13} aria-hidden="true" /> Track
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
            {data.title}
          </h1>
          {data.explicit_lyrics && (
            <span className="mt-2 inline-block rounded bg-zinc-700 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
              Explicit
            </span>
          )}
          <p className="mt-3 text-sm text-zinc-400">
            by{' '}
            <Link
              to={`/artist/${data.artist?.id}`}
              className="font-medium text-zinc-100 hover:underline"
            >
              {data.artist?.name ?? 'Unknown artist'}
            </Link>
            {' • from '}
            <Link
              to={`/album/${data.album?.id}`}
              className="inline-flex items-center gap-1 font-medium text-zinc-100 hover:underline"
            >
              <Disc3 size={12} aria-hidden="true" />
              {data.album?.title ?? 'Unknown album'}
            </Link>
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-500">
            <Clock size={12} aria-hidden="true" />
            {formatDuration(data.duration)}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {data.preview ? (
              <button
                type="button"
                onClick={() => play(data)}
                className="inline-flex items-center gap-2 rounded-full bg-accent-2 px-6 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
              >
                {isPlaying ? (
                  <Pause size={16} aria-hidden="true" />
                ) : (
                  <Play size={16} aria-hidden="true" />
                )}
                {isPlaying ? 'Pause preview' : 'Play 30s preview'}
              </button>
            ) : (
              <p className="rounded-full border border-zinc-700 px-6 py-2.5 text-sm text-zinc-500">
                No preview available
              </p>
            )}
            {data.link && (
              <a
                href={data.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-6 py-2.5 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-white"
              >
                <ExternalLink size={15} aria-hidden="true" />
                Open on Deezer
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
