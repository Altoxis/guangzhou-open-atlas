/* Original synthetic diorama renderer. Deterministic, with no external assets. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./atlas.js'),require('./facade-variation.js'),require('./market-facade.js'));else root.AtlasHero=factory(root.Atlas,root.AtlasFacade,root.AtlasMarket);})(globalThis,function(Atlas,Facade,Market){
const esc=Atlas.clean;
function hero(tile,style,mode=false){
 const focusId=mode&&typeof mode==='object'&&tile?.buildings?.some(b=>b.id===mode.focusId)?mode.focusId:null;
 const night=typeof mode==="boolean"?mode:mode.night===true,turn=typeof mode==="object"?(Math.trunc(mode.turn||0)%4+4)%4:0;
 const errors=Atlas.validate(tile,style);if(errors.length)throw Error(errors.join('; '));const E=tile.extent;
 const R=(x,z)=>[[x,z],[E-z,x],[E-x,E-z],[z,E-x]][turn];
 const P=(x,z,y=0)=>{const [a,b]=R(x,z);return [800+(a-b)*2.6,155+(a+b)*1.36-y*3.05]};
 const depth=(x,z)=>{let [a,b]=R(x,z);return a+b};
 const s=(a)=>a.map(p=>P(...p).map(v=>v.toFixed(1)).join(',')).join(' ');
 const poly=(a,c,extra='')=>'<polygon points="'+s(a)+'" fill="'+c+'" '+extra+'/>';
 const line=(a,b,c,w=1,extra='')=>{const [x1,y1]=P(...a),[x2,y2]=P(...b);return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>'};
 const rect=(x,z,w,d,y=0)=>[[x,z,y],[x+w,z,y],[x+w,z+d,y],[x,z+d,y]];
 const plane=(x,z,w,d,y,c,extra='')=>poly(rect(x,z,w,d,y),c,extra);
 const shade=(a,f)=>'#'+a.slice(1).match(/../g).map(x=>Math.max(0,Math.min(255,Math.round(parseInt(x,16)*f))).toString(16).padStart(2,'0')).join('');
 const bevel=(x,z,w,d,y,corner=2)=>[[x+corner,z,y],[x+w-corner,z,y],[x+w,z+corner,y],[x+w,z+d-corner,y],[x+w-corner,z+d,y],[x+corner,z+d,y],[x,z+d-corner,y],[x,z+corner,y]];
 const mix=(a,b,t)=>'#'+a.slice(1).match(/../g).map((x,i)=>Math.round(parseInt(x,16)*(1-t)+parseInt(b.slice(1).match(/../g)[i],16)*t).toString(16).padStart(2,'0')).join('');
 const baseView=[0,-85,1600,1050];let view=baseView;
 if(focusId){
  const b=tile.buildings.find(b=>b.id===focusId);
  const q=[...rect(b.x,b.y,b.w,b.d,0),...rect(b.x,b.y,b.w,b.d,b.h)].map(v=>P(...v));
  const minX=Math.min(...q.map(v=>v[0])),maxX=Math.max(...q.map(v=>v[0])),minY=Math.min(...q.map(v=>v[1])),maxY=Math.max(...q.map(v=>v[1]));
  const vh=Math.min(1050,Math.max(340,maxY-minY+145,(maxX-minX+145)*1050/1600)),vw=vh*1600/1050;
  const cx=(minX+maxX)*.5,cy=(minY+maxY)*.5;
  view=[Math.max(0,Math.min(1600-vw,cx-vw*.5)),Math.max(-85,Math.min(965-vh,cy-vh*.5)),vw,vh];
 }
 let o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view.map(x=>x.toFixed(2)).join(' ')+'" role="img" aria-label="Jade Harbor fictional procedural 3D-style diorama"><defs><radialGradient id="back"><stop stop-color="'+(night?'#40525c':'#e4ede8')+'"/><stop offset="1" stop-color="'+(night?'#14232b':'#8eaaae')+'"/></radialGradient><filter id="soft"><feGaussianBlur stdDeviation="10"/></filter><filter id="subtle"><feGaussianBlur stdDeviation="3"/></filter></defs><rect x="0" y="-85" width="1600" height="1050" fill="url(#back)"/>';
 // Floating display base, deliberately not a geographic globe.
 const base=bevel(-9,-9,E+18,E+18,0,6),lower=base.map(p=>[p[0],p[1],-11]);
 o+=poly(lower,'#273c45','opacity=".35" filter="url(#soft)"');
 for(let i=0;i<base.length;i++){const j=(i+1)%base.length,a=base[i],b=base[j];if((R(b[0],b[1])[0]-R(a[0],a[1])[0])-(R(b[0],b[1])[1]-R(a[0],a[1])[1])<0)o+=poly([lower[i],lower[j],b,a],i%2?'#536668':'#6a7b76')}
 o+=poly(base,night?'#63716f':'#c4c2aa','stroke="#6b7d7b" stroke-width="2"');
 o+=plane(0,0,E,E,.1,night?'#596964':'#d0cbb6');
 // Plazas and site slabs give differentiated ground, preserving road/building footprint topology.
 for(const b of tile.buildings){const pad=2;const x=b.x-pad,z=b.y-pad,w=b.w+2*pad,d=b.d+2*pad;o+=plane(x,z,w,d,.2,night?'#6e7770':'#d9d4c3');for(let j=0;j<d;j+=3)o+=line([x,z+j,.25],[x+w,z+j,.25],night?'#647269':'#c3c2b1',.5)}
 // Realistic proportional carriageways, sidewalk strips and curb seams in synthetic space.
 for(const r of tile.roads){const h=r.w>r.d;
  o+=plane(r.x,r.y,r.w,r.d,.3,night?'#88908a':'#dfd9c3');
  const a=h?{x:r.x,z:r.y+2.2,w:r.w,d:r.d-4.4}:{x:r.x+2.2,z:r.y,w:r.w-4.4,d:r.d};
  o+=plane(a.x,a.z,a.w,a.d,.4,night?'#34474d':'#6c7779');
  for(let j=3;j<(h?r.w:r.d)-2;j+=13){let end=Math.min(j+6,h?r.w:r.d);o+=h?line([r.x+j,r.y+r.d*.5,.5],[r.x+end,r.y+r.d*.5,.5],night?'#d3b976':'#e4d8a7',1.2):line([r.x+r.w*.5,r.y+j,.5],[r.x+r.w*.5,r.y+end,.5],night?'#d3b976':'#e4d8a7',1.2)}
 }
 for(const R of tile.roads.filter(r=>r.w>r.d))for(const C of tile.roads.filter(r=>r.w<r.d)){
  for(let j=2;j<C.w-1;j+=1.6){for(const z of [R.y-3,R.y+R.d+1])o+=plane(C.x+j,z,.85,2,.5,night?'#a8b3b2':'#eeeadc')}
  for(let j=2;j<R.d-1;j+=1.6){for(const x of [C.x-3,C.x+C.w+1])o+=plane(x,R.y+j,2,.85,.5,night?'#a8b3b2':'#eeeadc')}
 }
 // Soft offset contact shadows (art direction, not a measured sun simulation).
 for(const b of tile.buildings){let d=Math.min(10,3+b.h*.08);o+=plane(b.x+d,b.y+2,b.w,b.d,.6,night?'#22373b':'#87918a','opacity=".27" filter="url(#subtle)"')}
 const greenery=[];
 for(const p of tile.parks){
  o+=plane(p.x,p.y,p.w,p.d,.65,night?'#6c8171':'#b3bba0');
  o+=poly(bevel(p.x+1,p.y+1,p.w-2,p.d-2,.7,1.2),night?'#3a6049':'#84a779');
  o+=plane(p.x+2,p.y+p.d*.47,p.w-4,1.4,.75,night?'#8e8d73':'#d2ccb2');
  for(let x=p.x+4;x<p.x+p.w-4;x+=8)for(let z=p.y+3.8;z<p.y+p.d-3;z+=9)if(Math.abs(z-(p.y+p.d*.47))>2)greenery.push({x,z,h:4.3+(Math.round(x+z)%3),key:x+z})
 }
 // Proven synthetic avenue tree positions only where gap to building, park, road masks is positive.
 for(let x=5;x<E;x+=12)for(const z of [69,91,149,171]){
  if(![...tile.roads,...tile.buildings,...tile.parks].some(a=>x+2>a.x&&x-2<a.x+a.w&&z+2>a.y&&z-2<a.y+a.d))greenery.push({x,z,h:5.3,key:x+z});
 }
 function tree(t){let [x,y]=P(t.x,t.z,0),[cx,cy]=P(t.x,t.z,t.h);let c=night?'#376352':'#508459',c2=night?'#487b60':'#75a26c';let v='<ellipse cx="'+x+'" cy="'+y+'" rx="11" ry="6" fill="#283c3b" opacity=".21"/><line x1="'+x+'" y1="'+y+'" x2="'+cx+'" y2="'+cy+'" stroke="#7e6654" stroke-width="3"/>';for(let i=0;i<4;i++){const a=(t.key%8+i*2.4),u=cx+Math.cos(a)*6,w=cy+Math.sin(a)*4;v+='<ellipse cx="'+u+'" cy="'+w+'" rx="9.8" ry="8.2" fill="'+(i%2?c:c2)+'"/>'}return v}
 function extrusion(plan,lo,hi,wall,roof,windows,kind,key,role="body",feature=""){
  let result='',n=plan.length;
  for(let i=0;i<n;i++){let j=(i+1)%n,a=plan[i],b=plan[j],dx=b[0]-a[0],dz=b[1]-a[1];
   const A=R(a[0],a[1]),B=R(b[0],b[1]),rdx=B[0]-A[0],rdz=B[1]-A[1];if(rdx-rdz>=-1e-8)continue;
   const span=Math.hypot(dx,dz),dark=rdx<0?1:.82,c=night?mix(wall,'#263e48',.68):shade(wall,dark);
   const edge=(t,y)=>[a[0]+dx*t/span,a[1]+dz*t/span,y];
   result+=poly([edge(0,lo),edge(span,lo),edge(span,hi),edge(0,hi)],c,'stroke="#60706d" stroke-width=".55"');
   if(windows&&span>=7&&feature){
    const seed=tile.id+'/'+feature,face='edge-'+i,level=focusId===feature?'near':'mid';
    const args={kind,span,height:hi-lo,role,seed,face,lod:level,night};
    const parts=kind==='market'&&role==='podium'?Market.planMarketFacade(args,style):kind!=='market'?Facade.planFacade(args,style).parts:null;
    if(parts&&parts.length){
     for(const q of parts){
      if(![q.u,q.v,q.w,q.h,q.depthM].every(Number.isFinite)||q.u<-.0002||q.v<-.0002||q.u+q.w>span+.0002||q.v+q.h>hi-lo+.0002||q.w<=0||q.h<=0||!/^#[0-9a-f]{6}$/i.test(q.color))throw Error('Facade kit out of declared face bounds');
      const u=Math.max(0,q.u),v=Math.max(0,q.v),r=Math.min(span,q.u+q.w),t=Math.min(hi-lo,q.v+q.h);
      if(r>u&&t>v)result+=poly([edge(u,lo+v),edge(r,lo+v),edge(r,lo+t),edge(u,lo+t)],q.color);
     }
     continue;
    }
   }
   if(windows&&span>3.1){
    const step=kind==='market'?4.8:kind==='office'?4.5:4.3,flo=kind==='market'?4.3:3.8;
    for(let y=lo+.8;y+2.5<hi-.5;y+=flo){const band=kind==='residential'&&Math.floor((y-lo)/flo)%3===1;
     for(let u=1.2;u<span-2;u+=step){let ww=Math.min(step-.85,span-u-.45);if(ww<1)break;
      let lit=night&&((Math.floor(y*7+u*3+key)%7)<2);
      result+=poly([edge(u,y),edge(u+ww,y),edge(u+ww,y+2.45),edge(u,y+2.45)],night?(lit?'#f6cf88':'#24404b'):(kind==='office'?'#6f9da1':kind==='market'?'#728e8b':'#799a9b'));
      if(kind==='office')result+=line(edge(u+ww*.5,y),edge(u+ww*.5,y+2.45),night?'#314b53':'#b4cac4',.65);
      if(band){result+=line(edge(u-.15,y+.25),edge(u+ww+.15,y+.25),night?'#839690':'#e5dac6',1.2);result+=line(edge(u-.25,y+.63),edge(u+ww+.25,y+.63),night?'#7b928e':'#c2c3a9',.7)}
     }
     if(kind==='office'||kind==='civic')result+=line(edge(0,y-.25),edge(span,y-.25),night?'#637a7a':'#afbbb0',.66)
    }
   }
  }
  result+=poly(plan.map(p=>[p[0],p[1],hi]),night?mix(roof,'#536e6f',.6):roof,'stroke="#758780" stroke-width=".8"');
  return result
 }
 function building(b){
  let cols=style.palette[b.use],key=b.id.split('').reduce((a,c)=>a+c.charCodeAt(0),0),baseH=Math.min(7,b.h*.24),shelf=b.use==='market'?2.1:b.use==='office'?2.5:1.8,topH=b.h-2.0,roofBase=b.h-1.35;
  let o='<g data-feature="'+b.id+'"><title>'+esc(b.use+' | illustrative '+b.id)+'</title>';
  let base=bevel(b.x,b.y,b.w,b.d,0,Math.min(3,b.w/7,b.d/7));
  o+=extrusion(base,0,baseH,shade(cols[0],.87),cols[2],true,b.use,key,'podium',b.id);
  let t=bevel(b.x+shelf,b.y+shelf,b.w-2*shelf,b.d-2*shelf,0,b.use==='office'?2.4:1.15);
  if(b.h>35&&b.use==='residential'){let mid=b.h*.1,step=b.h*.69;
   o+=extrusion(t,baseH,step,cols[0],cols[2],true,b.use,key,'body',b.id);
   let inset=shelf+1.3,upper=bevel(b.x+inset,b.y+inset,b.w-2*inset,b.d-2*inset,0,.9);
   o+=extrusion(upper,step,topH,cols[0],cols[2],true,b.use,key,'body',b.id);
   o+=extrusion(upper,topH,roofBase,shade(cols[0],.92),cols[2],false,b.use,key);
  }else{
   o+=extrusion(t,baseH,topH,cols[0],cols[2],true,b.use,key,'body',b.id);
   o+=extrusion(t,topH,roofBase,shade(cols[0],.92),cols[2],false,b.use,key)
  }
  // Roof service vocabulary: low actual extrusions inside original height/footprint.
  const z=b.y+b.d*.36,x=b.x+b.w*.34,rw=b.w*.30,rd=b.d*.27;
  const count=b.use==='office'?3:b.use==='market'?2:1;
  for(let i=0;i<count;i++){
   const ww=rw/count*.82,xx=x+i*rw/count,zz=z+(b.use==='market'?((i%2)*.9):0),top=roofBase+(b.use==='market'?.45:1.30);
   const plan=bevel(xx,zz,ww,rd,0,Math.min(.25,ww/5,rd/5));
   o+=extrusion(plan,roofBase,top,b.use==='market'?'#597b7f':'#a0ada4',b.use==='market'?'#688d91':'#bdc7bd',false,b.use,key);
   for(let q=0;q<4;q++)o+=line([xx+.18,zz+rd*(q+1)/5,top+.01],[xx+ww-.18,zz+rd*(q+1)/5,top+.01],night?'#7c9792':'#627d79',.65);
  }
  return o+'</g>'
 }
 function agentGlyph(a){
  const [x,y]=P(...a.node,0),[tx,ty]=P(...a.node,1.7);
  return '<g data-agent="'+a.id+'"><ellipse cx="'+x+'" cy="'+y+'" rx="7" ry="3" fill="#26373a" opacity=".28"/><line x1="'+x+'" y1="'+y+'" x2="'+tx+'" y2="'+ty+'" stroke="'+a.color+'" stroke-width="3.5"/><circle cx="'+tx+'" cy="'+ty+'" r="5" fill="'+a.color+'" stroke="#293c43" stroke-width="1.4"/><text x="'+tx+'" y="'+(ty-8)+'" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="600" fill="'+(night?'#f4eee0':'#244149')+'">'+esc(a.name)+'</text></g>';
 }
 const things=[...tile.buildings.map(b=>({depth:depth(b.x+b.w*.5,b.y+b.d*.5),html:()=>building(b)})),...greenery.map(t=>({depth:depth(t.x,t.z),html:()=>tree(t)})),...tile.agents.map(a=>({depth:depth(...a.node),html:()=>agentGlyph(a)}))].sort((a,b)=>a.depth-b.depth);for(const t of things)o+=t.html();
 o+='<text x="46" y="-28" font-family="sans-serif" font-size="30" letter-spacing="5" fill="'+(night?'#c6d8cc':'#2c4850')+'">JADE HARBOR</text><text x="48" y="3" font-family="sans-serif" font-size="16" fill="'+(night?'#abc6bd':'#4e6970')+'">A procedural city built by agents · fictional art-study tile</text><text x="46" y="900" font-family="sans-serif" font-size="14" fill="'+(night?'#a7c3ba':'#3f6168')+'">SYNTHETIC METRES   •   '+tile.buildings.length+' BUILDINGS   •   '+tile.roads.length+' ROADS   •   '+tile.agents.length+' AGENTS   •   NO REAL MAP DATA</text></svg>';
 return o
}
return {hero};
});