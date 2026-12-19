'use strict';
// Project the renderer's actual chase lens, finish pan and cage geometry, without
// allocating textures or depending on a browser. Run with node tests/camera.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),src=file=>fs.readFileSync(__dirname+'/../dist/'+file+'.js','utf8');
const world=src('world'),rw=src('realms'),sim=src('race');
const camera=world.split('render(r,t,count){').at(-1).split('this.n=0;')[0];
const test=new Function(sim.slice(0,sim.indexOf('if(typeof module'))+'\n'+rw+'\n'+
 `class Boulevard{${world.split('class Boulevard{').at(-1)}
 const evaluate=function(r,t,count){${camera}};
 return {tracks, evaluate, bankWidth, mix, inTunnel, Boulevard};`);
const {tracks,evaluate,bankWidth,mix,inTunnel,Boulevard}=test();
const ratios=[9/21,9/19.5,9/16,3/4,1,4/3,16/9,19.5/9,21/9,32/9];
let total=0,frames=0;
function checkCage(view,race,ratio){
 // The results panel fills the left 51% on desktop and the bottom 56% on phones.
 const portrait=ratio<=1;
 const [left,top,right,bottom]=portrait?[.01,.09,.99,.44]:[.51,.05,1,.95];
 let cards=0;
 const corner=(x,y,z)=>{
  const q=Boulevard.prototype.project.call(view,x,y,z);
  assert(q.x>=left&&q.x<=right&&q.y>=top&&q.y<=bottom,
   'Cage outside visible area '+JSON.stringify({map:race.map,ratio,x,y,z,screen:q}));
 };
 const recorder={
  card(key,x,y,z,w,h){
   if(key==='glow'||(key==='white'&&h<.2&&w<.1))return; // halo and confetti
   for(const sx of [-1,1])for(const sy of [-1,1])corner(x+sx*w*.5,y+sy*h*.5,z);
   cards++
  },
  line(x,y,xx,yy,z){corner(x,y,z);corner(xx,yy,z)},
  flat(key,x,y,z,w,d){
   if(key!=='glow')for(const sx of [-1,1])for(const sz of [-1,1])corner(x+sx*w*.5,y,z+sz*d*.5)
  }
 };
 Boulevard.prototype.cage.call(recorder,race);
 assert(cards>15,'Expected the cage, Claudia and the finish banner');
 frames++;
}
for(let m=0;m<3;m++){
 const track=tracks[m],p={x:0,y:2.55,z:0,v:40,vx:0,vy:0,dash:0},r={map:m,track,p,done:false,post:0,length:track.length,jolt:0};
 const ctx={canvas:{width:1920,height:1080},phase:0,gl:{},path:track.path,map:m};
 let count=0;
 const worst={race:[Infinity],finish:[Infinity],start:[Infinity]};
 function sample(mode='race',t=1){
  evaluate.call(ctx,r,t,mode==='start'?3:0);
  const {back,x,y,slope,origin,z,f,aspect,bank}=ctx;
  for(let clip of [0,.2]){
   const q=z-back+clip;
   const k=m?5:12,a=Math.floor(q/k)*k,b=a+k,ratio=(q-a)/k;
   const halfX=(Math.abs(Math.cos(bank))/aspect+Math.abs(Math.sin(bank)))*clip/(2*f);
   const halfY=(Math.abs(Math.sin(bank))/aspect+Math.abs(Math.cos(bank)))*clip/(2*f);
   for(let side of [-1,1]){
    const edge=v=>{
     let width=m===0?10.86:bankWidth(m,v,side);
     if(m===2&&inTunnel(q)){
      const R=10.48,dy=Math.max(0,y+halfY-2.75);
      width=Math.min(width,Math.sqrt(Math.max(0,R*R-dy*dy)));
     }
     return track.path(v)+width*side
    };
    const boundary=mix(edge(a),edge(b),ratio);
    const cx=x+origin+(q-z)*slope;
    const dist=side*(boundary-cx)-halfX;
    if(!Number.isFinite(dist))throw Error('Non-finite camera projection');
    if(dist<worst[mode][0])worst[mode]=[dist,mode,z,q,x,y,ctx.canvas.width/ctx.canvas.height,side];
   }
  }
  count++;
 }
 for(let ar of ratios){
  ctx.canvas.width=ar*1080;
  Object.assign(p,{x:0,y:2.55,z:0,v:0,vx:0,vy:0,dash:0});
  r.jolt=0;sample('start',0);
  // Cover both lane edges at both altitude limits. Hold maximum boost FOV and
  // push the hit shake and steering lag toward the closest wall.
  ctx.zoom=1;p.dash=.5;
  for(let z=0;z<=track.length;z+=.5){
   for(let sign of [1,-1])for(let climb of [1,-1]){
    Object.assign(p,{x:6.65*sign,vx:-13.1*sign,y:climb>0?6.4:1.26,vy:-9.65*climb,z,v:85});
    r.jolt=.48;ctx.last=0;sample('race',(sign>0?Math.PI*.5:Math.PI*1.5)/99)
   }
  }
 }
 r.jolt=0;r.done=true;p.z=track.length;
 for(let ar of ratios){
  ctx.canvas.width=ar*1080;
  for(let post=0;post<=2;post+=.005){
   r.post=post;sample('finish');
  }
  for(const rank of [1,2])checkCage(ctx,{...r,rank},ar);
 }
 console.log(m,track.name,count,'camera samples:');
 for(let row of Object.values(worst))assert(row[0]>0,'Lens crossed wall '+m+' '+row);
 for(let [mode,row] of Object.entries(worst))console.log(mode,row[0].toFixed(3),'m minimum at station',row[2].toFixed(1),'m, aspect',row[6].toFixed(2));
 total+=count;
}
console.log('PASS',total,'camera samples,',frames,'open and closed cage layouts across',ratios.length,'aspect ratios.');
