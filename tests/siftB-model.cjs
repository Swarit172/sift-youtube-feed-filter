const assert=require('node:assert/strict');
const test=require('node:test');
const M=require('../Sift-B/model.js');
test('links stay on the YouTube results page',()=>{
 const p=M.normalise();
 assert.equal(M.link(p),'https://www.youtube.com/results?search_query=AI+agents+OR+startup+founders#sift=ai.startup');
 const extra={id:'x0123456789ab',name:'Test',term:'C++, $1M ARR, #tech & music'};
 const url=new URL(M.link(M.normalise({extra:[extra],ids:[extra.id]})));
 assert.equal(url.origin,'https://www.youtube.com');
 assert.equal(url.searchParams.get('search_query'),'C++ OR $1M ARR OR #tech & music');
 assert.deepEqual(M.normalise({ids:['invalid']}).ids,['ai','startup']);
});
test('duration, views and time labels',()=>{
 assert.equal(M.readViews('144k'),144000);
 assert.equal(M.viewsFromLabels('•\n 2.7m\n11 days ago'),2700000);
 assert.equal(M.viewsFromLabels('•  •  631k • 7 mo ago'),631000);
 assert.equal(M.viewsFromLabels('3 months ago'),null);
 assert.equal(M.readViews('1.5M views'),1500000);
 assert.equal(M.readViews('1,65,000 views'),165000);
 assert.equal(M.readViews('1.7 lakh views'),170000);
 assert.equal(M.readViews('No views'),0);
 assert.equal(M.readViews('unknown'),null);
 assert.equal(M.duration('1:02:03 now playing'),3723);
 assert.equal(M.age('321K views • 1 mo ago'),30.44);
 assert.equal(M.age('6 hr ago'),0.25);
 assert.equal(M.age('4 years ago'),1461);
 assert.equal(M.age('10K views'),null);
});
test('combined filters and custom terms',()=>{
 const p=M.normalise({exclude:'vlog, travel',format:'long',views:1000,days:7,minutes:10});
 const pass=M.predicate(p);
 const base={title:'AI products',short:false,views:1050,duration:700,channel:'Tools',age:6};
 assert.ok(pass(base));
 assert.ok(pass({...base,title:'Startup founders'}));
 for(const item of [{title:'New vlog about agents'},{title:'Raised funds'},{channel:'Travel'},{views:null},{duration:240},{age:9},{age:null},{short:true}]){
  assert.ok(!pass({...base,...item}));
 }
 const id='xaabbcc112233';
 const custom=M.predicate(M.normalise({ids:[id],extra:[{id,name:'Test',term:'AI, $1M'}]}));
 assert.ok(custom({...base,title:'$1M in 7 months'}));
 assert.ok(!custom({...base,title:'Raised $1Million'}));
});
test('sorts put unknown labels last',()=>{
 const rows=[{age:3,views:100},{age:1,views:200},{age:null,views:null}];
 assert.deepEqual([...rows].sort((a,b)=>M.compare('new',a,b)).map(v=>v.age),[1,3,null]);
 assert.deepEqual([...rows].sort((a,b)=>M.compare('old',a,b)).map(v=>v.age),[3,1,null]);
 assert.deepEqual([...rows].sort((a,b)=>M.compare('views',a,b)).map(v=>v.views),[200,100,null]);
});
