// One locally hosted speech reel. AudioContext time is independent from frame rate.
// Checkpoint shouts own the microphone, other chatter yields to hazards and players.
window.radio = (() => {
  'use strict';
  let buffer, loading, source, gain, generation=0;
  let previous, next, shout, jokes, previousLine, didTeach, pending;
  const lines = ['purple','faster','dust','flying','purple','scenic'];
  async function init(){
    if(buffer||loading||!sfx.context)return;
    loading=true;
    try{
      const res=await fetch('voices.mp3');
      if(!res.ok)throw new Error('No voice reel');
      const data=await res.arrayBuffer();
      buffer=await new Promise((resolve,reject)=>sfx.context.decodeAudioData(data,resolve,reject));
    }catch{/* Keep text reactions even if audio is unavailable. */}
    finally{loading=false}
  }
  function stop(){
    generation++;
    if(!source)return;
    const now=sfx.context.currentTime;
    gain.gain.setTargetAtTime(0,now,.008);
    try{source.stop(now+.035)}catch{}
    source=gain=null
  }
  function speak(id,rate=1){
    stop();
    const gen=generation;
    if(!buffer){
      if(!loading)return;
      // Give slow connections a short window without racing a later line.
      const limit=performance.now()+740;
      const retry=()=>{
        if(gen!==generation||performance.now()>limit)return;
        if(buffer)speak(id,rate);else if(loading)setTimeout(retry,45)
      };
      setTimeout(retry,45);return
    }
    const ctx=sfx.context, [offset,dur]=voiceOffsets[id], voice=ctx.createBufferSource(), vol=ctx.createGain();
    voice.buffer=buffer;voice.playbackRate.value=rate;
    vol.gain.value=id.startsWith('papa')?1.3:1.06;
    source=voice;gain=vol;
    voice.connect(vol);vol.connect(sfx.output);
    voice.onended=()=>{voice.disconnect();vol.disconnect();if(source===voice)source=gain=null};
    voice.start(ctx.currentTime,offset,dur)
  }
  function reset(){
    previous=null;next=0;shout=0;jokes=0;previousLine={};didTeach=false;pending=null;
    init();speak('goal')
  }
  function say(r,line,who,rate=1,force=false){
    const time=r.time,dur=voiceOffsets[line][1]/rate;
    if(!force){
      if(time<next||r.rush||r.done||r.eggs.length||time-(previousLine[line]??-30)<14)return false;
      const cp=r.checks.find(z=>z>r.cp)||r.length;
      if((cp-r.p.z)<(dur+.1)*Math.max(37,r.p.v))return false
    }
    previousLine[line]=time;
    next=time+dur+(force?1.4:2.55);
    r.chat={a:typeof who==='string'?r.p:who,name:typeof who==='string'?who:null,msg:radioLines[line],end:time+Math.max(1.34,dur+.05)};
    speak(line,rate);return true
  }
  function event(n,r){
    if(n==='win'||n==='lose'){stop();return}
    if(n==='check'){
      const i=shout++;
      say(r,i%2?'papa2':'papa',r.p,[1,1.03,.97,1.01][i%4],true);
      pending=null
    }else if(n==='boost'||n==='launch'){
      const id=previousLine.smell===undefined||r.time-previousLine.smell>27?'smell':'breathe';
      pending={at:r.time+.52,line:id,who:id==='smell'?'CLAUDIA':r.p}
    }else if(n==='shake'&&r.p.hits%5===2)say(r,'shake','CLAUDIA');
    else if(n==='bounce')say(r,'genius','CLAUDIA');
    else if(n==='honk')pending={at:r.time+.66,line:'goose',who:'CLAUDIA'};
    else if(n==='spin'&&r.bob.spin>0)say(r,'rental',r.bob);
    else if(n==='splat')say(r,'flying',r.bob)
  }
  function frame(r){
    if(r.done)return;
    if(r.chat&&r.time>=r.chat.end)r.chat=null;
    if(pending&&r.time>=pending.at){
      say(r,pending.line,pending.who);pending=null
    }
    if(!didTeach&&r.gate&&r.gate.z-r.p.z<96){
      didTeach=say(r,'dash','CLAUDIA')||r.gate.z-r.p.z<60
    }
    if(r.say&&previous!==r.say){
      previous=r.say;
      const line=previous.a===r.bob?(['scenic','faster','flying'].find(s=>previous.msg===radioLines[s])||'faster'):lines[jokes%lines.length];
      const who=['scenic','faster','flying'].includes(line)?r.bob:line==='dust'?r.p:previous.a;
      if(say(r,line,who)&&previous.a!==r.bob)jokes++;
      // This taunt has been consumed. Don't follow its recording with stale text.
      r.say.end=r.time
    }
  }
  return {init,reset,event,frame,stop}
})();
