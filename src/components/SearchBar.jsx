import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Search, X } from 'lucide-react';
import useDebounce from '../hooks/useDebounce';
import { searchArtists } from '../services/deezer';
import { formatFans } from '../utils/formatters';

// Search input with debounced live suggestions (artist results).
// - onQuery(q) fires on submit; defaults to navigating to /search?q=...
// - onQueryChange(q) fires on every keystroke (used by the Search page
//   to drive live results).
export default function SearchBar({
  autoFocus = false,
  onQuery,
  onQueryChange,
  value: controlled,
  withSuggestions = true,
}) {
  const [internal, setInternal] = useState('');
  const query = controlled !== undefined ? controlled : internal;
  const setQuery = (v) => {
    if (controlled === undefined) setInternal(v);
    onQueryChange?.(v);
  };
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const debounced = useDebounce(query, 400);

  useEffect(() => {
    const q = debounced.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchArtists(q, { limit: 6 })
      .then((res) => {
        if (!cancelled) setSuggestions(res.data.filter((a) => a?.id != null));
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    if (onQuery) onQuery(q);
    else navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const showSuggestions = withSuggestions && open && query.trim().length >= 2;

  return (
    <div ref={boxRef} className="relative w-full max-w-xl">
      <form onSubmit={submit} role="search">
        <label htmlFor="site-search" className="sr-only">
          Search artists
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-500"
            size={18}
            aria-hidden="true"
          />
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search artists, e.g. Daft Punk"
            autoFocus={autoFocus}
            className="w-full rounded-full border border-zinc-700/60 bg-surface-2 py-3 pr-11 pl-11 text-sm text-zinc-100 placeholder-zinc-500 transition focus:border-accent-2/60 focus:ring-2 focus:ring-accent-2/30 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-zinc-500 hover:text-zinc-300"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {showSuggestions && (
        <div className="absolute top-full left-0 z-30 mt-2 w-full overflow-hidden rounded-xl border border-zinc-700/60 bg-surface shadow-2xl shadow-black/60">
          {loading && (
            <div className="flex items-center gap-2 px-4 py-3 text-sm text-zinc-400">
              <Loader2 className="animate-spin" size={16} aria-hidden="true" /> Searching…
            </div>
          )}
          {!loading && suggestions.length === 0 && (
            <div className="px-4 py-3 text-sm text-zinc-500">No artists found.</div>
          )}
          {!loading &&
            suggestions.map((artist) => (
              <Link
                key={artist.id}
                to={`/artist/${artist.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-surface-2"
              >
                <img
                  src={artist.picture_small || artist.picture}
                  alt=""
                  className="h-9 w-9 rounded-full object-cover"
                  loading="lazy"
                />
                <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">
                  {artist.name}
                </span>
                <span className="shrink-0 text-xs text-zinc-500">
                  {formatFans(artist.nb_fan)}
                </span>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
