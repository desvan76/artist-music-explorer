// Sanity test: run src/services/deezer.js against the local dev proxy.
import assert from 'node:assert';

const realFetch = globalThis.fetch;
globalThis.fetch = (url, opts) =>
  realFetch(new URL(url, 'http://localhost:5173').href, opts);

const mod = await import('../src/services/deezer.js');

// 1. Artist search + pagination via next
const s = await mod.searchArtists('daft punk', { limit: 5 });
assert.ok(Array.isArray(s.data) && s.data.length === 5, 'artist search returns 5');
assert.ok(s.data[0].id && s.data[0].name, 'artist fields present');
assert.ok(s.next, 'search has next URL');
const s2 = await mod.fetchNext(s.next);
assert.ok(s2.data.length > 0, 'fetchNext returns more results');
assert.ok(s2.data[0].id !== s.data[0].id, 'second page differs');

// 2. Artist details
const a = await mod.getArtist(27);
assert.equal(a.name, 'Daft Punk');
assert.ok(a.nb_fan > 0);

// 3. Not-found throws
await assert.rejects(() => mod.getArtist(999999999999), /no data/, 'not-found rejected');

// 4. Albums (paginated), top, related
const al = await mod.getArtistAlbums(27);
assert.ok(al.data.length > 0 && al.total > 0, 'albums returned');
const tp = await mod.getArtistTopTracks(27);
assert.ok(tp.data.length > 0, 'top tracks returned');
assert.ok(tp.data[0].preview || true, 'preview optional');
const rel = await mod.getRelatedArtists(27);
assert.ok(rel.data.length > 0, 'related artists returned');

// 5. Album + tracks
const alb = await mod.getAlbum(302127); // Discovery
assert.ok(alb.title && alb.artist?.name, 'album fields');
const tr = await mod.getAlbumTracks(302127);
assert.ok(tr.data.length >= 10, 'album tracks returned');
const embedded = alb.tracks?.data?.length ?? 0;
assert.ok(embedded >= 10, `album embeds tracklist (${embedded})`);

// 6. Track
const t = await mod.getTrack(3135556);
assert.ok(t.title && t.duration > 0, 'track fields');
assert.ok(typeof t.preview === 'string', 'preview present');

// 7. Charts
for (const [name, fn] of [
  ['chartArtists', mod.getChartArtists],
  ['chartAlbums', mod.getChartAlbums],
  ['chartTracks', mod.getChartTracks],
]) {
  const c = await fn(10);
  assert.ok(c.data.length === 10, `${name} returns 10`);
}

// 8. Search albums/tracks
const sa = await mod.searchAlbums('discovery', { limit: 3 });
assert.ok(sa.data.length === 3, 'album search');
const st = await mod.searchTracks('one more time', { limit: 3 });
assert.ok(st.data.length === 3, 'track search');

console.log('ALL SERVICE TESTS PASSED');

// 9. Chart artists are enriched with nb_fan
const ca = await mod.getChartArtists(10);
assert.ok(ca.data.every((x) => x.nb_fan > 0), 'chart artists have fan counts');
console.log('CHART ENRICHMENT PASSED');
