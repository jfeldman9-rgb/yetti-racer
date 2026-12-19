// The short films are optional. The race result is committed before playing one.
window.films=(()=>{
  'use strict';
  const el=id=>document.getElementById(id);
  const panel=el('theater'),video=el('movie'),skip=el('skipFilm'),pause=el('filmPause'),
        cc=el('filmCC'),caption=el('caption'),voice=el('filmSound'),playNow=el('playFilm');
  let active=false,after=null,version=0,part,frame,enabled=true,tipTimer;
  function tone(m){
    video.muted=m;
    voice.setAttribute('aria-label',m?'Unmute':'Mute');
    voice.classList.toggle('off',m)
  }
  function finish(){
    if(!active)return;
    active=false;++version;clearTimeout(tipTimer);cancelAnimationFrame(frame);
    video.pause();video.removeAttribute('src');video.load();
    panel.close();caption.textContent='';
    const next=after;after=null;next()
  }
  function sync(){
    if(!active)return;
    const tick=video.currentTime*24;
    const msg=enabled?movieCues[part].find(([a,b])=>a<=tick&&tick<b)?.[2]||'':'';
    if(caption.textContent!==msg)caption.textContent=msg;
    if(video.duration>0)el('progress').style.transform='scaleX('+video.currentTime/video.duration+')';
    frame=requestAnimationFrame(sync)
  }
  function button(){
    const p=video.paused;
    pause.setAttribute('aria-label',p?'Play':'Pause');
    pause.classList.toggle('paused',p);
    playNow.hidden=!p||video.ended;
    if(p&&!video.ended)playNow.textContent=video.currentTime>.01?'Resume':part==='intro'?'Play intro':'Play ending'
  }
  function run(){
    if(!active)return;
    const v=version;
    playNow.hidden=true;
    video.play()?.catch(err=>{
      if(!active||version!==v)return;
      if(err.name==='NotSupportedError'){finish();return}
      button()
    })
  }
  function play(name,done,m){
    if(active)return;
    if(!panel.showModal||!video.canPlayType('video/mp4')){done();return}
    part=name;after=done;active=true;version++;
    const intro=part==='intro';
    panel.setAttribute('aria-label',intro?'Opening movie':part==='win'?'Claudia’s rescue':'Rematch');
    skip.firstElementChild.textContent=intro?'Skip intro':'Skip ending';
    playNow.textContent=intro?'Play intro':'Play ending';
    panel.showModal();panel.focus();tone(m);
    el('progress').style.transform='scaleX(0)';
    video.src='film/'+name+'.mp4';run();sync();
    tipTimer=setTimeout(()=>{if(active&&video.paused)button()},1100)
  }
  function toggle(){if(video.paused)run();else video.pause()}
  video.addEventListener('playing',button);
  video.addEventListener('pause',()=>{if(active)button()});
  video.addEventListener('error',()=>{if(active&&video.hasAttribute('src'))finish()});
  video.onended=finish;
  skip.onclick=finish;pause.onclick=video.onclick=toggle;playNow.onclick=run;
  voice.onclick=()=>mute();
  cc.onclick=()=>{enabled=!enabled;cc.setAttribute('aria-pressed',String(enabled))};
  panel.addEventListener('cancel',e=>{e.preventDefault();finish()});
  document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)video.pause()});
  window.addEventListener('keydown',e=>{
    if(!active)return;
    e.stopImmediatePropagation();
    if(e.code==='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;
    const enter=e.code==='Enter'||e.code==='NumpadEnter';
    if((enter||e.code==='Space')&&e.target.tagName==='BUTTON')return;
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Escape'||enter)finish();
    if(e.code==='Space'||e.code==='KeyP')toggle();
    if(e.code==='KeyM')mute();
    if(e.code==='KeyC')cc.click();
    if(e.code==='KeyF')full()
  },true);
  return {play,tone,get active(){return active}}
})();
