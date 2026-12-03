import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDownUp, ExternalLink, Heart, Users } from 'lucide-react';
import ArtistCard from '../components/ArtistCard.jsx';
import AlbumCard from '../components/AlbumCard.jsx';
import TrackCard from '../components/TrackCard.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import Section from '../components/Section.jsx';
import LoadMore from '../components/LoadMore.jsx';
import { CardsGridSkeleton, RowsSkeleton } from '../components/LoadingSkeleton.jsx';
import { EmptyState, ErrorState } from '../components/StateMessages.jsx';
import useFetch from '../hooks/useFetch.js';
import { useFavorites, pushRecentArtist } from '../hooks/useFavorites.js';
import { usePreviewPlayer } from '../hooks/usePreviewPlayer.jsx';
import { formatFans } from '../utils/formatters';
import * as deezer from '../services/deezer.js';

const GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

export default function ArtistDetail() {
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { play, current } = usePreviewPlayer();
  const [sort, setSort] = useState('newest'); // 'newest' | 'oldest'
  const [reloadKey, setReloadKey] = useState(0);

  const artist = useFetch(() => deezer.getArtist(id), `artist-${id}`);
  const top = useFetch(() => deezer.getArtistTopTracks(id), `top-${id}`);
  const related = useFetch(() => deezer.getRelatedArtists(id), `related-${id}`);

  // Discography: Deezer paginates /artist/{id}/albums 25 per page,
  // so we accumulate pages via the `next` URL.
  const [albums, setAlbums] = useState([]);
  const [albumsTotal, setAlbumsTotal] = useState(0);
  const [albumsNext, setAlbumsNext] = useState(null);
  const [albumsLoading, setAlbumsLoading] = useState(true);
  const [albumsError, setAlbumsError] = useState(null);
  const [loadingMoreAlbums, setLoadingMoreAlbums] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setAlbumsLoading(true);
    setAlbumsError(null);
    setAlbums([]);
    deezer
      .getArtistAlbums(id)
      .then((res) => {
        if (cancelled) return;
        setAlbums(res.data?.filter(Boolean) ?? []);
        setAlbumsTotal(res.total ?? 0);
        setAlbumsNext(res.next ?? null);
      })
      .catch((e) => !cancelled && setAlbumsError(e.message))
      .finally(() => !cancelled && setAlbumsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const loadMoreAlbums = async () => {
    if (!albumsNext) return;
    setLoadingMoreAlbums(true);
    try {
      const res = await deezer.fetchNext(albumsNext);
      setAlbums((prev) => [...prev, ...(res.data ?? [])]);
      setAlbumsNext(res.next ?? null);
    } catch {
      setAlbumsNext(null);
    } finally {
      setLoadingMoreAlbums(false);
    }
  };

  const artistData = artist.data;

  useEffect(() => {
    document.title = artistData
      ? `${artistData.name} — Artist Explorer`
      : 'Artist — Artist Explorer';
  }, [artistData]);

  // Track "recently explored" once the artist loads.
  useEffect(() => {
    if (artistData?.id != null) pushRecentArtist(artistData);
  }, [artistData?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sortedAlbums = useMemo(() => {
    const list = albums;
    const withDate = (a) => (a.release_date ? Date.parse(a.release_date) : 0);
    const copy = [...list];
    copy.sort((a, b) =>
      sort === 'newest' ? withDate(b) - withDate(a) : withDate(a) - withDate(b)
    );
    return copy;
  }, [albums, sort]);

  if (artist.loading) {
    return (
      <div className="py-10">
        <CardsGridSkeleton count={1} shape="round" />
        <p className="sr-only">Loading artist…</p>
        <div className="mt-10 space-y-3">
          <CardsGridSkeleton count={5} />
        </div>
      </div>
    );
  }

  if (artist.error) {
    return (
      <div className="py-16">
        <ErrorState message={artist.error} onRetry={artist.reload} />
        <p className="mt-4 text-center text-sm text-zinc-500">
          <Link to="/" className="underline hover:text-zinc-300">
            Back to home
          </Link>
        </p>
      </div>
    );
  }

  const fav = isFavorite(artistData.id);

  return (
    <div className="space-y-12 py-8">
      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-gradient-to-br from-surface-2 to-surface p-6 sm:p-10">
        <div
          className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-accent/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:items-end">
          <ImageWithFallback
            src={artistData.picture_xl || artistData.picture_big}
            alt={artistData.name}
            className="h-40 w-40 rounded-full object-cover shadow-2xl shadow-black/50 sm:h-48 sm:w-48"
            iconSize={64}
          />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-xs font-medium tracking-widest text-zinc-400 uppercase">
              Artist
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl">
              {artistData.name}
            </h1>
            <p className="mt-3 flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-400 sm:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Users size={15} aria-hidden="true" />
                {formatFans(artistData.nb_fan)}
              </span>
              <span>{albumsTotal || sortedAlbums.length} albums & singles</span>
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <button
                type="button"
                onClick={() => toggleFavorite(artistData)}
                aria-pressed={fav}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  fav
                    ? 'bg-accent-2 text-white'
                    : 'border border-zinc-600 text-zinc-200 hover:border-accent-2 hover:text-white'
                }`}
              >
                <Heart size={16} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" />
                {fav ? 'Saved to favorites' : 'Add to favorites'}
              </button>
              {artistData.link && (
                <a
                  href={artistData.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-5 py-2.5 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  Open on Deezer
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Top tracks */}
      <Section id="top-tracks" title="Top Tracks">
        {top.loading ? (
          <RowsSkeleton count={5} />
        ) : top.error ? (
          <EmptyState title="Top tracks unavailable" message={top.error} />
        ) : (
          <div className="grid gap-2 lg:grid-cols-2">
            {(top.data?.data ?? []).slice(0, 10).map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                playingId={current?.id}
                onPlay={play}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Discography */}
      <Section
        id="discography"
        title="Discography"
        action={
          <button
            type="button"
            onClick={() => setSort((s) => (s === 'newest' ? 'oldest' : 'newest'))}
            aria-label={`Sort albums by ${sort === 'newest' ? 'oldest' : 'newest'} first`}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-surface px-4 py-1.5 text-xs text-zinc-300 transition hover:border-zinc-600"
          >
            <ArrowDownUp size={13} aria-hidden="true" />
            {sort === 'newest' ? 'Newest first' : 'Oldest first'}
          </button>
        }
      >
        {albumsLoading ? (
          <CardsGridSkeleton count={10} />
        ) : albumsError ? (
          <ErrorState
            message={albumsError}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        ) : sortedAlbums.length === 0 ? (
          <EmptyState
            title="No albums found"
            message="This artist has no releases available on Deezer."
          />
        ) : (
          <>
            <div className={GRID}>
              {sortedAlbums.map((album) => (
                <AlbumCard key={`${album.id}-${album.record_type}`} album={album} />
              ))}
            </div>
            <div className="mt-6 space-y-3">
              <LoadMore
                hasMore={Boolean(albumsNext)}
                loading={loadingMoreAlbums}
                onClick={loadMoreAlbums}
              />
              <p className="text-center text-xs text-zinc-600">
                Showing {sortedAlbums.length} of {albumsTotal} releases
              </p>
            </div>
          </>
        )}
      </Section>

      {/* Related artists */}
      <Section id="related" title="Related Artists">
        {related.loading ? (
          <CardsGridSkeleton count={5} shape="round" />
        ) : related.error || related.data?.data?.length === 0 ? (
          <EmptyState
            title="No related artists"
            message="Deezer has no related-artist suggestions for this artist."
          />
        ) : (
          <div className={GRID}>
            {related.data?.data
              ?.slice(0, 10)
              .map((rel) => (
                <ArtistCard
                  key={rel.id}
                  artist={rel}
                  isFavorite={isFavorite(rel.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
          </div>
        )}
      </Section>
    </div>
  );
}
