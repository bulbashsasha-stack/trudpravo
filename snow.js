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
  const top=i=>B-(.50+clamp(depths[i],0,3.4)*.89);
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
   const thickness=clamp(.65+f.rate*1.7,.65,4.0);
   const wobble=.45*Math.sin(f.phase*1.6);
   const P=(u,y)=>pt(x(u),y);
   const t=top(i?n:0);
   // Both ribbon edges share the puddle contour, rounding into a tapered meniscus.
   const outer=' C '+P(inset*.42,t)+' '+P(1.2,B+bend*.36)+' '+P(1.2,B+bend)
      +' C '+P(1.1,B+bend+(len-bend)*.25)+' '+P(1.7+wobble,bottom-4)+' '+P(1.6+wobble,bottom);
   const inner=' C '+P(1.7+wobble,bottom-5)+' '+P(1.2+thickness,B+bend+(len-bend)*.28)+' '+P(1.2+thickness,B+bend)
      +' C '+P(1.2+thickness,B+bend*.34)+' '+P(inset*.64,B)+' '+P(inset+2.6,B);
   const innerDown=' C '+P(inset*.64,B)+' '+P(1.2+thickness,B+bend*.34)+' '+P(1.2+thickness,B+bend)
      +' C '+P(1.2+thickness,B+bend+(len-bend)*.28)+' '+P(1.7+wobble,bottom-5)+' '+P(1.6+wobble,bottom);
   const outerUp=' C '+P(1.7+wobble,bottom-4)+' '+P(1.1,B+bend+(len-bend)*.25)+' '+P(1.2,B+bend)
      +' C '+P(1.2,B+bend*.36)+' '+P(inset*.42,t)+' '+P(inset,t);
   const shine=' M '+P(inset,t+.35)+' C '+P(inset*.49,t+.35)+' '+P(2.0,B+bend*.35)+' '+P(2.0,B+bend)+' Q '+P(2.0,B+bend+(len-bend)*.26)+' '+P(2.0+wobble,B+len*.85);
   return {outer,inner,innerDown,outerUp,shine,bottom};
  }
  const left=side(0),right=side(1);
  bank+=right.outer+right.inner+' L '+pt(inset+2.6,B)+left.innerDown+left.outerUp+' Z';
  glint+=left.shine+right.shine;
  return {bank,glint,extent:Math.max(left.bottom,right.bottom)};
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
 return {clamp,velocity,shedFraction,removeSnow,growSnow,drainEdge,advanceWater,waterOutline,softenSnowShake};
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
 const {clamp,velocity,shedFraction,removeSnow,growSnow,drainEdge,advanceWater,waterOutline,softenSnowShake}=SnowPhysics;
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
   cap.innerHTML='<svg viewBox="0 0 1000 12" preserveAspectRatio="none" focusable="false"><path class="precipBank"/><path class="precipGlint"/></svg>';
   if(getComputedStyle(el).position==='static')el.classList.add('precipCapHost');
   el.classList.add('precipCapActive');
   el.appendChild(cap);s.node=cap;s.bank=cap.querySelector('.precipBank');s.glint=cap.querySelector('.precipGlint');s.lastPaint=0;s.svg=cap.querySelector('svg');
   if(kind==='rain'){
    const id='rainWater'+(++waterId);
    s.svg.insertAdjacentHTML('afterbegin','<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop class="waterSurface" offset="0"/><stop class="waterBody" offset=".11"/><stop class="waterBody" offset=".55"/><stop class="waterTail" offset="1"/></linearGradient></defs>');
    s.bank.style.fill='url(#'+id+')';
    s.flow=[0,1].map(()=>({rate:.07,length:14,surge:0,phase:random(0,tau)}));
    s.radius=parseFloat(getComputedStyle(el).borderTopLeftRadius)||6;
   }
   const edges=document.createElement('span');edges.className='precipEdges';edges.setAttribute('aria-hidden','true');
   edges.innerHTML='<span class="precipEdge precipEdgeLeft"></span><span class="precipEdge precipEdgeRight"></span>';
   el.appendChild(edges);s.edges=edges;s.tracks=[...edges.children];s.edgeWait=[random(.35,1.2),random(.7,1.6)];s.snowShake=0;s.snowRelease=[0,0];s.snowEmit=[0,0];s.moundPhase=random(0,tau);

  }
  s.node.dataset.kind=kind;s.edges.dataset.kind=kind;s.edges.hidden=kind==='rain';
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
   s.bank.setAttribute('d',geo.bank);s.glint.setAttribute('d',geo.glint);
   return;
  }
  const n=d.length-1,dx=1000/n;
  // The baseline is the physical top rim (y=12). Depth extends *above* it.
  const baseline=16;
  s.svg.setAttribute('viewBox','0 0 1000 16');
  const top=i=>baseline-(i===0||i===n?.35:Math.min(max,d[i])*(1.12+.20*Math.sin(i*.48+s.moundPhase)+.08*Math.sin(i*1.35+s.moundPhase))+.72);
  let bank='M 0 '+baseline+' L 0 '+top(0),glint='M 0 '+top(0);
  for(let i=0;i<n;i++){
   const h=top(i),next=top(i+1),x=i*dx;
   const mid=(h+next)*.5;
   bank+=' Q '+(x+dx*.38)+' '+h+' '+(x+dx*.5)+' '+mid+' Q '+(x+dx*.77)+' '+next+' '+(x+dx)+' '+next;
   glint+=' Q '+(x+dx*.38)+' '+(h+.28)+' '+(x+dx*.5)+' '+(mid+.28)+' Q '+(x+dx*.77)+' '+(next+.28)+' '+(x+dx)+' '+(next+.28);
  }
  bank+=' L 1000 '+baseline+' L 0 '+baseline+' Z';
  s.bank.setAttribute('d',bank);s.glint.setAttribute('d',glint);
 }
 // The upper snowbank and its sliding grains stay attached to the window
 // as they roll around its corners; the ordinary falling snow is independent.
 function snowGrain(s,side,height,strong){
  const track=s.tracks[side];if(track.childElementCount>=24)return false;
  const drop=document.createElement('span');drop.className='precipRunoff';
  const length=Math.min(height+22,random(strong?48:32,strong?138:95));
  drop.style.setProperty('--run-y',length.toFixed(1)+'px');drop.style.setProperty('--run-mid',(length*.65).toFixed(1)+'px');
  drop.style.setProperty('--run-corner',Math.min(15,length*.29).toFixed(1)+'px');
  drop.style.setProperty('--run-time',random(strong?1.18:1.55,strong?2.15:2.55).toFixed(2)+'s');
  drop.style.setProperty('--run-start',random(9,17).toFixed(1)+'px');
  drop.style.setProperty('--run-opacity',random(.60,.91).toFixed(2));
  drop.style.setProperty('--run-size',random(2,4.8).toFixed(2)+'px');
  const out=random(-8,-2);drop.style.setProperty('--run-out',out.toFixed(1)+'px');drop.style.setProperty('--run-out-mid',(out*.4).toFixed(1)+'px');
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
   s.edgeWait[side]-=dt;
   if(s.edgeWait[side]>0)continue;
   s.edgeWait[side]=random(1.25,2.7);
   if(s.tracks[side].childElementCount>=4)continue;
   if(drainEdge(s.depth,side,false))snowGrain(s,side,height,false);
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
   if(!motion.matches&&dt>0){
    for(let i=0;i<s.depth.length;i++)s.depth[i]=kind==='rain'?Math.min(3.4,s.depth[i]+dt*(.20+unit(i,8)*.25)):growSnow(s.depth[i],dt,unit(i,9));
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
  if(motion.matches){pageState.burst=[];modalState.burst=[];pageState.pending=0;modalState.pending=0;document.querySelectorAll(".precipRunoff").forEach(el=>el.remove())}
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
