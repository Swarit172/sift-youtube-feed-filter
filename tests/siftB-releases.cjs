const test = require('node:test');
const assert = require('node:assert/strict');
const {check, notice, hour} = require('../Sift-B/releases.js');
const installed = '1.1.0';
const release = {tag_name:'v1.10.0', body:'- Fast filters\n- More topics', assets:[]};
test('compares stable releases numerically and rejects malformed tags',()=>{
  assert.ok(notice(release,'1.9.9'));
  assert.ok(notice({tag_name:'2.0.0'},installed));
  for (const tag_name of ['v1.1.0','v1.0.9','1.0.10','v2.0.0-beta','v2.0.0/path','v2.0.0"','v99999.0.0',null]) {
    assert.equal(notice({tag_name},installed),null);
  }
  assert.equal(notice({...release,draft:true},installed),null);
  assert.equal(notice({...release,prerelease:true},installed),null);
});
test('reminders expire and never hide a different release',()=>{
  const reminder = {tag:release.tag_name,until:24*hour};
  assert.equal(notice(release,installed,reminder,1),null);
  assert.ok(notice(release,installed,reminder,24*hour));
  assert.ok(notice({tag_name:'v1.11.0'},installed,reminder,1));
});
test('only builds versioned download links to the Sift repository',()=>{
  const base='https://github.com/Swarit172/sift-youtube-feed-filter/';
  assert.equal(notice(release,installed).download,base+'archive/refs/tags/v1.10.0.zip');
  const assets=[{name:'Sift-B-1.10.0.zip',state:'uploaded',browser_download_url:'https://example.org'}];
  const info=notice({...release,assets},installed);
  assert.equal(info.download,base+'releases/download/v1.10.0/Sift-B-1.10.0.zip');
  assert.deepEqual(info.notes,['Fast filters','More topics']);
});
test('checks at most twice daily on success and retries after failures without losing cached data',async()=>{
  const data={};
  const store={get:async()=>data,set:async patch=>Object.assign(data,patch)};
  let calls=0;
  const request=async(url,opts)=>{
    calls++;
    assert.equal(url,'https://api.github.com/repos/Swarit172/sift-youtube-feed-filter/releases/latest');
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.referrerPolicy,'no-referrer');
    return {ok:true,json:async()=>release};
  };
  await check(store,request,0);
  assert.equal(data.release.tag_name,release.tag_name);
  await check(store,request,11*hour);
  assert.equal(calls,1);
  await check(store,async()=>{throw Error('offline')},12*hour);
  assert.equal(data.nextCheck,13*hour);
  assert.equal(data.release.tag_name,release.tag_name);
  await check(store,async()=>({status:404}),13*hour);
  assert.equal(data.release,null);
});
