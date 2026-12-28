/* The same preferences and search links are used by the toolbar and the page. */
const SiftModel = (() => {
  const topics = [
    ['ai','AI & Agents','Sparkles','#8253ed','AI agents',/\b(ai|gpt[-\d]*|llms?|claude|gemini|openai|anthropic|chatgpt|copilot|codex|deepseek|artificial intelligence|machine learning|agentic|deepmind|perplexity|midjourney|mistral|notebooklm|neural networks?)\b/i],
    ['startup','Startups','Rocket','#ee7738','startup founders',/\b(founders?|start-?ups?|bootstrap(ped|ping)?|venture capital|fundraising|seed round|[ma]rr|solopreneurs?|y combinator|entrepreneurs?|entrepreneurship|product.market fit|first (million|customers?)|started (a|my|this) business|i built an? app)\b/i],
    ['business','Business','BriefcaseBusiness','#437ee6','business growth',/\b(revenue|companies|business(es)?|profit(s|able)?|ceo|enterprise|acquisitions?|founders?|pricing|sales|ecommerce)\b/i],
    ['saas','SaaS','Layers','#0b9c8a','SaaS',/\b(saas|[ma]rr|b2b|software business|subscriptions?|recurring revenue)\b/i],
    ['marketing','Marketing','Megaphone','#db528f','marketing strategy',/\b(marketing|growth hacks?|seo|advertising|branding|backlinks|landing pages?|go-to-market|conversion rates?|social media)\b/i],
    ['india','India','Globe2','#dc810f','Indian startups',/\b(indian?|bengaluru|delhi|mumbai|crores?|lakhs?|bangalore)\b|भारत/i],
    ['interview','Interviews','Mic','#5965db','founder interviews',/\b(interviews?|in conversation|podcasts?|fireside chat|q&a)\b/i]
  ].map(([id,name,icon,color,term,match])=>({id,name,icon,color,term,match}));
  const defaults = {format:'all', sort:'top', views:0, days:0, minutes:0, exclude:'', strict:true};
  const words = s => s.toLowerCase().split(',').map(t=>t.trim()).filter(Boolean);
  const matches = (text,term)=>{
    const word=c=>!!c&&/[a-z0-9]/i.test(c);
    for(let i=text.indexOf(term);i!==-1;i=text.indexOf(term,i+1)){
      if(!(word(term[0])&&word(text[i-1]))&&!(word(term.at(-1))&&word(text[i+term.length])))return true;
    }
    return false;
  };
  function normalise(input){
    const p=input||{};
    const extra=(Array.isArray(p.extra)?p.extra:[]).filter(x=>x&&/^x[a-f0-9]{12}$/.test(x.id)&&
      typeof x.name==='string'&&typeof x.term==='string'&&words(x.term).length);
    const allowed=new Set([...topics,...extra].map(t=>t.id));
    const ids=Array.isArray(p.ids)?[...new Set(p.ids.filter(id=>allowed.has(id)))]:[];
    return {...defaults,...p,extra,ids:ids.length?ids:['ai','startup']};
  }
  function query(p){
    const byId=new Map([...topics,...p.extra].map(t=>[t.id,t.term]));
    return p.ids.flatMap(id=>(byId.get(id)||'').split(',')).map(s=>s.trim()).filter(Boolean).join(' OR ');
  }
  function link(p){
    const url=new URL('https://www.youtube.com/results');
    url.searchParams.set('search_query',query(p));
    url.hash='sift='+p.ids.join('.');
    return url.href;
  }
  function readViews(text) {
    // Match the compact and long forms used by desktop YouTube, including Indian units.
    const t=text.trim().toLowerCase().replace(/\u00a0|\u202f/g,' ').replace(/^[•·\s]+/,'');
    if(/^\d+\s+(?:(?:second|minute|hour|week|month|year|day|hr|yr|mo)s?|[smhdwy])\s+ago/.test(t))return null;
    if(/^no views/.test(t))return 0;
    const m=t.match(/^([\d,.]+)\s*(thousand|million|billion|lakhs?|crores?|lakh|cr|k|l|m|b|हज़ार|हजार|लाख|करोड़)?(?=$|\s|[•·])/i);
    if(!m)return null;
    const unit=m[2]||'';
    const amt=unit&&/^\d+,\d{1,2}$/.test(m[1])?m[1].replace(',','.'):m[1].replaceAll(',','');
    const factor=({thousand:1e3,k:1e3,'हज़ार':1e3,'हजार':1e3,l:1e5,lakh:1e5,lakhs:1e5,'लाख':1e5,m:1e6,million:1e6,cr:1e7,crore:1e7,crores:1e7,'करोड़':1e7,b:1e9,billion:1e9})[unit]||1;
    return Number.isFinite(+amt)?Math.round(+amt*factor):null;
  }
  function viewsFromLabels(text){
    for(const segment of text.split(/[•·\n]/)){
      const count=readViews(segment);
      if(count!==null)return count;
    }
    return null;
  }
  function age(text){
    const t=text.toLowerCase();
    if(/just now|today/.test(t))return 0;
    if(t.includes('yesterday'))return 1;
    const m=t.match(/(\d+)\s*(second|sec|minute|min|hour|hr|day|week|wk|month|mo|year|yr|s|m|h|d|w|y)s?\s+ago\b/);
    if(!m)return null;
    const u=m[2];
    return +m[1]*(u==='mo'||u==='month'?30.44:({s:1/86400,m:1/1440,h:1/24,d:1,w:7,y:365.25})[u[0]]);
  }
  function duration(text){
    const clock=text.match(/(?:\d{1,3}:)?\d{1,2}:\d{2}/)?.[0];
    return clock?clock.split(':').reduce((sum,n)=>60*sum+Number(n),0):null;
  }
  function predicate(p){
    const excluded=words(p.exclude);
    const tests=topics.filter(t=>p.ids.includes(t.id)).map(t=>t.match);
    const terms=p.extra.filter(t=>p.ids.includes(t.id)).flatMap(t=>words(t.term));
    return v=>{
      if(p.format==='short'&&!v.short||p.format==='long'&&v.short)return false;
      if(p.views&&(v.views==null||v.views<p.views))return false;
      if(p.days&&(v.age==null||v.age>p.days))return false;
      if(p.minutes&&!v.short&&(v.duration==null||v.duration<60*p.minutes))return false;
      const text=v.title.toLowerCase();
      if(excluded.some(w=>matches(text+' '+v.channel.toLowerCase(),w)))return false;
      return !p.strict||tests.some(r=>r.test(text))||terms.some(w=>matches(text,w));
    };
  }
  function compare(sort,a,b){
    const k=sort==='views'?'views':'age';
    if(sort==='top')return 0;
    if(a[k]==null||b[k]==null)return (a[k]==null)-(b[k]==null);
    return (sort==='new'?1:-1)*(a[k]-b[k]);
  }
  return {topics, defaults, normalise, link, predicate, compare, age, readViews, viewsFromLabels, duration, words, query};
})();
if(typeof module!=='undefined')module.exports=SiftModel;
