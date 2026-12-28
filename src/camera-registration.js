/* Clean-room synthetic local-coordinate registration. No I/O, map services, imagery, or geodesy. */
'use strict';
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(a,k)=>a.map(x=>x*k), norm=a=>Math.hypot(...a), dist=(a,b)=>norm(sub(a,b));
const mean=ps=>mul(ps.reduce(plus,[0,0]),1/ps.length);
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const validBound=b=>Number.isFinite(b)&&b>=0;
const apply=(fit,p)=>[fit.a*p[0]-fit.b*p[1]+fit.tx,fit.b*p[0]+fit.a*p[1]+fit.ty];
const heading=(fit,h)=>((h+Math.atan2(fit.b,fit.a)*180/Math.PI)%360+360)%360;
function leastSquares(cs){
 const u=mean(cs.map(c=>c.source)),v=mean(cs.map(c=>c.model));let d=0,a=0,b=0;
 for(const c of cs){const p=sub(c.source,u),q=sub(c.model,v);d+=p[0]**2+p[1]**2;a+=p[0]*q[0]+p[1]*q[1];b+=cross(p,q)}
 if(d<=1e-12)return null;a/=d;b/=d;
 if(Math.hypot(a,b)<=1e-9)return null;
 return {a,b,tx:v[0]-a*u[0]+b*u[1],ty:v[1]-b*u[0]-a*u[1]};
}
function wideTriangle(cs){
 const origin=cs[0].source;
 let longest=0,baseline=null;for(const c of cs){const v=sub(c.source,origin),d=norm(v);if(d>longest){longest=d;baseline=v}}
 return baseline!==null&&cs.some(c=>Math.abs(cross(baseline,sub(c.source,origin)))>longest*longest*0.01);
}
function fitControls(controls,{inlierTolerance=4}={}){
 if(!Array.isArray(controls)||controls.length<3||controls.length>96||!Number.isFinite(inlierTolerance)||inlierTolerance<=0)throw Error('invalid controls or tolerance');
 if(controls.some(c=>!c||typeof c.id!=='string'||!point(c.source)||!point(c.model)||!validBound(c.sourceBound)||!validBound(c.modelBound))||new Set(controls.map(c=>c.id)).size!==controls.length)throw Error('invalid or duplicate controls');
 let best=null;
 // Bounded deterministic pair hypotheses; no random seed or provider-dependent tuning.
 for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
  const f=leastSquares([controls[i],controls[j]]);if(!f)continue;
  const ins=controls.filter(c=>dist(apply(f,c.source),c.model)<=inlierTolerance);if(ins.length<3||!wideTriangle(ins))continue;
  const refined=leastSquares(ins);if(!refined)continue;const rs=ins.map(c=>dist(apply(refined,c.source),c.model));if(rs.some(x=>x>inlierTolerance))continue;
  const rms=Math.sqrt(rs.reduce((z,x)=>z+x*x,0)/rs.length);if(!best||ins.length>best.ins.length||(ins.length===best.ins.length&&rms<best.rms))best={f:refined,ins,rs,rms};
 }
 if(!best||best.ins.length<=controls.length/2)return {status:'unknown',reason:'not enough independent non-collinear consensus controls'};
 const {f,ins,rs,rms}=best,scale=Math.hypot(f.a,f.b);
 // Leave-one-out diagnostic. Small/degenerate training configurations are explicitly unavailable.
 const loo=ins.map((c,i)=>{const train=ins.filter((_,j)=>j!==i);if(train.length<3||!wideTriangle(train))return null;const l=leastSquares(train);return l?dist(apply(l,c.source),c.model):null});
 const looRms=loo.every(Number.isFinite)?Math.sqrt(loo.reduce((s,x)=>s+x*x,0)/loo.length):null;
 const maxInput=Math.max(...ins.map(c=>c.sourceBound*scale+c.modelBound));
 const planningBound=Math.max(...rs,...loo.filter(Number.isFinite))+maxInput;
 return {...f,scale,status:'approximate',inlierIds:ins.map(c=>c.id),excludedIds:controls.filter(c=>!ins.includes(c)).map(c=>c.id),rms,looRms,looMax:loo.every(Number.isFinite)?Math.max(...loo):null,planningBound,warning:'Residuals are fit diagnostics, not absolute location accuracy; unmodeled systematic uncertainty may remain.'};
}
function registerAnchor(fit,anchor){
 if(fit?.status!=='approximate'||!anchor||anchor.kind!=='observed-anchor'||!point(anchor.source)||!validBound(anchor.sourceBound))return {position:null,bound:null,method:'unknown'};
 return {position:apply(fit,anchor.source),bound:fit.planningBound+fit.scale*anchor.sourceBound,method:'registered-anchor'};
}
function interpolateRoute({start,end,fraction,routeModelBound,levelCompatible=false,method='observed-order'}){
 if(!point(start?.position)||!point(end?.position)||!validBound(start.bound)||!validBound(end.bound)||!validBound(routeModelBound)||!Number.isFinite(fraction)||fraction<0||fraction>1||!levelCompatible||!['observed-order','measured-fraction'].includes(method))return {position:null,bound:null,method:'unknown'};
 return {position:plus(mul(start.position,1-fraction),mul(end.position,fraction)),bound:(1-fraction)*start.bound+fraction*end.bound+routeModelBound,method:method==='observed-order'?'order-estimate':'fraction-estimate'};
}
function distanceToRect(p,r){if(!point(p)||![r?.x,r?.y,r?.w,r?.d].every(Number.isFinite)||r.w<=0||r.d<=0)throw Error('invalid rectangle');return Math.hypot(Math.max(r.x-p[0],0,p[0]-(r.x+r.w)),Math.max(r.y-p[1],0,p[1]-(r.y+r.d)));}
function assessPose(tile,pose,{maxAnchorBound=6,maxComparisonBound=12}={}){
 if(tile?.fictional!==true||tile.units!=='synthetic-metres'||!Number.isFinite(tile.extent)||tile.extent<=0||!Array.isArray(tile.buildings))throw Error('prototype only accepts synthetic tiles');
 if(!validBound(maxAnchorBound)||!validBound(maxComparisonBound)||maxAnchorBound>maxComparisonBound)throw Error('invalid gate thresholds');
 const r=pose?.registration;
 if(!point(r?.position)||!validBound(r.bound)||r.method==='unknown')return {grade:'unknown',comparison:false,reasons:['no defensible position'],classification:'illustrative'};
 const p=r.position,reasons=[];
 if(p.some(x=>x<0||x>tile.extent))reasons.push('outside tile');
 if(p.some(x=>x-r.bound<0||x+r.bound>tile.extent))reasons.push('uncertainty reaches tile boundary');
 const hit=tile.buildings.filter(b=>distanceToRect(p,b)<=r.bound).map(b=>b.id);
 if(hit.length)reasons.push('position or uncertainty intersects footprint');
 if(pose.level!=='same-surface-confirmed')reasons.push('vertical level not confirmed compatible');
 if(!Number.isFinite(pose.heading)||!Number.isFinite(pose.pitch)||Math.abs(pose.pitch)>90)reasons.push('missing or invalid view orientation');
 if(!['registered-anchor','order-estimate','fraction-estimate'].includes(r.method))reasons.push('unsupported registration method');
 if(!pose.evidenceReviewed)reasons.push('evidence not reviewed');
 if(r.bound>maxComparisonBound)reasons.push('planning uncertainty too large');
 const grade=reasons.length?'C':r.method==='registered-anchor'&&r.bound<=maxAnchorBound?'A':'B';
 return {grade,comparison:grade==='A'||grade==='B',reasons,footprintConflicts:hit,classification:'illustrative'};
}
module.exports={fitControls,apply,heading,registerAnchor,interpolateRoute,distanceToRect,assessPose};
