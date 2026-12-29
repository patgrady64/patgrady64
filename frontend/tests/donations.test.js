import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { donationUrl, SUGGESTED_AMOUNTS } from '../src/site/donations.js';

const profile = 'https://paypal.me/iamprg';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('each donation preset goes to the intended PayPal.Me recipient in USD', () => {
  assert.deepEqual(SUGGESTED_AMOUNTS, [5, 10, 25]);
  for (const amount of SUGGESTED_AMOUNTS) {
    assert.equal(donationUrl(amount), `${profile}/${amount}USD`);
  }
});

test('Other leaves the amount to PayPal and unexpected values cannot change the recipient', () => {
  for (const amount of [null, undefined, 0, -1, NaN, '5/extra', '//another.example']) {
    assert.equal(donationUrl(amount), profile);
  }
});

test('Donate is in shared navigation, the footer, the router and Vercel rewrites', () => {
  const app = read('src/App.jsx');
  assert.match(app, /\['\/donate','Donate'\]/);
  assert.match(app, /<Link to="\/donate">Donate<\/Link>/);
  assert.match(read('src/main.jsx'), /path: 'donate', element: <DonatePage/);
  assert.ok(JSON.parse(read('vercel.json')).rewrites.some(
    rule => rule.source === '/donate' && rule.destination === '/index.html'
  ));
  assert.match(read('src/pages/PrivacyPage.jsx'), /PayPal\.Me/);
});
