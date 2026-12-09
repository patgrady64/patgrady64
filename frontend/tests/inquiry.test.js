import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {submitInquiry} from '../src/site/inquiry.js';
const fields = {name:'Patrick',email:'visitor@example.com',app:'Lumen Grove',message:'Testing contact delivery',website:''};
const reply = (status, body) => ({status,ok:status>=200 && status<300,json:async()=>body});
test('direct submission matches the confirmed Formspree contract for both forms', async()=>{
  for(const category of ['book','app']) {
    const f = {...fields,app:category==='book'?'Lumen Grove':'PicRoulette'};
    await submitInquiry(f, category, 'testform', async(url,options)=>{
      assert.equal(url,'https://formspree.io/f/testform');
      assert.equal(options.method,'POST');
      assert.equal(options.headers.Accept,'application/json');
      assert.equal(options.headers['Content-Type'],'application/json');
      assert.equal(options.credentials,'omit');
      assert.deepEqual(JSON.parse(options.body),{name:f.name,email:f.email,interest:f.app,category,message:f.message,subject:`PGDevHouse ${category} inquiry: ${f.app}`,_gotcha:''});
      return reply(200,{next:'/thanks',ok:true});
    });
  }
});
test('invalid configuration and honeypot fail without sending',async()=>{
  const never=()=>assert.fail('unexpected submission');
  await assert.rejects(submitInquiry(fields,'book','',never),/not configured/);
  await assert.rejects(submitInquiry(fields,'book','https://formspree.io/f/testform',never),/not configured/);
  await assert.rejects(submitInquiry({...fields,website:'spam'},'book','testform',never),/check your/);
  await assert.rejects(submitInquiry({...fields,email:'bad'},'book','testform',never),/check your/);
});
test('provider failures, invalid confirmations and network errors never show success or retry',async()=>{
  let calls=0;
  for(const status of [403,422,429,503,200]) {
    await assert.rejects(submitInquiry(fields,'book','testform',async()=>{calls++;return reply(status,{ok:false});}));
  }
  await assert.rejects(submitInquiry(fields,'book','testform',async()=>{calls++;throw new Error('network');}),/could not confirm/);
  assert.equal(calls,6);
});
test('both existing forms use direct helper and preserve privacy links',()=>{
  for(const file of ['BookInquiry','AndroidApps']) {
    const path=file==='BookInquiry'?'bookstore':'pages';
    const s=readFileSync(new URL(`../src/${path}/${file}.jsx`,import.meta.url),'utf8');
    assert.match(s,/VITE_FORMSPREE_FORM_ID/); assert.match(s,/await submitInquiry/); assert.doesNotMatch(s,/\/api\/(books|apps)\/inquiry/); assert.match(s,/href="\/privacy"/);
  }
});
