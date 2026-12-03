// SSR smoke test: render every route and assert no render-time crash.
// Effects (data fetching) don't run server-side, so this covers the
// initial render including loading states.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import App from '../src/App.jsx';

const routes = [
  '/',
  '/search?q=daft',
  '/search?q=daft&tab=albums',
  '/search?q=daft&tab=tracks',
  '/search',
  '/artist/27',
  '/album/302127',
  '/track/3135556',
  '/favorites',
  '/artist/notanumber',
];

let failed = 0;
for (const path of routes) {
  try {
    const html = renderToString(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    );
    if (!html || html.length < 200) throw new Error('rendered output suspiciously small');
    console.log(`OK  ${path} (${html.length} chars)`);
  } catch (e) {
    failed++;
    console.error(`FAIL ${path}: ${e.message}`);
    console.error(e.stack.split('\n').slice(0, 6).join('\n'));
  }
}
if (failed) {
  console.error(`${failed} route(s) failed`);
  process.exit(1);
}
console.log('ALL ROUTES RENDER');
