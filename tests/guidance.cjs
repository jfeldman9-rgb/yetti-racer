'use strict';
const assert=require('node:assert/strict');
const {Race,tracks,racers}=require('../dist/race.js');
const code=s=>require('node:fs').readFileSync(__dirname+'/../dist/'+s+'.js','utf8');
const dashRange=new Function('return function dashRange'+code('flight').split('function dashRange')[1].split('function callouts')[0])();
const projectile=new Function('p','e',code('world').split('for(let e of r.eggs){')[1].split('let x=mix(e.x')[0]+'return z');
const dt=1/120;
let crosses=0,shots=0,frames=0;
for(const [map,track] of tracks.entries())for(let pilot=0;pilot<5;pilot++){
 const t=racers[pilot];
 for(let speed=15;speed<=87;speed+=3){
  const r=new Race(()=>{},()=>.5,map,pilot),g=r.gate;
  const events=[];
  r.sound=e=>events.push(e);
  const distance=dashRange(t,speed);
  Object.assign(r.p,{z:g.z-distance,v:speed});
  r.attacks=[];r.nextFire=99;
  r.action('dash');
  for(let frame=0;frame<120&&!g.done;frame++)r.step(dt,{x:0,y:0,boost:false});
  assert(events.includes('gate')&&!events.includes('bounce'),[map,pilot,speed,distance]);
  crosses++;
 }
 let seed=154+map*13+pilot;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<12;i++){
  const r=new Race(()=>{},random,map,pilot),p=r.p,k={x:0,y:0,boost:true};
  let gap=null,egg=null;
  for(let f=0;!r.done&&f<15500;f++){
   if(!(f%27)){
    const j=r.jar;
    k.boost=i%3!==0;
    if(j){
     k.x=Math.abs(p.x-j.x)<.7||random()<.28?0:Math.sign(j.x-p.x);
     k.y=Math.abs(p.y-j.y)<.4||random()<.29?0:Math.sign(j.y-p.y)
    }
    if(r.gate&&r.gate.z-p.z<=dashRange(t,p.v)&&i%4!==0)r.action('dash')
   }
   r.step(dt,k);
   const e=r.eggs[0];
   if(!e)continue;
   if(e!==egg){shots++;egg=e;gap=Infinity}
   const dz=projectile(p,e)-p.z;
   assert(dz>=-1e-8&&dz<=gap+1e-8,'Early crossover or reverse flight');
   gap=dz;frames++
  }
  assert(r.done);
 }
}
console.log('PASS',crosses,'dash prompt boundaries with no residual boost,',shots,'eggplant shots over',frames,'frames in 180 complete races.');
