const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const dir=require('path').resolve('Sift-B');
const tmp=require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'sift-b-'));
console.log('Screenshots',tmp);
(async()=>{
 const ctx=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,viewport:{width:1440,height:1000},
 args:['--disable-extensions-except='+dir,'--load-extension='+dir]});
 try{
 const sw=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:10000});
 const page=ctx.pages()[0], errors=[];
 page.on('pageerror',e=>{if(e.stack?.includes('chrome-extension'))errors.push(e.message)});
 page.on('console',m=>{if(m.type()==='error'&&m.location().url?.startsWith('chrome-extension://'))console.log(m.text().slice(0,200))});
 page.setDefaultTimeout(8000);
 const first=await sw.evaluate(()=>SiftModel.link(SiftModel.normalise()));
 await page.goto(first,{waitUntil:'domcontentloaded',timeout:30000});
 const wait=async n=>page.waitForTimeout(n);
 const shot=async name=>page.screenshot({path:require('node:path').join(tmp,name+'.png')});
 const click=async s=>page.locator('sift-b-feed '+s).first().click();
 const data=()=>page.evaluate(()=>({
    url:location.href,nav:[...document.querySelectorAll('sift-b-nav')].map(e=>e.shadowRoot.querySelector('a').className),
    total:document.querySelector('sift-b-feed')?.shadowRoot?.querySelector('#count')?.textContent,
    shown:document.querySelectorAll('[data-sift-card]:not([data-sift-hide])').length,
    shorts:document.querySelectorAll('[data-sift-card=short]:not([data-sift-hide])').length,
    grid:document.querySelector('[data-sift-surface]')?.getBoundingClientRect()?.toJSON(),
    metadata:[...document.querySelectorAll('ytd-video-renderer')].slice(0,2).map(n=>[n.querySelector('#metadata-line')?.innerText,n.querySelector('ytd-thumbnail-overlay-time-status-renderer')?.textContent.trim()]),
    width:document.body.scrollWidth
 }));
 await page.mouse.move(4,5);await wait(5000);await shot('initial');console.log('start',await data(),errors);
 assert.ok((await data()).shown>0);
 await click('[data-format=short]');await wait(600);await shot('short');console.log('short',(await data()).shorts);
 await click('[data-format=long]');
 await wait(750);await shot('regular');
 await page.locator('sift-b-feed #sort').selectOption('views');
 await click('#filter');await shot('filter');
 await page.selectOption('sift-b-feed select[name=views]','10000');await click('form .cta');await wait(500);await shot('views');console.log('views',await data());
 const ordered=await page.locator('ytd-video-renderer[data-sift-card]:not([data-sift-hide])').evaluateAll(els=>els.map(e=>[e.style.getPropertyValue('--sift-order'),e.querySelector('#metadata-line')?.innerText]).sort((a,b)=>a[0]-b[0]).slice(0,8));
 console.log(ordered);
 assert.ok(ordered.length>0);
 await click('#filter');await click('#reset');await click('form .cta');
 await click('[data-topic=ai]');
 await page.waitForURL(/#sift=startup$/);await wait(2700);console.log('after',await data());
 await page.setViewportSize({width:1000,height:800});await wait(800);await shot('tablet');
 await click('a[href="/"]');await wait(2500);await shot('home');
 console.log('home',await data());
 await page.locator('sift-b-nav a:visible').first().click();await page.waitForURL(/#sift=startup$/);await wait(2500);
 await click('#add');
 await page.fill('sift-b-feed input[name=name]','Growth');
 await page.fill('sift-b-feed input[name=term]','SaaS');
 await click('#topic .cta');await page.waitForURL(/#sift=x/);await wait(3000);
 console.log('custom',(await data()).shown);
 await click('.title a.right');await wait(1100);
 assert.ok(!(await data()).total);assert.ok(!page.url().includes('#sift='));
 console.log('errors',errors);
 }finally{await ctx.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
