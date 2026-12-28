/* Original synthetic public Atlas contribution: market podium grammar only.
 * MIT-compatible, no external imagery, source coordinates, tenant or brand.
 * Local edge layout, metres. The renderer owns clipping/projection and LOD.
 */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AtlasMarket=factory()})(globalThis,function(){
 const hex=/^#[0-9a-f]{6}$/i;
 const mix=(x,y,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-t)+parseInt(y.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const keyHash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0};
 const finite=Number.isFinite;
 function planMarketFacade({kind='market',span,height,role='podium',seed='',face=0,lod='near',night=false}={},style){
   if(kind!=='market'||role!=='podium'||lod==='far')return [];
   if(!['near','mid'].includes(lod)||!finite(span)||!finite(height)||span<3.6||height<3.6||span>200||height>200)return [];
   const p=style?.palette;
   if(!p||!['market','office','civic','residential'].every(k=>Array.isArray(p[k])&&p[k].length===3&&p[k].every(x=>hex.test(x))))throw Error('Invalid shared palette');
   const accent=p.market[2],wood=p.market[0],edge=p.market[1],metal=p.civic[1],stone=p.civic[2],glass=p.office[1],sky=p.office[2],warm=p.residential[0],deep=mix(glass,edge,.58);
   const tone=(v,d=.40)=>night?mix(v,deep,d):v;
   const out=[];
   // The receiving renderer uses depth as a shallow material/recess hint;
   // bounds remain on the face, not a change to the building footprint.
   const rr=(kind,u,v,w,h,color,depthM=0)=>{
     if(w<=.01||h<=.01)return;
     if(![u,v,w,h,depthM].every(finite)||u<-.00001||v<-.00001||u+w>span+.00001||v+h>height+.00001||depthM<0||depthM>.30||!hex.test(color))throw Error('Market geometry outside envelope');
     out.push({kind,u:+u.toFixed(4),v:+v.toFixed(4),w:+w.toFixed(4),h:+h.toFixed(4),color,depthM});
   };
   const n=Math.max(1,Math.round((span-.4)/4.7)),W=(span-.4)/n,H=Math.min(height,6.5),door=Math.min(2.43,H-.93),base=.12,header=door+.30,fasciaTop=Math.min(header+1.0,H-.12);
   const hash=keyHash(seed+'|'+face),fine=lod==='near';
   // Continuous warm fascia and lintel, segmented bays with ground-scale
   // doors/open storefronts, no actual access claims or readable signs.
   rr('fascia',.12,header,span-.24,fasciaTop-header,tone(wood),.06);
   rr('lintel',.1,door+.14,span-.2,.13,tone(edge),.14);
   rr('coping',.1,fasciaTop-.07,span-.2,.065,tone(accent),.15);
   if(fine)for(let y=header+.11;y<fasciaTop-.09;y+=.14)rr('fascia-rib',.15,y,span-.30,.028,tone(accent),.10);
   for(let i=0;i<n;i++){
     const left=.2+i*W,right=left+W,u=left+.18,v=right-.18,inner=v-u,choice=(keyHash(hash+'|'+i)%5),closed=choice===0,open=choice===1||choice===3,lit=night&&((keyHash(seed+i*11+face)%4)===1);
     rr('opening',u,base,inner,door-base,tone(deep,.32),.03);
     if(closed){
       rr('shutter',u+.035,base+.02,inner-.07,door-base-.06,tone(metal),.08);
       if(fine)for(let y=base+.1;y<door-.08;y+=.20)rr('shutter-seam',u+.04,y,inner-.08,.025,tone(edge),.10);
     }else{
       rr(open?'market-display':'glazing',u+.045,base+.07,inner-.09,door-base-.15,lit?mix(warm,accent,.45):tone(open?mix(wood,glass,.56):glass,.64),.055);
       if(!open){rr('sky-band',u+.05,1.32,inner-.10,door-1.40,tone(mix(sky,glass,.43),.62),.075);}
       else if(fine){
         // Interior color blocks suggesting goods, inside the dark facade;
         // intentionally abstract, no individual product/price/occupancy claim.
         rr('display-counter',u+.10,.35,inner-.20,.45,tone(edge),.075);
         for(let q=0;q<4;q++){const qW=(inner-.24)/4,cc=q%2?accent:mix(p.residential[1],wood,.50);rr('display-color',u+.12+q*qW+.025,.84,qW-.05,.19,lit?tone(cc,.22):tone(cc,.50),.085);}
       }
       rr('threshold',u,base,inner,.08,tone(stone),.11);
       if(fine&&!open){
         const m=(u+v)*.5;
         for(const x of [u+.04,m,v-.07])rr('mullion',x,base+.05,.035,door-base-.10,tone(metal),.13);
         for(const x of [m-.15,m+.11])rr('handle',x,1.0,.035,.21,tone(stone),.16);
       }
     }
     if(fine){
       rr('pier',left+.02,0,.12,fasciaTop,tone(stone),.16);
       rr('pier',right-.14,0,.12,fasciaTop,tone(stone),.16);
       rr('frame-head',u-.04,door-.02,inner+.08,.07,tone(metal),.13);
       // Blank, palette-derived plaque rather than pretending a tenant exists.
       if(choice%2===0){const sw=Math.min(2.0,inner*.68);rr('blank-plaque',(u+v-sw)/2,header+.09,sw,.24,tone(edge),.12);}
     }
     // The upper floor is a ribbon of glazed transom bays over the market.
     if(H-fasciaTop>.95){
       rr('upper-transom',u,fasciaTop+.18,inner,H-fasciaTop-.34,tone(glass,.66),.07);
       if(fine){rr('upper-mullion',(u+v)*.5-.025,fasciaTop+.20,.05,H-fasciaTop-.39,tone(metal),.11);rr('upper-sill',u,fasciaTop+.16,inner,.07,tone(sky),.14);}
     }
   }
   if(H>fasciaTop+.25)rr('upper-canopy',.1,H-.12,span-.2,.10,tone(mix(glass,sky,.35),.45),.22);
   return out;
 }
 return {planMarketFacade};
});

