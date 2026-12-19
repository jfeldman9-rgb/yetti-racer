'use strict';
// Physics-only analog checks, independent of device rendering and browser events.
// Inputs held for 19 ticks (~158 ms) model thumb corrections, including both
// diagonal limits, steering toward the next jar and random simultaneous presses.
const {Race,clock}=require('../dist/race.js');
const assert=require('node:assert/strict');
let finishes=0, slowest=0, fastest=Infinity;
const clamp=v=>Math.max(-1,Math.min(1,v));
for(let m=0;m<3;m++)for(let i=0;i<5;i++)for(let style=0;style<4;style++){
 let seed=13+style*73+i*9+5*m, rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let r=new Race(()=>{},rand,m,i),p=r.p,k={x:0,y:0,boost:false};
 for(let f=0;f<14400&&!r.done;f++){
  if(f%19===0){
    if(style===0)k={x:-1,y:1,boost:false};
    if(style===1)k={x:1,y:-1,boost:true};
    if(style===2){
      const j=r.jar;
      k={x:j?clamp((j.x-p.x)/2):0,y:j?clamp((j.y-p.y)/1.7):0,boost:f%360>72};
      if(r.gate&&r.gate.z-p.z<22)r.action('dash')
    }
    if(style===3)k={x:rand()*2-1,y:rand()*2-1,boost:rand()<.5};
    if(style===1||style===3)r.action('dash');
    if(f%133===0)r.action('drop');
  }
  r.step(1/120,k);
  assert(p.x>=-6.65&&p.x<=6.65&&p.y>=1.26&&p.y<=6.4&&p.hearts>0&&p.hearts<=3);
  assert(!(r.rush&&r.eggs.length));
 }
 assert(r.done);assert.equal(r.zone,4);finishes++;slowest=Math.max(slowest,r.time);fastest=Math.min(fastest,r.time)
 if(style===2){
   assert.equal(p.hits,r.jars.length);assert.equal(r.rank,1);
   console.log(r.track.name,r.type.name,clock(r.time),p.hits,'jars');
 }
}
console.log('Analog steering / held edge / button stress runs',finishes,'fastest',clock(fastest),'slowest',clock(slowest));
