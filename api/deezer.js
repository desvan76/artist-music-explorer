// Vercel Serverless Function: CORS-safe proxy for the Deezer public API.
// The browser calls:
//   /api/deezer?path=<url-encoded deezer path + query>
// e.g. /api/deezer?path=%2Fsearch%2Fartist%3Fq%3Ddaft%2Bpunk%26limit%3D5
// and this function fetches https://api.deezer.com/search/artist?... on the
// server side (no CORS involved) and returns the JSON.
import https from 'node:https';

const DEEZER_BASE = process.env.DEEZER_API_BASE || 'https://api.deezer.com';

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const cache = new Map();

function fetchDeezer(pathname) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, DEEZER_BASE);
    const req = https.get(
      url,
      { headers: { Accept: 'application/json' }, timeout: 10000 },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, json: JSON.parse(body) });
          } catch {
            reject(new Error('Invalid JSON from Deezer API'));
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Deezer API request timed out')));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const raw = new URL(req.url, 'http://localhost').searchParams.get('path') || '';
  let pathname;
  try {
    pathname = decodeURIComponent(raw);
  } catch {
    pathname = raw;
  }

  if (!pathname.startsWith('/')) {
    res.statusCode = 400;
    return res.json({ error: 'Missing or invalid "path" query parameter' });
  }

  const hit = cache.get(pathname);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    res.statusCode = 200;
    return res.json(hit.json);
  }

  try {
    const { status, json } = await fetchDeezer(pathname);
    // Cache only successful, non-error Deezer responses.
    if (status === 200 && !json.error) cache.set(pathname, { json, at: Date.now() });
    res.statusCode = status;
    res.json(json);
  } catch (err) {
    res.statusCode = 502;
    res.json({
      error: { type: 'DataError', message: `Deezer proxy failed: ${err.message}` },
    });
  }
}
