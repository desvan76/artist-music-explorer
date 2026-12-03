import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'artist-explorer:favorites';
const RECENT_KEY = 'artist-explorer:recent-artists';
const MAX_RECENT = 8;

// Minimal snapshot of an artist stored in localStorage.
// Full details are re-fetched from the API when needed.

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function write(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Storage unavailable (private mode etc.) — degrade silently.
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const onChange = () => setFavorites(read(FAVORITES_KEY, []));
    onChange();
    window.addEventListener('storage', onChange);
    window.addEventListener('favorites-changed', onChange);
    return () => {
      window.removeEventListener('storage', onChange);
      window.removeEventListener('favorites-changed', onChange);
    };
  }, []);

  const isFavorite = useCallback(
    (id) => favorites.some((a) => String(a.id) === String(id)),
    [favorites]
  );

  const toggleFavorite = useCallback((artist) => {
    if (!artist || artist.id === undefined) return;
    const list = read(FAVORITES_KEY, []);
    const idx = list.findIndex((a) => String(a.id) === String(artist.id));
    if (idx >= 0) list.splice(idx, 1);
    else
      list.unshift({
        id: artist.id,
        name: artist.name,
        picture_medium: artist.picture_medium || artist.picture || null,
        nb_fan: artist.nb_fan ?? artist.nb_fans ?? null,
      });
    write(FAVORITES_KEY, list);
    window.dispatchEvent(new Event('favorites-changed'));
  }, []);

  return { favorites, isFavorite, toggleFavorite };
}

export function pushRecentArtist(artist) {
  if (!artist || artist.id === undefined) return;
  const list = read(RECENT_KEY, []).filter(
    (a) => String(a.id) !== String(artist.id)
  );
  list.unshift({
    id: artist.id,
    name: artist.name,
    picture_medium: artist.picture_medium || artist.picture || null,
    nb_fan: artist.nb_fan ?? null,
  });
  write(RECENT_KEY, list.slice(0, MAX_RECENT));
}

export function getRecentArtists() {
  return read(RECENT_KEY, []);
}
