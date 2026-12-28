/* Original, synthetic, deterministic Open Atlas facade grammar. No external data or assets. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AtlasFacade=api;})(globalThis,function(){
'use strict';
const KINDS=['residential','office','civic','market'],ROLES=['podium','body','crown'],LODS=['near','mid','far'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),round=v=>Math.round(v*10000)/10000;
function hash(...xs){let h=2166136261;for(const c of xs.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967296}
function mix(a,b,t){t=clamp(t,0,1);return '#'+a.slice(1).match(/../g).map((x,i)=>Math.round(parseInt(x,16)*(1-t)+parseInt(b.slice(1).match(/../g)[i],16)*t).toString(16).padStart(2,'0')).join('')}
const hex=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
function planFacade(args,style){
 const {kind,span,height,role='body',seed,face='front',lod='near',night=false}=args||{};
 if(style?.id!=='atlas-style-v1'||!KINDS.includes(kind)||!ROLES.includes(role)||!LODS.includes(lod)||!Number.isFinite(span)||!Number.isFinite(height)||span<=0||height<=0||span>1000||height>200||typeof seed!=='string'||seed.length<1||seed.length>120||typeof face!=='string'||face.length>40||typeof night!=='boolean'||!KINDS.every(k=>Array.isArray(style.palette?.[k])&&style.palette[k].length===3&&style.palette[k].every(hex)))throw Error('Invalid style-v1 facade request');
 const c=style.palette[kind],glass=style.palette.office,light=style.palette.market[2],parts=[];
 const shadow=mix(c[1],glass[1],.64),wall=night?mix(c[0],glass[1],.66):c[0],trim=night?mix(c[1],glass[1],.42):c[2],edge=night?mix(c[1],'#253649',.55):mix(c[1],c[2],.36);
 const rng=(...x)=>hash(seed,face,...x),choose=(...x)=>rng(...x)>.5;
 const palette={wall,trim,edge,glass:night?mix(glass[1],'#253649',.60):mix(glass[0],glass[1],.45),shadow:night?mix(shadow,'#253649',.70):shadow};
 function add(k,u,v,w,h,color,depthM=0){
  if(![u,v,w,h,depthM].every(Number.isFinite)||w<=0||h<=0)return;
  let u0=clamp(u,0,span),v0=clamp(v,0,height),u1=clamp(u+w,0,span),v1=clamp(v+h,0,height);
  if(u1-u0<.025||v1-v0<.025)return;
  parts.push({kind:k,u:round(u0),v:round(v0),w:round(u1-u0),h:round(v1-v0),color,depthM:round(depthM)});
 }
 const st=(u,v,w,h)=>add('recess',u,v,w,h,palette.shadow,0),detail=lod!=='far';let near=lod==='near';
 const plan={contractVersion:1,styleId:style.id,kind,role,seed,face,lod,effectiveLod:lod,night,span,height,palette,parts,synthetic:true};
 if(!detail||span<2.6||height<.9)return plan;
 const margin=clamp(span*.055,.55,1.25);
 function window(u,v,w,h,row,j,layout){
   st(u-.095,v-.13,w+.19,h+.22);
   const group=Math.floor(j/2),occupied=night&&rng('group',row,group)<.44&&rng('cell',row,j)<.80;
   const hue=rng('hue',row,group)>.25?light:glass[2];
   const color=night?(occupied?mix(hue,c[2],rng('shade',row,j)*.22):palette.glass):mix(palette.glass,glass[2],.17+rng('shade',row,j)*.24);
   add('window',u,v,w,h,color,0);
   if(near){
    add('sill',u-.10,v-.12,w+.20,.12,trim,.10);
    add('head',u-.06,v+h,w+.12,.07,edge,.04);
    if(layout==='double'||w>2.1)add('mullion',u+w*.50-.035,v,.07,h,occupied?mix(c[1],hue,.44):edge,.025);
    if(rng('blind',row,j)>.78)add('blind',u+.04,v+h*.67,w-.08,h*.28,night?(occupied?mix(edge,hue,.35):mix(edge,glass[1],.2)):mix(c[2],glass[1],.28),0);
   }
 }
 if(role==='crown'){
  add('cornice',0,height*.12,span,Math.min(.26,height*.20),trim,.06);
  if(near&&height>1.8){let n=Math.max(1,Math.floor(span/4.6)),b=span/n;for(let j=0;j<n;j++)add('louver',(j+.15)*b,height*.40,b*.70,height*.40,palette.shadow,0)}
  return plan;
 }
 if(role==='podium'){
  if(height<2.1)return plan;
  const bays=Math.max(1,Math.floor((span-2*margin)/(kind==='civic'?5.2:4.6))),pitch=(span-2*margin)/bays;
  if(bays>35&&near){near=false;plan.effectiveLod='mid'}
  const plinth=Math.min(.38,height*.12),lintel=Math.min(.38,height*.14),openH=Math.min(height-plinth-lintel-.18,kind==='civic'?3.9:3.2);
  if(openH<1.8)return plan;
  const y=plinth+.09;
  add('plinth',0,0,span,plinth,edge,0);
  for(let j=0;j<bays;j++){
   const x=margin+j*pitch,entry=j===Math.floor((bays-1)/2),w=Math.max(.8,pitch-(kind==='civic'?1.15:.65)),u=x+(pitch-w)*.5;
   st(u-.09,y-.08,w+.18,openH+.16);
   add(entry?'entry':'podium-glass',u,y,w,openH,night?mix(glass[1],light,entry?.42:.14):mix(glass[1],glass[2],entry?.28:.14),0);
   if(near){
    add('entry-frame',u+w*.50-.055,y,.11,openH,trim,.05);
    add('entry-frame',u,y+openH*.72,w,.075,trim,.05);
    if(entry){add('canopy',u-.14,y+openH+.11,w+.28,.18,trim,.30);add('threshold',u-.1,y-.08,w+.20,.08,trim,0)}
    add('pier',x-.075,plinth,.15,Math.min(openH+.30,height-plinth),trim,.10);
   }
  }
  add('cornice',0,Math.min(height-lintel, y+openH+.32),span,lintel,trim,.10);
  return plan;
 }
 // Body rhythm: each type picks coherent bay groups, not unrelated windows.
 // Body height may be a vertical slice from a reusable massing adapter.
 const targetFloor=kind==='office'?3.9:kind==='civic'?4.2:3.55,rows=Math.max(1,Math.floor(height/targetFloor+.3)),floor=height/rows;
 let nominal=kind==='office'?4.25:kind==='civic'?5.30:kind==='market'?4.55:4.05;
 const count=Math.max(1,Math.round((span-2*margin)/nominal)),pitch=(span-2*margin)/count;
 if(pitch<.8)return plan;
 if(rows*count>550){plan.effectiveLod='mass-rhythm';for(let r=0;r<rows;r++)add('rhythm-band',margin,(r+.25)*floor,span-2*margin,floor*.50,palette.glass,0);return plan;}
 if(rows*count>260&&near){near=false;plan.effectiveLod='mid'}
 const variant=Math.floor(rng('family')*3),officeRibbon=kind==='office'&&variant===1;
 for(let r=0;r<rows;r++){
  const z=r*floor,service=kind==='office'&&rows>=8&&r===Math.floor(rows*.53);
  if(service){add('service-band',margin,z+.18,span-2*margin,floor-.30,palette.shadow,0);if(near)for(let j=0;j<count;j++)add('louver',margin+(j+.18)*pitch,z+floor*.32,pitch*.64,floor*.34,edge,.03);continue}
  for(let j=0;j<count;j++){
   const bx=margin+j*pitch,paired=Math.floor(j/2)%2===variant%2;
   const isBalcony=kind==='residential'&&rows>=2&&paired&&((r+variant)%4!==0)&&pitch>2.4;
   let w=Math.max(.55,pitch*(kind==='office'?(officeRibbon?.88:.72):kind==='civic'?.64:.64)),h=clamp(floor*(kind==='office'?.68:.59),.65,2.65);
   if(isBalcony){w=Math.min(pitch-.38,pitch*.82);h=clamp(floor*.68,.65,2.55)}
   if(kind==='civic'&&j===Math.floor(count/2)&&count%2===1)h=clamp(floor*.69,.65,2.90);
   let u=bx+(pitch-w)*.5,v=z+(floor-h)*.54;
   window(u,v,w,h,r,j,kind==='office'?'double':'single');
   if(isBalcony&&near){
    const a=bx+.10,ww=pitch-.20,railH=Math.min(.88,h*.46);
    add('balcony-slab',a,v-.15,ww,.14,trim,.20);
    add('rail',a+.05,v+.07,ww-.10,railH,palette.shadow,.0);
    add('rail-glass',a+.08,v+.16,ww-.16,Math.max(.07,railH-.19),mix(glass[0],trim,.35),.04);
    add('rail-cap',a+.02,v+.07+railH-.075,ww-.04,.08,trim,.06);
    for(const k of [.05,.5,.95])add('rail-post',a+.06+(ww-.12)*k-.025,v+.065,.05,railH,edge,.065);
   }
   if(near&&kind==='office'&&!officeRibbon)add('facade-pier',bx-.07,z+.02,.14,floor-.04,trim,.09);
  }
  if(near&&(kind==='office'||kind==='civic')&&r%2===0)add('spandrel',0,z+.05,span,.11,edge,.06);
 }
 // Stable corner piers and crown tie the rhythm together, not external geometry.
 if(near&&height>1.5){add('corner',.04,.03,Math.min(.18,margin*.3),height-.06,trim,.06);add('corner',span-.22,.03,.18,height-.06,trim,.06)}
 return plan;
}
return {planFacade,mix,hash};
});
