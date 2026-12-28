/* Clean-room original code. No external data or assets. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Atlas=api;})(globalThis,function(){
const finite=n=>typeof n==='number'&&Number.isFinite(n),safeId=s=>typeof s==='string'&&/^[a-z0-9-]{1,40}$/.test(s),overlap=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.d&&b.y<a.y+a.d;
const clean=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rect(r,w,d=w){return r&&[r.x,r.y,r.w,r.d].every(finite)&&r.x>=0&&r.y>=0&&r.w>0&&r.d>0&&r.x+r.w<=w&&r.y+r.d<=d}
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&Object.keys(obj).every(k=>keys.includes(k));
function validate(t,profile){
 let e=[];if(!t||t.version!==1||t.fictional!==true||t.units!=='synthetic-metres'||!safeId(t.id)||!finite(t.extent)||t.extent<20||t.extent>profile.limits.maxTileMetres)return ['invalid synthetic metadata'];
 if(!exact(t,['version','id','name','units','extent','fictional','source','roads','buildings','parks','agents','rooms'])||!exact(t.source,['id','kind','rights'])||!safeId(t.source.id)||t.source.kind!=='procedural')return ['missing synthetic provenance'];
 const lists=['roads','buildings','parks','agents','rooms'];if(lists.some(k=>!Array.isArray(t[k])))return ['missing feature collections'];if(t.buildings.length>profile.limits.maxBuildings||t.roads.length>profile.limits.maxRoads||t.parks.length>profile.limits.maxParks)return ['tile budget exceeded'];
 if([...t.roads,...t.parks].some(a=>!exact(a,['id','x','y','w','d']))||t.buildings.some(a=>!exact(a,['id','x','y','w','d','h','use','confidence','sourceId']))||t.agents.length>32||t.rooms.length>32||t.agents.some(a=>!exact(a,['id','name','color','node','home'])||typeof a.name!=='string'||a.name.length>64)||t.rooms.some(r=>!exact(r,['id','home','name','w','d','items'])||!Array.isArray(r.items)||r.items.length>64||r.items.some(a=>!exact(a,['id','x','y','w','d','type'])||!['bed','desk','plant'].includes(a.type))))return ['unsupported asset or feature schema'];
 const ids=new Set();for(const a of lists.flatMap(k=>t[k])){if(!safeId(a?.id)||ids.has(a.id))e.push('invalid duplicate ID');else ids.add(a.id);}
 for(const a of [...t.roads,...t.buildings,...t.parks])if(!rect(a,t.extent))e.push('invalid bounds '+a?.id);
 if(e.length)return e;
 for(let i=0;i<t.buildings.length;i++){let b=t.buildings[i];if(!finite(b.h)||b.h<=0||b.h>profile.limits.maxHeightMetres||!Object.hasOwn(profile.palette,b.use)||b.confidence!=='illustrative'||b.sourceId!==t.source.id)e.push('invalid building '+b.id);if([...t.roads,...t.parks,...t.buildings.slice(i+1)].some(r=>overlap(r,b)))e.push('building overlap '+b.id);}
 for(const p of t.parks)if(t.roads.some(r=>overlap(r,p)))e.push('park-road overlap '+p.id);
 for(const a of t.agents)if(!Array.isArray(a.node)||a.node.length!==2||!a.node.every(finite)||!t.buildings.some(b=>b.id===a.home)||!/^#[0-9a-f]{6}$/i.test(a.color)||!t.roads.some(r=>inside(r,a.node)))e.push('invalid agent '+a.id);
 for(const rm of t.rooms)if(!t.buildings.some(b=>b.id===rm.home)||!finite(rm.w)||!finite(rm.d)||rm.w<=0||rm.d<=0||!Array.isArray(rm.items)||rm.items.some((a,i)=>!safeId(a.id)||rm.items.filter(b=>b.id===a.id).length!==1||!rect(a,rm.w,rm.d)||rm.items.slice(i+1).some(b=>overlap(a,b))))e.push('invalid room '+rm.id);
 return e;
}
function inside(r,n){return n[0]>=r.x&&n[0]<=r.x+r.w&&n[1]>=r.y&&n[1]<=r.y+r.d}
function move(a,dx,dy,t){if(![dx,dy].every(finite)||Math.abs(dx)+Math.abs(dy)!==1)return a;let node=[a.node[0]+dx*4,a.node[1]+dy*4];return t.roads.some(r=>inside(r,node))?{...a,node}:a}
function moveItem(r,id,dx,dy){let a=r.items.find(i=>i.id===id);if(!a||![dx,dy].every(finite))return r;let n={...a,x:a.x+dx,y:a.y+dy};return rect(n,r.w,r.d)&&!r.items.some(i=>i.id!==id&&overlap(i,n))?{...r,items:r.items.map(i=>i.id===id?n:i)}:r}
function applyPatch(tile,p,style){
 const keys=['version','tileId','styleId','owner','claim','baseFeatureId','operation','height','confidence','source'];if(!p||Object.keys(p).length!==keys.length||Object.keys(p).some(k=>!keys.includes(k))||p.version!==1||p.tileId!==tile.id||p.styleId!==style.id||p.owner!=='tile-steward'||p.claim!=='demo-park-edge'||p.baseFeatureId!=='b3'||p.operation!=='replace-height'||p.confidence!=='illustrative'||!p.source||Object.keys(p.source).length!==3||p.source.kind!=='procedural'||p.source.id!==tile.source.id||typeof p.source.note!=='string'||p.source.note.length>200||!finite(p.height))throw Error('Rejected patch scope/style/provenance');
 const updated={...tile,buildings:tile.buildings.map(b=>b.id===p.baseFeatureId?{...b,h:p.height}:b)};const err=validate(updated,style);if(err.length)throw Error('Rejected geometry: '+err.join('; '));return updated;
}
function compileKit(tile,patch,style){
 const t=applyPatch(tile,patch,style),b=t.buildings.find(b=>b.id===patch.baseFeatureId);
 return {contractVersion:1,styleId:style.id,featureId:b.id,tileId:t.id,claim:patch.claim,kitId:b.use,units:'metres',localOrigin:[b.x,0,b.y],yawDeg:0,geometryEnvelope:{min:[0,0,0],max:[b.w,b.h,b.d]},heightM:b.h,seed:t.id+'/'+b.id,confidence:b.confidence,provenance:{id:patch.source.id,kind:patch.source.kind},synthetic:true};
}
function render(tile,style,opts={}){
 const errors=validate(tile,style);if(errors.length)throw Error(errors.join('; '));const E=tile.extent,turn=((opts.turn||0)%4+4)%4,night=opts.night===true;
 const rot=(x,y)=>[[x,y],[E-y,x],[E-x,E-y],[y,E-x]][turn],P=(x,y,z=0)=>{let [a,b]=rot(x,y);return [640+(a-b)*2.24,130+(a+b)*1.18-z*2.3]};
 const poly=(a,fill,extra='')=>'<polygon points="'+a.map(p=>P(...p).map(v=>v.toFixed(2)).join(',')).join(' ')+'" fill="'+fill+'" '+extra+'/>';
 const plane=(a,z,fill,extra='')=>poly([[a.x,a.y,z],[a.x+a.w,a.y,z],[a.x+a.w,a.y+a.d,z],[a.x,a.y+a.d,z]],fill,extra);
 const line=(a,b,c,width=1)=>{let [x1,y1]=P(...a),[x2,y2]=P(...b);return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+width+'"/>'};
 let o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -105 1280 910" role="img" aria-label="Fictional Jade Harbor tile"><defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="'+(night?'#0e1728':'#d9e7e9')+'"/><stop offset="1" stop-color="'+(night?'#253649':'#9cb7be')+'"/></linearGradient><filter id="sh"><feGaussianBlur stdDeviation="4"/></filter></defs><rect x="0" y="-105" width="1280" height="910" fill="url(#bg)"/>';
 const whole={x:0,y:0,w:E,d:E};o+=plane(whole,-10,'#405760')+plane(whole,0,night?'#56636c':'#d8d1bf','stroke="#687a7e" stroke-width="2"');
 for(const r of tile.roads){let h=r.w>r.d,mid=h?r.y+r.d/2:r.x+r.w/2;const carriage=h?{...r,y:r.y+1.6,d:r.d-3.2}:{...r,x:r.x+1.6,w:r.w-3.2};o+=plane(r,.2,night?'#617078':'#b9b8a7');o+=plane(carriage,.3,night?'#253440':'#6b777d');for(let t=0;t<(h?r.w:r.d);t+=12){let v=Math.min(t+6,h?r.w:r.d);o+=h?line([r.x+t,mid,.3],[r.x+v,mid,.3],'#e3d3a1',1.5):line([mid,r.y+t,.3],[mid,r.y+v,.3],'#e3d3a1',1.5)}}
 for(const r of tile.roads.filter(r=>r.w>r.d))for(const c of tile.roads.filter(r=>r.w<r.d)){for(let i=1;i<c.w-1;i+=1.8){o+=plane({x:c.x+i,y:r.y-3,w:1,d:2},.35,night?'#87999c':'#e9e4d5');o+=plane({x:c.x+i,y:r.y+r.d+1,w:1,d:2},.35,night?'#87999c':'#e9e4d5')}for(let i=1;i<r.d-1;i+=1.8){o+=plane({x:c.x-3,y:r.y+i,w:2,d:1},.35,night?'#87999c':'#e9e4d5');o+=plane({x:c.x+c.w+1,y:r.y+i,w:2,d:1},.35,night?'#87999c':'#e9e4d5')}}
 for(const p of tile.parks){o+=plane(p,.3,night?'#435b51':'#aeb5a0');o+=plane({x:p.x+1,y:p.y+1,w:p.w-2,d:p.d-2},.35,night?'#36594c':'#83a77c');for(let x=p.x+5;x<p.x+p.w-3;x+=9)for(let y=p.y+5;y<p.y+p.d-3;y+=9){let [cx,cy]=P(x,y,5);o+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="9" ry="6" fill="'+(night?'#244b43':'#467f58')+'"/><ellipse cx="'+(cx-2)+'" cy="'+(cy-3)+'" rx="6" ry="5" fill="'+(night?'#32665a':'#75a26a')+'"/>'}}
 const worldFace=(axis)=>[['x',1],['y',1],['x',-1],['y',-1]].find(([a,s])=>{let c=rot(40,40),d=rot(40+(a==='x'?s:0),40+(a==='y'?s:0));return d[axis]-c[axis]===1});
 const sorted=[...tile.buildings].sort((a,b)=>{let A=rot(a.x+a.w/2,a.y+a.d/2),B=rot(b.x+b.w/2,b.y+b.d/2);return A[0]+A[1]-B[0]-B[1]||a.id.localeCompare(b.id)});
 for(const b of sorted){let colors=style.palette[b.use];o+='<g data-feature="'+b.id+'"><title>'+clean(b.id+' '+b.use+' / illustrative')+'</title>'+plane({x:b.x+1,y:b.y+1,w:b.w,d:b.d},.5,'#344a55','opacity=".27" filter="url(#sh)"');
 for(let s=0;s<2;s++){let [axis,sign]=worldFace(s),span=axis==='x'?b.d:b.w;const edge=(t,z)=>axis==='x'?[b.x+(sign===1?b.w:0),b.y+t,z]:[b.x+t,b.y+(sign===1?b.d:0),z];o+=poly([edge(0,0),edge(span,0),edge(span,b.h),edge(0,b.h)],night?(s?'#324855':'#425969'):colors[s],'stroke="#445c65" stroke-width=".55"');o+=poly([edge(0,0),edge(span,0),edge(span,3),edge(0,3)],night?'#233d46':'#82969b');o+=poly([edge(0,b.h-2),edge(span,b.h-2),edge(span,b.h),edge(0,b.h)],night?'#6a7f88':colors[2]);
 for(let z=4;z<b.h-3;z+=4.5)for(let t=2;t<span-2;t+=5){let lit=night&&((Math.floor(z)+Math.floor(t)+b.id.charCodeAt(1))%4===0),w=Math.min(3.1,span-t-1);o+=poly([edge(t,z),edge(t+w,z),edge(t+w,z+2.6),edge(t,z+2.6)],night?(lit?'#f4cd80':'#233744'):(s?'#5a7d85':'#7fa6ad'))}}
 o+=plane(b,b.h,night?'#60747d':colors[2],'stroke="#647b82" stroke-width=".75"');o+=plane({x:b.x+1.2,y:b.y+1.2,w:b.w-2.4,d:b.d-2.4},b.h+.2,night?'#4e626d':'#c1c9bf','stroke="#87928f" stroke-width=".65"');if(b.w>15&&b.d>15)o+=plane({x:b.x+b.w*.35,y:b.y+b.d*.37,w:b.w*.28,d:b.d*.26},b.h+1.5,night?'#425660':'#b3bbb5','stroke="#84918d" stroke-width=".7"');o+='</g>'}
 for(const a of tile.agents){let [x,y]=P(...a.node,2);o+='<g data-agent="'+a.id+'"><circle cx="'+x+'" cy="'+y+'" r="7" fill="'+a.color+'" stroke="#152536" stroke-width="2"/><text x="'+x+'" y="'+(y-13)+'" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="'+(night?'#eef5f0':'#203440')+'">'+clean(a.name)+'</text></g>'}
 return o+'<text x="38" y="-65" font-family="sans-serif" font-size="23" letter-spacing="3" fill="'+(night?'#a6c4c6':'#405b63')+'">JADE HARBOR · FICTIONAL TILE</text><text x="38" y="-36" font-family="sans-serif" font-size="13" fill="'+(night?'#97adb4':'#526b71')+'">Synthetic geometry · no geographic coordinates · illustrative prototype</text></svg>';
}
return {validate,render,move,moveItem,applyPatch,compileKit,overlap,clean}
});