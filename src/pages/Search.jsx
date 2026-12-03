import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import SearchBar from '../components/SearchBar.jsx';
import ArtistCard from '../components/ArtistCard.jsx';
import AlbumCard from '../components/AlbumCard.jsx';
import TrackCard from '../components/TrackCard.jsx';
import LoadMore from '../components/LoadMore.jsx';
import { CardsGridSkeleton, RowsSkeleton } from '../components/LoadingSkeleton.jsx';
import { EmptyState, ErrorState } from '../components/StateMessages.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { useFavorites } from '../hooks/useFavorites.js';
import { usePreviewPlayer } from '../hooks/usePreviewPlayer.jsx';
import * as deezer from '../services/deezer.js';

const TABS = [
  { key: 'artists', label: 'Artists' },
  { key: 'albums', label: 'Albums' },
  { key: 'tracks', label: 'Tracks' },
];

const PAGE_SIZE = 20;

export default function Search() {
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('q') || '';
  const tab = params.get('tab') || 'artists';

  const [input, setInput] = useState(urlQuery);
  const lastPushed = useRef(input);
  const debouncedQuery = useDebounce(input, 500);

  // Keep the URL in sync with the debounced query (shareable results).
  useEffect(() => {
    if (debouncedQuery === lastPushed.current) return; // already reflected in the URL
    lastPushed.current = debouncedQuery;
    const next = new URLSearchParams(params);
    if (debouncedQuery) next.set('q', debouncedQuery);
    else next.delete('q');
    if (tab !== 'artists') next.set('tab', tab);
    else next.delete('tab');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, tab]);

  // Adopt the query from the URL only when it changed externally
  // (e.g. arriving from the navbar search or browser back/forward),
  // never while the user is typing.
  useEffect(() => {
    if (urlQuery !== lastPushed.current) {
      lastPushed.current = urlQuery;
      setInput(urlQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery]);

  const query = debouncedQuery.trim();

  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [nextUrl, setNextUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const { isFavorite, toggleFavorite } = useFavorites();
  const { play, current } = usePreviewPlayer();

  // Debounce the actual fetch too so typing doesn't spam the API.
  const fetchKey = `${tab}:${query}`;

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setTotal(0);
      setNextUrl(null);
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetcher =
      tab === 'artists'
        ? deezer.searchArtists(query, { limit: PAGE_SIZE })
        : tab === 'albums'
          ? deezer.searchAlbums(query, { limit: PAGE_SIZE })
          : deezer.searchTracks(query, { limit: PAGE_SIZE });

    fetcher
      .then((res) => {
        if (cancelled) return;
        setResults(res.data?.filter(Boolean) ?? []);
        setTotal(res.total ?? 0);
        setNextUrl(res.next ?? null);
      })
      .catch((e) => {
        if (cancelled) return;
        setResults([]);
        setError(e.message);
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [fetchKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = async () => {
    if (!nextUrl) return;
    setLoadingMore(true);
    try {
      const res = await deezer.fetchNext(nextUrl);
      setResults((prev) => [...prev, ...(res.data ?? [])]);
      setNextUrl(res.next ?? null);
    } catch {
      setNextUrl(null);
    } finally {
      setLoadingMore(false);
    }
  };

  const hasQuery = query.length >= 2;
  const shownCount = results.length;
  const grid = 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

  const emptyMessage = useMemo(() => {
    if (tab === 'artists') return 'Try a different spelling or search for another artist.';
    if (tab === 'albums') return 'Try another album title.';
    return 'Try another track title.';
  }, [tab]);

  return (
    <div className="space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {hasQuery ? (
            <>
              Results for <span className="text-gradient">“{query}”</span>
            </>
          ) : (
            'Search'
          )}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {hasQuery && total > 0
            ? `${total.toLocaleString()} ${tab} found`
            : 'Find artists, albums and tracks across the Deezer catalog.'}
        </p>
      </div>

      <SearchBar
        value={input}
        onQueryChange={setInput}
        onQuery={(q) => {
          setInput(q);
          const next = new URLSearchParams(params);
          next.set('q', q);
          if (tab !== 'artists') next.set('tab', tab);
          else next.delete('tab');
          setParams(next);
        }}
      />

      <div role="tablist" aria-label="Search result type" className="flex gap-2">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => {
              const next = new URLSearchParams(params);
              next.set('tab', key);
              if (!next.get('q')) next.delete('q');
              setParams(next);
            }}
            className={`rounded-full px-4 py-1.5 text-sm transition ${
              tab === key
                ? 'bg-accent-2 font-medium text-white'
                : 'border border-zinc-800 bg-surface text-zinc-400 hover:text-zinc-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!hasQuery ? (
        <EmptyState
          title="Start typing to search"
          message="Enter at least two characters, e.g. “Radiohead”."
          icon={SearchIcon}
        />
      ) : loading ? (
        tab === 'tracks' ? (
          <RowsSkeleton count={8} />
        ) : (
          <CardsGridSkeleton count={10} shape={tab === 'artists' ? 'round' : 'square'} />
        )
      ) : error ? (
        <ErrorState message={error} />
      ) : results.length === 0 ? (
        <EmptyState title={`No ${tab} found`} message={emptyMessage} />
      ) : tab === 'artists' ? (
        <div className={grid}>
          {results.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              isFavorite={isFavorite(artist.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : tab === 'albums' ? (
        <div className={grid}>
          {results.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          {results.map((track) => (
            <TrackCard key={track.id} track={track} playingId={current?.id} onPlay={play} />
          ))}
        </div>
      )}

      {hasQuery && !loading && !error && (
        <LoadMore
          hasMore={Boolean(nextUrl)}
          loading={loadingMore}
          onClick={loadMore}
        />
      )}
      {hasQuery && !loading && !error && !nextUrl && shownCount > 0 && (
        <p className="text-center text-xs text-zinc-600">
          Showing {shownCount} of {total.toLocaleString()} — no more pages available.
        </p>
      )}
    </div>
  );
}
