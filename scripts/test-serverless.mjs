// Minimal harness: mounts the Vercel handler on a local http server and
// requests the same URLs the browser would use in production.
import http from 'node:http';
import assert from 'node:assert';

const { default: handler } = await import('../api/deezer.js');

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/deezer')) {
    // Polyfill the Express-like response Vercel provides.
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (obj) => res.end(JSON.stringify(obj));
    return handler(req, res);
  }
  res.statusCode = 404;
  res.end('not found');
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

async function get(p) {
  const res = await fetch(base + p);
  const json = await res.json();
  return { status: res.status, json };
}

// 1. Search (browser-shaped request)
const s = await get('/api/deezer?path=%2Fsearch%2Fartist%3Fq%3Ddaft%20punk%26limit%3D5');
assert.equal(s.status, 200, 'search status 200');
assert.ok(s.json.data?.length === 5, 'search returns 5 artists');

// 2. Artist detail
const a = await get('/api/deezer?path=%2Fartist%2F27');
assert.equal(a.json.name, 'Daft Punk');

// 3. Not-found artist → Deezer error JSON passes through
const nf = await get('/api/deezer?path=%2Fartist%2F999999999999');
assert.ok(nf.json.error, 'not-found passes Deezer error');

// 4. Missing path → 400
const bad = await get('/api/deezer');
assert.equal(bad.status, 400, 'missing path returns 400');

console.log('SERVERLESS HANDLER TESTS PASSED');
server.close(() => {});
server.unref();
setTimeout(() => {}, 100).unref();
