import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const app = read('src/App.jsx');
const router = read('src/main.jsx');
const club = read('src/twins/app/App.jsx');
const library = read('src/twins/features/Activities.jsx');
const comic = read('src/twins/components/Dreamland.jsx');

test('Boys uses the primary site menu and keeps the original saved activities', () => {
  assert.match(app, /\['\/boys','Boys'\]/);
  assert.match(router, /path: '\/boys', element: <>\s*<SiteHeader\s*\/>\s*<Outlet\s*\/>/);
  for (const source of [app, router, club, library, comic]) {
    assert.doesNotMatch(source, /['"`]\/twins\b/);
  }
  assert.match(club, /pgdevhouse\.twins\.progress\.v1/);
  assert.match(club, /\/boys\/read\/discovery-demo\/1/);
});

test('the exact /boys URL mounts the dashboard under the site header', () => {
  const children = router.split("path: '/boys',")[1]?.split(']')[0] ?? '';
  assert.match(children, /\{\s*index:\s*true,\s*element:\s*<BoysApp\s*\/>/);
  assert.match(club, /<Route index element=\{<Dashboard\b/);
});

test('headquarters and library open the same full-screen-capable comic reader', () => {
  for (const source of [club, library]) assert.match(source, /<DreamlandFeature\s*\/>/);
  assert.ok(comic.includes('to={`/boys/${dreamlandPath}`}'));
  assert.match(comic, /dreamlandPath = 'read\/escape-from-dreamland'/);
  assert.match(router, /path: dreamlandPath, element: <DreamlandReader/);
  assert.match(comic, /to="\/boys\/library"/);
  assert.match(comic, /allowFullScreen/);
  const urls = [...comic.matchAll(/src="(\/comics\/[^"]+)"/g)].map(match => match[1]);
  assert.equal(urls.length, 2);
  const html = read('public' + urls.find(url => url.endsWith('.html')));
  assert.ok(html.includes('Escape from Dreamland'));
  const firstPage = /const art=\{"1":"data:image\/webp;base64,([^"]+)"/.exec(html);
  assert.ok(firstPage);
  const cover = readFileSync(new URL('../public' + urls.find(url => url.endsWith('.webp')), import.meta.url));
  assert.ok(cover.equals(Buffer.from(firstPage[1], 'base64')));
});
