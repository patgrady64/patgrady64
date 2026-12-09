import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('privacy page is routed, titled and directly accessible on Vercel', () => {
  assert.match(read('src/main.jsx'), /path: 'privacy', element: <PrivacyPage/);
  assert.match(read('src/App.jsx'), /'\/privacy'\?'Privacy Notice'/);
  assert.ok(JSON.parse(read('vercel.json')).rewrites.some(r => r.source === '/privacy' && r.destination === '/index.html'));
});
test('public footer and both inquiry forms link to privacy notice', () => {
  assert.match(read('src/App.jsx'), /<Link to="\/privacy">Privacy Notice<\/Link>/);
  for (const path of ['src/pages/AndroidApps.jsx', 'src/bookstore/BookInquiry.jsx']) {
    const source = read(path);
    assert.match(source, /processed through Formspree/);
    assert.match(source, /href="\/privacy" target="_blank" rel="noopener noreferrer"/);
  }
});
test('clubhouse includes family privacy links and a corresponding notice section', () => {
  assert.match(read('src/twins/app/App.jsx'), /to="\/privacy#children"/);
  assert.match(read('src/pages/PrivacyPage.jsx'), /id="children"/);
});
test('notice includes provider disclosures, retention, rights and contact', () => {
  const source = read('src/pages/PrivacyPage.jsx');
  for (const id of ['scope','information','use','providers','storage','retention','children','rights','changes']) assert.ok(source.includes(`id="${id}"`));
  for (const name of ['Vercel','Supabase','Formspree','Google','Stripe']) assert.ok(source.includes(name));
  assert.match(source, /mailto:pgdevhouse@gmail.com/);
});
