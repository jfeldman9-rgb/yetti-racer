const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Race}=require('../dist/race.js');
const padJs=fs.readFileSync(__dirname+'/../dist/touch.js','utf8');
class El{
 constructor(name,r){
  this.dataset={pad:name};this.style={};this.box=r;
  this.classList={add(){},remove(){},toggle(){}};this.handlers={};
 }
 addEventListener(e,fn){this.handlers[e]=fn}
 removeEventListener(e){delete this.handlers[e]}
 setAttribute(){} appendChild(){}
 querySelector(s){return s==='#flightStick'?stick:new El('stub')}
 querySelectorAll(){return [boost,dash,drop]}
 getBoundingClientRect(){return this.box}
 setPointerCapture(){} closest(){return this}
}
const rect=(x,y,d)=>({left:x-d/2,top:y-d/2,width:d,height:d});
const game=new El(),window=new El(),pad=new El(),doc=new El(),stick=new El('stick',rect(80,244,128));
const boost=new El('boost',rect(738,313,68)),dash=new El('dash',rect(764,244,62)),drop=new El('drop',rect(687,253,56));
Object.assign(doc,{createElement:()=>pad,documentElement:new El(),getElementById:()=>game});
function getPad(mobile){
 return vm.runInNewContext(padJs+'\ntouch',{window,document:doc,navigator:{maxTouchPoints:mobile?5:0},matchMedia:s=>({matches:s.includes('coarse')&&mobile})})
}
let controls=getPad(false);
assert.equal(controls.enabled(),false);controls.show(true);assert.equal(pad.hidden,true);
doc.handlers.pointerdown({pointerType:'touch'});assert(controls.enabled());assert.equal(pad.hidden,false);
controls=getPad(true);assert(controls.enabled());assert.equal(pad.hidden,true);
const e=(target,pointerId,clientX,clientY)=>({target,pointerId,clientX,clientY,preventDefault(){},button:0});
const down=(target,i,x,y)=>pad.handlers.pointerdown(e(target,i,x,y));
const move=(id,x,y)=>window.handlers.pointermove(e(null,id,x,y));
const up=id=>window.handlers.pointerup(e(null,id));
const race=new Race(()=>{},()=>.7,2,3),p=race.p;
const read=(count=0)=>controls.read({x:0,y:0,boost:false},race,count);
const reset={x:0,y:0,boost:false};
function verify(a,b){assert.equal(Math.abs(a.x-b.x),0);assert.equal(Math.abs(a.y-b.y),0);assert.equal(a.boost,b.boost)}
controls.show(true);controls.update(p,2);
down(stick,1,80,244);down(boost,2,738,313);
down(dash,3,764,244);up(3);verify(read(1),{...reset,boost:true});assert.equal(p.dash,0);
controls.update(p,0);assert.equal(p.dash,0);
move(1,125,195);verify(read(),{x:1,y:1,boost:true});
move(1,126,246);verify(read(),{x:1,y:0,boost:true});
move(1,60,283);let k=read();assert(k.x<0&&k.x>-.7);assert(k.y===-1);assert(k.boost);
move(2,764,244);verify(read(),k);assert(p.dash>0);
p.papi=2;move(2,687,253);verify(read(),k);assert.equal(p.papi,1);
move(2,687,257);verify(read(),k);assert.equal(p.papi,1);
down(drop,3,687,253);up(3);verify(read(),k);assert.equal(p.papi,0);
window.handlers.pointercancel(e(null,2));verify(read(),{...k,boost:false});up(1);verify(read(),reset);
down(boost,2,738,313);up(2);assert(read().boost);verify(read(),reset);
down(stick,5,70,200);down(boost,7,738,313);window.handlers.lostpointercapture(e(null,5));verify(read(),{...reset,boost:true});
window.handlers.orientationchange();verify(read(),reset);
down(stick,1,60,245);down(boost,2,738,313);controls.show(false);verify(read(),reset);controls.show(true);verify(read(),reset);
controls.update(p,0);down(stick,5,10,20);down(boost,8,738,313);window.handlers.blur();verify(read(),reset);
for (let i=0;i<500;i++){down(stick,11,Math.random()*1200,Math.random()*600);let k=read();assert(Math.abs(k.x)<=1&&Math.abs(k.y)<=1);up(11);verify(read(),reset)}
console.log('PASS desktop, touch, countdown hold, analog steering/deadzone/diagonals, dash+drop during boost, rapid taps, focus loss, cancellation, pause, 500 jittered stick cycles')
let total=0,wins=0,hits=0,passed=0;
for(let m=0;m<3;m++)for(let idx=0;idx<5;idx++){
 const r=new Race(()=>{},()=>.653,m,idx),p=r.p;
 controls.show(true);controls.update(p,3);down(stick,11,80,244);down(boost,22,738,313);controls.update(p,0);
 for(let f=0;f<18000&&!r.done;f+=2){
  if(!(f%12)){
   const j=r.jar;
   let tx=j?.x??0,ty=j?.y??2.6;
   if(r.rush?.t>.65&&r.rush.t<1.5&&Math.abs(r.rush.x-p.x)<1.85&&Math.abs(r.rush.y-p.y)<1.58){
    tx=r.rush.x+(r.rush.x>0?-2.5:2.5);ty=p.y
   }
   const dx=Math.max(-1,Math.min(1,(tx-p.x-p.vx/r.type.grip)*.92)),dy=Math.max(-1,Math.min(1,(ty-p.y-p.vy*.08)*1.18));
   move(11,80+dx*43,244-dy*43);
   if(r.gate&&r.gate.z-p.z<19&&!p.cool){
    move(22,764,244);move(22,738,313)
   }
   if(p.papi&&f%60===0){move(22,687,253);move(22,738,313)}
  }
  const k=controls.read({x:0,y:0,boost:false},r,0);
  r.step(1/120,k);r.step(1/120,k);controls.update(p,0)
 }
 controls.show(false);assert(r.done);total++;wins+=r.rank===1;hits+=p.hits;passed+=r.jars.length;
 console.log(r.track.name,r.type.tag,'rank',r.rank,'time',r.time.toFixed(2),'jars',p.hits+'/'+r.jars.length)
}
console.log('Two-finger input simulation',total,'races',wins,'wins',hits+'/'+passed,'jars')
