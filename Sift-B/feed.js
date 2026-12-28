(async () => {
'use strict';
const M=SiftModel;
let {preferences,release,reminder}=await chrome.storage.local.get(['preferences','release','reminder']);
let prefs=M.normalise(preferences);
const installed=chrome.runtime.getManifest().version;
const get=(selector,root=document)=>root.querySelector(selector);
const list=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const icon=name=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${SiftArt[name]}</svg>`;
const logo=`<span class="logo" aria-hidden="true">${SiftArt.brand}</span>`;
const sorts={top:'Top picks',views:'Most viewed',new:'Newest first',old:'Oldest first'};
const views={0:'Any views',1000:'1K+ views',10000:'10K+ views',50000:'50K+ views',100000:'100K+ views',500000:'500K+ views',1000000:'1M+ views'};
const days={0:'Any time',1:'Past 24 hours',7:'Past week',31:'Past month',93:'Past 3 months',366:'Past year'};
const lengths={0:'Any length',4:'4+ minutes',10:'10+ minutes',20:'20+ minutes',30:'30+ minutes',60:'1+ hour'};
const extraTopics=()=>prefs.extra.map(t=>({...t,icon:'Hash',color:'#8151eb'}));
const options=(choices,value)=>Object.entries(choices).map(([k,v])=>`<option value="${k}" ${k===String(value)?'selected':''}>${esc(v)}</option>`).join('');
const field=(name,label,choices)=>`<label>${label}<select name="${name}">${options(choices,prefs[name])}</select></label>`;
const url=()=>M.link(prefs);
const onFeed=()=>location.pathname==='/results'&&/^#sift=[a-z0-9.]+$/.test(location.hash);
const dirty=()=>new URL(location.href).searchParams.get('search_query')!==M.query(prefs);
const save=()=>chrome.storage.local.set({preferences:prefs});
let activePage=null, container=null, lastURL='', matched=0, total=0, pending=false;
let selected=[...prefs.ids];
let searchTimer, updateTimer;
const changedTopics=()=>selected.join('.')!==prefs.ids.join('.');
let loading=false, progressTimer;
const navs=new Map();
// Static templates and escaped user labels only. Use shadow DOM to isolate YouTube's styles.
function component(tag){
  const host=document.createElement(tag);
  const root=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=SiftStyles;
  root.append(style);
  const content=document.createElement('div');
  root.append(content);
  return {host,root,content};
}
const ui=component('sift-b-feed');
const dialog=document.createElement('dialog');
dialog.setAttribute('aria-labelledby','sift-title');
ui.root.append(dialog);
const find=s=>get(s,ui.root);
function updateNotice(){
  const panel=find('#update');
  if(!panel)return;
  const info=SiftReleases.notice(release,installed,reminder);
  panel.hidden=!info;
  if(!info){panel.replaceChildren();return}
  panel.innerHTML=`<div class="release-icon">${icon('Sparkles')}</div>
    <div class="release-copy"><strong>Sift ${esc(info.version)} is available</strong>
    ${info.notes.length?'<ul>'+info.notes.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>':''}
    <small>Replace the files in your Sift-B folder, reload Sift in Chrome, then refresh YouTube.</small>
    <a class="link" href="${info.page}" target="_blank" rel="noopener noreferrer">Release notes ${icon('ArrowUpRight')}</a></div>
    <div class="release-actions"><a class="cta" href="${info.download}" target="_blank" rel="noopener noreferrer">Download update</a>
    <button id="later" title="Remind me in 24 hours">Remind me later</button></div>`;
}
function checkRelease(){
  if(!activePage||!onFeed()||document.hidden||!chrome.runtime?.id)return;
  updateNotice();
  chrome.runtime.sendMessage('check-release').catch(()=>{});
}
document.addEventListener('visibilitychange',checkRelease);
// Batch quick topic toggles into one YouTube search. Never interrupt an open dialog.
function queueSearch(){
  clearTimeout(searchTimer);
  if(!selected.length||!changedTopics()||dialog.open)return;
  searchTimer=setTimeout(async()=>{
    if(!activePage||!onFeed()||dialog.open||location.href!==lastURL)return;
    prefs.ids=[...selected];
    await save();
    if(!changedTopics()&&location.href===lastURL&&onFeed())navigate();
  },500);
}
dialog.addEventListener('close',queueSearch);
function navigate(){
  const target=url();
  if(target===location.href)location.reload();
  else location.assign(target);
}
function mountNav(){
  const placements=[
    ['guide',get('ytd-guide-section-renderer #items > ytd-guide-entry-renderer:first-of-type'),'Sift feed'],
    ['mini',get('ytd-mini-guide-renderer #items > ytd-mini-guide-entry-renderer:first-of-type'),'Sift']
  ];
  if(!placements.some(([,el])=>el))placements.push(['fallback',get('ytd-masthead #start > #logo')||get('ytd-masthead #start ytd-topbar-logo-renderer'),'Sift feed']);
  else navs.get('fallback')?.host.remove();
  for(const [id,where,text] of placements){
    if(!where)continue;
    let item=navs.get(id);
    if(!item){
      item=component('sift-b-nav');
      item.content.innerHTML=`<a aria-label="Open Sift feed" title="Open Sift feed">${logo}${text}</a>`;
      item.anchor=get('a',item.root);
      item.anchor.addEventListener('click',event=>{
        event.stopPropagation();
        if(event.metaKey||event.shiftKey||event.ctrlKey||event.altKey)return;
        event.preventDefault();
        if(location.href===url()){scrollTo({top:0});return}
        navigate();
      });
      navs.set(id,item);
    }
    if(where.nextElementSibling!==item.host)where.after(item.host);
    const token=id+(onFeed()?' on':'');
    if(item.anchor.className!=='nav '+token)item.anchor.className='nav '+token;
    if(item.anchor.href!==url())item.anchor.href=url();
  }
}
function applied(){
  const labels={days:days[prefs.days],views:views[prefs.views],minutes:lengths[prefs.minutes],exclude:'Exclude '+prefs.exclude,strict:'All search matches'};
  return Object.keys(labels).filter(k=>prefs[k]!==M.defaults[k]&&!(k==='minutes'&&prefs.format==='short'));
}
function render(){
  const choices=[...M.topics,...extraTopics()];
  const tags=applied();
  ui.content.innerHTML=`<div class="wrap">
   <div class="title">${logo}<h1>Sift feed</h1><small id="count" aria-live="polite"></small>
   <a class="exit right" href="${esc(location.pathname+location.search)}" title="Show this search in YouTube's normal layout">${icon('Search')}YouTube search</a>
   <a class="exit" href="/" title="Return to the regular YouTube homepage">${icon('ArrowLeft')}Home</a></div>
   <section id="update" aria-label="Sift update" aria-live="polite" hidden></section>
   <div class="topics" aria-label="Select topics">${choices.map(t=>{
     const on=selected.includes(t.id);
     return `<button class="chip ${on?'on':''}" aria-pressed="${on}" data-topic="${t.id}" title="${esc(t.term)}" style="--accent:${t.color}">${icon(t.icon)}${esc(t.name)}${on?icon('Check'):''}</button>`;
   }).join('')}<button class="chip add" id="add">${icon('Plus')}Add topic</button></div>
   <div class="row">
    <div class="formats">${[['all','LayoutGrid','All'],['long','SquarePlay','Long videos'],['short','Zap','Shorts']].map(([key,i,label])=>`<button data-format="${key}" class="${prefs.format===key?'on':''}" aria-pressed="${prefs.format===key}">${icon(i)}${label}</button>`).join('')}</div>
    <div class="tools">
     <label class="sort">${icon('ArrowDownWideNarrow')}${sorts[prefs.sort]}${icon('ChevronDown')}<select id="sort" aria-label="Sort loaded videos">${options(sorts,prefs.sort)}</select></label>
     <button id="filter" class="btn ${tags.length?'on':''}">${icon('SlidersHorizontal')}Filters${tags.length?' · '+tags.length:''}</button>
    </div>
   </div>
   <div class="note" id="note" hidden></div>
   </div>`;
  status();
  updateNotice();
}
function status(){
  const count=find('#count'),note=find('#note');
  if(!note)return;
  const items=[];
  count.textContent=total?matched+' of '+total+' loaded':loading?'Loading…':'No cards found';
  const preview=find('#preview');
  if(preview)preview.textContent=count.textContent;
  if(!selected.length){
    items.push('Choose a topic to see videos.');
  }else if(changedTopics()){
    count.textContent='Updating…';
  }else if(dirty()){
    items.push(`<button class="link" id="refresh">Refresh this search</button>`);
  }else{
    const labels={days:days[prefs.days],views:views[prefs.views],minutes:lengths[prefs.minutes],exclude:'Exclude '+prefs.exclude,strict:'All search matches'};
    for(const k of applied())items.push(`<button class="tag" data-clear="${k}">${esc(labels[k].slice(0,55))} ${icon('X')}</button>`);
    if(!loading&&!matched){
      items.push(total?'No loaded cards match these filters.':'No supported video cards found. Check YouTube search or try another topic.');
      if(total)items.push('<button class="link" id="clear">Show all loaded videos</button>');
    }
    if(prefs.format==='short'){
      items.push('<button class="link" id="native">'+(activePage?.hasAttribute('data-sift-native')?'Hide YouTube controls':'Show YouTube controls')+'</button>','Choose Shorts in YouTube’s own controls for more results.');
    }
    if(prefs.sort!=='top'||prefs.days||prefs.views)items.push('Based on visible YouTube labels. Missing values may limit matches.');
  }
  const next=items.join('');
  if(note.dataset.state!==next){note.innerHTML=next;note.dataset.state=next}
  note.hidden=!items.length;
}
function showModal(name,body){
  dialog.innerHTML=`<div class="dialog-head"><h2 id="sift-title">${name}</h2><button class="x" data-close aria-label="Close">${icon('X')}</button></div>${body}`;
  if(!dialog.open)dialog.showModal();
}
function filters(){
  showModal('Feed filters',`<form id="filters">
    <p>Use the views, ages and lengths shown on this page. YouTube rounds these numbers. A missing label won’t meet a limit.</p>
    <div class="fieldrow">${field('views','Minimum views',views)}${field('days','Published',days)}</div>
    ${prefs.format==='short'?'':field('minutes','Minimum standard video length',lengths)}
    <label>Exclude titles or channels<input name="exclude" placeholder="reactions, trailers" maxlength="150" value="${esc(prefs.exclude)}"></label>
    <label class="toggle"><span>Match topics in titles<small>Keep videos whose titles match at least one selected topic. Switch off to include broader YouTube results.</small></span><input type="checkbox" name="strict" ${prefs.strict?'checked':''}></label>
    <div class="actions"><button type="button" class="btn" id="reset">Reset</button><small id="preview" aria-live="polite"></small><button class="cta">Done</button></div></form>`);
  status();
}
function addTopic(){
  showModal('Custom topics',`<p>Use keywords you want to send to YouTube. You can combine topics in the feed.</p>
    <form id="topic"><label>Topic name<input name="name" required maxlength="24" placeholder="First million"></label>
    <label>Search terms, separated by commas<input name="term" required maxlength="100" placeholder="first million, $1M ARR, ₹1 crore"></label>
    <div role="alert" class="error"></div><div class="actions"><button class="btn" type="button" data-close>Cancel</button><button class="cta">Add & search</button></div></form>
    ${prefs.extra.map(t=>`<div class="custom"><span>${esc(t.name)}<small>${esc(t.term)}</small></span><button class="x" aria-label="Remove topic" data-remove="${t.id}">${icon('Trash2')}</button></div>`).join('')}`);
}
ui.root.addEventListener('click',async e=>{
  e.stopPropagation();
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if('close' in d){dialog.close();return}
  if(d.topic){
    selected=selected.includes(d.topic)?selected.filter(x=>x!==d.topic):[...selected,d.topic];
    render();filterLoaded();queueSearch();
    find('[data-topic="'+d.topic+'"]')?.focus({preventScroll:true});return;
  }
  if(d.format)prefs.format=d.format;
  if(d.clear)prefs[d.clear]=M.defaults[d.clear];
  if(d.remove){
    prefs.extra=prefs.extra.filter(t=>t.id!==d.remove);
    if(selected.includes(d.remove)){
      selected=selected.filter(id=>id!==d.remove);
      if(!selected.length)selected=M.normalise().ids;
      dialog.close();
    }else addTopic();
  }
  switch(b.id){
    case 'native':activePage.toggleAttribute('data-sift-native');status();return;
    case 'add':addTopic();return;
    case 'filter':filters();return;
    case 'refresh':navigate();return;
    case 'later':
      reminder={tag:release.tag_name,until:Date.now()+24*SiftReleases.hour};
      updateNotice();await chrome.storage.local.set({reminder});return;
    case 'clear':Object.assign(prefs,M.defaults,{strict:false});break;
    case 'reset':
      for(const key of ['views','days','minutes','exclude','strict'])prefs[key]=M.defaults[key];
      commit();filters();return;
  }
  commit();
});
ui.root.addEventListener('change',e=>{if(e.target.id==='sort'){prefs.sort=e.target.value;commit()}});
dialog.addEventListener('input',e=>{
  const field=e.target;
  if(field.form?.id!=='filters')return;
  prefs[field.name]=field.type==='checkbox'?field.checked:field.name==='exclude'?field.value.trim():Number(field.value);
  commit();
});
ui.root.addEventListener('keydown',e=>e.stopPropagation());
ui.root.addEventListener('submit',async e=>{
  e.preventDefault();e.stopPropagation();
  const data=new FormData(e.target);
  if(e.target.id==='topic'){
    const name=data.get('name').trim(),term=data.get('term').trim();
    if(!name||!M.words(term).length||[...M.topics,...prefs.extra].some(t=>t.name.toLowerCase()===name.toLowerCase())){
      find('.error').textContent='Use a unique name and at least one search term.';return;
    }
    const id='x'+crypto.randomUUID().slice(-12);
    prefs.extra.push({id,name,term});prefs.ids=[id];
    selected=[id];await save();dialog.close();navigate();return;
  }
  dialog.close();
});
function commit(){save();render();filterLoaded();mountNav()}

// All metadata is transient. Leave navigation, thumbnails, menus, ads and playback to YouTube.
const textOf=node=>node?.textContent?.trim()||'';
function metadata(el,short){
  const title=get('#video-title, h3 a, h3, .yt-lockup-metadata-view-model__title',el);
  const meta=get('#metadata-line, .shortsLockupViewModelHostOutsideMetadataSubhead, .yt-content-metadata-view-model__metadata-row:last-child',el);
  const bits=meta?Array.from(meta.children,textOf).filter(Boolean):[];
  const line=bits.length?bits.join(' • '):textOf(meta);
  const time=get('ytd-thumbnail-overlay-time-status-renderer, yt-thumbnail-badge-view-model, .yt-badge-shape__text',el);
  const name=title?.getAttribute('title')||textOf(title)||title?.getAttribute('aria-label')||'';
  return {title:name,channel:textOf(get('#channel-info, #channel-name, .yt-content-metadata-view-model__metadata-row',el)),short,
    views:M.viewsFromLabels(line),age:M.age(line),duration:M.duration(textOf(time))};
}
const hide=(el,yes)=>{if(el.hasAttribute('data-sift-hide')!==yes)el.toggleAttribute('data-sift-hide',yes)};
function filterLoaded(){
  if(!activePage||!onFeed())return;
  const primary=get('ytd-two-column-search-results-renderer > #primary',activePage)||activePage;
  const grid=get('ytd-section-list-renderer > #contents',primary);
  if(!grid)return;
  grid.setAttribute('data-sift-surface','');
  activePage.dataset.siftB=prefs.format;
  const matches=selected.length?M.predicate({...prefs,ids:selected}):()=>false, visible=[], slots=[];
  const order=(el,position)=>{
    if(el.style.getPropertyValue('--sift-order')!==String(position))el.style.setProperty('--sift-order',String(position));
  };
  let n=0;
  function consider(el,short){
    const info=metadata(el,short);
    el.dataset.siftCard=short?'short':'video';
    if(!info.title){hide(el,false);return}
    n++;
    const show=matches(info);
    hide(el,!show);
    if(show)visible.push({el,...info});
  }
  for(const section of list(':scope > ytd-item-section-renderer:not([hidden]) > #contents',grid)){
    for(const el of section.children){
      if(el.hidden)continue;
      if(el.matches('ytd-video-renderer,yt-lockup-view-model:has(a[href^="/watch"])')){
        consider(el,!!get('a[href^="/shorts/"]',el));
      }else if(el.matches('grid-shelf-view-model, ytd-reel-shelf-renderer')){
        const cells=list('.ytGridShelfViewModelGridShelfItem,ytd-reel-item-renderer',el).filter(c=>get('a[href^="/shorts/"]',c));
        if(!cells.length)continue;
        const branches=new Set();
        for(const card of cells){
          for(let p=card.parentElement;p!==section&&p;p=p.parentElement)branches.add(p);
          consider(card,true);
        }
        for(const p of branches){
          p.dataset.siftFlat='';
          for(const c of p.children)if(!branches.has(c)&&!cells.includes(c)&&!c.querySelector('ytd-ad-slot-renderer')&&!c.matches('ytd-ad-slot-renderer'))c.dataset.siftSpacer='';
        }
      }else if(el.matches('ytd-playlist-renderer,ytd-channel-renderer,ytd-radio-renderer,ytd-shelf-renderer,ytd-horizontal-card-list-renderer,yt-lockup-view-model, ytd-search-refinement-card-renderer')&&!get('ytd-ad-slot-renderer',el)){
        hide(el,true);
      }else{
        // Keep secondary YouTube content in its existing slot, including sponsored items.
        slots.push([el,visible.length]);
      }
    }
  }
  for(const [el,index] of slots)order(el,index*2);
  if(prefs.sort==='top'&&prefs.format==='all'){
    const videos=visible.filter(v=>!v.short),shorts=visible.filter(v=>v.short);
    visible.length=0;
    while(videos.length||shorts.length)visible.push(...videos.splice(0,6),...shorts.splice(0,3));
  }else visible.sort((a,b)=>M.compare(prefs.sort,a,b));
  visible.forEach(({el},i)=>order(el,2*i+1));
  total=n;matched=visible.length;
  if(total)loading=false;
  status();
}
function detach(){
  if(dialog.open)dialog.close();
  ui.host.remove();
  activePage?.removeAttribute('data-sift-b');
  activePage?.removeAttribute('data-sift-native');
  activePage=null;container=null;
  clearTimeout(progressTimer);
  clearTimeout(searchTimer);
  clearInterval(updateTimer);
}
function sync(force=false){
  const next=onFeed()?get('ytd-search:not([hidden])'):null;
  const target=next&&get('ytd-two-column-search-results-renderer > #primary',next);
  const changed=lastURL!==location.href;
  if(changed||force)mountNav();
  if(!next||!target){if(activePage)detach();lastURL=location.href;return}
  if(changed||activePage!==next||container!==target||ui.host.parentElement!==target){
    detach();
    const ids=location.hash.slice(6).split('.');
    prefs=M.normalise({...prefs,ids});
    activePage=next;container=target;selected=[...prefs.ids];lastURL=location.href;
    total=0;matched=0;loading=true;
    target.prepend(ui.host);
    render();filterLoaded();
    checkRelease();
    updateTimer=setInterval(checkRelease,SiftReleases.hour);
    progressTimer=setTimeout(()=>{loading=false;status()},4800);
  }else if(force)filterLoaded();
}
function schedule(){
  if(pending)return;
  pending=true;
  setTimeout(()=>{pending=false;sync(true)},180);
}
new MutationObserver(records=>{
  if(location.href!==lastURL||!navs.size||records.some(r=>r.target.nodeType===1&&r.target.matches('ytd-guide-renderer, ytd-guide-section-renderer #items, ytd-mini-guide-renderer #items, ytd-masthead #start'))){schedule();return}
  if(onFeed()&&records.some(r=>!activePage||activePage.contains(r.target)||!activePage.isConnected||!ui.host.isConnected))schedule();
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
for(const event of ['yt-navigate-finish','yt-page-data-updated','yt-guide-refreshed','popstate','pageshow','hashchange'])window.addEventListener(event,schedule);
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local')return;
  if(changes.release)release=changes.release.newValue;
  if(changes.reminder)reminder=changes.reminder.newValue;
  if(changes.release||changes.reminder)updateNotice();
  if(changes.preferences&&!onFeed()){prefs=M.normalise(changes.preferences.newValue);mountNav()}
});
sync(true);
setTimeout(()=>{mountNav();sync(true)},1600);
})();
