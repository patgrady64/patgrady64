import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BOOKS,BOOK_CATEGORIES,booksByCategory,PRODUCTS,normalizeCart} from '../src/bookstore/catalog.js';
function blocks(id){return JSON.parse(readFileSync(new URL(`../public/bookstore/samples/${id}.json`,import.meta.url),'utf8')).sections.flatMap(s=>s.blocks)}
test('prices and bundle match the requested USD amounts',()=>{assert.deepEqual(PRODUCTS.map(p=>p.price),[999,999,1499,1499]);assert.deepEqual(normalizeCart(['no-fixed-address','lumen-grove','lumen-grove']),['fiction-collection']);assert.deepEqual(normalizeCart(['station-four','invalid']),[]);assert.equal(BOOKS.some(b=>b.id==='station-four'),false);assert.equal(BOOKS.find(b=>b.id==='the-quiet-rebuild').coming,true)});
test('Lumen Grove preview contains all seven Part 1 chapters and no Part 2',()=>{const headings=blocks('lumen-grove').filter(b=>b.kind==='heading').map(b=>b.text);assert.equal(headings[0],'PART 1: System Crash');assert.equal(headings.filter(h=>h.startsWith('CHAPTER ')).length,7);assert.equal(headings.filter(h=>h.startsWith('PART ')).length,1);assert.equal(headings.at(-1),'CHAPTER 7: Data Corruption')});
test('Method Over Magic preview includes Introduction and Step 1, not Step 2',()=>{const headings=blocks('method-over-magic').filter(b=>b.kind==='heading').map(b=>b.text);assert.equal(headings[0],'Introduction');assert.deepEqual(headings.filter(h=>h.startsWith('STEP ')),['STEP 1 – Evidence']);assert.equal(headings.at(-1),'Carry This Forward')});
test('No Fixed Address preview contains Chapters 1 and 2 only',()=>{const headings=blocks('no-fixed-address').filter(b=>b.kind==='heading').map(b=>b.text);assert.deepEqual(headings,['CHAPTER 1','The Cost of Tomorrow','CHAPTER 2','Rules of Engagement'])});

test('both upcoming books have covers and spoiler-free blurbs but no price, preview or checkout',()=>{
 const upcoming=BOOKS.filter(b=>b.coming);
 assert.deepEqual(upcoming.map(b=>b.id),['no-clean-hands','the-quiet-rebuild']);
 for(const b of upcoming){assert.ok(b.description.length>100&&b.detail.length>100);assert.ok(b.tagline);assert.equal(b.price,undefined);assert.equal(b.sample,undefined);assert.ok(!PRODUCTS.some(p=>p.id===b.id));assert.deepEqual(normalizeCart([b.id]),[])}
});
test('all five books have existing JPEG cover assets',()=>{
 assert.equal(BOOKS.length,5);
 for(const b of BOOKS){assert.ok(b.cover.endsWith('.jpg'));const image=readFileSync(new URL('../public'+b.cover,import.meta.url));assert.equal(image[0],0xff);assert.equal(image[1],0xd8)}
});


test('all books belong to exactly one fiction or nonfiction shelf',()=>{
 assert.deepEqual(BOOK_CATEGORIES.map(c=>c.id),['fiction','nonfiction']);
 const shelves=BOOK_CATEGORIES.flatMap(c=>{const {preview,upcoming}=booksByCategory(c.id);return [...preview,...upcoming]});
 assert.equal(shelves.length,BOOKS.length);
 assert.deepEqual(shelves.map(b=>b.id).sort(),BOOKS.map(b=>b.id).sort());
 assert.equal(new Set(shelves.map(b=>b.id)).size,BOOKS.length);
});
test('fiction shelf includes both preview titles and only No Clean Hands',()=>{
 const {preview,upcoming}=booksByCategory('fiction');
 assert.deepEqual(preview.map(b=>b.id),['lumen-grove','no-fixed-address']);
 assert.deepEqual(upcoming.map(b=>b.id),['no-clean-hands']);
});
test('nonfiction shelf includes Method Over Magic and The Quiet Rebuild, no fiction titles or bundle',()=>{
 const {preview,upcoming}=booksByCategory('nonfiction');
 assert.deepEqual(preview.map(b=>b.id),['method-over-magic']);
 assert.deepEqual(upcoming.map(b=>b.id),['the-quiet-rebuild']);
});

test('coming soon books render together after the two preview shelves',()=>{
 const source=readFileSync(new URL('../src/bookstore/Store.jsx',import.meta.url),'utf8');
 assert.ok(source.indexOf('BOOK_CATEGORIES.map(category=>')<source.indexOf('aria-labelledby="store-upcoming-title"'));
 assert.match(source,/BOOKS\.filter\(book=>book\.coming\)\.map/);
 assert.equal(BOOKS.find(b=>b.id==='the-quiet-rebuild').subtitle,'The Art of Starting Over');
});
