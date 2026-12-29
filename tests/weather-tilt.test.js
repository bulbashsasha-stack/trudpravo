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
