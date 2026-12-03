import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, TrendingUp } from 'lucide-react';
import SearchBar from '../components/SearchBar.jsx';
import ArtistCard from '../components/ArtistCard.jsx';
import AlbumCard from '../components/AlbumCard.jsx';
import TrackCard from '../components/TrackCard.jsx';
import Section from '../components/Section.jsx';
import { CardsGridSkeleton, RowsSkeleton } from '../components/LoadingSkeleton.jsx';
import { EmptyState, ErrorState } from '../components/StateMessages.jsx';
import useFetch from '../hooks/useFetch.js';
import { useFavorites, getRecentArtists } from '../hooks/useFavorites.js';
import { usePreviewPlayer } from '../hooks/usePreviewPlayer.jsx';
import * as deezer from '../services/deezer.js';

const GRID =
  'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export default function Home() {
  useDocumentTitle('Artist Explorer — Discover Music');
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { play, current } = usePreviewPlayer();
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const update = () => setRecent(getRecentArtists());
    update();
    // Other tabs fire "storage"; this tab updates on remount.
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, []);

  const chartArtists = useFetch(() => deezer.getChartArtists(10), 'chart-artists');
  const chartAlbums = useFetch(() => deezer.getChartAlbums(5), 'chart-albums');
  const [tracksData, setTracksData] = useState(null);
  const [tracksError, setTracksError] = useState(null);
  const [tracksLoading, setTracksLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setTracksLoading(true);
    deezer
      .getChartTracks(10)
      .then((res) => !cancelled && setTracksData(res))
      .catch((e) => !cancelled && setTracksError(e.message))
      .finally(() => !cancelled && setTracksLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // Recommended: related artists of the #1 chart artist (real API data).
  const topArtistId = chartArtists.data?.data?.[0]?.id;
  const recommended = useFetch(
    () => (topArtistId ? deezer.getRelatedArtists(topArtistId) : Promise.resolve({ data: [] })),
    `related-${topArtistId ?? 'none'}`
  );

  const featured = useMemo(() => chartArtists.data?.data?.slice(0, 5) ?? [], [chartArtists.data]);
  const popular = useMemo(
    () => chartArtists.data?.data?.slice(0, 10) ?? [],
    [chartArtists.data]
  );

  return (
    <div className="space-y-12 py-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-gradient-to-br from-surface via-surface-2 to-surface px-6 py-12 sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-2xl text-center">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-base/60 px-3 py-1 text-xs text-zinc-400">
            <Sparkles size={13} aria-hidden="true" /> Powered by the Deezer API
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Discover the artists <span className="text-gradient">behind the music</span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm text-zinc-400 sm:text-base">
            Search millions of artists, browse their discographies, and listen to
            30-second track previews.
          </p>
          <div className="mt-8 flex justify-center">
            <SearchBar autoFocus onQuery={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)} />
          </div>
        </div>
      </section>

      {/* Quick navigation */}
      <nav aria-label="Quick navigation" className="flex flex-wrap gap-3">
        {[
          { href: '#popular-artists', label: 'Popular Artists' },
          { href: '#trending-albums', label: 'Trending Albums' },
          { href: '#trending-tracks', label: 'Trending Tracks' },
          { href: '#recommended', label: 'Recommended' },
          { href: '#recent', label: 'Recently Explored' },
        ].map(({ href, label }) => (
          <a
            key={href}
            href={href}
            className="rounded-full border border-zinc-800 bg-surface px-4 py-1.5 text-sm text-zinc-300 transition hover:border-zinc-600 hover:text-white"
          >
            {label}
          </a>
        ))}
      </nav>

      {/* Featured artists */}
      <Section id="featured" title="Featured Artists">
        {chartArtists.loading ? (
          <CardsGridSkeleton count={5} shape="round" />
        ) : chartArtists.error ? (
          <ErrorState message={chartArtists.error} onRetry={chartArtists.reload} />
        ) : featured.length === 0 ? (
          <EmptyState title="Nothing to feature right now" />
        ) : (
          <div className={GRID}>
            {featured.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                isFavorite={isFavorite(artist.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Popular artists */}
      <Section id="popular-artists" title="Popular Right Now">
        {chartArtists.loading ? (
          <CardsGridSkeleton count={10} shape="round" />
        ) : chartArtists.error ? (
          <ErrorState message={chartArtists.error} onRetry={chartArtists.reload} />
        ) : (
          <div className={GRID}>
            {popular.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                isFavorite={isFavorite(artist.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Trending tracks */}
      <Section
        id="trending-tracks"
        title="Trending Tracks"
        action={
          <span className="flex items-center gap-1.5 text-xs text-zinc-500">
            <TrendingUp size={14} aria-hidden="true" /> Global chart
          </span>
        }
      >
        {tracksLoading ? (
          <RowsSkeleton count={8} />
        ) : tracksError ? (
          <ErrorState
            message={tracksError}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <ol className="grid gap-2 lg:grid-cols-2">
            {tracksData?.data?.map((track, i) => (
              <li key={track.id}>
                <div className="flex items-center gap-3">
                  <span className="w-6 text-right text-sm font-semibold text-zinc-600 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <TrackCard track={track} playingId={current?.id} onPlay={play} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Section>

      {/* Trending albums */}
      <Section id="trending-albums" title="Trending Albums">
        {chartAlbums.loading ? (
          <CardsGridSkeleton count={5} />
        ) : chartAlbums.error ? (
          <ErrorState message={chartAlbums.error} onRetry={chartAlbums.reload} />
        ) : (
          <div className={GRID}>
            {chartAlbums.data?.data?.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        )}
      </Section>

      {/* Recommended */}
      <Section
        id="recommended"
        title="Recommended for You"
        action={
          topArtistId ? (
            <Link
              to={`/artist/${topArtistId}`}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Because you might like{' '}
              {chartArtists.data?.data?.[0]?.name} →
            </Link>
          ) : null
        }
      >
        {recommended.loading ? (
          <CardsGridSkeleton count={5} shape="round" />
        ) : recommended.error ? (
          <EmptyState
            title="No recommendations available"
            message="Related artists could not be loaded right now."
          />
        ) : recommended.data?.data?.length === 0 ? (
          <EmptyState
            title="No recommendations available"
            message="Explore a few artists and check back for related picks."
          />
        ) : (
          <div className={GRID}>
            {recommended.data?.data
              ?.slice(0, 5)
              .map((artist) => (
                <ArtistCard
                  key={artist.id}
                  artist={artist}
                  isFavorite={isFavorite(artist.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
          </div>
        )}
      </Section>

      {/* Recently explored */}
      <Section id="recent" title="Recently Explored">
        {recent.length === 0 ? (
          <EmptyState
            title="No history yet"
            message="Artists you visit will show up here for quick access."
          />
        ) : (
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {recent.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                isFavorite={isFavorite(artist.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </Section>

    </div>
  );
}
