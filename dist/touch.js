'use strict';
// Pointer capture lets a player steer with one thumb while holding boost or
// tapping an action with the other, even after leaving the initial hit target.
const touch=(()=>{
 const root=document.documentElement,game=document.getElementById('game');
 const pad=document.createElement('div');
 pad.id='flightPad';pad.hidden=true;
 pad.setAttribute('role','group');pad.setAttribute('aria-label','Touch flight controls');
 pad.innerHTML=`
  <div id="flightStick" data-pad="stick" role="img" aria-label="Drag to steer, climb and dive">
   <svg aria-hidden="true" viewBox="0 0 100 100">
    <path d="M50 6l7 9H43zM50 94l-7-9h14zM6 50l9-7v14zM94 50l-9 7V43z"/>
    <circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" stroke-opacity=".32" stroke-width="1" stroke-dasharray="2 3"/>
   </svg><i></i>
  </div>
  <div id="flightActions">
   <button data-pad="drop" aria-label="Drop PAPI">
    <span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M13 5h4l-1-2 2-2 1 3 3-1-2 3-3 1-1 2a8 8 0 1 1-5-2zm-4 5a5 5 0 0 0-4 5h2a3 3 0 0 1 2-3z" fill-rule="evenodd"/></svg><b>0</b></span>PAPI
   </button>
   <button data-pad="dash" aria-label="Dash through gold gates">
    <svg aria-hidden="true" viewBox="0 0 28 22"><path d="M1 2h7l7 9-7 9H1l7-9zM13 2h7l7 9-7 9h-7l7-9z"/></svg><b></b>DASH
   </button>
   <button data-pad="boost" aria-label="Hold to boost">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 1h8l-6 9h7L6 24l4-10H3z"/></svg>BOOST<span><i></i></span>
   </button>
  </div>`;
 game.appendChild(pad);
 const stick=pad.querySelector('#flightStick'),nub=stick.querySelector('i');
 const buttons={};
 for(const el of pad.querySelectorAll('button')){
  el.type='button';el.tabIndex=-1;
  buttons[el.dataset.pad]=el;
 }
 const stock=buttons.drop.querySelector('b'),timer=buttons.dash.querySelector('b'),energy=buttons.boost.querySelector('i');
 const inputs=new Map(),pending=new Set();
 let enabled=false,visible=false,ready=false,stickId=null,x=0,y=0;
 let oldStock=-1,oldCool=-1,oldEnergy=-1,oldLock=false;
 function useTouch(){
  if(enabled)return;
  enabled=true;root.classList.add('touch');pad.hidden=!visible
 }
 if(matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(pointer: fine)').matches))useTouch();
 else{
  const detect=e=>{
   if(e.pointerType==='touch'){useTouch();document.removeEventListener('pointerdown',detect,true)}
  };
  document.addEventListener('pointerdown',detect,true)
 }
 function center(){
  x=y=0;stickId=null;nub.style.transform='';stick.classList.remove('pressed')
 }
 function reset(){
  inputs.clear();pending.clear();center();
  for(const b of Object.values(buttons))b.classList.remove('pressed')
 }
 function show(on){
  reset();visible=on;pad.hidden=!(on&&enabled);ready=false
 }
 function axis(n){
  // Independent dead zones stop tiny vertical thumb drift during a lane change.
  return Math.sign(n)*Math.max(0,Math.min(1,(Math.abs(n)-.14)/.68))
 }
 function moveStick(e,origin){
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
  x=axis(dx/origin.r);y=axis(-dy/origin.r);
  const s=origin.r/Math.max(origin.r,Math.hypot(dx,dy));
  nub.style.transform='translate3d('+dx*s+'px,'+dy*s+'px,0)'
 }
 function press(action){
  if(ready)pending.add(action)
 }
 function paintPresses(){
  for(const key of ['boost','dash','drop']){
   let on=false;
   for(const input of inputs.values())if(input.start===key||input.over===key){on=true;break}
   buttons[key].classList.toggle('pressed',on)
  }
 }
 function down(e){
  const target=e.target.closest('[data-pad]');
  if(!target||pad.hidden||e.button!==0)return;
  e.preventDefault();
  const start=target.dataset.pad;
  if(start==='stick'&&stickId!==null)return;
  const input={start,over:start};
  inputs.set(e.pointerId,input);
  try{target.setPointerCapture(e.pointerId)}catch{} // Window handlers also cover interrupted capture.
  if(start==='stick'){
   const b=stick.getBoundingClientRect();
   stickId=e.pointerId;stick.classList.add('pressed');
   input.origin={x:b.left+b.width*.5,y:b.top+b.height*.5,r:b.width*.32};
   moveStick(e,input.origin)
  }else{
   if(start==='boost'){
    // Slide a held boost thumb into dash or PAPI without needing a third finger.
    input.zones=['dash','drop'].map(key=>{
     const b=buttons[key].getBoundingClientRect();
     return {key,x:b.left+b.width*.5,y:b.top+b.height*.5,r:b.width*.47}
    })
   }
   press(start);paintPresses()
  }
 }
 function move(e){
  const input=inputs.get(e.pointerId);
  if(!input)return;
  if(e.pointerId===stickId){moveStick(e,input.origin);return}
  if(!input.zones)return;
  const over=input.zones.find(z=>Math.hypot(e.clientX-z.x,e.clientY-z.y)<z.r)?.key||'boost';
  if(over!==input.over){
   input.over=over;if(over!=='boost')press(over);paintPresses()
  }
 }
 function release(e){
  if(!inputs.delete(e.pointerId))return;
  if(e.pointerId===stickId)center();else paintPresses()
 }
 pad.addEventListener('pointerdown',down);
 window.addEventListener('pointermove',move,{passive:true});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,release);
 for(const type of ['blur','pagehide','orientationchange'])window.addEventListener(type,reset);
 for(const type of ['gesturestart','contextmenu','touchmove'])pad.addEventListener(type,e=>e.preventDefault(),{passive:false});
 function read(k,r,count){
  if(pad.hidden)return k;
  if(stickId!==null){k.x=x;k.y=y}
  if(pending.has('boost'))k.boost=true;
  for(const input of inputs.values())if(input.start==='boost')k.boost=true;
  if(!count&&!r.done)for(const key of pending)if(key!=='boost')r.action(key);
  pending.clear();return k
 }
 function update(p,count){
  if(pad.hidden)return;
  ready=!count;
  const cool=Math.ceil(Math.max(p.cool,(p.invul||0)-1.4)*10),fuel=Math.round(p.energy*.5),locked=!!p.lock;
  if(p.papi!==oldStock){
   stock.textContent=String(p.papi);oldStock=p.papi;
   buttons.drop.classList.toggle('spent',!p.papi)
  }
  if(cool!==oldCool){
   timer.textContent=cool?(cool/10).toFixed(1):'';oldCool=cool;
   buttons.dash.classList.toggle('spent',!!cool)
  }
  if(fuel!==oldEnergy){
   energy.style.transform='scaleX('+fuel/50+')';oldEnergy=fuel
  }
  if(locked!==oldLock){
   buttons.boost.classList.toggle('spent',locked);oldLock=locked
  }
 }
 return {enabled:()=>enabled,show,read,update}
})();
