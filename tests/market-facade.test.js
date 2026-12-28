const test=require('node:test'),assert=require('node:assert/strict');
const {planMarketFacade}=require('../src/market-facade');
const s=require('../data/style-v1.json'),t=require('../data/fictional-tile.json');
const opts={kind:'market',span:36,height:7,role:'podium',seed:'synthetic-a',face:0,lod:'near',night:false};
test('all tested local edge dimensions finite and bounded; exact output allowed keys only',()=>{
 for(const span of [3.6,8,19,25,44,95,200])for(const height of [3.6,4.2,6.3,7,12])for(const face of [0,1,2,3])for(const night of [false,true]){
 const rows=planMarketFacade({...opts,span,height,face,night},s);assert.ok(rows.length>0);
 for(const r of rows){assert.deepEqual(Object.keys(r),['kind','u','v','w','h','color','depthM']);assert.ok([r.u,r.v,r.w,r.h,r.depthM].every(Number.isFinite));assert.ok(r.w>0&&r.h>0&&r.u>=0&&r.v>=0&&r.u+r.w<=span+.0002&&r.v+r.h<=height+.0002&&r.depthM>=0&&r.depthM<=.3);assert.match(r.color,/^#[0-9a-f]{6}$/);}
 }
});
test('deterministic seed and coherent LOD: near>mid, far has no detail; night changes finish only',()=>{
 const a=planMarketFacade(opts,s),b=planMarketFacade(opts,s),m=planMarketFacade({...opts,lod:'mid'},s),night=planMarketFacade({...opts,night:true},s);
 assert.deepEqual(a,b);assert.ok(a.length>m.length&&m.length>0);assert.deepEqual(planMarketFacade({...opts,lod:'far'},s),[]);
 const geometry=r=>r.map(({color,...g})=>g);assert.deepEqual(geometry(a),geometry(night));assert.notDeepEqual(a,night);
 assert.equal(planMarketFacade({...opts,role:'upper'},s).length,0);
});
test('two synthetic market buildings remain within the proposed near face-budget and same footprint',()=>{
 let quads=0; for(const b of t.buildings.filter(b=>b.use==='market'))for(let i=0;i<4;i++){const span=i%2?b.d:b.w;const q=planMarketFacade({...opts,span,height:Math.min(7,b.h*.24),seed:t.id+'/'+b.id,face:i},s);quads+=q.length;}
 assert.ok(quads*2<2500);console.log('Synthetic market near-all-faces:',quads,'quads,',quads*2,'triangles equivalent. No native 3D draw measurement.');
});
test('invalid dimensions/style safely fail; no real data fields, scripts or labels are emitted',()=>{assert.deepEqual(planMarketFacade({...opts,span:-1},s),[]);assert.deepEqual(planMarketFacade({...opts,height:Infinity},s),[]);assert.throws(()=>planMarketFacade(opts,{palette:{}}));const a=JSON.stringify(planMarketFacade(opts,s));assert.ok(!/https?:|data:|<script|tenant|latitude|longitude/i.test(a));});

