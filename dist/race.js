'use strict';
// All movement, timers and swept contacts run on the same fixed physics clock.
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)), mix=(a,b,n)=>a+(b-a)*n;
const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
const course=z=>18*Math.sin(z*.016)+10*Math.sin(z*.024+.37)+3*Math.sin(z*.041+1.2);
const LENGTH=2140;
const racers=[
 {name:'Plain Yetti',tag:'PLAIN',color:'#ff688d',stats:[4,4,4,4],speed:30.5,steer:10.9,grip:11,climb:6.6,boost:9,dash:17,duration:.67,
  perk:'All-rounder',desc:'Even speed and handling. A good first flight.'},
 {name:'Tan Yetti',tag:'TAN',color:'#ffc18b',stats:[3,5,4,4],speed:29.65,steer:13.1,grip:16,climb:7.15,boost:9,dash:17,duration:.67,
  perk:'Sharp turns',desc:'Changes lanes fastest and stops drifting sooner. Slightly slower on straights.'},
 {name:'Blue Hard-Hat Yetti',tag:'HARD-HAT',color:'#6bdfff',stats:[4,3,4,4],speed:30.5,steer:10.3,grip:10,climb:6.4,boost:9,dash:17,duration:.67,
  perk:'Impact armor',desc:'Keeps more speed after a collision or red rush. You still lose a heart on impact.'},
 {name:'Gold-Shield Yetti',tag:'GOLD',color:'#ffdc42',stats:[4,3,3,5],speed:30.5,steer:10.1,grip:10,climb:6.35,boost:6,dash:21,duration:.8,
  perk:'Shield surge',desc:'Longest, fastest dash. Break a gold gate for an extra burst and a boost refill.'},
 {name:'Hover Yetti',tag:'HOVER',color:'#39fff5',stats:[4,2,5,3],speed:30.5,steer:10.7,grip:6.6,climb:9.65,boost:11,dash:15,duration:.61,
  perk:'Vertical jets',desc:'Climbs and dives fastest. Release your steering keys early to counter the extra drift.'},
 {name:'Big Yetti',tag:'BIG YETTI',color:'#efa3ff'}
];
const tracks=[
 {name:'Boulevard of Better Judgment',level:'Classic',length:LENGTH,path:course,
 zones:['Neon Mile','Taxi Row','Goose Crossing','Midnight Market','Judgment Sprint'],starts:[0,420,855,1290,1715],
 checks:[510,880,1230,1610,1954],gates:[310,663,1090,1524,1860],attacks:[176,532,915,1262,1652,1970],
 xs:[0,2.7,4.8,1,-3.7,-5,-2,2.5,5.5,2,-1.2,-5,-3,0,4,5.4,1,-3.8,-5.4,-1,1.3,5.3,2,-2.7,-4,0,4.2,2,0],
 ys:[2.55,2.55,3.7,4.4,3,2,3,4.7,4,2,2.6,4.7,5.4,3,1.9,3,5,3.1,2,3.5,5,4,3,2,3.3,5,4,2.4,2.6],
 zs:Array.from({length:29},(_,i)=>46+i*72),items:[1,5,10,13,18,22,26]},
 {name:'Grand Canyon',level:'Advanced',length:2350,
 path:z=>15*Math.sin(z*.025)+8.3*Math.sin(z*.039+.4)+4.2*Math.sin(z*.047+2.6),
 zones:['Sunset Rim','Copper Narrows','Switchback Bend','Eagle Pass','Last Light Sprint'],starts:[0,460,945,1380,1880],
 checks:[340,695,1092,1506,1880,2133],gates:[264,618,1014,1428,1731,2086],attacks:[126,384,742,1135,1532,1915,2180],
 xs:[0,-3.4,-6.1,-1.2,3.5,5.95,1,-3.6,-6.2,-2.4,3,6,3,-2,-5.9,-.9,4.9,6.1,1.1,-4.2,-6.1,-1.9,3.3,6.15,.95,-4.5,-6,-.3,5.2,4.1,.1],
 ys:[2.55,3,4.9,5.9,3.4,1.7,2.6,4.9,3.1,1.7,4,5.9,3.1,2.1,4.5,5.7,3.5,1.55,3.2,5.4,4.3,2,1.65,3.9,5.95,4.8,2.5,1.7,4.3,5.9,3],
 zs:[52,124,199,288,355,421,496,575,651,715,795,876,951,1044,1112,1187,1272,1334,1402,1480,1560,1636,1705,1774,1840,1926,2008,2061,2144,2221,2292],items:[1,5,9,13,16,20,25,28]},
 {name:'Aurora Peaks',level:'Expert',length:2590,
 path:z=>{let b=1-smooth((z-2020)/400);return b*(17*Math.sin(.019*z)+6*Math.sin(.034*z)+3.2*Math.sin(.041*z+.6))},
 zones:['Frostfall Lake','Whispering Pines','Violet Tunnel','Glacier Run','Aurora Sprint'],starts:[0,495,980,1510,2070],
 checks:[315,664,950,1263,1540,1864,2241],gates:[236,576,874,1190,1445,1801,2178,2445],attacks:[103,355,698,987,1292,1574,1900,2260],
 xs:[0,3.2,5.75,.8,-4.3,-5.5,.15,5.4,2.5,-2.8,-5.9,-.7,4.55,5.2,.6,-4,-5.5,-.5,4.9,2,-3.3,-5.85,-.9,4.5,5.8,.6,-4.7,-2.4,3.25,5.8,.6,-5.45,-.5,5,2.9,0],
 ys:[2.55,5,3.35,1.6,3.8,5.95,3.15,1.6,3.6,6,3.5,1.7,4.4,5.85,3.25,1.75,4.45,5.7,3,1.8,4,5.9,3.2,1.65,4,6,3.45,1.95,4.35,5.65,2.85,1.65,4.3,6,3.3,2.45],
 zs:[50,120,193,261,332,402,471,535,605,683,759,835,906,974,1044,1112,1164,1234,1305,1381,1476,1547,1622,1686,1750,1822,1890,1966,2034,2107,2202,2275,2341,2411,2480,2542],items:[1,4,8,12,15,18,22,26,30,33]}
];
const roadHeight=z=>1.05+.46*Math.sin(z*.022)+.24*Math.sin(z*.045);
const turnAt=(track,z)=>clamp(Math.abs(track.path(z+15)+track.path(z-15)-2*track.path(z))/3.15,0,1);
// Read a one-metre curvature table instead of resampling the road for every AI tick.
for(const track of tracks){
 track.bends=Float32Array.from({length:track.length+1},(_,z)=>
  Math.sign(track.path(z+20)+track.path(z-20)-2*track.path(z))*turnAt(track,z))
}


