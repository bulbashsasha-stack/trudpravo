'use strict';
// Snow physics in CSS pixels. Scroll velocity is measured from real scroll events.
const SnowPhysics=(()=>{
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 // Gravity projected from device coordinates (x right, y up, z front)
 // into CSS pixels (x right, y down), then rotated into the current viewport.
 // W3C DeviceOrientation: Rz(alpha)*Rx(beta)*Ry(gamma). Alpha cancels for gravity.
 // ScreenOrientation.angle describes counter-clockwise viewport rotation.
 const rad=Math.PI/180;
 function screenVector(x,y,angle=0){
  const a=(Number.isFinite(angle)?angle:0)*rad,c=Math.cos(a),q=Math.sin(a);
  return {x:x*c+y*q,y:-x*q+y*c};
 }
 function gravityFromOrientation(beta,gamma,angle=0){
  if(!Number.isFinite(beta)||!Number.isFinite(gamma))return null;
  const b=clamp(beta,-180,180)*rad,g=clamp(gamma,-90,90)*rad;
  return screenVector(Math.cos(b)*Math.sin(g),Math.sin(b),angle);
 }
 function gravityFromAcceleration(acceleration,angle=0){
  const {x,y,z}=acceleration||{};
  if(![x,y,z].every(Number.isFinite))return null;
  const norm=Math.hypot(x,y,z);if(norm<3.5||norm>18)return null;
  // Accelerometers return specific force, opposite actual gravity at rest.
  return screenVector(-x/norm,y/norm,angle);
 }
 function easeVector(current,target,dt,tau=.18){
  const a=1-Math.exp(-clamp(dt,0,.1)/tau);
  current.x+=(target.x-current.x)*a;current.y+=(target.y-current.y)*a;return current;
 }
 function moveParticle(p,gravity,dt,terminal,wind=0,damping=.24){
  const step=clamp(dt,0,.08),k=1-Math.exp(-step/damping);
  const tx=clamp(gravity.x*terminal+wind,-terminal,terminal),ty=clamp(gravity.y*terminal,-terminal,terminal);
  p.vx+=(tx-p.vx)*k;p.vy+=(ty-p.vy)*k;
  // Exponential drag keeps extreme rotation or shaking bounded (no runaway acceleration).
  const speed=Math.hypot(p.vx,p.vy);if(speed>terminal*1.1){p.vx*=terminal*1.1/speed;p.vy*=terminal*1.1/speed}
  p.x+=p.vx*step;p.y+=p.vy*step;return p;
 }
 // Finite-volume top surface transport: transfer only available material and
 // available capacity, preserving mass except at the two exposed edges.
 function driftBank(depths,gravity,dt,rain){
  const step=clamp(dt,0,.08),gx=clamp(gravity.x,-1,1),gy=clamp(gravity.y,-1,1);
  // Loose surface grains and a thin water film respond to very small tilts.
  const friction=rain?.003:.012*Math.max(.15,gy);
  const drive=Math.max(0,Math.abs(gx)-friction),fraction=Math.min(.32,drive*step*(rain?4.7:3.3));
  const escaped=[0,0],max=rain?3.4:7.5,n=depths.length;
  if(fraction>0){
   const sign=Math.sign(gx),start=sign>0?n-1:0,side=sign>0?1:0;
   escaped[side]=depths[start]*fraction;depths[start]-=escaped[side];
   for(let i=start-sign;i>=0&&i<n;i-=sign){const j=i+sign,take=Math.min(depths[i]*fraction,max-depths[j]);depths[i]-=Math.max(0,take);depths[j]+=Math.max(0,take)}
  }
  // An inverted ledge cannot hold its load. Material peels away progressively.
  if(gy<-.12){const detach=clamp((-gy-.12)*step*(rain?1.8:1.1),0,.22);let loss=0;for(let i=0;i<n;i++){const take=depths[i]*detach;depths[i]-=take;loss+=take}escaped[0]+=loss*(1-gx)*.5;escaped[1]+=loss*(1+gx)*.5}
  return escaped;
 }
 // The browser does not expose the physical glass corner radius. Estimate
 // it from viewport class, aspect ratio and safe areas (never a device ID).
 function screenRadius(width,height,deviceWidth,deviceHeight,coarse,ios,safe=0){
  if(!coarse&&!ios)return 0;
  const short=Math.min(deviceWidth||width,deviceHeight||height),long=Math.max(deviceWidth||width,deviceHeight||height);
  const rounded=safe>0||(long/Math.max(1,short)>1.95&&short>=350);
  return rounded?Math.min(width*.24,height*.16,clamp(short*(ios?.112:.063),16,52)):0;
 }
 // Bottom boundary of the rounded rectangle. The arc is a real circular
 // constraint: a grain at the lower corner slides onto the flat floor.
 function floorY(x,w,h,r){
  const q=Math.max(0,r-Math.min(x,w-x));
  return q>0?h-r+Math.sqrt(Math.max(0,r*r-q*q)):h;
 }
 function rimPoint(side,path,w,h,r){
  const straight=h-r,arc=Math.max(0,path-straight),theta=r>0?clamp(arc/r,0,Math.PI/2):0;
  let x=0,y=clamp(path,0,straight),tx=0,ty=1;
  if(arc>0&&r>0){x=r*(1-Math.cos(theta));y=straight+r*Math.sin(theta);tx=Math.sin(theta);ty=Math.cos(theta)}
  if(side){x=w-x;tx=-tx}
  return {x,y,tx,ty};
 }
 function rimLength(h,r){return h-r+r*Math.PI/2}
 function attachRim(p,side,w,h,r){
  const x=clamp(side?w-p.x:p.x,0,r),y=clamp(p.y,0,h);
  const a=r&&y>h-r?Math.acos(clamp(1-x/r,0,1)):0;
  p.side=side;p.path=y<h-r?y:h-r+r*a;p.speed=clamp(Math.abs(p.vy||0),0,100);
  return p;
 }
 function slideRim(p,w,h,r,g,dt,rain){
  const step=clamp(dt,0,.08),limit=rimLength(h,r);
  p.path=clamp(p.path,0,limit);
  const a=rimPoint(p.side,p.path,w,h,r),along=a.tx*g.x+a.ty*g.y;
  // Tangential gravity accelerates the material around the curve; bounded
  // viscous drag prevents exploding velocities at frame-rate changes.
  const drag=rain?3.2:4.3,accel=rain?760:430;
  p.speed=clamp(p.speed+(along*accel-p.speed*drag)*step,-(rain?170:85),rain?170:85);
  p.path=clamp(p.path+p.speed*step,0,limit);
  const b=rimPoint(p.side,p.path,w,h,r),margin=Math.max(1,p.edgeGuide?Math.max(5,p.r+2):p.r||1);
  // Express the offset in the inward normal direction, so a visible grain
  // follows the entire curve rather than being clipped by the physical bezel.
  const inwardX=(p.side?-1:1)*b.ty,inwardY=-Math.abs(b.tx);
  p.x=clamp(b.x+inwardX*margin,margin,w-margin);
  p.y=Math.min(b.y+inwardY*margin,floorY(p.x,w,h,r)-margin);
  if(p.path>=limit-.2&&p.speed>=0)return 'floor';
  if(p.path<.1&&p.speed<0)return 'gone';
  // If the device is tilted back towards the interior, leave the straight
  // side rather than sticking to the rim against gravity.
  if(p.path<h-r-2&&g.x*(p.side?-1:1)>(p.edgeGuide?.14:.055)){p.vx=g.x*(rain?150:70);p.vy=p.speed;p.side=null;return 'free'}
  return 'rim';
 }
 // A narrow strip of incoming snow lands on the glass rim. Represent
 // that surface flux independently of falling flakes behind the interface.
 function edgeSupply(gravity,side){
  const down=Math.max(0,gravity.y),out=gravity.x*(side?1:-1);
  return clamp(down*(.62+out*2.7),0,1.35);
 }
 function depositFloor(depth,x,w,amount,r,rain){
  const nx=depth.length,max=rain?11:13,cell=w/nx;
  if(!nx||w<=0||amount<=0)return;
  // Accumulation remains inside the flat part; curved-corner particles
  // reach this point through the separate rim constraint.
  const j=clamp(Math.floor(clamp(x,r,w-r)/cell),0,nx-1);
  let residual=amount;
  for(const [offset,weight] of [[0,.58],[-1,.21],[1,.21]]){
   const i=clamp(j+offset,0,nx-1),take=Math.min(max-depth[i],amount*weight);
   depth[i]+=Math.max(0,take);residual-=Math.max(0,take)
  }
  if(residual>0)depth[j]=Math.min(max,depth[j]+residual);
 }
 function stepFloor(depth,g,dt,rain,w=0,r=0){
  const step=clamp(dt,0,.08),n=depth.length,max=rain?11:13;
  // Melt / seep away continuously. A smooth diffusion + conservative
  // downhill flux gives water a flatter meniscus than granular snow.
  const decay=Math.exp(-step*(rain?.22:.105)*(g.y<-.08?5:1));
  for(let i=0;i<n;i++)depth[i]*=decay;
  const gx=clamp(g.x,-1,1),drive=Math.max(0,Math.abs(gx)-(rain?.002:.009)),frac=Math.min(.38,drive*step*(rain?8:4.6));
  const sign=Math.sign(gx),start=sign>0?n-1:0;
  if(frac>0)for(let i=start-sign;i>=0&&i<n;i-=sign){const j=i+sign,take=Math.min(depth[i]*frac,Math.max(0,max-depth[j]));depth[i]-=take;depth[j]+=take}
  // The actual rounded floor slopes downward toward its flat center.
  // Relax creeping material downhill on the two corner arcs, even when
  // the phone is held upright; lateral forcing can counter that motion.
  if(r>0&&w>0){
   const cell=w/n;
   for(let side=0;side<2;side++)for(let j=0;j<n-1&&j*cell<r;j++){
    const a=side?n-1-j:j,b=side?a-1:a+1,x1=(j+.5)*cell,x2=(j+1.5)*cell;
    const dy=floorY(x2,w,0,r)-floorY(x1,w,0,r),slope=dy/Math.hypot(cell,dy);
    const toward=Math.max(0,g.y*slope),transfer=Math.min(depth[a]*toward*step*(rain?6:3.2),Math.max(0,max-depth[b]));
    depth[a]-=transfer;depth[b]+=transfer;
   }
  }
  // Symmetric pairwise redistribution is stable even when the frame time
  // is large and conserves all material except the intentional decay.
  const smooth=Math.min(.22,step*(rain?2.8:.72)),flux=new Float32Array(n-1);
  for(let i=0;i<n-1;i++)flux[i]=(depth[i]-depth[i+1])*smooth;
  for(let i=0;i<n;i++)depth[i]=clamp(depth[i]+(i?flux[i-1]:0)-(i<n-1?flux[i]:0),0,max);
  return depth;
 }
 // Surface of a rounded shoulder, measured outside the actual CSS border.
 function shoulderPoint(radius,angle,depth,grain=0){
  const a=clamp(angle,0,Math.PI/2),t=a/(Math.PI/2),margin=(1-t)*Math.max(1.05,depth)+t*(.9+Math.min(3.2,depth*.34))+grain;
  return {x:radius-(radius+margin)*Math.sin(a),y:radius-(radius+margin)*Math.cos(a)};
 }
 function advanceGrain(grain,gravity,dt){
  const step=clamp(dt,0,.08);
  if(!grain.detached){
   const a=grain.theta,tangentX=-Math.cos(a),tangentY=Math.sin(a),along=tangentX*gravity.x+tangentY*gravity.y;
   grain.speed=clamp(grain.speed+(along*115-grain.speed*.55)*step,0,100);
   grain.theta=clamp(a+grain.speed*step/Math.max(5,grain.radius+grain.depth),0,Math.PI/2);
   const p=shoulderPoint(grain.radius,grain.theta,grain.depth,grain.size*.52);grain.x=p.x;grain.y=p.y;
   if(grain.theta>=Math.PI/2){grain.detached=true;grain.vx=-3;grain.vy=grain.speed;}
  }else moveParticle(grain,gravity,step,grain.terminal,0,.28);
  return grain;
 }
 const velocity=(delta,ms)=>Math.abs(delta)*1000/clamp(ms,12,120);
 // Deliberately almost zero at reading speed, strongly increasing for a flick.
 function shedFraction(speed){
  if(speed<55)return 0;
  if(speed<180)return .005+(speed-55)/125*.012;
  const factor=clamp((speed-180)/1050,0,1);
  return .018+.52*Math.pow(factor,1.45);
 }
 function removeSnow(depths,speed,noise){
  const fraction=shedFraction(speed);
  let removed=0;
  if(!fraction)return 0;
  for(let i=0;i<depths.length;i++){
   const take=depths[i]*fraction*(.55+.9*noise(i));
   depths[i]=Math.max(0,depths[i]-take);removed+=take;
  }
  return removed;
 }
 function growSnow(depth,dt,texture){return Math.min(7.5,depth+clamp(dt,0,.1)*(.31+texture*.31))}
 // A little precipitation leaves each end of the bank even without a swipe.
 function drainEdge(depths,side,rain){
  const indices=side===0?[0,1,2]:[depths.length-1,depths.length-2,depths.length-3];
  const available=indices.reduce((sum,i)=>sum+depths[i],0);
  if(available<(rain?1.05:2.1))return 0;
  let removed=0;
  for(let j=0;j<indices.length;j++){
   const i=indices[j],amount=Math.min(depths[i],(rain?.32:.43)*(1-j*.26));
   depths[i]-=amount;removed+=amount;
  }
  return removed;
 }

 // Gravity relaxes the shoulders as the snow builds. A young mound stays put;
 // a fuller one trickles over the rounded rim, continuously and in small grains.
 function snowEdgeFlow(depths,side,dt){
  const step=clamp(dt,0,.1),n=depths.length-1,idx=j=>side?n-j:j;
  let amount=0;
  for(let j=0;j<4;j++){
   const k=idx(j),threshold=1.6+j*.64;
   const excess=Math.max(0,depths[k]-threshold);
   const take=Math.min(depths[k],excess*step*(.58-j*.105));
   depths[k]-=take;amount+=take;
  }
  return amount;
 }
 // Real CSS-pixel geometry, with a round cap and two tapered shoulders.
 // The lower contour follows the curved card edge rather than a straight
 // horizontal strip spanning the corner. Snow gently wraps over the rim.
 function snowOutline(depths,width,height,radii,phase=0){
  const B=21,n=depths.length-1;
  const radius=v=>clamp(v||3,3,Math.max(3,Math.min(width*.22,height*.45,34)));
  const l=radius(radii[0]),r=radius(radii[1]),dx=(width-l-r)/n;
  const pt=(x,y)=>(+x.toFixed(2))+' '+(+y.toFixed(2));
  const top=i=>{
   const d=clamp(depths[i],0,7.5);
   const texture=1+.20*Math.sin(i*.68+phase)+.11*Math.sin(i*1.73+phase*.57)+.06*Math.sin(i*2.83);
   return B-(.6+d*texture);
  };
  let bank='M '+pt(l,top(0)),glint='M '+pt(l,top(0)+1.2);
  for(let i=0;i<n;i++){
   const x=l+i*dx,y=top(i),next=top(i+1);
   bank+=' C '+pt(x+dx*.38,y)+' '+pt(x+dx*.62,next)+' '+pt(x+dx,next);
   glint+=' C '+pt(x+dx*.38,y+1.2)+' '+pt(x+dx*.62,next+1.2)+' '+pt(x+dx,next+1.2);
  }
  function shoulder(side){
   const R=side?r:l,u=side?n:0,t=top(u),d=Math.min(7.5,(depths[u]+depths[side?n-1:1])*.5),margin=Math.max(.6,B-t);
   const P=(x,y)=>pt(side?width-x:x,y);
   // Sample actual outward quarter-circle. The inside curve hugs CSS border.
   const outerPts=Array.from({length:17},(_,j)=>{const p=shoulderPoint(R,j*Math.PI/32,margin);return [p.x,p.y+B]});
   const end=outerPts[outerPts.length-1],fall=Math.min(height*.38,Math.max(2,d*.58));
   const tipY=R+B+fall;
   // Outer rim wraps around the card and extends outside its vertical wall.
   const outer=outerPts.slice(1).map(p=>' L '+P(p[0],p[1])).join('')+' Q '+P(end[0]-.2,tipY)+' '+P(end[0]*.58,tipY+.8)+' Q '+P(0,tipY+1)+' '+P(.6,tipY-1.6);
   const innerPts=Array.from({length:9},(_,j)=>{const a=(8-j)*Math.PI/16;return [R-R*Math.sin(a)+.5,B+R-R*Math.cos(a)+.65]});
   const inner=innerPts.map(p=>' L '+P(p[0],p[1])).join('');
   const reverseInner=innerPts.slice().reverse().map(p=>' L '+P(p[0],p[1])).join('')+' L '+P(.6,tipY-1.6);
   const reverseOuter=' Q '+P(0,tipY+1)+' '+P(end[0]*.58,tipY+.8)+' Q '+P(end[0]-.2,tipY)+' '+P(end[0],end[1])+outerPts.slice(0,-1).reverse().map(p=>' L '+P(p[0],p[1])).join('');
   const shine=' M '+outerPts.map(p=>P(p[0]+.45,p[1]+.55)).join(' L ');
   return {outer,inner,reverseInner,reverseOuter,shine,bottom:tipY+1.6,base:P(R+.5,B+.65)};
  }
  const left=shoulder(0),right=shoulder(1);
  bank+=right.outer+right.inner+' L '+left.base+left.reverseInner+left.reverseOuter+' Z';
  glint+=left.shine+right.shine;
  return {bank,glint,extent:Math.max(left.bottom,right.bottom)};
 }
 // Smooth, gravity-fed runoff. It follows the reservoir, not a random drop emitter.
 function advanceWater(flow,dt,depth,limit,down=1){
  const step=clamp(dt,0,.1);
  flow.surge*=Math.exp(-step*1.35);
  flow.phase+=step*.9;
  const target=(clamp(depth/3.4,0,1)+flow.surge)*clamp(down,0,1);
  flow.rate+=(target-flow.rate)*(1-Math.exp(-step*2.7));
  const length=clamp(14+64*flow.rate+6*Math.sin(flow.phase)*flow.rate,12,Math.max(12,limit));
  flow.length+=(length-flow.length)*(1-Math.exp(-step*2.1));
  flow.length=clamp(flow.length,0,Math.max(0,limit));
  return flow;
 }
 // One closed contour includes both rounded side rivulets and the reservoir.
 function waterOutline(depths,width,height,radius,flows){
  const B=12, n=depths.length-1, r=clamp(radius||6,5,Math.min(24,height*.35,width*.18));
  const inset=r+2, dx=(width-2*inset)/n;
  const top=i=>B-(.75+clamp(depths[i],0,3.4)*(1.38+.20*Math.sin(i*.89)+.10*Math.sin(i*1.54)));
  const number=v=>Number(v.toFixed(2));
  const pt=(x,y)=>number(x)+' '+number(y);
  let bank='M '+pt(inset,top(0)),glint='M '+pt(inset,top(0)+.34);
  for(let i=0;i<n;i++){
   const x=inset+i*dx,y=top(i),next=top(i+1),mid=(y+next)/2;
   bank+=' Q '+pt(x+dx*.38,y)+' '+pt(x+dx*.5,mid)+' Q '+pt(x+dx*.77,next)+' '+pt(x+dx,next);
   glint+=' Q '+pt(x+dx*.38,y+.34)+' '+pt(x+dx*.5,mid+.34)+' Q '+pt(x+dx*.77,next+.34)+' '+pt(x+dx,next+.34);
  }
  function side(i){
   const f=flows[i],x=v=>i?width-v:v;
   const max=Math.max(2,height-4),len=clamp(f.length,r*.72,max);
   const bend=Math.min(r,len*.68),bottom=B+len;
   // A narrow neck, moving bulge and rounded droplet tip. Two outlines
   // remain joined to the surface reservoir, like a film of real water.
   const rate=clamp(f.rate,0,2.4),phase=f.phase;
   const thickness=clamp(1.4+rate*2.7,1.4,6.2);
   const wobble=1.18*Math.sin(phase*3.8),bulb=clamp(1.5+rate+2.35*clamp(f.bead||0,0,1.3)+.36*Math.sin(phase*4.8),1.2,5.8);
   const neckY=B+bend+(len-bend)*.47,tailY=bottom-Math.min(7,(len-bend)*.43);
   const slant=clamp(f.slant||0,-9,9),cX=.65+wobble*.27,neckX=1.5+1.6*Math.sin(phase*2.9)+slant*.18,tailX=1.1+2.1*Math.sin(phase*3.15+.6)+slant*.65;
   const P=(u,y)=>pt(x(u),y);
   const t=top(i?n:0);
   const o1=[inset*.43,t+.25],o2=[cX-.24,B+bend*.40],o3=[cX,B+bend];
   const o4=[neckX-1.6-.6*Math.sin(phase*4.2),neckY],o5=[tailX-.5,tailY],o6=[tailX-bulb*.55,bottom-3.3];
   const tip=[tailX+bulb*.45,bottom],i0=[tailX+bulb*1.16,bottom-3.1];
   const i1=[tailX+bulb*.8,tailY-1.2],i2=[neckX+thickness*(.7+.23*Math.sin(phase*3.2)),neckY],i3=[cX+thickness,B+bend];
   const i4=[cX+thickness,B+bend*.4],i5=[inset*.65,B+.65],i6=[inset+2.6,B+.75];
   const pt2=a=>P(a[0],a[1]);
   const C=(a,b,c)=>' C '+pt2(a)+' '+pt2(b)+' '+pt2(c);
   const outer=C(o1,o2,o3)+C(o4,o5,o6)+C([o6[0]-.45,bottom-0.8],[tip[0]-.8,bottom+.5],tip);
   const inner=C([tip[0]+1.0,bottom-.1],[i0[0]+.3,bottom-1.1],i0)+C(i1,i2,i3)+C(i4,i5,i6);
   const innerDown=C(i5,i4,i3)+C(i2,i1,i0)+C([i0[0]+.3,bottom-1.1],[tip[0]+1.0,bottom-.1],tip);
   const outerUp=C([tip[0]-.8,bottom+.5],[o6[0]-.45,bottom-.8],o6)+C(o5,o4,o3)+C(o2,o1,[inset,t]);
   const shine=' M '+P(inset,t+.6)+C([inset*.49,t+.6],[cX+.8,B+bend*.32],[cX+.8,B+bend])+C([neckX+.35,neckY],[tailX+.15,tailY],[tailX+.1,bottom-3.4])
       +' M '+P(tailX+.25,bottom-2.6)+' Q '+P(tailX+.45,bottom-1.45)+' '+P(tailX+bulb*.58,bottom-1.2);
   const lens=' M '+P(tailX+.35,bottom-5)+' Q '+P(tailX+bulb*.7,bottom-4.1)+' '+P(tailX+bulb*.69,bottom-2.2)+' Q '+P(tailX+bulb*.22,bottom-1.0)+' '+P(tailX+.35,bottom-2.8)+' Z';
   return {outer,inner,innerDown,outerUp,shine,lens,bottom,tip:{x:tip[0],y:bottom-12,size:bulb}};
  }
  const left=side(0),right=side(1);
  bank+=right.outer+right.inner+' L '+pt(inset+2.6,B)+left.innerDown+left.outerUp+' Z';
  glint+=left.shine+right.shine;
  return {bank,glint,lens:left.lens+right.lens,tips:[left.tip,right.tip],extent:Math.max(left.bottom,right.bottom)};
 }
 // Spread a shake over several animation frames, instead of erasing a bank in one frame.
 function softenSnowShake(depths,strength,dt){
  const decay=Math.exp(-clamp(dt,0,.1)/.24),fraction=clamp(strength*(1-decay),0,.38);
  let removed=0;
  for(let i=0;i<depths.length;i++){
   const take=depths[i]*fraction;
   depths[i]-=take;removed+=take;
  }
  return {strength:strength*decay,removed:removed/depths.length};
 }
 return {clamp,screenVector,gravityFromOrientation,gravityFromAcceleration,easeVector,moveParticle,driftBank,screenRadius,floorY,rimPoint,rimLength,attachRim,slideRim,edgeSupply,depositFloor,stepFloor,shoulderPoint,advanceGrain,velocity,shedFraction,removeSnow,growSnow,drainEdge,snowEdgeFlow,snowOutline,advanceWater,waterOutline,softenSnowShake};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SnowPhysics;

if(typeof document!=='undefined')(()=>{
 const page=document.getElementById('snowPage'),modal=document.getElementById('modal');
 const inside=document.createElement('canvas');inside.className='snowLayer';inside.setAttribute('aria-hidden','true');inside.hidden=true;modal.append(inside);
 // Independent compositor layers: free snow never shares scroll physics or
 // the canvas backing store (iOS Safari changes viewport height on scroll).
 function makeAmbient(parent){
  const layer=document.createElement('div');layer.className='snowAmbient';layer.hidden=true;layer.setAttribute('aria-hidden','true');parent.appendChild(layer);return layer
 }
 const ambientPage=makeAmbient(document.body),ambientModal=makeAmbient(modal);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=Math.PI*2;
 const {clamp,velocity,shedFraction,removeSnow,growSnow,snowEdgeFlow,snowOutline,advanceWater,waterOutline,softenSnowShake}=SnowPhysics;
 let kind='none';
 const particleMode=()=>{const m=window.weatherMode?.()||'none';return m==='rain'||m==='storm'?'rain':m==='snow'||holiday?'snow':'none'};
 // The sensor is enabled only by a user gesture in Settings. No stored
 // permission preference, location, motion sample, or network activity.
 const gravity={x:0,y:1};let wanted=false,reading=false,sensorType='',sensorStatus='off',lastSample=0,sensorTimer=0,targetGravity={x:0,y:1},generation=0;
 function sensorAngle(){const value=screen.orientation?.angle;return Number.isFinite(value)?value:Number.isFinite(window.orientation)?window.orientation:0}
 function renderSensor(){
  document.documentElement.dataset.weatherTilt=sensorStatus;
  const button=document.getElementById('weatherTiltToggle'),note=document.getElementById('weatherTiltState');
  if(button){button.textContent=wanted?'Выключить наклон':'Включить наклон';button.setAttribute('aria-pressed',String(wanted));button.disabled=motion.matches||sensorStatus==='requesting'}
  if(note)note.textContent=motion.matches?'Уменьшение движения: датчик отключён.':({off:'Выключен. Данные не покидают устройство.',requesting:'Запрашиваем разрешение…',waiting:'Ждём данные датчика…',on:'Включен: снег и вода следуют наклону.',paused:'Включен, но приостановлен до снега или дождя.',denied:'Доступ не разрешён. Обычная анимация сохранена.',unavailable:'Датчик недоступен. Обычная анимация сохранена.'})[sensorStatus]||'';
 }
 function onSensor(event){
  if(!reading||!wanted||document.hidden||motion.matches)return;
  const g=sensorType==='orientation'?SnowPhysics.gravityFromOrientation(event.beta,event.gamma,sensorAngle()):SnowPhysics.gravityFromAcceleration(event.accelerationIncludingGravity,sensorAngle());
  if(!g)return;
  const first=sensorStatus!=='on';targetGravity=g;lastSample=performance.now();
  if(first){clearTimeout(sensorTimer);sensorStatus='on';renderSensor();refresh()}
 }
 function detachSensor(){if(reading)window.removeEventListener(sensorType==='orientation'?'deviceorientation':'devicemotion',onSensor);reading=false;clearTimeout(sensorTimer);targetGravity={x:0,y:1};lastSample=0;gravity.x=0;gravity.y=1;}
 function syncSensor(active){
  if(!wanted||!active||motion.matches||document.hidden){detachSensor();if(wanted) sensorStatus='paused';renderSensor();return}
  if(reading)return;
  reading=true;sensorStatus='waiting';lastSample=0;renderSensor();
  window.addEventListener(sensorType==='orientation'?'deviceorientation':'devicemotion',onSensor,{passive:true});
  sensorTimer=setTimeout(()=>{if(!reading||lastSample)return;wanted=false;detachSensor();sensorStatus='unavailable';renderSensor();refresh()},3500);
 }
 async function toggleSensor(){
  const serial=++generation;
  if(wanted){wanted=false;detachSensor();sensorStatus='off';renderSensor();refresh();return}
  if(motion.matches)return;
  const api=window.DeviceOrientationEvent||window.DeviceMotionEvent;
  if(!api||!window.isSecureContext){sensorStatus='unavailable';renderSensor();return}
  sensorType=window.DeviceOrientationEvent?'orientation':'motion';
  sensorStatus='requesting';renderSensor();
  try{if(typeof api.requestPermission==='function'){const result=await api.requestPermission();if(serial!==generation)return;if(result!=='granted'){sensorStatus='denied';renderSensor();return}}}
  catch{if(serial===generation){sensorStatus='denied';renderSensor()}return}
  if(serial!==generation)return;
  wanted=true;syncSensor(kind!=='none'&&!document.hidden);refresh();
 }
 window.mountWeatherTiltSettings=()=>{
  const preview=document.getElementById('weatherPreview');if(!preview||document.getElementById('weatherTiltToggle')){renderSensor();return}
  const tile=document.createElement('div');tile.className='weatherTiltTile';
  tile.innerHTML='<div class="weatherActions"><button type="button" class="plain blue" id="weatherTiltToggle" aria-pressed="false">Включить наклон</button></div><p class="meta" id="weatherTiltState" role="status">Выключен.</p><p class="meta">Даже небольшой наклон смещает снег и воду. У нижнего края они стекают по приближённому скруглению экрана, собираются и постепенно исчезают. Разрешение на датчик запрашивается только после нажатия кнопки; работает локально до закрытия страницы.</p>';
  preview.insertAdjacentElement('afterend',tile);tile.querySelector('button').onclick=toggleSensor;renderSensor()
 };
 const tiltActive=()=>wanted&&reading&&sensorStatus==='on'&&!motion.matches&&!document.hidden;
 function currentGravity(dt,now){
  // Orientation events may stop while the phone is held still. Retain the
  // last valid attitude until hidden, disabled, or a new sample arrives.
  SnowPhysics.easeVector(gravity,tiltActive()?targetGravity:{x:0,y:1},dt,.065);return true;
 }
 let animation=0,last=0;
 let capStates=new WeakMap(), scrollStates=new WeakMap(), waterId=0;
 const pageState={flakes:[],burst:[],caps:[],pending:0,sign:0,lastShake:0,totalShed:0,runoff:[],rim:[],floor:Array(48).fill(0),edgeTime:0,feed:[0,0],edgeSeeded:false,arrivals:0};
 const modalState={flakes:[],burst:[],caps:[],pending:0,sign:0,lastShake:0,totalShed:0};
 const targets='header,.card,.tip,.regionBox,#orgPanel,#orgCard,.episode .area,.rule,#summary,#extras,#identity,.weatherBadge';
 const unit=(i,n)=>(((i+1)*(7919+n*1013)+n*1747)%1009)/1009;
 const wrap=(v,m)=>((v%m)+m)%m;
 const random=(a,b)=>a+Math.random()*(b-a);
 function newFlake(w,h,initial=false){
  const rain=kind==='rain',v=rain?random(175,340):random(17,36),g=tiltActive()?gravity:{x:0,y:1};
  let x=random(0,w),y=random(0,h);if(!initial){if(Math.abs(g.x)>Math.abs(g.y)){x=g.x>=0?random(-22,-7):w+random(7,22)}else y=g.y>=0?random(-22,-7):h+random(7,22)}
  return {x,y,vx:g.x*v,vy:g.y*v,r:rain?random(.6,1.15):random(1.1,2.7),v,phase:random(0,tau),drift:rain?random(-26,-6):random(5,16),alpha:rain?random(.20,.51):random(.28,.65),length:rain?random(6,14):0}
 }
 function updateAmbient(layer){
  if(layer.hidden)return;
  const {width:w,height:h}=layer.getBoundingClientRect();
  if(w<=0||h<=0)return;
  // Modal is a separate fixed top-layer surface. Main layer uses stable lvh
  // in CSS, so the iPhone browser bars do not reset falling flakes.
  if(layer===ambientModal)layer.style.setProperty('--flake-travel',(h+24)+'px');
  const count=motion.matches?14:Math.min(78,Math.max(25,Math.round(w*h/7800)));
  const existing=layer.childElementCount;
  if(existing&&Math.abs(existing-count)<12&&!motion.matches)return;
  while(layer.childElementCount>count)layer.lastElementChild.remove();
  for(let i=layer.childElementCount;i<count;i++){
   const flake=document.createElement('span');flake.className='ambientFlake';
   const dot=document.createElement('span');dot.className='ambientFlakeDot';flake.appendChild(dot);
   const v=random(17,36),duration=(h+24)/v,phase=random(0,1);
   flake.style.left=random(0,100).toFixed(3)+'%';
   flake.style.setProperty('--flake-time',duration.toFixed(3)+'s');
   flake.style.setProperty('--flake-delay',(-duration*phase).toFixed(3)+'s');
   flake.style.setProperty('--flake-still-y',(phase*100).toFixed(2)+'%');
   dot.style.setProperty('--flake-size',random(2.2,5.4).toFixed(2)+'px');
   dot.style.setProperty('--flake-opacity',random(.29,.64).toFixed(2));
   dot.style.setProperty('--flake-sway',random(8,24).toFixed(2)+'px');
   dot.style.setProperty('--sway-time',random(3.2,6.8).toFixed(2)+'s');
   dot.style.animationDelay=random(-6,0).toFixed(2)+'s';
   layer.appendChild(flake);
  }
 }
 // The cap is a real child of its window, not painted at viewport coordinates.
 // This makes it move with the compositor during scroll, even between animation frames.
 function stateFor(el){
  let s=capStates.get(el);
  if(!s){s={depth:Array.from({length:24},(_,i)=>(kind==='rain'?.20:.7)+unit(i,2)*(kind==='rain'?.15:.7)),node:null};capStates.set(el,s)}
  if(!s.node||s.node.parentElement!==el){
   const cap=document.createElement('span');cap.className='precipCap';cap.setAttribute('aria-hidden','true');
   cap.innerHTML='<svg viewBox="0 0 1000 12" preserveAspectRatio="none" focusable="false"><path class="precipBank"/><path class="precipGlint"/><path class="precipLens"/></svg>';
   if(getComputedStyle(el).position==='static')el.classList.add('precipCapHost');
   el.classList.add('precipCapActive');
   el.appendChild(cap);s.node=cap;s.bank=cap.querySelector('.precipBank');s.glint=cap.querySelector('.precipGlint');s.lens=cap.querySelector('.precipLens');s.lastPaint=0;s.svg=cap.querySelector('svg');
   if(kind==='rain'){
    const id='rainWater'+(++waterId);
    s.svg.insertAdjacentHTML('afterbegin','<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop class="waterSurface" offset="0"/><stop class="waterBody" offset=".11"/><stop class="waterBody" offset=".55"/><stop class="waterTail" offset="1"/></linearGradient></defs>');
    s.bank.style.fill='url(#'+id+')';
    s.flow=[0,1].map(()=>({rate:.07,length:14,surge:0,phase:random(0,tau),bead:random(.08,.45),nextDrip:random(.95,1.35)}));
    s.radius=parseFloat(getComputedStyle(el).borderTopLeftRadius)||6;
   }else{
    const id='snowBank'+(++waterId);
    s.svg.insertAdjacentHTML('afterbegin','<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop class="snowTop" offset="0"/><stop class="snowBody" offset=".45"/><stop class="snowFoot" offset="1"/></linearGradient></defs>');
    s.bank.style.fill='url(#'+id+')';
   }
   const edges=document.createElement('span');edges.className='precipEdges';edges.setAttribute('aria-hidden','true');
   edges.innerHTML='<span class="precipEdge precipEdgeLeft"></span><span class="precipEdge precipEdgeRight"></span>';
   el.appendChild(edges);s.edges=edges;s.tracks=[...edges.children];s.grains=[[],[]];s.naturalRelease=[0,0];s.edgeWait=[random(.35,1.2),random(.7,1.6)];s.snowShake=0;s.snowRelease=[0,0];s.snowEmit=[0,0];s.moundPhase=random(0,tau);

  }
  s.node.dataset.kind=kind;s.edges.dataset.kind=kind;s.edges.hidden=false;
  return s
 }
 function clearCaps(){
  document.querySelectorAll('.precipCap,.precipEdges').forEach(el=>el.remove());
  document.querySelectorAll('.precipCapHost,.precipCapActive').forEach(el=>el.classList.remove('precipCapHost','precipCapActive'));
  capStates=new WeakMap()
 }
 function paintCap(s,force=false){
  const now=performance.now();if(!force&&s.lastPaint&&now-s.lastPaint<(kind==='rain'?25:90))return;s.lastPaint=now;
  const d=s.depth,avg=d.reduce((a,b)=>a+b,0)/d.length;
  const max=kind==='rain'?3.4:7.5;
  s.node.hidden=avg<.045;
  if(s.node.hidden)return;
  if(kind==='rain'){
   if(!s.width||!s.height)return;
   const geo=waterOutline(d,s.width,s.height,s.radius,s.flow);
   const svgHeight=Math.max(12,Math.ceil(geo.extent+3));
   s.svg.setAttribute('viewBox','0 0 '+s.width+' '+svgHeight);
   s.node.style.height=svgHeight+'px';
   s.bank.setAttribute('d',geo.bank);s.glint.setAttribute('d',geo.glint);s.lens.setAttribute('d',geo.lens);s.waterTips=geo.tips;
   return;
  }
  if(!s.width||!s.height)return;
  const geo=snowOutline(d,s.width,s.height,s.radii,s.moundPhase);
  const svgHeight=Math.ceil(geo.extent+3);
  s.svg.setAttribute('viewBox','0 0 '+s.width+' '+svgHeight);
  s.node.style.height=svgHeight+'px';
  s.bank.setAttribute('d',geo.bank);s.glint.setAttribute('d',geo.glint);
 }
 // The upper snowbank and its sliding grains stay attached to the window
 // as they roll around its corners; the ordinary falling snow is independent.
 function snowGrain(s,side,height,strong){
  const track=s.tracks[side];if(s.grains[side].length>=10)return false;
  const drop=document.createElement('span');drop.className='precipRunoff';
  const radius=clamp(s.radii?.[side]||3,3,Math.max(3,Math.min(s.width*.22,s.height*.45,34))),u=side?s.depth.length-1:0;
  const depth=clamp(.65+s.depth[u],1,8.5),size=random(strong?2.0:1.55,strong?4.7:3.3),p=SnowPhysics.shoulderPoint(radius,.12,depth,size*.52);
  drop.style.setProperty('--run-size',size.toFixed(2)+'px');drop.style.animation='none';drop.style.opacity='0';track.appendChild(drop);
  s.grains[side].push({node:drop,radius,depth,size,theta:.12,speed:random(strong?19:12,strong?34:22),terminal:random(72,113),x:p.x,y:p.y,vx:0,vy:0,age:0,life:random(1.7,2.7),maxY:Math.min(height+14,random(60,144)),alpha:random(.65,.94),detached:false});return true;
 }
 function rainDrip(s,side,height){
  const tip=s.waterTips?.[side],track=s.tracks[side];if(!tip||s.grains[side].length>=4)return false;
  const drop=document.createElement('span');drop.className='precipRainDrop';const size=clamp(tip.size*1.55,3.0,7.5);
  drop.style.setProperty('--drop-size',size.toFixed(2)+'px');drop.style.animation='none';track.appendChild(drop);
  s.grains[side].push({node:drop,size,x:tip.x,y:tip.y,vx:0,vy:42,terminal:175,age:0,life:1.1,maxY:Math.min(height+18,tip.y+115),alpha:.93,detached:true,rain:true});return true;
 }
 function updateGrains(s,dt,state){
  for(let side=0;side<2;side++){
   const sign=side===0?1:-1,g={x:gravity.x*sign,y:gravity.y},survivors=[];
   for(const p of s.grains[side]){
    p.age+=dt;if(!p.node.isConnected)continue;
    if(p.rain)SnowPhysics.moveParticle(p,g,dt,p.terminal,0,.24);else{if(!p.detached&&g.y<-.12){p.detached=true;p.vy=-15}SnowPhysics.advanceGrain(p,g,dt);}
    if(p.age>=p.life||p.y>p.maxY||p.y<-32||p.x<-30||p.x>s.width+16){
     // Continue visible detached grains in the page canvas, instead of
     // fading them artificially halfway down a window.
     if(state===pageState&&p.detached&&p.y>0&&state.runoff.length<94&&s.local){
      const x=s.local.x+(side?s.width-p.x:p.x),y=s.local.y+p.y;
      if(x>=-12&&x<=s.local.w+12&&y>=0&&y<s.local.h+4)state.runoff.push({x,y,vx:p.vx*sign,vy:p.vy,r:p.size*.52,v:p.rain?210:85,alpha:.76,age:0});
     }
     p.node.remove();continue
    }
    const opacity=p.alpha*Math.min(1,p.age/.14,(p.life-p.age)/.34);
    p.node.style.opacity=String(Math.max(0,opacity));p.node.style.transform='translate3d('+(p.x-p.size*.5).toFixed(2)+'px,'+(p.y-p.size*.5).toFixed(2)+'px,0)';survivors.push(p);
   }
   s.grains[side]=survivors;
  }
 }
 function flowEdges(s,height,dt,state){
  if(motion.matches||dt<=0||height<22)return;
  updateGrains(s,dt,state);
  const spill=SnowPhysics.driftBank(s.depth,gravity,dt,kind==='rain');
  if(kind==='rain'){
   for(let side=0;side<2;side++){
    const indices=side===0?[0,1,2]:[s.depth.length-1,s.depth.length-2,s.depth.length-3];
    const reservoir=indices.reduce((sum,i)=>sum+s.depth[i],0)/indices.length;
    const flow=s.flow[side];flow.surge=Math.min(2.1,flow.surge+spill[side]*.08);advanceWater(flow,dt,reservoir,Math.min(165,height-5),Math.max(0,gravity.y));flow.slant=(side===0?gravity.x:-gravity.x)*9;
    flow.bead=Math.min(1.55,flow.bead+dt*flow.rate*.95*Math.max(.1,Math.hypot(gravity.x,gravity.y)));
    if(flow.bead>=flow.nextDrip&&flow.length>18&&rainDrip(s,side,height)){flow.bead=.10;flow.nextDrip=random(.85,1.4)}
    for(let j=0;j<indices.length;j++){
     const i=indices[j],drain=Math.min(s.depth[i],flow.rate*dt*Math.max(0,gravity.y)*(.40-j*.10));
     s.depth[i]-=drain;
    }
   }
   return;
  }
  if(s.snowShake>.002){
   const shake=softenSnowShake(s.depth,s.snowShake,dt);s.snowShake=shake.strength;
   const volume=shake.removed*s.width/36;
   const share=.4+.2*(.5+.5*Math.sin(s.moundPhase));
   s.snowRelease[0]=Math.min(28,s.snowRelease[0]+volume*share);
   s.snowRelease[1]=Math.min(28,s.snowRelease[1]+volume*(1-share));
  }
  for(let side=0;side<2;side++){
   s.snowRelease[side]=Math.min(28,s.snowRelease[side]+spill[side]*s.width/28);
   s.snowEmit[side]-=dt;
   if(s.snowEmit[side]<=0&&s.snowRelease[side]>=1){
    const strong=s.snowRelease[side]>=4, batch=strong?2:1;
    for(let i=0;i<batch&&s.snowRelease[side]>=1;i++){
     if(!snowGrain(s,side,height,strong))break;
     s.snowRelease[side]-=1;state.totalShed++;
    }
    s.snowEmit[side]=strong?.055:.12;
   }
   const natural=snowEdgeFlow(s.depth,side,dt*Math.max(0,gravity.y));
   s.naturalRelease[side]=Math.min(5,s.naturalRelease[side]+natural*.95);
   s.edgeWait[side]-=dt;
   if(s.edgeWait[side]>0||s.naturalRelease[side]<1.15||s.tracks[side].childElementCount>=3)continue;
   if(snowGrain(s,side,height,false)){s.naturalRelease[side]-=1.15;s.edgeWait[side]=random(.55,1.3)}
  }
 }
 function surfaces(canvas,state,w,h,dt){
  const origin=canvas.getBoundingClientRect();
  const elements=canvas===inside
   ? [modal,...modal.querySelectorAll('.source,details,.settingsContent,.notice,.appearanceTile')]
   : [...document.querySelectorAll(targets)].filter(el=>!modal.contains(el));
  const result=[];
  for(const el of elements){
   if(el.hidden||el.closest('[hidden]'))continue;
   const r=el.getBoundingClientRect();
   if(r.width<65||r.height<16)continue;
   const s=stateFor(el); // attach even if currently off screen
   s.width=el.clientWidth||r.width;s.height=el.clientHeight||r.height;
   if(!s.radii||s.lastWidth!==s.width){const cs=getComputedStyle(el);s.radii=[parseFloat(cs.borderTopLeftRadius)||0,parseFloat(cs.borderTopRightRadius)||0];s.lastWidth=s.width}
   if(!motion.matches&&dt>0&&gravity.y>0){
    for(let i=0;i<s.depth.length;i++)s.depth[i]=kind==='rain'?Math.min(3.4,s.depth[i]+dt*gravity.y*(.20+unit(i,8)*.25)):Math.min(5.5+unit(i,6)*2,growSnow(s.depth[i],dt*gravity.y,unit(i,9)));
   }
   const y=r.top-origin.top;
   s.local={x:r.left-origin.left,y,w,h};
   if(y>=-r.height&&y<h+3&&r.right-origin.left>0&&r.left-origin.left<w)flowEdges(s,r.height,dt,state);
   else if(s.grains.some(list=>list.length)){for(const list of s.grains)for(const p of list)p.node.remove();s.grains=[[],[]]}
   paintCap(s);
   if(y<-16||y>h+3||r.right-origin.left<0||r.left-origin.left>w)continue;
   const inset=el===modal?20:el.tagName==='HEADER'?6:12;
   const x=r.left-origin.left+inset, width=r.width-2*inset;
   if(width<32)continue;
   result.push({el,x,y,width,s});
  }
  state.caps=result;
  return result
 }
 function capAverage(c){return c.s.depth.reduce((a,b)=>a+b,0)/c.s.depth.length}
 function shed(state,speed,sign,now){
  if(now-state.lastShake<58)return;
  state.lastShake=now;
  let frames=0,removedTotal=0;
  const rain=kind==='rain',strength=shedFraction(speed);
  if(!strength&&!rain)return;
  // Large swings release many actual particles; gentle reading moves very few.
  for(const c of state.caps){
   const before=capAverage(c);
   if(before<.15)continue;
   if(rain){
    const removed=removeSnow(c.s.depth,Math.max(145,speed*1.25),()=>Math.random())/c.s.depth.length;
    removedTotal+=removed*c.width;
    const extra=clamp(removed*.75+strength*1.1,0,1.9);
    for(const f of c.s.flow)f.surge=clamp(f.surge+extra,0,2.1);
    paintCap(c.s,true);continue;
   }
   // A slow scroll produces almost no loose snow; fast ones give a sustained,
   // progressively released fall from both edges, not a random central burst.
   c.s.snowShake=Math.min(.94,Math.max(c.s.snowShake,strength)+strength*.25);
   removedTotal+=before*c.width*strength;

  }
  state.totalShed+=frames;
  const canvas=state===pageState?page:inside;
  canvas.dataset.snowSpeed=String(Math.round(speed));
  canvas.dataset.snowReleased=String(state.totalShed);
  canvas.dataset.snowMass=String(Math.round(removedTotal));
 }
 let edgeGeometry=null;
 function edgeRadius(w,h){
  if(edgeGeometry?.w===w&&edgeGeometry?.h===h&&edgeGeometry?.angle===sensorAngle())return edgeGeometry.radius;
  const coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
  const ios=/iPhone|iPod|iPad/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const safe=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--weather-safe-bottom'))||0;
  const radius=SnowPhysics.screenRadius(w,h,screen.width,screen.height,coarse,ios,safe);edgeGeometry={w,h,angle:sensorAngle(),radius};return radius;
 }
 function catchEdge(p,ox,oy,w,h,r,rain,state){
  const margin=Math.max(rain?1:6,p.r),offLeft=p.x<margin&&p.x<=ox,offRight=p.x>w-margin&&p.x>=ox;
  const bottom=p.y>=SnowPhysics.floorY(clamp(p.x,0,w),w,h,r)-margin&&p.y>=oy;
  if(!(bottom||offLeft||offRight))return false;
  if(bottom&&p.x>=r&&p.x<=w-r){
   SnowPhysics.depositFloor(state.floor,p.x,w,rain?Math.max(1.0,p.r*2.6):Math.max(1.1,p.r*1.6),r,rain);
  }else if(state.rim.length<70){
   const side=offRight||(!offLeft&&p.x>w/2)?1:0;
   SnowPhysics.attachRim(p,side,w,h,r);p.along=true;p.age=0;if(!rain){p.edgeGuide=true;p.r=Math.max(p.r,2.1)}state.rim.push(p);
  }
  return true;
 }
 function drawFloor(ctx,state,w,h,r,dark,rain,dt,now){
  const floor=state.floor;
  SnowPhysics.stepFloor(floor,gravity,dt,rain,w,r);
  // Accumulation is deposited only by particles that actually reach the
  // floor, including the independent rim flow in CSS-snow fallback mode.
  const cell=w/floor.length,base=x=>SnowPhysics.floorY(x,w,h,r),top=i=>base((i+.5)*cell)-floor[i];
  const at=x=>{const t=clamp(x/cell-.5,0,floor.length-1),i=Math.floor(t),j=Math.min(floor.length-1,i+1);return floor[i]+(floor[j]-floor[i])*(t-i)};
  const mass=floor.reduce((a,b)=>a+b,0);
  if(mass>.12){
   ctx.save();ctx.beginPath();
   // Sample the identical circular base for both boundaries. This avoids
   // drawing an artificial outline where the reservoir is empty.
   const steps=Math.max(28,Math.ceil(w/3)),points=Array.from({length:steps+1},(_,i)=>i*w/steps);
   for(const [i,x] of points.entries()){const y=base(x);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
   for(let i=points.length-1;i>=0;i--){const x=points[i];ctx.lineTo(x,base(x)-at(x))}ctx.closePath();
   const grad=ctx.createLinearGradient(0,h-Math.max(13,r),0,h);
   if(rain){grad.addColorStop(0,dark?'#d9f4ffa6':'#b9efffc2');grad.addColorStop(1,dark?'#75c0e0a6':'#75b8dfa1')}else{grad.addColorStop(0,'#ffffffea');grad.addColorStop(1,dark?'#c5d9edf0':'#c0d8f0ed')}
   ctx.fillStyle=grad;ctx.fill();ctx.clip();
   // A narrow bright meniscus and granular irregularities in the snow.
   ctx.strokeStyle=rain?'#f0fcffe0':'#ffffffdf';ctx.lineWidth=rain?.8:1.1;ctx.beginPath();
   let started=false;
   for(const x of points){const d=at(x),y=base(x)-d+.45;if(d<.12){started=false;continue}if(!started){ctx.moveTo(x,y);started=true}else ctx.lineTo(x,y)}ctx.stroke();
   if(!rain){ctx.fillStyle=dark?'#f9fcffcf':'#f5fbffcf';for(let i=0;i<floor.length;i++){if(floor[i]<1)continue;const x=(i+.5)*cell,y=top(i)+Math.min(floor[i]*.4,1.8);ctx.beginPath();ctx.arc(x,y,.75+(i%3)*.32,0,tau);ctx.fill()}}
   ctx.restore();
  }
  let weighted=0;for(let i=0;i<floor.length;i++)weighted+=(i+.5)*floor[i];
  page.dataset.edgeMass=mass.toFixed(3);
  page.dataset.edgeCenter=(mass>0?weighted/mass/floor.length:.5).toFixed(3);
  page.dataset.edgeRadius=r.toFixed(1);
  page.dataset.edgeRunoff=String(state.rim.length+state.runoff.length);
 }
 function feedSnowRim(state,w,h,r,dt){
  if(dt<=0||h<80)return;
  // Snow is already falling when the effect is switched on. Initialize
  // a few grains distributed along the edge, including just above the
  // curved shoulder, and replenish them from the upper rim.
  const straight=h-r;
  const spawn=(side,y)=>{
   if(state.rim.length>=70)return;
   const size=random(2.0,3.6),p={x:side?w-5:5,y,vy:random(36,76),vx:0,r:size,v:82,alpha:random(.88,1),age:0,edgeGuide:true};
   SnowPhysics.attachRim(p,side,w,h,r);state.rim.push(p);
  };
  if(!state.edgeSeeded&&gravity.y>.1){
   for(let side=0;side<2;side++)if(SnowPhysics.edgeSupply(gravity,side)>.025){
    for(const ratio of [.10,.32,.54,.75,.93])spawn(side,clamp(straight*ratio+random(-17,17),0,straight-4));
   }
   state.edgeSeeded=true;
  }
  for(let side=0;side<2;side++){
   const supply=SnowPhysics.edgeSupply(gravity,side);
   state.feed[side]=Math.min(1.25,state.feed[side]+supply*dt*2.7);
   const count=state.rim.filter(p=>p.edgeGuide&&p.side===side).length;
   if(state.feed[side]>=1&&count<11){spawn(side,random(8,Math.min(65,straight*.12)));state.feed[side]-=1}
  }
 }
 function drawEdgeParticles(ctx,state,w,h,r,dark,rain,dt){
  const drawDrop=p=>{
   ctx.globalAlpha=Math.min(p.edgeGuide?.98:.86,p.alpha??.76);
   ctx.beginPath();ctx.fillStyle=rain?(dark?'#ceedff':'#8fc2e2'):(dark?'#f8fcff':'#eaf5ff');ctx.strokeStyle=ctx.fillStyle;
   if(rain){ctx.lineWidth=Math.max(.7,p.r*.7);ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-(p.vx||0)*.021,p.y-(p.vy||40)*.021);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.8,p.r*.58),0,tau);ctx.fill()}
   else if(p.edgeGuide){
    // Soft, irregular snow clumps, not outlined circles or bubbles.
    // Two filled layers keep the grains visible on a light background.
    ctx.save();const rr=p.r,side=p.side===1?-1:1;
    ctx.fillStyle=dark?'#c5dced':'#a9c2da';ctx.beginPath();
    ctx.arc(p.x,p.y,rr,0,tau);
    ctx.moveTo(p.x+side*rr*.65+rr*.61,p.y-rr*.61);ctx.arc(p.x+side*rr*.65,p.y-rr*.61,rr*.61,0,tau);
    ctx.fill();
    ctx.fillStyle=dark?'#f8fcff':'#e9f4ff';ctx.beginPath();
    ctx.arc(p.x-side*.23,p.y-rr*.23,rr*.76,0,tau);
    ctx.moveTo(p.x+side*rr*.65+rr*.45,p.y-rr*.75);ctx.arc(p.x+side*rr*.65,p.y-rr*.75,rr*.45,0,tau);ctx.fill();
    ctx.restore();
   }else{ctx.arc(p.x,p.y,Math.max(.8,p.r),0,tau);ctx.fill()}ctx.globalAlpha=1;
  };
  const still=motion.matches;
  if(still)return;
  if(!rain)feedSnowRim(state,w,h,r,dt);
  const survivors=[];
  for(const p of state.runoff){
   const ox=p.x,oy=p.y;p.age+=dt;
   SnowPhysics.moveParticle(p,gravity,dt,p.v||85,0,rain?.12:.23);
   if(catchEdge(p,ox,oy,w,h,r,rain,state))continue;
   if(p.age>20||p.y<-22||p.x<-20||p.x>w+20||p.y>h+18)continue;
   drawDrop(p);survivors.push(p)
  }
  state.runoff=survivors;
  const edge=[];
  for(const p of state.rim){
   p.age+=dt;const previousX=p.x,previousY=p.y;
   const result=SnowPhysics.slideRim(p,w,h,r,gravity,dt,rain);
   p.vx=dt>0?(p.x-previousX)/dt:0;p.vy=dt>0?(p.y-previousY)/dt:0;
   if(result==='floor'){state.arrivals++;SnowPhysics.depositFloor(state.floor,p.x,w,rain?Math.max(1.2,p.r*3):Math.max(1.2,p.r*1.8),r,rain);continue}
   if(result==='free'){if(state.runoff.length<94)state.runoff.push(p);continue}
   if(result==='gone'||p.age>22)continue;
   drawDrop(p);edge.push(p)
  }
  state.rim=edge;
  page.dataset.edgeSnowLeft=String(edge.filter(p=>p.edgeGuide&&p.side===0).length);
  page.dataset.edgeSnowRight=String(edge.filter(p=>p.edgeGuide&&p.side===1).length);
  page.dataset.edgeSnowCurve=String(edge.filter(p=>p.edgeGuide&&p.path>=h-r).length);
  page.dataset.edgeArrivals=String(state.arrivals);
 }
 function draw(canvas,state,now,dt){
  if(canvas.hidden)return;
  const {width:w,height:h}=canvas.getBoundingClientRect();
  if(w<=0||h<=0)return;
  const dpr=Math.min(devicePixelRatio||1,2),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const dark=document.documentElement.dataset.theme==='dark';
  const rain=kind==='rain';
  const isPage=state===pageState,r=isPage?edgeRadius(w,h):0;
  const caps=surfaces(canvas,state,w,h,dt);
  const still=motion.matches;
  if(!still){
   if(state.pending&&now-state.lastShake>=58){shed(state,state.pending,state.sign,now);state.pending=0}
  }
  const count=rain?(still?14:Math.min(112,Math.max(34,Math.round(w*h/5200)))):tiltActive()&&!still?Math.min(78,Math.max(25,Math.round(w*h/7800))):0;
  while(state.flakes.length<count)state.flakes.push(newFlake(w,h,true));
  if(state.flakes.length>count)state.flakes.length=count;
  ctx.fillStyle=dark?'#f8fcff':'#8caac9';ctx.strokeStyle=dark?'#b9e3ff':'#5f91c1';
  for(let i=0;i<state.flakes.length;i++){
   let f=state.flakes[i];
   if(!still){
    const oldY=f.y,oldX=f.x;
    if(tiltActive())SnowPhysics.moveParticle(f,gravity,dt,f.v,rain?f.drift*.32:Math.sin(now*.001+f.phase)*f.drift*.4,rain?.17:.38);
    else{f.vx=rain?f.drift:Math.sin(now*.001+f.phase)*f.drift;f.vy=f.v;f.y+=f.v*dt;f.x+=f.vx*dt;}
    // Land on the nearest visible rim crossed by a falling particle.
    let hit=null,hitX=0;
    if(f.y>oldY)for(const c of caps){const crossY=c.y-1;if(oldY>=crossY||f.y<crossY)continue;const crossX=oldX+(f.x-oldX)*(crossY-oldY)/(f.y-oldY);if(crossX>=c.x&&crossX<=c.x+c.width&&(!hit||c.y<hit.y)){hit=c;hitX=crossX}}
    if(hit){
     f.x=hitX;const idx=clamp(Math.round((f.x-hit.x)/hit.width*(hit.s.depth.length-1)),0,hit.s.depth.length-1);
     hit.s.depth[idx]=Math.min(rain?3.4:7.5,hit.s.depth[idx]+f.r*(rain?.8:.5));paintCap(hit.s);
     if(rain&&state.burst.length<155){
      for(let j=0;j<2;j++)state.burst.push({x:f.x,y:hit.y+1,vx:random(-36,36),vy:random(-55,-20),g:random(140,225),radius:random(.65,1.2),alpha:.48,life:.45,age:0});
     }
     f=state.flakes[i]=newFlake(w,h);
    }else if(isPage&&catchEdge(f,oldX,oldY,w,h,r,rain,state))f=state.flakes[i]=newFlake(w,h);
    else if(f.y>h+24||f.y<-26||f.x<-26||f.x>w+26)f=state.flakes[i]=newFlake(w,h)
   }
   ctx.globalAlpha=dark?f.alpha:f.alpha*.68;
   ctx.beginPath();if(rain){ctx.lineWidth=f.r*1.25;ctx.moveTo(f.x,f.y);const norm=Math.max(1,Math.hypot(f.vx,f.vy));ctx.lineTo(f.x+f.vx/norm*f.length,f.y+f.vy/norm*f.length);ctx.stroke()}else{ctx.arc(f.x,f.y,f.r,0,tau);ctx.fill()}
  }
  ctx.globalAlpha=1;
  if(!still){
   const survivors=[];
   for(const f of state.burst){
    f.age+=dt;f.vx=clamp(f.vx+f.g*gravity.x*dt,-240,240);f.vy=clamp(f.vy+f.g*gravity.y*dt,-240,240);f.x+=f.vx*dt;f.y+=f.vy*dt;
    if(f.age>=f.life||f.y>h+20||f.x<-20||f.x>w+20)continue;
    ctx.fillStyle=rain?(dark?'#b7defb':'#6596bf'):(dark?'#ffffff':'#9ab5d2');ctx.strokeStyle=ctx.fillStyle;
    ctx.globalAlpha=f.alpha*(1-f.age/f.life*.85);
    ctx.beginPath();if(rain){ctx.lineWidth=f.radius*1.25;ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+f.vx*.028,f.y+f.vy*.028);ctx.stroke()}else{ctx.arc(f.x,f.y,f.radius,0,tau);ctx.fill()}survivors.push(f)
   }
   state.burst=survivors
  }
  ctx.globalAlpha=1;
  if(isPage&&!still){drawEdgeParticles(ctx,state,w,h,r,dark,rain,dt);drawFloor(ctx,state,w,h,r,dark,rain,dt,now)}
  canvas.dataset.snowDepth=(caps.length?caps.reduce((a,c)=>a+capAverage(c),0)/caps.length:0).toFixed(2);
  canvas.dataset.snowParticles=String(state.burst.length);
  canvas.dataset.snowReleased=String(state.totalShed);
 }
 function tick(now){
  animation=0;
  if(kind==='none'||document.hidden)return;
  if(motion.matches){refresh();return}
  if(now-last>27){
   const dt=clamp(last?(now-last)/1000:0,0,.08);
   if(!currentGravity(dt,now))return;
   draw(page,pageState,now,dt);draw(inside,modalState,now,dt);last=now;
  }
  animation=requestAnimationFrame(tick)
 }
 function resetState(state){state.flakes=[];state.burst=[];state.caps=[];state.pending=0;state.totalShed=0;state.lastShake=0;if(state.floor){state.floor.fill(0);state.rim=[];state.runoff=[];state.edgeTime=0;state.feed=[0,0];state.edgeSeeded=false;state.arrivals=0}}

 function refresh(){
  edgeGeometry=null;
  if(animation){cancelAnimationFrame(animation);animation=0}
  const next=particleMode();
  if(next!==kind){clearCaps();resetState(pageState);resetState(modalState);scrollStates=new WeakMap();kind=next;lastPageScroll=document.scrollingElement?.scrollTop||0}
  const active=kind!=='none'&&!document.hidden;
  if(motion.matches&&(wanted||sensorStatus==='requesting')){generation++;wanted=false;detachSensor();sensorStatus='off'}
  syncSensor(active);
  page.hidden=!active;inside.hidden=!active||!modal.open;
  // Only free snow belongs to the CSS layer; drops that actually spill from
  // the banks remain in the physics canvas and react to scroll velocity.
  ambientPage.hidden=!active||kind!=='snow'||tiltActive();
  ambientModal.hidden=!active||kind!=='snow'||!modal.open||tiltActive();
  if(!active)return;
  updateAmbient(ambientPage);updateAmbient(ambientModal);
  if(motion.matches){pageState.burst=[];modalState.burst=[];pageState.rim=[];pageState.runoff=[];pageState.floor.fill(0);pageState.edgeSeeded=false;pageState.feed=[0,0];pageState.pending=0;modalState.pending=0;document.querySelectorAll(".precipRunoff,.precipRainDrop").forEach(el=>el.remove())}
  last=performance.now();
  draw(page,pageState,last,0);draw(inside,modalState,last,0);
  if(!motion.matches)animation=requestAnimationFrame(tick)
 }
 // Listen passively to document scrolling AND inner scroll areas, including the dialog.
 function recordScroll(e){
  if(kind==='none'||document.hidden||motion.matches)return;
  const el=e.target===document||e.target===window?document.scrollingElement:e.target;
  if(!el||typeof el.scrollTop!=='number')return;
  const now=performance.now(),y=el.scrollTop,previous=scrollStates.get(el);
  const old=previous?.y??(el===document.scrollingElement?lastPageScroll:0);
  const dt=previous?now-previous.at:16;
  const delta=y-old;
  scrollStates.set(el,{y,at:now});
  if(el===document.scrollingElement)lastPageScroll=y;
  const speed=velocity(delta,dt>180?16:dt);
  const state=modal.contains(el)?modalState:pageState;
  if(delta!==0){
   state.pending=Math.max(state.pending,speed);
   state.sign=Math.sign(delta);
  }
 }
 let lastPageScroll=document.scrollingElement?.scrollTop||0;
 window.refreshSnow=refresh;
 document.addEventListener('scroll',recordScroll,{passive:true,capture:true});
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('resize',refresh,{passive:true});
 window.visualViewport?.addEventListener('resize',refresh,{passive:true});
 motion.addEventListener?.('change',()=>{if(motion.matches){generation++;wanted=false;detachSensor();sensorStatus='off'}refresh()});
 new MutationObserver(refresh).observe(modal,{attributes:true,attributeFilter:['open']});
 refresh()
})();
