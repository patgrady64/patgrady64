import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL_PROJECTS, SOCIAL, mergeProjects, projectCategory, matchesProject, youtubeId, safeHttpUrl, brandText } from '../src/site/catalog.js';
import fs from 'node:fs';

test('local catalog includes both books and software without duplicate titles',()=>{
  assert.ok(LOCAL_PROJECTS.some(p=>p.title==='Lumen Grove'&&p._category==='books'));
  assert.ok(LOCAL_PROJECTS.some(p=>p.title==='PicRoulette'&&p._category==='software'));
  assert.equal(new Set(LOCAL_PROJECTS.map(p=>p.title.toLowerCase())).size,LOCAL_PROJECTS.length);
});
test('database entries replace draft records and preserve URLs and screenshots',()=>{
  const project={id:12,title:'pic roulette',project_type:'Android',live_url:'https://example.com/app',screenshot_urls:['https://example.com/pic.png']};
  const merged=mergeProjects([project]);
  const entry=merged.find(p=>p.id===12);
  assert.equal(merged.length,LOCAL_PROJECTS.length);
  assert.deepEqual(entry.screenshot_urls,project.screenshot_urls);
  assert.equal(entry.live_url,project.live_url);
  assert.equal(entry.status,undefined);
  assert.equal(entry._category,'software');
});
test('classifies existing API records without losing unknown projects',()=>{
  assert.equal(projectCategory({title:'A story',project_type:'Novel'}),'books');
  assert.equal(projectCategory({title:'New browser add-on',architecture_tags:'extension; web'}),'tools');
  assert.equal(projectCategory({title:'A new adventure',tech_stack:['Godot'],project_type:'Game'}),'games');
  assert.ok(mergeProjects([{title:'Another application'}]).some(p=>p.title==='Another application'));
});
test('search checks title, description, category and tags',()=>{
  assert.ok(matchesProject({title:'ClipCrop',tech_stack:['macOS']},' MACOS '));
  assert.ok(!matchesProject({title:'ClipCrop'},'poker'));
});
test('visible legacy username is rebranded without rewriting real profile URLs',()=>{
  assert.equal(brandText('by PatGrady64 and PATGRADY64'),'by PGDevHouse and PGDevHouse');
  assert.equal(SOCIAL.github,'https://github.com/patgrady64');
});
test('YouTube formats, shorts and invalid URLs',()=>{
  const id='dQw4w9WgXcQ';
  for(const url of [`https://youtu.be/${id}?t=2`,`https://www.youtube.com/watch?v=${id}`,`https://youtube.com/shorts/${id}`,`https://youtube.com/embed/${id}`,`https://youtube.com/live/${id}`]) assert.equal(youtubeId(url),id);
  assert.equal(youtubeId(`https://notyoutube.com/watch?v=${id}`),'');
  assert.equal(youtubeId('javascript:alert(1)'),'');
  assert.equal(safeHttpUrl('javascript:alert(1)'),'');
  assert.equal(safeHttpUrl(undefined),'');
  assert.equal(safeHttpUrl('https://example.com/idleverse'),'https://example.com/idleverse');
});
test('Vercel rewrites cover all non-root public routes and admin without catching the API',()=>{
  const config=JSON.parse(fs.readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  for(const path of ['/youtube','/books','/apps','/idleverse','/admin','/boys','/boys/:path*']) assert.ok(config.rewrites.some(r=>r.source===path&&r.destination==='/index.html'),path);
  assert.ok(!config.rewrites.some(r=>r.source==='/twins'||r.source.startsWith('/twins/')));
  assert.ok(config.rewrites.every(r=>!r.source.startsWith('/api')&&r.source!=='/:path*'));
});

test('SilentSignal Free links both buttons to the same signed v2.6.4 release', () => {
  const card = fs.readFileSync(new URL('../src/pages/AndroidApps.jsx', import.meta.url), 'utf8')
    .split("name: 'SilentSignal Free'")[1].split("name: 'PicRoulette Free'")[0];
  const releases = 'https://github.com/patgrady64/SilentSignal/releases';
  assert.ok(card.includes(releases + '/download/v2.6.4/SilentSignal-Free.apk'));
  assert.ok(card.includes(releases + '/tag/v2.6.4'));
  assert.match(card, /Version 2\.6\.4/);
  assert.match(card, /Optional emergency sound/);
  assert.match(card, /restore earlier versions/);
  assert.doesNotMatch(card, /vibration-only|7\.9 MB|app-debug\.apk/i);
});
