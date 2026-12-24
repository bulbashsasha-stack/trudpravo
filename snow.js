'use strict';
// Snow physics in CSS pixels. Scroll velocity is measured from real scroll events.
const SnowPhysics=(()=>{
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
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
   const R=side?r:l,u=side?n:0,t=top(u),d=Math.min(7.5,(depths[u]+depths[side?n-1:1])*.5);
   const over=Math.min(3.2,.65+d*.35),fall=Math.min(height*.5,R*(.66+d*.035)+d*.5);
   const bottom=B+fall,tipX=Math.max(-.9,R*.036-over*.22);
   const P=(x,y)=>pt(side?width-x:x,y);
   const c1=[R*.46,t+.12],c2=[-over*.32,B+fall*.45],tip=[tipX,bottom-1.1];
   const q1=[tipX-over*.18,bottom+.4],q2=[tipX+over*.65,bottom],q3=[tipX+over,bottom-1.7];
   const i1=[R*.18+over,B+fall*.34],i2=[R*.57,B+over],end=[R,B+over];
   const at=a=>P(a[0],a[1]);
   const outer=' C '+at(c1)+' '+at(c2)+' '+at(tip)+' C '+at(q1)+' '+at(q2)+' '+at(q3);
   const inner=' C '+at(i1)+' '+at(i2)+' '+at(end);
   const reverseInner=' C '+at(i2)+' '+at(i1)+' '+at(q3);
   const reverseOuter=' C '+at(q2)+' '+at(q1)+' '+at(tip)+' C '+at(c2)+' '+at(c1)+' '+P(R,t);
   const shine=' M '+P(R,t+1.2)+' C '+P(R*.48,t+1.1)+' '+P(.7,B+fall*.43)+' '+P(tipX+.5,bottom-2.8);
   return {outer,inner,reverseInner,reverseOuter,shine,bottom,base:at(end)};
  }
  const left=shoulder(0),right=shoulder(1);
  bank+=right.outer+right.inner+' L '+left.base+left.reverseInner+left.reverseOuter+' Z';
  glint+=left.shine+right.shine;
  return {bank,glint,extent:Math.max(left.bottom,right.bottom)};
 }
 // Smooth, gravity-fed runoff. It follows the reservoir, not a random drop emitter.
 function advanceWater(flow,dt,depth,limit){
  const step=clamp(dt,0,.1);
  flow.surge*=Math.exp(-step*1.35);
  flow.phase+=step*.9;
  const target=clamp(depth/3.4,0,1)+flow.surge;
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
   const cX=.65+wobble*.27,neckX=1.5+1.6*Math.sin(phase*2.9),tailX=1.1+2.1*Math.sin(phase*3.15+.6);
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
 return {clamp,velocity,shedFraction,removeSnow,growSnow,drainEdge,snowEdgeFlow,snowOutline,advanceWater,waterOutline,softenSnowShake};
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
 let animation=0,last=0;
 let capStates=new WeakMap(), scrollStates=new WeakMap(), waterId=0;
 const pageState={flakes:[],burst:[],caps:[],pending:0,sign:0,lastShake:0,totalShed:0};
 const modalState={flakes:[],burst:[],caps:[],pending:0,sign:0,lastShake:0,totalShed:0};
 const targets='header,.card,.tip,.regionBox,#orgPanel,#orgCard,.episode .area,.rule,#summary,#extras,#identity,.weatherBadge';
 const unit=(i,n)=>(((i+1)*(7919+n*1013)+n*1747)%1009)/1009;
 const wrap=(v,m)=>((v%m)+m)%m;
 const random=(a,b)=>a+Math.random()*(b-a);
 function newFlake(w,h,initial=false){
  const rain=kind==='rain';return {x:random(0,w),y:initial?random(0,h):random(-24,-5),r:rain?random(.6,1.15):random(1.1,2.7),v:rain?random(175,340):random(17,36),phase:random(0,tau),drift:rain?random(-26,-6):random(5,16),alpha:rain?random(.20,.51):random(.28,.65),length:rain?random(6,14):0}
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
   el.appendChild(edges);s.edges=edges;s.tracks=[...edges.children];s.naturalRelease=[0,0];s.edgeWait=[random(.35,1.2),random(.7,1.6)];s.snowShake=0;s.snowRelease=[0,0];s.snowEmit=[0,0];s.moundPhase=random(0,tau);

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
  const track=s.tracks[side];if(track.childElementCount>=24)return false;
  const drop=document.createElement('span');drop.className='precipRunoff';
  const radius=clamp(s.radii?.[side]||3,3,34);
  const length=Math.min(height+22,random(strong?48:24,strong?138:86));
  drop.style.setProperty('--run-y',length.toFixed(1)+'px');drop.style.setProperty('--run-mid',(length*.65).toFixed(1)+'px');
  drop.style.setProperty('--run-corner',Math.min(radius*.92,length*.46).toFixed(1)+'px');
  drop.style.setProperty('--run-time',random(strong?1.18:1.55,strong?2.15:2.55).toFixed(2)+'s');
  drop.style.setProperty('--run-start',Math.max(1,radius+random(-5,1.5)-2).toFixed(1)+'px');
  drop.style.setProperty('--run-opacity',random(.60,.91).toFixed(2));
  drop.style.setProperty('--run-size',random(strong?2.0:1.55,strong?4.7:3.3).toFixed(2)+'px');
  const out=random(-8,-2);drop.style.setProperty('--run-out',out.toFixed(1)+'px');drop.style.setProperty('--run-out-mid',(out*.4).toFixed(1)+'px');
  drop.addEventListener('animationend',()=>drop.remove(),{once:true});
  track.appendChild(drop);return true;
 }
 // A bead pinches off from the connected water contour, at its actual tip.
 // Its size/position is inherited from the rivulet, not randomly spawned.
 function rainDrip(s,side,height){
  const tip=s.waterTips?.[side],track=s.tracks[side];
  if(!tip||track.childElementCount>3)return false;
  const drop=document.createElement('span');drop.className='precipRainDrop';
  const size=clamp(tip.size*1.55,3.0,7.5);
  drop.style.left=(tip.x-size*.5).toFixed(2)+'px';
  drop.style.top=(tip.y-size*.5).toFixed(2)+'px';
  drop.style.setProperty('--drop-size',size.toFixed(2)+'px');
  drop.style.setProperty('--drop-fall',Math.min(105,Math.max(28,height-tip.y+28)).toFixed(1)+'px');
  drop.style.setProperty('--drop-drift',random(-3,-.4).toFixed(1)+'px');
  drop.addEventListener('animationend',()=>drop.remove(),{once:true});
  track.appendChild(drop);return true;
 }
 function flowEdges(s,height,dt,state){
  if(motion.matches||dt<=0||height<22)return;
  if(kind==='rain'){
   for(let side=0;side<2;side++){
    const indices=side===0?[0,1,2]:[s.depth.length-1,s.depth.length-2,s.depth.length-3];
    const reservoir=indices.reduce((sum,i)=>sum+s.depth[i],0)/indices.length;
    const flow=advanceWater(s.flow[side],dt,reservoir,Math.min(165,height-5));
    flow.bead=Math.min(1.55,flow.bead+dt*flow.rate*.95);
    if(flow.bead>=flow.nextDrip&&flow.length>18&&rainDrip(s,side,height)){flow.bead=.10;flow.nextDrip=random(.85,1.4)}
    for(let j=0;j<indices.length;j++){
     const i=indices[j],drain=Math.min(s.depth[i],flow.rate*dt*(.40-j*.10));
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
   s.snowEmit[side]-=dt;
   if(s.snowEmit[side]<=0&&s.snowRelease[side]>=1){
    const strong=s.snowRelease[side]>=4, batch=strong?2:1;
    for(let i=0;i<batch&&s.snowRelease[side]>=1;i++){
     if(!snowGrain(s,side,height,strong))break;
     s.snowRelease[side]-=1;state.totalShed++;
    }
    s.snowEmit[side]=strong?.055:.12;
   }
   const natural=snowEdgeFlow(s.depth,side,dt);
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
   if(!motion.matches&&dt>0){
    for(let i=0;i<s.depth.length;i++)s.depth[i]=kind==='rain'?Math.min(3.4,s.depth[i]+dt*(.20+unit(i,8)*.25)):Math.min(5.5+unit(i,6)*2,growSnow(s.depth[i],dt,unit(i,9)));
   }
   const y=r.top-origin.top;
   if(y>=-r.height&&y<h+3&&r.right-origin.left>0&&r.left-origin.left<w)flowEdges(s,r.height,dt,state);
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
  const caps=surfaces(canvas,state,w,h,dt);
  const still=motion.matches;
  if(!still){
   if(state.pending&&now-state.lastShake>=58){shed(state,state.pending,state.sign,now);state.pending=0}
  }
  const count=rain?(still?14:Math.min(112,Math.max(34,Math.round(w*h/5200)))):0;
  while(state.flakes.length<count)state.flakes.push(newFlake(w,h,true));
  if(state.flakes.length>count)state.flakes.length=count;
  ctx.fillStyle=dark?'#f8fcff':'#8caac9';ctx.strokeStyle=dark?'#b9e3ff':'#5f91c1';
  for(let i=0;i<state.flakes.length;i++){
   let f=state.flakes[i];
   if(!still){
    const oldY=f.y;
    f.y+=f.v*dt;
    f.x=wrap(f.x+(rain?f.drift:Math.sin(now*.001+f.phase)*f.drift)*dt+10,w+20)-10;
    // Land on the nearest visible rim crossed by a falling particle.
    let hit=null;
    for(const c of caps)if(f.x>=c.x&&f.x<=c.x+c.width&&oldY<c.y-1&&f.y>=c.y-1&&(!hit||c.y<hit.y))hit=c;
    if(hit){
     const idx=clamp(Math.round((f.x-hit.x)/hit.width*(hit.s.depth.length-1)),0,hit.s.depth.length-1);
     hit.s.depth[idx]=Math.min(rain?3.4:7.5,hit.s.depth[idx]+f.r*(rain?.8:.5));paintCap(hit.s);
     if(rain&&state.burst.length<155){
      for(let j=0;j<2;j++)state.burst.push({x:f.x,y:hit.y+1,vx:random(-36,36),vy:random(-55,-20),g:random(140,225),radius:random(.65,1.2),alpha:.48,life:.45,age:0});
     }
     f=state.flakes[i]=newFlake(w,h);
    }else if(f.y>h+12)f=state.flakes[i]=newFlake(w,h)
   }
   ctx.globalAlpha=dark?f.alpha:f.alpha*.68;
   ctx.beginPath();if(rain){ctx.lineWidth=f.r*1.25;ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+f.drift/f.v*f.length,f.y+f.length);ctx.stroke()}else{ctx.arc(f.x,f.y,f.r,0,tau);ctx.fill()}
  }
  ctx.globalAlpha=1;
  if(!still){
   const survivors=[];
   for(const f of state.burst){
    f.age+=dt;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    if(f.age>=f.life||f.y>h+20||f.x<-20||f.x>w+20)continue;
    ctx.fillStyle=rain?(dark?'#b7defb':'#6596bf'):(dark?'#ffffff':'#9ab5d2');ctx.strokeStyle=ctx.fillStyle;
    ctx.globalAlpha=f.alpha*(1-f.age/f.life*.85);
    ctx.beginPath();if(rain){ctx.lineWidth=f.radius*1.25;ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+f.vx*.028,f.y+f.vy*.028);ctx.stroke()}else{ctx.arc(f.x,f.y,f.radius,0,tau);ctx.fill()}survivors.push(f)
   }
   state.burst=survivors
  }
  ctx.globalAlpha=1;
  canvas.dataset.snowDepth=(caps.length?caps.reduce((a,c)=>a+capAverage(c),0)/caps.length:0).toFixed(2);
  canvas.dataset.snowParticles=String(state.burst.length);
  canvas.dataset.snowReleased=String(state.totalShed);
 }
 function tick(now){
  animation=0;
  if(kind==='none'||document.hidden||motion.matches)return;
  if(now-last>27){
   const dt=clamp(last?(now-last)/1000:0,0,.08);
   draw(page,pageState,now,dt);draw(inside,modalState,now,dt);last=now;
  }
  animation=requestAnimationFrame(tick)
 }
 function resetState(state){state.flakes=[];state.burst=[];state.caps=[];state.pending=0;state.totalShed=0;state.lastShake=0}
 
 function refresh(){
  if(animation){cancelAnimationFrame(animation);animation=0}
  const next=particleMode();
  if(next!==kind){clearCaps();resetState(pageState);resetState(modalState);scrollStates=new WeakMap();kind=next;lastPageScroll=document.scrollingElement?.scrollTop||0}
  const active=kind!=='none'&&!document.hidden;
  page.hidden=!active;inside.hidden=!active||!modal.open;
  // Only free snow belongs to the CSS layer; drops that actually spill from
  // the banks remain in the physics canvas and react to scroll velocity.
  ambientPage.hidden=!active||kind!=='snow';
  ambientModal.hidden=!active||kind!=='snow'||!modal.open;
  if(!active)return;
  updateAmbient(ambientPage);updateAmbient(ambientModal);
  if(motion.matches){pageState.burst=[];modalState.burst=[];pageState.pending=0;modalState.pending=0;document.querySelectorAll(".precipRunoff,.precipRainDrop").forEach(el=>el.remove())}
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
 motion.addEventListener?.('change',refresh);
 new MutationObserver(refresh).observe(modal,{attributes:true,attributeFilter:['open']});
 refresh()
})();
