'use strict';
// Feed only held directions and button presses. Low refresh and occasional
// 100ms stalls must not skip collisions or prevent the player from finishing.
const assert=require('node:assert/strict');
const {Race,clock,tracks}=require('../dist/race.js');
const source=require('node:fs').readFileSync(__dirname+'/../dist/flight.js','utf8');
const range=new Function('return function dashRange'+source.split('function dashRange')[1].split('function callouts')[0])();
let wins=0,finishes=0,bounces=0,gates=0;
for(const [map,track] of tracks.entries()){
 let best=Infinity,record='';
 for(let pilot=0;pilot<5;pilot++)for(const hz of [20,30,60,120])for(let sample=0;sample<4;sample++){
  let seed=815+pilot+sample*999;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let r=new Race(n=>{if(n==='gate')gates++;if(n==='bounce')bounces++},random,map,pilot),p=r.p;
  let accum=0,next=0,k={boost:true},past=0;
  for(let frame=1;!r.done&&frame<=hz*120;frame++){
   if(r.time>=next){
    next=r.time+.075;
    let j=r.jar;
    if(j){
     const dx=j.x-p.x-p.vx/r.type.grip,dy=j.y-p.y-p.vy*.09;
     k.x=Math.abs(dx)>.61?Math.sign(dx):0;
     k.y=Math.abs(dy)>.36?Math.sign(dy):0
    }
    if(r.rush&&r.rush.t>.66&&r.rush.t<1.52&&Math.abs(r.rush.x-p.x)<1.78&&Math.abs(r.rush.y-p.y)<1.55)k.y=r.rush.y>3.7?-1:1;
    if(p.papi)r.action('drop')
   }
   if(r.gate&&r.gate.z-p.z<range(r.type,p.v)-4)r.action('dash');
   accum+=1/hz+(sample%2&&frame%117===0?.1:0);
   while(accum>=1/120){r.step(1/120,k);accum-=1/120}
   assert(r.time>=past&&Number.isFinite(p.z)&&p.hearts>0);past=r.time
  }
  assert(r.done&&r.zone===4&&r.gates.every(g=>g.done));
  finishes++;wins+=Number(r.rank===1);
  if(r.time<best){best=r.time;record=[r.type.name,clock(r.time),p.hits+'/'+track.zs.length,hz+'Hz','sample',sample].join(' ')}
 }
 console.log(track.name,record)
}
console.log({finishes,wins,gates,bounces});
assert.equal(finishes,240);assert.equal(bounces,0)
