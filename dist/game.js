'use strict';
const $=id=>document.getElementById(id), hud=$('hud'),ctx=hud.getContext('2d'),canvas=$('world'),keys=new Set();
let budget=0,raf,scene,race,mode='menu',prior,muted=false,count=3,shown=false,sim=0,at=0,t=0,slowFrames=0,quality=1,unit,W,H;
const cyan='#61f9ff',gold='#ffdb37',pink='#ff3f7f',dark='#090e2eda';
let recover=0,lastQualityAt=-3,shimmer=0;
function size(){
 const ww=$('game').clientWidth||innerWidth,hh=$('game').clientHeight||innerHeight;
 const ratio=Math.min(devicePixelRatio,2,Math.sqrt((quality<.67?1450000:3200000)/ww/hh));
 const w=Math.round(ww*ratio),h=Math.round(hh*ratio);
 if(hud.width!==w||hud.height!==h){hud.width=w;hud.height=h}
 const px=Math.min(devicePixelRatio,1800/ww,1440/hh,Math.sqrt((touchUI()?980000:1660000)/ww/hh))*quality;
 const cw=Math.round(ww*px),ch=Math.round(hh*px);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 fitHud(ww,hh,ratio)
}
function setDetail(next){
 if(next===quality)return;
 quality=next;lastQualityAt=t;recover=0;size()
}
function pace(seconds){
 if(seconds<=0||!Number.isFinite(seconds)||race.done)return;
 budget+=Math.min(.092,seconds);slowFrames++;
 // Adapt the world buffer first. Only repeated long frames reduce draw distance.
 if(slowFrames>=20||slowFrames>=6&&budget/slowFrames>.053){
  const avg=budget/slowFrames;
  if(avg>.0215&&t-lastQualityAt>.44){
   setDetail(Math.max(.46,quality*clamp(Math.sqrt(.017/avg),.69,.9)))
  }else if(avg<.0176&&quality<1){
   if(++recover>=10)setDetail(Math.min(1,quality+.05))
  }else recover=0;
  slowFrames=0;budget=0
 }
}
function viewportChanged(){size();if(scene&&race&&(mode==='pause'||mode==='end'))draw(t)}
addEventListener('resize',viewportChanged);size();
if(window.ResizeObserver)new ResizeObserver(viewportChanged).observe($('game'));
function text(str,x,y,sz=24,color='white',align='center',font='Sprint',ink=0){
 ctx.font=sz+'px '+font+', sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
 if(ink){ctx.lineJoin='round';ctx.lineWidth=ink;ctx.strokeStyle='#090a24eb';ctx.strokeText(str,x,y)}
 ctx.fillText(str,x,y)
}
function panel(x,y,w,h,c=dark,r=10,stroke){
 ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke()}
}
function project(x,y,z){let q=scene.project(x,y,z);return [q.x*W,q.y*H,q.scale*H]}
function dot(x,y,r,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function hearts(n){
 for(let i=0;i<3;i++){
  ctx.save();ctx.translate(60+i*34,99);
  ctx.beginPath();ctx.moveTo(0,11);ctx.bezierCurveTo(-24,-3,-9,-18,0,-9);ctx.bezierCurveTo(9,-18,24,-3,0,11);
  ctx.fillStyle=i<n?pink:'#444964';ctx.strokeStyle=i<n?'#ffa3b3':'#79819b';ctx.lineWidth=1.5;ctx.fill();ctx.stroke();ctx.restore()
 }
}
function pointer(x,y,angle,size,color){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
 ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(.85,.8);ctx.lineTo(0,.45);ctx.lineTo(-.85,.8);ctx.closePath();
 ctx.strokeStyle='#06152a';ctx.lineJoin='round';ctx.lineWidth=.21;ctx.stroke();ctx.fillStyle=color;ctx.fill();ctx.restore()
}
function meter(x,y,w,h,n,c){
 panel(x,y,w,h,'#34395a',4);if(n>0)panel(x,y,Math.max(w*n,3),h,c,4)
}
const flares={};
function vignette(color){
 if(!flares[color])flares[color]=makePaint(224,168,(g,w,h)=>{
  let grad=g.createRadialGradient(w*.5,h*.49,43,w*.5,h*.49,146);
  grad.addColorStop(0,'#00000000');grad.addColorStop(.46,color.slice(0,7)+'1f');grad.addColorStop(1,color);
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 });
 ctx.drawImage(flares[color],0,0,W,H)
}
function vfx(r,t){
 let p=r.p,glide=p.dash||p.shake||p.boost||p.surge;
 if(r.blink||r.beam||(glide&&(quality>=.67||p.dash||p.launch))||shimmer>0){
  vignette(r.blink?'#ff0333ed':r.beam?'#ffbf00da':p.launch?'#ffbb3390':shimmer>0?'#42ffffee':'#008aff85')
 }
 if(shimmer>0){
  ctx.save();ctx.globalAlpha=.56*shimmer/.38;
  ctx.lineWidth=3.5;ctx.strokeStyle='#7dfaff';
  const q=scene.project(p.x,p.y,p.z);
  ctx.beginPath();ctx.arc(q.x*W,q.y*H,Math.min(H,W)*(.32-.5*shimmer),0,Math.PI*2);ctx.stroke();
  ctx.restore()
 }
 if(glide){
  ctx.save();ctx.translate(W/2,H*.48);
  for(let i=0;i<(quality<.7?16:47);i++){
   let a=i*2.39996,v=((t*(p.dash?3.4:1.67)+i*.278)%1);
   let dx=Math.cos(a)*W*.61,dy=Math.sin(a)*H*.67;
   ctx.lineWidth=1+i%3;ctx.strokeStyle=i%3?'#cbfaff':'#6edefe';ctx.globalAlpha=v*.58;
   ctx.beginPath();ctx.moveTo(dx*(v*.84+.27),dy*(v*.84+.27));ctx.lineTo(dx*(v+.31),dy*(v+.31));ctx.stroke()
  }
  ctx.restore()
 }
 if(r.stain){
  ctx.globalAlpha=Math.min(.8,r.stain*1.6);for(let i=0;i<30;i++)dot(W*(.5+.36*Math.cos(i*13)),H*(.4+.32*Math.sin(i*9)+.3*(.8-r.stain)),12+(i%5)*8,'#9b27cc');
  ctx.globalAlpha=1
 }
}
function draw(t){
 const r=race;
 scene.setQuality(quality);scene.render(r,t,count);ctx.clearRect(0,0,W,H);
 if(r.done)return;
 touch.update(r.p,count);
 scene.hero(ctx,W,H);gas.draw(t,r);vfx(r,t);raceLabels(r);hudStats(r);
 if(count>0)startTip(r);else callouts(r)
}
function help(show){
 $('controls').hidden=!show||touchUI();$('touchHelp').hidden=!show||!touchUI()
}
function reportStat(label,value,klass=''){
 const span=document.createElement('span'),b=document.createElement('b');
 span.className=klass;span.textContent=label;
 if(klass==='hearts'){
  b.setAttribute('aria-label',value+' of 3');
  for(let i=0;i<3;i++){
   b.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 32 30"><path fill="'+(i<value?'#ff4079':'#333b5a')+'" stroke="'+(i<value?'#ffadc8':'#8389aa')+'" stroke-width="1.4" d="M16 28C-11 11 5-8 16 6 27-8 43 11 16 28Z"/></svg>')
  }
 }else b.textContent=value;
 span.append(b);$('stats').append(span)
}
function prize(id,kind){
 $(id).src=fronts[kind].src;
 $(id).parentElement.classList.toggle('hovers',kind===4)
}
function overlay(end){
 const r=race,p=r.p,win=r.rank===1,lead=r.names[r.leader.id];
 $('overlay').hidden=false;$('overlay').className=end?'finish':'';
 $('game').classList.remove('playing');$('pause').hidden=true;touch.show(false);
 $('status').textContent=end?r.track.name:r.type.name;
 $('headline').textContent=end?win?'Claudia rescued!':lead+' wins!':'Race paused';
 $('quip').textContent=end?win?'“Took you long enough, snowball.”':lead==='BOB'?'“Purple wins. Claudia’s still in there.”':lead==='BIG YETTI'?'“Still locked. My grandma skates faster.”':'“Still locked. Try flapping both wings.”':'Collect SHAKES for speed. Dash through gold gates.';
 $('stats').replaceChildren();
 reportStat('Place',place(r.rank)+' / '+r.field,'rank');
 reportStat('Time',clock(r.time));
 const best=end?r.best:bestTime(r.map);
 reportStat(end&&r.record?'New best':'Course best',best?clock(best):'--:--.--',end&&r.record?'record':'');
 reportStat('Shakes',p.hits+' / '+r.jars.length);
 reportStat('Score',String(p.score).padStart(6,'0'));
 reportStat('Hearts',p.hearts,'hearts');
 $('again').firstElementChild.textContent=end?'Play again':'Resume';
 $('restart').hidden=end;help(!end);
 if(end&&win){prize('heroBody',p.kind);prize('palBody',(p.kind+1)%5)}
 $('podium').hidden=!(end&&win)
}
function quiet(){
 keys.clear();touch.show(false);$('podium').hidden=true;
 radio.stop();sfx.pause()
}
function pause(){
 if(mode!=='race')return;
 cancelAnimationFrame(raf);quiet();mode='pause';overlay(false)
}
function resume(){
 if(mode!=='pause'||lost)return;
 sfx.init();$('overlay').hidden=true;help(false);touch.show(true);$('game').classList.add('playing');$('pause').hidden=false;
 mode='race';at=performance.now();raf=requestAnimationFrame(loop)
}
function title(){
 cancelAnimationFrame(raf);$('picker').hidden=true;cancelAnimationFrame(previewFrame);mode='menu';quiet();
 $('overlay').hidden=true;$('game').classList.remove('playing');$('pause').hidden=true;$('home').hidden=false;help(true);
 ctx.clearRect(0,0,W,H)
}
function fail(error){
 console.error(error);quiet();mode='error';
 $('loading').hidden=false;$('loading').replaceChildren(error.message);
 const b=document.createElement('button');b.className='sub';b.textContent='Reload game';b.onclick=()=>location.reload();$('loading').append(b)
}
async function start(){
 if(mode==='race'||mode==='load'||lost)return;
 cancelAnimationFrame(raf);$('picker').hidden=true;cancelAnimationFrame(previewFrame);mode='load';quiet();sfx.init();sfx.play('click');$('loading').hidden=false;
 try{
  await resources;await document.fonts.ready;
  if(!scene)scene=new Boulevard(canvas);
  gas.reset();radio.reset();
  race=new Race(n=>{if(n==='shake'){shimmer=.38;race.shakeTime=.84}gas.trigger(n);radio.event(n,race);sfx.play(n)},Math.random,chosenMap,chosenPilot);
  race.promote=race.shakeTime=0;race.lastPass=-1;lastQualityAt=-2;recover=0;shimmer=0;count=3;sim=0;t=0;shown=false;prior=3;slowFrames=0;budget=0;
  $('loading').hidden=true;$('home').hidden=$('controls').hidden=$('overlay').hidden=true;$('pause').hidden=false;$('game').classList.add('playing');
  mode='race';touch.show(true);help(false);size();draw(0);sfx.play('tick');
  at=performance.now();raf=requestAnimationFrame(loop)
 }catch(e){fail(e)}
}
function loop(now){
 if(lost||mode!=='race'&&mode!=='end')return;
 try{
  const elapsed=Math.min(.25,Math.max(0,(now-at)/1000));at=now;t+=elapsed;
  pace(elapsed);
  shimmer=Math.max(0,shimmer-elapsed);race.shakeTime=Math.max(0,race.shakeTime-elapsed);
  race.promote=Math.max(0,race.promote-elapsed);
  if(count>0){
   count=Math.max(0,count-elapsed);let n=Math.ceil(count);
   if(n!==prior){sfx.play(n?'tick':'go');prior=n}
  }else{
   let k={x:+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft')),y:+(keys.has('KeyW')||keys.has('ArrowUp'))-(keys.has('KeyS')||keys.has('ArrowDown')),boost:keys.has('Space')};
   touch.read(k,race,count);gas.input(k.boost);
   const rank=race.rank;
   sim+=elapsed;
   while(sim>=1/120){race.step(1/120,k);sim-=1/120}
   radio.frame(race);
   if(rank<race.rank)race.promote=0;
   if(rank>race.rank&&(race.time-race.lastPass>1.2||race.rank===1)){
    race.promote=.95;race.lastPass=race.time
   }
  }
  let p=race.p;
  sfx.ride(p.v,!!(p.dash||p.shake||p.boost||p.surge),!count&&!race.done,!!p.draft,p.kind===4,scene.phase);
  if(race.done){
   if(mode!=='end'){
    const old=bestTime(race.map);
    race.record=!old||race.time<old;
    race.best=race.record?race.time:old;
    if(race.record)saveBest(race.map,race.time)
   }
   if(mode!=='end'){touch.show(false);if(quality<.76)setDetail(.76)}
   mode='end';$('pause').hidden=true;
   if(!shown&&race.post>1.92){shown=true;keys.clear();films.play(race.rank===1?'win':'lose',()=>overlay(true),muted)}
  }
  draw(t);
  if(!shown)raf=requestAnimationFrame(loop)
 }catch(e){fail(e)}
}
function mute(){
 muted=!muted;sfx.mute(muted);films.tone(muted);$('sound').classList.toggle('muted',muted);$('sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound')
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})
}
let introSeen=false;
function completeIntro(){
 introSeen=true;
 $('start').querySelector('span').textContent='Choose course';
 $('shortcut').querySelector('span').textContent='Watch intro';
 chooseCourse()
}
function showIntro(){
 if(films.active)return;
 keys.clear();sfx.init();radio.init();
 films.play('intro',completeIntro,muted)
}
function begin(){introSeen?chooseCourse():showIntro()}
$('shortcut').onclick=()=>introSeen?showIntro():completeIntro();
$('start').onclick=begin;$('next').onclick=choosePilot;$('raceNow').onclick=start;
$('reselect').onclick=chooseCourse;$('previous').onclick=goBack;
$('again').onclick=()=>mode==='pause'?resume():start();$('restart').onclick=start;$('back').onclick=title;
$('sound').onclick=mute;$('pause').onclick=pause;$('full').onclick=full;
document.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>b.blur()));
addEventListener('keydown',e=>{
 let k=e.code;
 if(lost||e.metaKey||e.ctrlKey||e.altKey)return;
 if(k==='Enter'&&document.activeElement.tagName==='BUTTON')return;
 if(k==='Space'||k.startsWith('Arrow')||k.startsWith('Shift'))e.preventDefault();
 if(e.repeat)return;keys.add(k);
 if(k==='KeyM')mute();
 if(k==='KeyF')full();
 if(mode==='courses'||mode==='roster'){
  if(k==='Escape')goBack();
  else if(k==='Enter'||k==='NumpadEnter')mode==='courses'?choosePilot():start();
  else if(k.startsWith('Arrow')){
   document.activeElement.blur();
   const step=['ArrowLeft','ArrowUp'].includes(k)?-1:1;
   if(mode==='courses')selectMap((chosenMap+3+step)%3);
   else selectPilot((chosenPilot+5+step)%5)
  }
  return
 }
 if((mode==='pause'||(mode==='end'&&shown))&&k.startsWith('Arrow')){
  const buttons=[...$('actions').querySelectorAll('button:not([hidden])')];
  const i=Math.max(0,buttons.indexOf(document.activeElement));
  buttons[(i+buttons.length+(['ArrowUp','ArrowLeft'].includes(k)?-1:1))%buttons.length].focus();return
 }
 if(k==='Escape'&&mode==='end'&&shown){chooseCourse();return}
 if(k==='Escape'||k==='KeyP'){mode==='pause'?resume():pause();return}
 if(k==='Enter'||k==='NumpadEnter'){
  if(mode==='menu')begin();else if(mode==='end'&&shown)start();else if(mode==='pause')resume();
 }
 if(mode==='race'&&!count){
  if(k.startsWith('Shift'))race.action('dash');
  if(k==='KeyE')race.action('drop')
 }
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

let chosenMap=0,chosenPilot=0,previewFrame,preview;
const localBests=[];
function bestTime(map){
 try{const v=Number(localStorage.getItem('yetti-racer.best.'+map));if(v>0&&Number.isFinite(v))return Math.min(v,localBests[map]||Infinity)}catch{}
 return localBests[map]||0
}
function saveBest(map,value){
 localBests[map]=value;
 try{localStorage.setItem('yetti-racer.best.'+map,String(value))}catch{}
}
function goBack(){sfx.play('click');mode==='roster'?chooseCourse():title()}
function chooseCourse(){
 cancelAnimationFrame(raf);cancelAnimationFrame(previewFrame);quiet();sfx.init();radio.init();mode='courses';help(false);
 $('game').classList.remove('playing');$('pause').hidden=$('home').hidden=$('overlay').hidden=$('controls').hidden=$('roster').hidden=true;
 $('picker').hidden=$('courses').hidden=false;
 $('coursesList').replaceChildren();
 tracks.forEach((tr,i)=>{
  const b=document.createElement('button'),best=bestTime(i);
  b.className='track';b.innerHTML='<img alt="" src="art/track'+i+'.webp"><span class="number">0'+(i+1)+'</span><span class="check">&#10003;</span><span class="trackDetails"><span class="difficulty">'+tr.level+' &nbsp; / &nbsp; '+(tr.length/1000).toFixed(2)+' km</span><b>'+tr.name+'</b><span class="best"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="14" r="8"/><path d="M12 11V14L16 16M9 2H15M12 2V5M18 7L20 5"/></svg> Best time &nbsp; '+(best?clock(best):'--:--.--')+'</span></span>';
  b.onclick=()=>{b.blur();selectMap(i)};b.ondblclick=choosePilot;$('coursesList').appendChild(b)
 });
 selectMap(chosenMap)
}
function selectMap(i){
 chosenMap=i;sfx.play('click');
 $('picker').style.setProperty('--track','url(art/track'+i+'.webp)');
 [...$('coursesList').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
function choosePilot(){
 mode='roster';$('courses').hidden=true;$('roster').hidden=false;
 $('route').textContent=tracks[chosenMap].name;
 $('characters').replaceChildren();
 racers.slice(0,5).forEach((a,i)=>{
  let b=document.createElement('button');b.className='portrait';
  b.innerHTML='<img src="art/front'+i+'.webp" alt=""><span>'+a.tag+'</span>';
  b.setAttribute('aria-label',a.name);b.onclick=()=>{b.blur();selectPilot(i)};b.ondblclick=start;$('characters').appendChild(b)
 });
 selectPilot(chosenPilot);
 cancelAnimationFrame(previewFrame);
 Promise.all([resources,portraitLoad]).then(()=>{
  if(mode!=='roster')return;
  preview??=new Garage($('model'));
  function showModel(now){
   if(mode!=='roster'||!preview)return;
   preview.render(chosenPilot,now/1000);previewFrame=requestAnimationFrame(showModel)
  }
  cancelAnimationFrame(previewFrame);previewFrame=requestAnimationFrame(showModel)
 }).catch(fail)
}
function selectPilot(i){
 chosenPilot=i;const a=racers[i];sfx.play('click');
 if(preview)preview.reset();
 $('racerName').textContent=a.name;$('perk').textContent=a.perk+'.';$('detail').textContent=a.desc;
 $('ratings').replaceChildren();
 a.stats.forEach((v,k)=>{
  let l=document.createElement('div');l.className='rating';
  l.innerHTML='<span>'+['Speed','Handling','Boost','Dash'][k]+'</span><div>'+[1,2,3,4,5].map(n=>'<i class="'+(n<=v?'lit':'')+'"></i>').join('')+'</div><small>'+v+'/5</small>';
  $('ratings').appendChild(l)
 });
 [...$('characters').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}

function deviceHints(){
 help(mode==='menu'||mode==='pause');
 document.querySelector('.hints').textContent=touchUI()?'Tap a course to select it':'Use the arrow keys or click a course';
 $('full').hidden=!document.documentElement.requestFullscreen
}
deviceHints();
new MutationObserver(deviceHints).observe(document.documentElement,{attributeFilter:['class']});
let lost=false,restoreTimer;
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();cancelAnimationFrame(raf);pause();scene=null;lost=true;
 const layer=$('loading');
 layer.textContent='Restoring flight…';layer.hidden=false;
 restoreTimer=setTimeout(()=>{
  if(!lost)return;
  layer.textContent='Graphics were interrupted.';
  const button=document.createElement('button');button.className='sub';button.textContent='Reload game';
  button.onclick=()=>location.reload();layer.append(button)
 },4800)
});
canvas.addEventListener('webglcontextrestored',()=>{
 clearTimeout(restoreTimer);lost=false;
 try{
  scene=new Boulevard(canvas);$('loading').hidden=true;$('loading').textContent='Getting the Yettis ready…';
  if(race&&(mode==='pause'||mode==='end'))draw(t);
  if(mode==='end'&&!shown){at=performance.now();raf=requestAnimationFrame(loop)}
 }catch(e){fail(e)}
});
$('model').addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(previewFrame);preview=null});
$('model').addEventListener('webglcontextrestored',()=>{if(mode==='roster')choosePilot()});
