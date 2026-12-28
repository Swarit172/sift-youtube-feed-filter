// Exercise the real unpacked extension with deterministic YouTube cards in a temporary profile.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const dir=path.resolve('Sift-B');
const card=(title,views,age,length)=>`<ytd-video-renderer><h3>${title}</h3><div id="metadata-line">${views} views • ${age} ago</div><yt-thumbnail-badge-view-model>${length}</yt-thumbnail-badge-view-model></ytd-video-renderer>`;
const fixture=`<meta charset="utf-8"><style>body{margin:30px;font:18px Arial} ytd-video-renderer{padding:22px;background:#f4f4fa;border-radius:20px}</style>
<ytd-search><ytd-two-column-search-results-renderer><div id="primary">
<ytd-section-list-renderer><div id="contents"><ytd-item-section-renderer><div id="contents">
${card('AI demos','5K','2 days','8:00')}${card('Startup founders','1M','3 months','48:00')}${card('Travel tips','10K','2 days','23:00')}
</div></ytd-item-section-renderer></div></ytd-section-list-renderer>
</div></ytd-two-column-search-results-renderer></ytd-search>`;
(async()=>{
  const ctx=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,viewport:{width:1200,height:850},
    args:['--disable-extensions-except='+dir,'--load-extension='+dir]});
  try{
    const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:10000});
    const page=ctx.pages()[0];
    page.setDefaultTimeout(5000);
    let requests=0;
    await page.route('https://www.youtube.com/**',route=>{
      if(route.request().isNavigationRequest())requests++;
      return route.fulfill({contentType:'text/html',body:fixture});
    });
    const start=await worker.evaluate(()=>SiftModel.link(SiftModel.normalise()));
    await page.goto(start);
    const el=s=>page.locator('sift-b-feed '+s);
    const click=s=>el(s).click();
    const count=async n=>assert.equal(await page.locator('[data-sift-card]:not([data-sift-hide])').count(),n);
    await click('#filter');
    await count(2);
    for(const [field,value] of [['days','7'],['views','10000'],['minutes','10']]){
      await el('[name='+field+']').selectOption(value);
      await count(1);
      assert.equal(await el('#preview').textContent(),'1 of 3 loaded');
      await click('#reset');
      await count(2);
    }
    await el('[name=exclude]').fill('demos');await count(1);
    await el('[name=exclude]').fill('');await count(2);
    await click('[name=strict]');await count(3);
    await click('[name=strict]');await count(2);
    await click('[data-close]');
    await click('[data-topic=ai]');await count(1);
    await click('[data-topic=startup]');await count(0);
    await page.waitForTimeout(650);
    assert.equal(requests,1);
    await click('[data-topic=ai]');
    await click('[data-topic=marketing]');
    await page.waitForURL(/#sift=ai.marketing$/);
    await el('#filter').waitFor();
    assert.equal(requests,2);
    const cache=await worker.evaluate(()=>chrome.storage.local.get(['nextCheck','release']));
    console.log('GitHub check interval (hours)',Math.round((cache.nextCheck-Date.now())/3600000),'tag',cache.release?.tag_name);
    const fake={tag_name:'v1.2.0',body:'- Fine-tune topic suggestions\n- Filter by channel\n- More sorting options',assets:[{name:'Sift-B-1.2.0.zip',state:'uploaded'}]};
    await worker.evaluate(release=>chrome.storage.local.set({release}),fake);
    await el('#update').waitFor();
    assert.equal(await el('#update .cta').getAttribute('href'),'https://github.com/Swarit172/sift-youtube-feed-filter/releases/download/v1.2.0/Sift-B-1.2.0.zip');
    if(process.env.SIFT_PREVIEW)await page.screenshot({path:process.env.SIFT_PREVIEW});
    await click('#later');
    await el('#update').waitFor({state:'hidden'});
    await page.reload();
    await el('#filter').waitFor();
    assert.equal(await el('#update').isVisible(),false);
    await worker.evaluate(()=>chrome.storage.local.set({release:{tag_name:'v2.0.0',body:'- <img src=x>'}}));
    await el('#update').waitFor();
    assert.equal(await el('#update img').count(),0);
    await worker.evaluate(()=>chrome.storage.local.set({release:{tag_name:'v'+chrome.runtime.getManifest().version}}));
    await el('#update').waitFor({state:'hidden'});
    console.log('Live filters, topic batching, version checks, safe notes and reminders passed');
  }finally{await ctx.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
