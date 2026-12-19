const {Race,tracks}=require('../dist/race.js'), assert=require('node:assert/strict'),fs=require('node:fs');
const code=n=>fs.readFileSync(__dirname+'/../dist/'+n+'.js','utf8');
let starts=[],calls=0,records={},fx=[];
const sfx={context:{
 currentTime:1,createBufferSource:()=>({connect(){},disconnect(){},playbackRate:{},start(now,offset,duration){starts.push(offset)},stop(){}}),
 createGain:()=>({gain:{setTargetAtTime(){}},connect(){},disconnect(){}}),decodeAudioData(a,f){f({duration:33})}
},play(k){fx.push(k)}};
const {radio,voiceOffsets,gas}=new Function('window','sfx','fetch','scene',code('voice-index')+code('cues')+code('voices')+code('gas')+'; return {radio:window.radio,voiceOffsets,gas:window.gas}')({},sfx,async()=>({ok:true,arrayBuffer:async()=>[]}),{playerCards:[]});
(async()=>{
 await radio.init();
 for(let map=0;map<3;map++)for(let pilot=0;pilot<5;pilot++)for(let run=0;run<2;run++){
  let shouts=0,checks=0,puffs=fx.length;
  starts=[];
  const r=new Race(n=>{radio.event(n,r);gas.trigger(n);if(n==='check')checks++},()=>.5,map,pilot);
  radio.reset();gas.reset();
  const p=r.p, k={x:0,y:0,boost:!run};
  for(let step=0;!r.done&&step<21000;step++){
   sfx.context.currentTime+=1/120;
   if(!run&&step%12===0){
    let j=r.jar||p;
    const x=j.x-p.x-p.vx/r.type.grip,y=j.y-p.y-p.vy/(pilot===4?14:11);
    k.x=Math.abs(x)>.56?Math.sign(x):0;k.y=Math.abs(y)>.39?Math.sign(y):0;
    if(r.gate&&r.gate.z-p.z<19)r.action('dash')
   }
   r.step(1/120,k);
   if(step%2===0){radio.frame(r);gas.draw(r.time,r)}
  }
  assert(r.done);
  for(const off of starts){
   const id=Object.keys(voiceOffsets).find(k=>voiceOffsets[k][0]===off);
   assert(id);records[id]=(records[id]||0)+1;
   if(id.startsWith('papa')){assert.equal(id,shouts%2?'papa2':'papa');shouts++}
  }
  assert.equal(checks,tracks[map].checks.length);
  assert.equal(shouts,checks);
  if(!run)assert(fx.slice(puffs).includes('fart'));
  calls++;radio.stop()
 }
 assert.equal(records.goal,calls);
 console.log('PASS',calls,'runs.',records,fx.filter(v=>v==='fart').length,'full boosts',fx.filter(v=>v==='toot').length,'smaller bursts')
})().catch(e=>{console.error(e);process.exit(1)});
