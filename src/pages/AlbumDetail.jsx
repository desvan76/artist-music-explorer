import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Disc3, ExternalLink, Music2 } from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import TrackCard from '../components/TrackCard.jsx';
import { RowsSkeleton } from '../components/LoadingSkeleton.jsx';
import { EmptyState, ErrorState } from '../components/StateMessages.jsx';
import useFetch from '../hooks/useFetch.js';
import { usePreviewPlayer } from '../hooks/usePreviewPlayer.jsx';
import { formatDate, formatTotalDuration } from '../utils/formatters';
import * as deezer from '../services/deezer.js';

export default function AlbumDetail() {
  const { id } = useParams();
  const { play, current } = usePreviewPlayer();

  const album = useFetch(() => deezer.getAlbum(id), `album-${id}`);

  useEffect(() => {
    document.title = album.data
      ? `${album.data.title} — ${album.data.artist?.name ?? 'Album'} — Artist Explorer`
      : 'Album — Artist Explorer';
  }, [album.data]);

  // The album endpoint embeds a tracklist; fetch tracks separately only
  // when the embedded list is missing or shorter than the declared total
  // (avoids duplicate requests).
  const embedded = album.data?.tracks;
  const hasFullTracklist =
    embedded?.data?.length && embedded.total <= embedded.data.length;
  const tracksData = hasFullTracklist ? { data: embedded.data } : null;
  const tracks = useFetch(
    () => (tracksData ? Promise.resolve(tracksData) : deezer.getAlbumTracks(id)),
    `album-tracks-${id}-${tracksData ? 'embedded' : 'fetch'}`
  );

  const totalDuration = useMemo(
    () => (tracks.data?.data ?? []).reduce((sum, t) => sum + (t.duration || 0), 0),
    [tracks.data]
  );

  if (album.loading) {
    return (
      <div className="space-y-6 py-10">
        <div className="skeleton h-48 w-48 rounded-xl" />
        <RowsSkeleton count={8} />
      </div>
    );
  }

  if (album.error) {
    return (
      <div className="py-16">
        <ErrorState message={album.error} onRetry={album.reload} />
      </div>
    );
  }

  const data = album.data;
  const artistId = data.artist?.id;

  return (
    <div className="space-y-10 py-8">
      <header className="flex flex-col items-center gap-8 rounded-2xl border border-zinc-800/60 bg-gradient-to-br from-surface-2 to-surface p-6 sm:flex-row sm:items-end sm:p-10">
        <ImageWithFallback
          src={data.cover_xl || data.cover_big || data.cover}
          alt={`${data.title} cover`}
          className="h-44 w-44 rounded-xl object-cover shadow-2xl shadow-black/50 sm:h-56 sm:w-56"
          iconSize={64}
        />
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="flex items-center justify-center gap-1.5 text-xs font-medium tracking-widest text-zinc-400 uppercase sm:justify-start">
            <Disc3 size={13} aria-hidden="true" />
            {data.record_type ? data.record_type.replace('_', ' ') : 'Album'}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {data.title}
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            by{' '}
            {artistId ? (
              <Link
                to={`/artist/${artistId}`}
                className="font-medium text-zinc-100 underline-offset-2 hover:underline"
              >
                {data.artist?.name}
              </Link>
            ) : (
              data.artist?.name ?? 'Unknown artist'
            )}
          </p>
          <p className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-500 sm:justify-start">
            <span>{formatDate(data.release_date)}</span>
            <span className="inline-flex items-center gap-1">
              <Music2 size={12} aria-hidden="true" />
              {data.nb_tracks ?? tracks.data?.total ?? '—'} tracks
            </span>
            {totalDuration > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock size={12} aria-hidden="true" />
                {formatTotalDuration(totalDuration)}
              </span>
            )}
          </p>
          {data.link && (
            <a
              href={data.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-zinc-700 px-5 py-2.5 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              <ExternalLink size={15} aria-hidden="true" />
              Open on Deezer
            </a>
          )}
        </div>
      </header>

      <section aria-labelledby="tracklist-heading">
        <h2 id="tracklist-heading" className="mb-4 text-xl font-bold tracking-tight">
          Tracklist
        </h2>
        {tracks.loading ? (
          <RowsSkeleton count={10} />
        ) : tracks.error ? (
          <ErrorState message={tracks.error} onRetry={tracks.reload} />
        ) : (tracks.data?.data ?? []).length === 0 ? (
          <EmptyState title="No tracks available" />
        ) : (
          <ol className="space-y-2">
            {(tracks.data?.data ?? []).map((track, i) => (
              <li key={track.id}>
                <div className="flex items-center gap-3">
                  <span className="w-6 text-right text-sm text-zinc-600 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <TrackCard
                      track={{
                        ...track,
                        artist: track.artist || data.artist,
                        album: track.album?.id
                          ? track.album
                          : {
                              id: data.id,
                              title: data.title,
                              cover_medium: data.cover_medium,
                              cover_small: data.cover_small,
                            },
                      }}
                      playingId={current?.id}
                      onPlay={play}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
