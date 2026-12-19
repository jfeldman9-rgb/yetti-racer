'use strict';
// node tests/races.cjs [seeds] [path-to-race.js]
const { Race,tracks,racers,turnAt,roadHeight,clock }=require(process.argv[3] || '../dist/race.js');
const assert=require('node:assert/strict');
const n=Number(process.argv[2])||4, dt=1/120;
const neutral={x:0,y:0,boost:false};
function random(seed){ return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296) }
function game(map=0,pilot=0,seed=1){
 const s={},r=new Race(a=>{s[a]=(s[a]||0)+1},random(seed),map,pilot);
 return {r,p:r.p,s,go:(frames=1,keys=neutral)=>{for(let j=0;j<frames;j++)r.step(dt,keys)}};
}
function rules(){
 assert.equal(tracks.length,3);assert.equal(racers.length,6);
 for(let [index,track] of tracks.entries()){
   assert.equal(new Set(track.zones).size,5);
   assert.equal(track.starts[0],0);assert.equal(track.starts.length,5);
   assert.equal(track.xs.length,track.ys.length);assert.equal(track.xs.length,track.zs.length);
   for(let arr of [track.zs,track.starts,track.gates,track.checks,track.attacks]){
     assert(arr.every((z,i)=>z<track.length&&(!i||z>arr[i-1])));
   }
   assert(track.xs.every(x=>Math.abs(x)<=6.65));
   assert(track.ys.every(y=>y>=1.26&&y<=6.4));
   for(let pilot=0;pilot<5;pilot++){
    const {r,p,go}=game(index,pilot);
    assert.equal(p.kind,pilot);assert.equal(r.field,index===2?7:6);
    assert.deepEqual([p,...r.rivals].map(a=>a.kind).sort((a,b)=>a-b),index===2?[-1,0,1,2,3,4,5]:[-1,0,1,2,3,4]);assert.equal(r.bob.id,1);
    assert.equal(r.items.length,track.items.length);assert(r.items.every(a=>a.z<r.length&&Math.abs(a.x)<=6.65&&Number.isFinite(a.y)));
    assert.equal(r.type.stats.length,4);assert.equal(r.track,track);
    assert(r.jars.every(j=>Number.isFinite(j.x+j.y+j.z)));
   }
 }
 let players=Array.from({length:5},(_,i)=>game(0,i));
 for(let a of players)a.go(48,{x:1,y:1,boost:false});
 assert(players.every(a=>a.p.x<=players[1].p.x && a.p.y<=players[4].p.y));
 assert(players[1].p.v<players[0].p.v);assert(players[4].p.x<players[0].p.x);
 players=players.map((_,i)=>game(0,i));
 for(let {p,r,go,s} of players){
  Object.assign(p,{z:r.gate.z-.1,v:30.5,energy:10});
  r.action('dash');go();assert.equal(s.gate,1);assert.equal(p.score,200);assert.equal(p.surge>0,p.kind===3);if(p.kind===3)assert.equal(p.energy,100);
 }
 assert(players.every(a=>a.p.v<=players[3].p.v && a.p.dash<=players[3].p.dash));
 for(let kind of ['gate','rush','egg']){
  players=[0,2].map(i=>game(0,i));
  for(let {p,r,go,s} of players){
   if(kind==='gate'){Object.assign(p,{z:r.gate.z-.1,v:30});go();assert.equal(s.bounce,1)}
   if(kind==='rush'){r.attacks=[0];go(180);assert.equal(s.hit,1);assert.equal(p.hearts,2)}
   if(kind==='egg'){r.nextFire=0;go(160);assert.equal(s.splat,1);assert.equal(p.hearts,3)}
  }
  assert(players[1].p.slow<players[0].p.slow);assert(players[1].p.v>players[0].p.v);
 }
 console.log('PASS roster, 5 zones/map, pickups inside steering bounds, all 5 handling/impact traits');
}
const frameStats=tracks.map(()=>({dx:0,dy:0,dz:0,initial:0,straight:0,bend:0,ns:0,nb:0,minSpeed:Infinity}));
function trial(map,pilot,style,seed){
 const {r,p,s}=game(map,pilot,seed),pace=random(seed+1939),k={...neutral};
 const half=style==='half', rookie=style==='rookie',good=style==='good';
 let skipGate=false,gateZ=0,react=false,rushAt=0;
 let worstReset=0,conflicts=0,eggRush=0,prevReset=0;
 // Seeded controls never set positions or velocities, even during recovery.
 const parity=pace()<.5?0:1;
 // Half targets alternate pickups. If a skipped jar registers anyway, coast until
 // the next target. The rookie only uses boost intermittently and misses many gates.
 // The collector ignores gates and boost. The casual player steers only for jars.
 // Good players react to most rushes. Line runs focus on jars and gates at speed.
 // Skilled runs add evasive manoeuvres and PAPI drops.
 let period=style==='skilled'||style==='line'?12:style==='collector'?16:24;
 let prev=0,ignore=false,zoneMask=0,bobTalk=false,priorZ=r.rivals.map(a=>a.z),priorX=r.rivals.map(a=>a.x),priorY=r.rivals.map(a=>a.y),fs=frameStats[map];
 const guide=(x,y)=>{
  const dx=x-p.x-p.vx/r.type.grip,dy=y-p.y-p.vy/(pilot===4?14:11);
  k.x=Math.abs(dx)>.56?Math.sign(dx):0;k.y=Math.abs(dy)>.39?Math.sign(dy):0;
 };
 let timeInLead=0;
 for(let f=0;f<18000&&!r.done;f++){
  if(style!=='idle'&&!(f%period)){
   let j=r.jar,g=r.gate;
   if(j&&prev!==j.z){
    prev=j.z;
    if(half)ignore=p.hits>=Math.floor((r.jars.indexOf(j)+1+parity)/2);
    else if(rookie)ignore=pace()<.7;
    else if(good)ignore=pace()<.18;
    else ignore=style==='casual'&&pace()<.28;
   }
   if(j&&!ignore)guide(j.x,j.y);else k.x=k.y=0;
   if(style!=='collector'){
    k.boost=!rookie||f%960<260;
    if(g&&g.z!==gateZ){gateZ=g.z;skipGate=rookie?pace()<.58:half&&pace()<.17}
    if(g&&!skipGate&&g.z-p.z<19)r.action('dash');
    if(style==='skilled'&&p.papi&&f%60===0)r.action('drop');
    if(r.rush&&r.rush!==rushAt){rushAt=r.rush;react=style==='skilled'||(good&&pace()<.85)||(half&&pace()<.64)||(rookie&&pace()<.15)}
    if(react&&r.rush&&r.rush.t>.65&&r.rush.t<1.55){
     let h=r.rush;
     if(Math.abs(h.x-p.x)<1.85&&Math.abs(h.y-p.y)<1.58)guide(h.x+(h.x>0?-2.5:2.5),p.y);
    }
   }
  }
  const old=p.z;
  r.step(dt,k);
  if(s.respawn>prevReset){
   prevReset=s.respawn;worstReset=Math.max(worstReset,old-p.z);
   assert.equal(p.z,r.cp);assert.equal(p.hearts,3);assert(p.invul>0);
  }
  if((r.rush&&!r.rush.passed||r.eggs.length)&&r.gate&&r.gate.z-p.z<35)conflicts++;
  if(r.rush&&!r.rush.passed&&r.eggs.length)eggRush++;
  if(r.say?.a===r.bob)bobTalk=true;
  let zones=1<<r.zone;
  zoneMask|=zones;
  if(r.rank===1)timeInLead+=dt;
  if(!Number.isFinite(p.x+p.y+p.z+p.v+p.energy)||r.rank>r.field||r.rank<1||p.hearts<1||p.hearts>3)throw Error('player state');
  for(let i=0;i<r.rivals.length;i++){
   let a=r.rivals[i],dx=Math.abs(a.x-priorX[i]),dy=Math.abs(a.y-priorY[i]),dz=a.z-priorZ[i];
   if(!Number.isFinite(dx+dy+dz+a.v))throw Error('AI numeric');
   if(!a.won&&!(dz>0))throw Error('AI stalled');
   if(a.cliff){if(Math.abs(a.x-9.78)>.32||Math.abs(a.y-roadHeight(a.z)-1.32)>.04)throw Error('Bob off road')}
   else if(Math.abs(a.x)>6.501||a.y<1.3||a.y>6.01)throw Error('AI left flight corridor');
   if(f===0)fs.initial=Math.max(fs.initial,dx,dy);
   else{
    fs.dx=Math.max(fs.dx,dx);fs.dy=Math.max(fs.dy,dy);fs.dz=Math.max(fs.dz,dz);
    if(dx>.105||dy>.074||dz>.65)throw Error('AI discontinuity');
   }
   if(f>120&&!a.won&&!a.spin)fs.minSpeed=Math.min(fs.minSpeed,a.v);
   if(a.kind===5&&f>120&&!a.won&&!a.spin){
    let turn=turnAt(r.track,a.z);
    if(turn<.12){fs.straight+=a.v;fs.ns++}
    if(turn>.74){fs.bend+=a.v;fs.nb++}
   }
   priorZ[i]=a.z;priorX[i]=a.x;priorY[i]=a.y;
  }
 }
 assert(r.done);assert.equal(r.rank,r.order.length);assert.equal(p.z,r.length);assert.equal(zoneMask,31);assert.equal(r.zone,4);
 assert.equal(p.score,p.hits*300+(s.spin||0)*150+(s.gate||0)*200);
 assert.equal(p.hits,r.jars.filter(j=>j.hit).length);
 assert.equal((s.gate||0)+(s.bounce||0),r.gates.length);
 if(map===1)assert(bobTalk);
 if(style==='idle')assert(r.rivals.every(a=>a.won));
 assert.equal(conflicts+eggRush,0,'Simultaneous hazard prompts');
 assert(worstReset<145,'Unreasonable respawn rewind');
 const frozen=r.time;r.step(dt,neutral);assert.equal(r.time,frozen);assert(r.post>0);
 return {pilot,style,seed,time:r.time,rank:r.rank,mid:r.rank===2||r.rank===3,worstReset,
   delay:r.rank===1?0:r.time-r.order[0].won,win:r.rank===1,bob:r.leader.id===1,big:r.leader.kind===5,
   hits:p.hits,misses:r.jars.filter(j=>!j.hit).map(j=>j.z),jars:r.jars.filter(j=>j.hit).map(j=>j.z),gates:s.gate||0,
   damage:s.hit||0,spin:s.spin||0,launch:s.launch||0,respawn:s.respawn||0,timeInLead};
}
function run(){
 rules(); let count=0;
 for(let m=0;m<3;m++){
  console.log(tracks[m].name+'  time avg s, win %, jars avg, gates avg, hearts lost avg');
  const summary={};
  for(let p=0;p<5;p++){
   const bag=new Set(),styles=['idle','rookie','half','collector','casual','good','line','skilled'];
   for(let style of styles){
    let rounds=style==='idle'?1:n,arr=[];
    for(let i=0;i<rounds;i++){
     const result=trial(m,p,style,193*(i+1)+13);count++;arr.push(result);
     result.jars.forEach(z=>bag.add(z));
    }
    (summary[style]||=[]).push(...arr);
    if(style==='line'&&!arr.some(a=>a.hits===tracks[m].zs.length&&a.gates===tracks[m].gates.length))throw Error('Incomplete racing line '+m+' '+p);
    if(style==='skilled'&&!arr.some(a=>a.win))throw Error('Unbeatable '+m+' '+p);
    if(style==='half')console.log('Half',racers[p].tag,'ranks',arr.map(a=>a.rank).join(''));
    if(style==='skilled')console.log(racers[p].tag,arr.filter(a=>a.win).length+'/'+rounds,'wins. Best time',clock(Math.min(...arr.map(a=>a.time))),'max jars in single race',Math.max(...arr.map(a=>a.hits)));
   }
   const unseen=tracks[m].zs.filter(z=>!bag.has(z));
   if(unseen.length)throw Error('Not proven reachable '+m+' '+p+' '+unseen.join(','));
  }
  for(let [style,arr] of Object.entries(summary)){
   const avg=(k,scale=1)=>+(arr.reduce((x,y)=>x+y[k]*scale,0)/arr.length).toFixed(2);
   console.log(style,avg('time'),avg('win',100),avg('hits'),avg('gates'),avg('damage'),'avg rank',avg('rank'),'2-3%',avg('mid',100),'delay',avg('delay'),'worst reset',Math.max(...arr.map(a=>a.worstReset)).toFixed(1));
  }
  const ranks=summary.half.map(a=>a.rank).sort((a,b)=>a-b);
  const median=ranks[Math.floor(ranks.length/2)];
  assert(median===2||median===3,'Half-jar median outside target');
  const fastest=Object.values(summary).flat().reduce((a,b)=>a.time<b.time?a:b);
  console.log('Fastest',clock(fastest.time),racers[fastest.pilot].name,fastest.style,fastest.hits,'jars',fastest.gates,'gates','seed',fastest.seed);
  console.log('Half-jar median',median,'Second or third with half',summary.half.filter(a=>a.mid).length,'/',summary.half.length,
    'Good wins',summary.good.filter(a=>a.win).length,'/',summary.good.length,'Skilled wins',summary.skilled.filter(a=>a.win).length,'/',summary.skilled.length);
  console.log('Longest rookie finish',clock(Math.max(...summary.rookie.map(a=>a.time))),
    'Last-place half-jar runs',summary.half.filter(a=>a.rank===(m===2?7:6)).length);
  console.log('Maximum movement/frame (initial, lateral, vertical, longitudinal)',...['initial','dx','dy','dz'].map(k=>frameStats[m][k].toFixed(4)));
 }
 const fs=frameStats[2];assert(fs.straight/fs.ns>fs.bend/fs.nb);
 console.log('Big Yetti m/s straight', (fs.straight/fs.ns).toFixed(2), 'tight curves',(fs.bend/fs.nb).toFixed(2));
 console.log('PASS',count,'races, all 15 pairings, all jar locations, every AI advances and reaches finish on idle trials.');
}
run();
