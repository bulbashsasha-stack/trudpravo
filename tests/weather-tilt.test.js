'use strict';
const assert=require('node:assert/strict');
const S=require('../snow.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
for(const [beta,gamma,angle,x,y] of [[0,0,0,0,0],[90,0,0,0,1],[0,90,0,1,0],[0,-90,0,-1,0],[90,0,90,1,0],[0,90,90,0,-1]]){let g=S.gravityFromOrientation(beta,gamma,angle);near(g.x,x);near(g.y,y)}
assert.equal(S.gravityFromOrientation(null,0),null);
let g=S.gravityFromAcceleration({x:0,y:0,z:9.81});near(g.x,0);near(g.y,0);
g=S.gravityFromAcceleration({x:-9.81,y:0,z:0});near(g.x,1);near(g.y,0);
assert.equal(S.gravityFromAcceleration({x:0,y:0,z:0}),null);
for(const rain of [true,false]){
 const initial=Array.from({length:12},(_,i)=>rain?1+i*.12:1+i*.35),left=[...initial],right=initial.slice().reverse();
 const sum=a=>a.reduce((s,n)=>s+n,0);
 for(let i=0;i<100;i++){const mass=sum(left),l=S.driftBank(left,{x:-.8,y:.6},.04,rain),r=S.driftBank(right,{x:.8,y:.6},.04,rain);near(mass,sum(left)+sum(l));near(l[0],r[1]);for(let j=0;j<left.length;j++){near(left[j],right[right.length-1-j]);assert.ok(left[j]>=0&&left[j]<=(rain?3.4:7.5))}}
 const before=sum(left);assert.ok(sum(S.driftBank(left,{x:0,y:-1},.08,rain))>0);assert.ok(sum(left)<before);
}
for(let a=0;a<=Math.PI/2;a+=.02){const p=S.shoulderPoint(20,a,5,1.5);assert.ok(Math.hypot(p.x-20,p.y-20)>20)}
assert.ok(S.shoulderPoint(20,Math.PI/2,4,1).x<0);
let grain={radius:20,theta:.12,depth:5,size:3,speed:30,x:0,y:0,vx:0,vy:0,terminal:90,detached:false};
for(let i=0;i<90;i++){S.advanceGrain(grain,{x:0,y:1},.033);assert.ok(Number.isFinite(grain.x)&&Number.isFinite(grain.y));if(!grain.detached)assert.ok(Math.hypot(grain.x-20,grain.y-20)>20)}
assert.ok(grain.detached);
let p={x:0,y:0,vx:0,vy:0};for(let i=0;i<400;i++){S.moveParticle(p,{x:1,y:0},.04,100);assert.ok(Math.hypot(p.vx,p.vy)<=110)}assert.ok(p.vx>99);
for(let i=0;i<50;i++)S.moveParticle(p,{x:-1,y:0},.04,100);assert.ok(p.vx<-90);
console.log('weather tilt: vectors, bounds, transport conservation/mirroring, exterior grains, drag and reversal passed');
const sum=a=>a.reduce((s,n)=>s+n,0);
for(const [w,h,dw,dh,coarse,ios,safe,round] of [[390,844,390,844,true,true,34,true],[375,667,375,667,true,true,0,false],[844,390,390,844,true,true,21,true],[1280,720,1280,720,false,false,0,false],[412,915,412,915,true,false,0,true]]){
 const r=S.screenRadius(w,h,dw,dh,coarse,ios,safe);assert.equal(r>0,round);assert.ok(r<=Math.min(w,h)*.24);
 near(S.floorY(w/2,w,h,r),h);near(S.floorY(0,w,h,r),h-r);near(S.floorY(w,w,h,r),h-r);
 if(r)for(let t=0;t<=Math.PI/2;t+=.01){const p=S.rimPoint(0,h-r+r*t,w,h,r);near(Math.hypot(p.x-r,p.y-(h-r)),r);near(p.y,S.floorY(p.x,w,h,r));const q=S.rimPoint(1,h-r+r*t,w,h,r);near(p.x+q.x,w);near(p.y,q.y)}
}
for(const rain of [true,false]){
 const w=390,h=844,r=43.7;let p={x:1,y:h-r-20,vy:40,r:1};S.attachRim(p,0,w,h,r);
 let done=false;for(let i=0;i<900;i++){const result=S.slideRim(p,w,h,r,{x:0,y:1},.033,rain);assert.ok(p.y<=S.floorY(p.x,w,h,r));if(result==='floor'){done=true;break}}
 assert.ok(done,'grain reaches bottom from left rounded corner');
 const left=Array(48).fill(0),right=Array(48).fill(0);
 S.depositFloor(left,w/2,w,6,r,rain);for(let i=0;i<48;i++)right[i]=left[47-i];
 const mass=sum(left);
 // Smallest practical incline: two degrees in the screen plane.
 const g={x:Math.sin(2*Math.PI/180),y:Math.cos(2*Math.PI/180)};
 const center=a=>a.reduce((s,v,i)=>s+i*v,0)/sum(a);
 const initial=center(left);
 for(let i=0;i<150;i++){S.stepFloor(left,g,.033,rain);S.stepFloor(right,{x:-g.x,y:g.y},.033,rain);assert.ok(left.every(x=>Number.isFinite(x)&&x>=0&&x<=13))}
 assert.ok(center(left)>initial+.15,'small tilt must visibly shift pool');assert.ok(center(right)<47-initial-.15);
 assert.ok(sum(left)<mass&&sum(left)>0,'drains/melts gradually');
 for(let i=0;i<150;i++)S.stepFloor(left,{x:-g.x,y:g.y},.033,rain);
 assert.ok(center(left)<initial+.12,'reversing tilt reverses transport');
 const bank=[2,2,2,2,2,2];let escaped=0;
 for(let i=0;i<180;i++)escaped+=S.driftBank(bank,g,.033,rain)[1];
 assert.ok(escaped>0.1,'even small tilt releases material from ledges');
 for(let i=0;i<1200;i++)S.stepFloor(left,{x:0,y:1},.033,rain);
 assert.ok(sum(left)<.04,'old accumulation drains away');
}
console.log('Rounded screens, corner sliding, two-degree slope, reversal and melt/drain passed');
for(const rain of [true,false]){
 const d=Array(48).fill(0);d[0]=6;let old=d.reduce((s,v,i)=>s+i*v,0)/sum(d);
 for(let i=0;i<70;i++)S.stepFloor(d,{x:0,y:1},.033,rain,390,44);
 assert.ok(d.reduce((s,v,i)=>s+i*v,0)/sum(d)>old+.5,'corner material descends toward flat floor');
}
assert.ok(S.edgeSupply({x:0,y:1},0)>.5&&S.edgeSupply({x:0,y:1},1)>.5);
assert.ok(S.edgeSupply({x:.03,y:.99},1)>S.edgeSupply({x:.03,y:.99},0));
assert.ok(S.edgeSupply({x:-.03,y:.99},0)>S.edgeSupply({x:-.03,y:.99},1));
assert.equal(S.edgeSupply({x:.5,y:-.5},1),0);
for(const side of [0,1]){
 const w=390,h=664,r=43.7,p={x:side?w-5:5,y:h-r-36,vy:62,r:3.2,edgeGuide:true};
 S.attachRim(p,side,w,h,r);let curved=false,done=false;
 for(let i=0;i<500;i++){const result=S.slideRim(p,w,h,r,{x:0,y:1},.033,false);
  assert.ok(p.x>=5&&p.x<=w-5&&p.y<=S.floorY(p.x,w,h,r)-5);
  if(p.path>=h-r&&p.path<S.rimLength(h,r)){curved=true;assert.ok(side?p.x<w-5:p.x>5)}
  if(result==='floor'){done=true;break}
 }
 assert.ok(curved&&done);
}
console.log('Visible inset on both screen edges, curve traversal and slope-dependent supply passed');