const place=n=>n+['','st','nd','rd','th','th','th','th'][n];
const clock=t=>[Math.floor(t/60),Math.floor(t)%60,Math.floor(t*100)%100].map((n,i)=>(i===1?':':i===2?'.':'')+('0'+n).slice(-2)).join('');
class Race {
 constructor(sound=()=>{},rand=Math.random,map=0,pilot=0) {
  const track=this.track=tracks[map];this.map=map;this.length=track.length;
  this.type=racers[pilot];this.zone=0;this.zoneTime=3.2;
  this.sound=sound;this.time=0;this.post=0;this.done=false;this.order=[];this.rank=this.field=map===2?7:6;
  this.p={id:0,kind:pilot,surge:0,z:0,x:0,y:2.55,v:0,vx:0,vy:0,hearts:3,energy:100,papi:0,dad:0,draft:0,dash:0,cool:0,shake:0,launch:0,slow:0,boost:false,score:0,hits:0,invul:0};
  this.fx=[];this.mines=[];this.eggs=[];this.nextFire=2.9;this.cp=0;this.tt=0;this.jolt=0;this.stain=0;this.msg='';this.beam=0;this.blink=0;
  this.checks=track.checks;this.gates=track.gates.map(z=>({z}));
  this.attacks=track.attacks.slice();this.honks=map===0?[123,800,1420,1900]:[];
  this.jars=track.xs.map((x,i)=>({z:track.zs[i],x,y:track.ys[i]}));
  this.items=track.items.map(i=>({...this.jars[i],z:this.jars[i].z+20}));
  const kinds=[pilot,-1,...[0,1,2,3,4].filter(i=>i!==pilot)];
  // Spread the pack by pace, so one bounce doesn't send a podium run straight to last.
  const lineup=[[1,0,1.45,12,map===0?36.2:34.7],[2,-4,2.3,6,28.6],[3,4.5,3,8,30],[4,-2.3,4.1,14,27.6],[5,2,4.5,17,map===2?31:33.2]];
  if(map===2){lineup.push([6,0,5.9,25,43.7]);kinds.push(5)}
  this.names=kinds.map((k,i)=>!i?'YOU':i===1?'BOB':racers[k].tag);
  this.tones=kinds.map(k=>k<0?'#d086ff':racers[k].color);
  this.rivals=lineup.map(([id,x,y,z,base])=>{
   const kind=kinds[id],cliff=map===1&&id===1;
   if(cliff){x=9.78+.24*Math.sin(z*.061);y=roadHeight(z)+1.32}
   return {id,x,y,z,kind,cliff,base:base+(kind===5?0:cliff?4.65:map*.45),v:0,vx:0,vy:0,spin:0,shake:0,target:0,won:0,
    plan:this.jars.map((j,i)=>{
     let miss=rand()<(id===1?.19:.31),side=rand()>.5?1:-1;
     const offset=map===0?0:map===1?Math.sin(i*.8+id)*.57:Math.cos(id*2+i*.96)*.6;
     return {x:clamp(j.x+offset+(miss?side*(2+rand()*3):(rand()-.5)*2),-6.4,6.4),y:id===1?1.45:clamp(j.y+(rand()-.5)*(miss?5:2),1.4,6),miss};
    })};
  });
  this.bob=this.rivals[0];this.rush=null;this.taunt=.34;this.say=null;
 }
 get jar(){return this.jars.find(j=>j.z>=this.p.z&&!j.hit)}
 get gate(){return this.gates.find(g=>!g.done)}
 get leader(){return this.order[0]||[this.p,...this.rivals].sort((a,b)=>b.z-a.z)[0]}
 tell(msg,t=1.05,color='#69f8ff',note=''){Object.assign(this,{tt:t,msg,color,note})}
 burst(x,y,z,color,n=22){
  for(let i=0;i<n;i++){
   let a=i*6.283/n,v=1.5+Math.random()*8;
   this.fx.push({x,y,z,color,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:Math.random()*30-4,life:.25+Math.random()*.46});
  }
 }
 action(k){
  let p=this.p;
  if(k==='dash'&&p.cool<=0&&p.invul<1.4){p.dash=this.type.duration;p.cool=2.3;p.slow=0;this.sound('dash');this.jolt=.12}
  if(k==='drop'&&p.papi){
   this.mines.push({z:p.z-2,x:p.x,y:p.y,t:12});p.papi--;this.sound('drop');this.tell('PAPI DROPPED',.7,'#ff66bb')
  }
 }
 ai(dt,a){
  if(a.won)return;
  let p=this.p,id=a.id;
  a.spin=Math.max(0,a.spin-dt);a.shake=Math.max(0,a.shake-dt);
  let j=this.jars[a.target],next=a.plan[a.target],dist=j?j.z-a.z:100;
  let tx=next?next.x:0,ty=next?next.y:2;
  let w=clamp((dist-10)/45,0,1);
  tx+=w*1.8*Math.sin(this.time*1.6+id*3);
  for(const b of this.rivals){
   if(b===a||Math.abs(b.z-a.z)>5||Math.abs(b.y-a.y)>1.8)continue;
   if(Math.abs(b.x-a.x)<3.4)tx+=Math.sign(a.x-b.x)*(1.6+w);
  }
  const bend=this.track.bends[Math.floor(a.z)],turn=Math.abs(bend),big=a.kind===5;
  if(this.map)tx+=w*(this.map===1?1.9:.84)*bend;
  let steer=big?4.9:a.kind===1?8.9:7;
  a.vx=mix(a.vx,clamp((tx-a.x)*2.8,-steer,steer),dt*(a.kind===4?4.8:6));
  a.vy=mix(a.vy,clamp((ty-a.y)*2.5,-(a.kind===4?5.8:3.6),a.kind===4?5.8:3.6),dt*6);
  a.x=clamp(a.x+a.vx*dt,-6.5,6.5);a.y=clamp(a.y+a.vy*dt,1.32,6);
  // Max correction is 1.6 km/h. It tapers to zero at the start of the final sprint.
  const pacer=clamp((p.z-a.z)*.009,-.45,.45)*clamp((this.track.starts[4]-Math.max(p.z,a.z))/150,0,1);
  if(big){a.y=Math.max(2.35,a.y);a.x=clamp(a.x,-4,4)}
  const v=a.spin?4:a.base+(big?1-14*turn:this.map?-1.1*turn:0)+(id===1?Math.max(0,9-this.time*1.7):0)+pacer+Math.sin(this.time*.9+id)*1.45+(a.shake?(big?7:9.6):0)+(this.gates.some(g=>g.z-a.z>0&&g.z-a.z<12)?5:0);
  a.v=mix(a.v,v,dt*(a.spin?12:5));a.z+=dt*a.v;
  if(a.cliff){
   a.x=9.78+.24*Math.sin(a.z*.061);a.y=roadHeight(a.z)+1.32;a.vx=1.1*Math.cos(a.z*.061);a.vy=0
  }
  if(j&&j.z<=a.z){
   if(!next.miss&&Math.abs(a.x-j.x)<1.65&&(id===1||Math.abs(a.y-j.y)<1.55))a.shake=.95;
   a.target++
  }
  for(let m of this.mines)if(m.t>0&&!a.spin&&Math.abs(a.z-m.z)<1.6&&Math.abs(m.x-a.x)<2.2&&Math.abs(m.y-a.y)<2.1){
   a.spin=a.kind===2?.86:1.25;m.t=0;this.sound('spin');this.burst(a.x,a.y,a.z,'#ff3581');this.tell(this.names[id]+' SPUN OUT!',1.1,'#ff7bc3','PAPI  +150');p.score+=150
  }
  if(a.z>=this.length){a.won=this.time;this.order.push(a)}
 }
 hazards(dt){
  let p=this.p,b=this.bob,t=this.time;
  // Reserve the entire dodge window. Never cue Bob's egg during a rush or gate approach.
  if(!b.won&&t>=this.nextFire&&!b.spin&&!this.rush&&!p.invul&&!p.slow&&Math.abs(b.z-p.z)<75&&
     (this.attacks.length===0||this.attacks[0]-p.z>100)&&this.length-p.z>100&&
     !this.gates.some(g=>g.z>p.z-45&&g.z<p.z+140)){
   let fromAhead=b.z>p.z,lag=fromAhead?1.05:1.3;
   this.eggs.push({x:b.x,y:b.y+.8,gap:fromAhead?Math.max(4,b.z+1-p.z):12,tx:p.x,ty:p.y,life:lag,max:lag,behind:!fromAhead});
   this.nextFire=t+6.4;this.sound('throw')
  }
  for(let e of this.eggs){
   e.life-=dt;
   if(e.life<=0&&Math.abs(e.tx-p.x)<1.45&&Math.abs(e.ty-p.y)<1.4&&!p.dash&&!p.invul){
    this.stain=.8;this.sound('splat');p.slow=p.kind===2?.46:1.05;this.jolt=.28;this.tell('EGGPLANT SPLAT!',.94,'#ea90ff')
   }
  }
  this.eggs=this.eggs.filter(e=>e.life>0);
  if(this.attacks.length&&p.z>=this.attacks[0]&&!this.rush&&!this.eggs.length){
   let list=this.rivals.filter(a=>a.id!==1&&!a.won&&!a.spin).sort((a,b)=>Math.abs(a.z-p.z-13)-Math.abs(b.z-p.z-13));
   this.attacks.shift();
   if(list.length){this.rush={a:list[0],t:0,x:p.x,y:p.y,s:p.x>0?-1:1};this.sound('rush')}
  }
  if(this.rush){
   let r=this.rush;r.t+=dt;
   if(r.t>=1.47&&!r.passed){
    r.passed=true;
    if(Math.abs(p.x-r.x)<1.65&&Math.abs(p.y-r.y)<1.4&&!p.invul){
     p.hearts--;p.slow=p.kind===2?.48:1;p.dash=p.shake=p.surge=p.launch=0;this.sound('hit');this.jolt=.48;this.blink=.55;
     this.tell('RUSH HIT!',1,'#ff6382','−1 HEART');
     if(!p.hearts){
      Object.assign(p,{x:0,y:2.55,vx:0,vy:0,z:this.cp,hearts:3,v:14,invul:2.5,slow:.42,draft:0,cool:0,energy:Math.max(p.energy,40),lock:false});
      this.sound('respawn');this.tell('CHECKPOINT REACHED',2.4,'#ffec5e','EGO INTACT');this.eggs=[];this.rush=null;
     }
    }else this.tell('CLEAN DODGE',.65,'#abff9c')
   }
   if(r.t>=1.9)this.rush=null
  }
  if(p.z+33>=this.honks[0]){this.sound('honk');this.goose=this.honks.shift();this.gt=t}
 }
 step(dt,k){
  if(this.done){this.post+=dt;return}
  this.time+=dt;let p=this.p,t=this.time;
  let zone=this.zone;
  while(zone<4&&p.z>=this.track.starts[zone+1])zone++;
  while(zone&&p.z<this.track.starts[zone])zone--;
  if(zone!==this.zone){this.zone=zone;this.zoneTime=2.45}
  for(let key of ['zoneTime','tt','blink','jolt','stain','beam'])this[key]=Math.max(0,this[key]-dt);
  for(let key of ['surge','dash','cool','shake','launch','slow','invul'])p[key]=Math.max(0,p[key]-dt);
  for(const m of this.mines)m.t-=dt;this.mines=this.mines.filter(m=>m.t>0);
  for(const f of this.fx){f.x+=dt*f.vx;f.y+=dt*f.vy;f.z+=dt*f.vz;f.life-=dt}
  this.fx=this.fx.filter(f=>f.life>0&&p.z-f.z<7);
  let old=p.z;
  let stats=this.type;
  p.vx=mix(p.vx,k.x*stats.steer,dt*stats.grip);p.vy=mix(p.vy,k.y*stats.climb,dt*(p.kind===4?14:11));
  p.x=clamp(p.x+p.vx*dt,-6.65,6.65);p.y=clamp(p.y+p.vy*dt,1.26,6.4);
  this.rivals.forEach(a=>this.ai(dt,a));
  const behind=this.rivals.find(a=>!a.won&&!a.spin&&a.z>p.z+.1&&a.z<p.z+24&&Math.abs(a.x-p.x)<2.1&&Math.abs(a.y-p.y)<2.12);
  p.draft=behind ? .35 : Math.max(0,p.draft-dt);
  if(behind)p.dad+=dt;
  const use=k.boost&&p.energy>0&&!p.slow&&!p.lock;
  if(use&&!p.boost)this.sound('boost');
  p.boost=use;
  p.energy=clamp(p.energy+(use?-26:behind?15:7)*dt,0,100);
  if(!p.energy)p.lock=true;else if(p.energy>=18||!k.boost)p.lock=false;
  let v=(p.slow?(p.kind===2?24:17):stats.speed)+(use?stats.boost:0)+(p.dash?stats.dash:0)+(p.surge?7:0)+(p.shake?(p.launch?22:12):0)+(behind?1.5:0);
  p.v=mix(p.v,v,dt*(p.dash?11:6));p.z+=p.v*dt;
  for(let g of this.gates)if(!g.done&&p.z>=g.z){
   g.done=true;g.cleared=t;
   if(p.dash>0){
    this.beam=.42;this.sound('gate');this.tell('SHIELD BREAK',.86,'#ffdc38','+200');p.score+=200;
    this.burst(p.x,p.y,p.z+4,'#fff196',42);
    if(p.kind===3){
     p.surge=.72;p.energy=100;p.lock=false;this.sound('launch');
     this.tell('SHIELD SURGE',1.1,'#ffe147','BOOST REFILLED  +200')
    }
   }else{
    p.z=g.z-(p.kind===2?1.75:4);p.v=p.kind===2?-2:-8;p.shake=p.launch=0;p.slow=p.kind===2?.58:1.14;this.jolt=.42;
    this.sound('bounce');this.tell('GATE BOUNCE',1.1,'#ffd253','DASH WITH SHIFT')
   }
  }
  this.hazards(dt);
  for(const j of this.jars)if(!j.hit&&j.z>old&&j.z<=p.z){
   if(Math.abs(j.x-p.x)<1.85&&Math.abs(j.y-p.y)<1.58){
    j.hit=true;p.hits++;p.score+=300;p.energy=Math.min(100,p.energy+17);p.shake=1.1;
    this.sound('shake');this.burst(p.x,p.y,p.z+4,'#5ffbff',34);
    if(p.draft&&!p.slow){
     p.launch=1.32;p.shake=1.32;this.sound('launch');this.tell('LAUNCH AHEAD',1.35,'#ffe560','SHAKES BOOST  +300')
    }else this.tell('SHAKES BOOST',1.1,'#53f8ff','+300')
   }
   else if(this.tt<=0)this.tell('MISSED!',.48,'#ffc1d5')
  }
  for(const i of this.items)if(!i.hit&&i.z>old&&i.z<=p.z&&Math.abs(i.x-p.x)<2.2&&Math.abs(i.y-p.y)<2){
   i.hit=true;p.papi++;this.sound('papi');this.tell('PAPI  +1',.88,'#ff83c0','PRESS E TO DROP')
  }
  for(const z of this.checks)if(z>this.cp&&p.z>=z){this.cp=z;this.sound('check');if(!this.tt)this.tell('CHECKPOINT REACHED',1.08,'#a8ff9c','EGO INTACT')}
  if(this.map===1&&t>=this.taunt&&(!this.say||this.say.a!==this.bob)&&!this.bob.won&&t>2&&!this.lastBob){
   this.say={a:this.bob,end:t+2.8,msg:['Nice wings. I took the scenic route.','Purple is faster. Obviously.','You call that flying?'][Math.floor(t/9)%3]};
   this.lastBob=true;this.taunt=t+7.5
  }else if(t>=this.taunt){
   this.lastBob=false;
   let target=this.rivals.filter(a=>a.id!==1&&!a.won&&a.z>p.z+1&&a.z<p.z+55).sort((a,b)=>a.z-b.z)[0];
   if(target){this.say={a:target,end:t+2.65};this.taunt=t+10.8}
   else if(t<41){
    const flyers=this.rivals.filter(a=>a.id>1&&!a.won);
    if(flyers.length)this.say={a:flyers[Math.floor(t/12)%flyers.length],end:t+2.5};
    this.taunt=t+12.8
   }else this.taunt=t+2
  }
  if(this.say&&t>this.say.end)this.say=null;
  this.rank=1+this.rivals.filter(a=>a.z>p.z).length;
  if(p.z>=this.length){
   p.z=this.length;this.done=true;this.order.push(p);this.rank=this.order.length;this.sound(this.rank===1?'win':'lose')
  }
 }
}
if(typeof module!=='undefined')module.exports={Race,LENGTH,tracks,racers,turnAt,roadHeight,clock};
