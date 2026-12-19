const {Race,LENGTH}=require('../dist/race.js'),assert=require('assert/strict')
const dt=1/120
function make(){let s=[],r=new Race(n=>s.push(n),()=>.5);return {s,r,p:r.p,step:(n=1,k={x:0,y:0,boost:false})=>{for(let i=0;i<n;i++)r.step(dt,k)}}}
{
 let {s,r,p,step}=make()
 step(120)
 assert(p.dad>0)
 for(let i=0;i<300;i++){step();if(p.hits)break}
 assert.equal(p.hits,1);assert.equal(p.score,300);assert(p.launch>0);assert(s.includes('launch'));assert(s.includes('shake'))
 assert(r.say)
 console.log('slipstream, launch, shake +300, bubble: OK')
}
{
 let {s,r,p,step}=make()
 Object.assign(p,{x:0,y:2.55,z:45.99,v:31});step();assert.equal(p.score,300);assert.equal(p.launch,0);assert(p.shake>0)
 let j=r.items[0];Object.assign(p,{x:j.x,y:j.y,z:j.z-.01,v:31});step()
 assert.equal(p.papi,1)
 r.action('drop');r.action('drop')
 assert.equal(r.mines.length,1);assert.equal(p.papi,0);assert(r.mines[0].z<p.z)
 Object.assign(r.bob,{x:p.x,y:p.y,z:p.z-2});step(2)
 assert.equal(r.mines.length,0);assert.equal(p.score,450);assert(r.bob.spin>1);assert(s.includes('spin'));assert(s.includes('honk'))
 step(180);assert(!r.bob.spin)
 console.log('nondraft jar, goose, bomb stock/drop/spin/expiry: OK')
}
{
 for(let dash of [false,true]){
   let {s,r,p,step}=make()
   let g=r.gates[0]
   Object.assign(p,{z:g.z-.01,v:31})
   if(dash)r.action('dash')
   step()
   assert(g.done)
   assert(s.includes(dash?'gate':'bounce'))
   if(dash){assert.equal(p.score,200);assert(p.z>g.z);assert(p.v>31)}
   else{assert(p.z<g.z);assert(p.v<0);assert(p.slow>1)}
 }
 console.log('gold shield dash and bounce: OK')
}
{
 let {s,r,p,step}=make()
 Object.assign(p,{z:201.99,v:31});step();assert(r.rush);assert(s.includes('rush'));assert.equal(p.hearts,3)
 step(125);assert.equal(p.hearts,3)
 step(80);assert.equal(p.hearts,2);assert(p.slow)
 step(50)
 r.attacks=[p.z];step();assert(r.rush);step(190,{x:1,y:1,boost:false});assert.equal(p.hearts,2)
 console.log('rush tell/damage/dodge: OK')
}
{
 let {s,r,p,step}=make()
 for(let i=0; i<120*100&&!s.includes('respawn');i++)step()
 assert(s.includes('respawn'));assert(p.z===r.cp);assert.equal(p.hearts,3);assert.equal(r.note,'EGO INTACT');assert.equal(r.msg,'CHECKPOINT REACHED')
 console.log('checkpoint respawn: OK',r.cp)
}
{
 let {s,r,p,step}=make()
 r.nextFire=0;step();assert(r.eggs.length);step(136);assert(s.includes('splat'));assert(p.slow);assert.equal(p.hearts,3)
 console.log('Bob fires, egg splats, loses no hearts: OK')
}
{
 for(let win of [false,true]){
   let {s,r,p,step}=make()
   if(!win)Object.assign(r.rivals[1],{z:LENGTH-.02,v:31})
   step(24)
   r.gates.forEach(g=>g.done=true);Object.assign(p,{z:LENGTH-.02,v:31})
   step()
   assert(r.done);assert.equal(r.rank,win?1:2);assert(s.includes(win?'win':'lose'))
   let t=r.time;step(120);assert(r.post>.9);assert.equal(r.time,t)
 }
 console.log('both finish states and frozen timers: OK')
}
