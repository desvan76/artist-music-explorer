import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dev middleware mirroring the Vercel serverless function in api/deezer.js:
// the browser calls /api/deezer?path=<encoded deezer path + query> and this
// middleware fetches it from api.deezer.com server-side, avoiding the
// browser CORS restriction.
function deezerDevProxy() {
  return {
    name: 'deezer-dev-proxy',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url.startsWith('/api/deezer')) return next();

        const raw = new URL(req.url, 'http://localhost').searchParams.get('path') || '';
        let pathname;
        try {
          pathname = decodeURIComponent(raw);
        } catch {
          pathname = raw;
        }

        if (!pathname.startsWith('/')) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing or invalid "path" query parameter' }));
          return;
        }

        fetch(`https://api.deezer.com${pathname}`, {
          headers: { Accept: 'application/json' },
        })
          .then(async (upstream) => {
            const body = await upstream.text();
            res.statusCode = upstream.status;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store');
            res.end(body);
          })
          .catch(() => {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: { type: 'DataError', message: 'Deezer dev proxy failed' },
              })
            );
          });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), deezerDevProxy()],
});
