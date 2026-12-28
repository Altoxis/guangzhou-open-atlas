const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const root=path.resolve(__dirname,'..');
function browserHarness(storage=new Map()){
 const elems=new Map(),move=[{dataset:{dx:'0',dy:'-1'}}],room=[{dataset:{ro:'1,0'}}];
 function element(id){return {id,value:'',textContent:'',innerHTML:'',children:[],replaceChildren(...o){this.children=o;this.value=o[0]?.value||''},querySelectorAll(sel){if(sel==='[data-feature]'){this.features=[...this.innerHTML.matchAll(/data-feature="([^"]+)"/g)].map(m=>({dataset:{feature:m[1]}}));return this.features}return []}}}
 const document={getElementById(id){if(!elems.has(id))elems.set(id,element(id));return elems.get(id)},createElement(id){return element(id)},querySelectorAll(sel){return sel==='[data-dx]'?move:sel==='[data-ro]'?room:[]}};
 const map={'../data/fictional-tile.json':'data/fictional-tile.json','../data/style-v1.json':'data/style-v1.json','../data/contribution-accepted.json':'data/contribution-accepted.json','../data/contribution-rejected.json':'data/contribution-rejected.json'};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const c=vm.createContext({console,document,localStorage,structuredClone,fetch:async url=>({json:async()=>JSON.parse(fs.readFileSync(path.join(root,map[url]),'utf8'))})});
 for(const f of ['src/atlas.js','src/facade-variation.js','src/market-facade.js','src/hero.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
 return {document,storage,move,room,run:()=>vm.runInContext(fs.readFileSync(path.join(root,'demo/app.js'),'utf8'),c,{filename:'demo/app.js'})}
}
test('actual app script with browser DOM harness: rich default, rotate, mode/night, move, accepted/rejected, local persistence',async()=>{
 const h=browserHarness();await h.run();const el=id=>h.document.getElementById(id);
 assert.match(el('scene').innerHTML,/fictional art-study tile/);const first=el('scene').innerHTML;el('scene').features.find(x=>x.dataset.feature==='b4').onclick();assert.match(el('detail').textContent,/b4.*detail selected/);assert.notEqual(el('scene').innerHTML.match(/viewBox="([^"]+)"/)[1],first.match(/viewBox="([^"]+)"/)[1]);el('clear-detail').onclick();assert.equal(el('scene').innerHTML,first);
 el('rotate').onclick();assert.notEqual(el('scene').innerHTML,first);
 el('light').onclick();assert.equal(el('light').textContent,'Day');
 el('render-mode').onclick();assert.match(el('scene').innerHTML,/FICTIONAL TILE/);
 el('render-mode').onclick();assert.match(el('scene').innerHTML,/fictional art-study tile/);
 const before=el('scene').innerHTML;el('accept').onclick();assert.match(el('patchstatus').textContent,/Valid patch/);assert.notEqual(el('scene').innerHTML,before);
 const accepted=el('scene').innerHTML;el('reject').onclick();assert.match(el('patchstatus').textContent,/Rejected patch/);assert.equal(el('scene').innerHTML,accepted);
 el('accept').onclick();h.move[0].onclick();assert.match(el('status').textContent,/80, 220/);h.room[0].onclick();
 const st=JSON.parse(h.storage.get('guangzhou-open-atlas-fictional-v1'));assert.equal(st.rooms[0].items[0].x,2);
 const restored=browserHarness(h.storage);await restored.run();assert.match(restored.document.getElementById('status').textContent,/80, 220/);
 restored.document.getElementById('reset').onclick();assert.match(restored.document.getElementById('status').textContent,/80, 224/);
});
