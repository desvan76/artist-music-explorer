// Deezer API service.
//
// The browser never calls api.deezer.com directly because that host does not
// send CORS headers. All requests go through "/api/deezer/<deezer-path>",
// which is the Vercel Serverless Function in production and a Vite dev proxy
// locally. The Deezer path (with its own query string) is carried in the
// URL so no double encoding is needed.
//
// Includes: response validation, an in-memory cache with TTL, and in-flight
// request deduplication to avoid duplicate API calls.

const API_PREFIX = '/api/deezer';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const cache = new Map(); // key -> { json, at }
const inflight = new Map(); // key -> Promise

function buildUrl(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) search.set(k, String(v));
  });
  const qs = search.toString();
  return `${API_PREFIX}${path}${qs ? `?${qs}` : ''}`;
}

class DeezerError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'DeezerError';
    this.status = status;
  }
}

async function request(path, params) {
  const key = buildUrl(path, params);

  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.json;

  if (inflight.has(key)) return inflight.get(key);

  const promise = (async () => {
    let res;
    try {
      res = await fetch(key, { headers: { Accept: 'application/json' } });
    } catch {
      throw new DeezerError('Network error: could not reach the Deezer proxy.', 0);
    }
    let json;
    try {
      json = await res.json();
    } catch {
      throw new DeezerError('Invalid response from the Deezer proxy.', res.status);
    }
    if (!res.ok || json?.error) {
      const message =
        json?.error?.message || `Deezer API request failed (HTTP ${res.status}).`;
      throw new DeezerError(message, res.status);
    }
    cache.set(key, { json, at: Date.now() });
    return json;
  })();

  inflight.set(key, promise);
  try {
    return await promise;
  } finally {
    inflight.delete(key);
  }
}

/* ---------- validation helpers ---------- */

const assertArray = (json, what) => {
  if (!Array.isArray(json?.data)) {
    throw new DeezerError(`Unexpected response shape for ${what}.`, 500);
  }
  return json;
};

const assertObject = (json, what, id) => {
  if (!json || typeof json !== 'object' || json.error || (id && String(json.id) !== String(id))) {
    throw new DeezerError(`Unexpected response shape for ${what}.`, 500);
  }
  return json;
};

/* ---------- generic helpers ---------- */

// Fetch a "next" URL returned by the API (already a full api.deezer.com URL).
export async function fetchNext(nextUrl) {
  const stripped = nextUrl.replace(/^https?:\/\/api\.deezer\.com/, '') || '/';
  return request(stripped);
}

/* ---------- Search ---------- */

export async function searchArtists(query, { limit = 24, index = 0 } = {}) {
  return assertArray(
    await request('/search/artist', { q: query, limit, index, order: 'RANKING' }),
    'artist search'
  );
}

export async function searchAlbums(query, { limit = 24, index = 0 } = {}) {
  return assertArray(
    await request('/search/album', { q: query, limit, index, order: 'RANKING' }),
    'album search'
  );
}

export async function searchTracks(query, { limit = 24, index = 0 } = {}) {
  return assertArray(
    await request('/search/track', { q: query, limit, index, order: 'RANKING' }),
    'track search'
  );
}

/* ---------- Artist ---------- */

export async function getArtist(id) {
  return assertObject(await request(`/artist/${id}`), 'artist details');
}

export async function getArtistAlbums(id) {
  return assertArray(await request(`/artist/${id}/albums`), 'artist albums');
}

export async function getArtistTopTracks(id) {
  return assertArray(await request(`/artist/${id}/top`), 'artist top tracks');
}

export async function getRelatedArtists(id) {
  return assertArray(await request(`/artist/${id}/related`), 'related artists');
}

/* ---------- Album ---------- */

export async function getAlbum(id) {
  return assertObject(await request(`/album/${id}`), 'album details');
}

export async function getAlbumTracks(id) {
  return assertArray(await request(`/album/${id}/tracks`), 'album tracks');
}

/* ---------- Track ---------- */

export async function getTrack(id) {
  return assertObject(await request(`/track/${id}`), 'track details');
}

/* ---------- Charts (home page) ---------- */

// Note: /chart/0/artists objects do NOT include nb_fan, so after fetching
// the chart we enrich each artist with /artist/{id} (cached, deduped,
// parallel) to get accurate fan counts.
export async function getChartArtists(limit = 12) {
  const chart = assertArray(
    await request('/chart/0/artists', { limit }),
    'chart artists'
  );
  const enriched = await Promise.all(
    chart.data.map(async (a) => {
      if (!a?.id) return a;
      try {
        const details = await getArtist(a.id);
        return { ...a, nb_fan: details.nb_fan ?? 0 };
      } catch {
        return { ...a, nb_fan: 0 };
      }
    })
  );
  return { ...chart, data: enriched };
}

export async function getChartAlbums(limit = 12) {
  return assertArray(await request('/chart/0/albums', { limit }), 'chart albums');
}

export async function getChartTracks(limit = 12) {
  return assertArray(await request('/chart/0/tracks', { limit }), 'chart tracks');
}

export async function getChartTracksNext(nextUrl) {
  return assertArray(await fetchNext(nextUrl), 'chart tracks');
}
