'use strict';
// The HUD stays at screen resolution, independent of the world detail level.
function touchUI(){return touch.enabled()}
let insets={left:0,right:0,top:0,bottom:0},narrow=false,displayRatio=1;
const safeProbe=document.createElement('div');
safeProbe.style.cssText='position:absolute;visibility:hidden;inset:0;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
document.getElementById('game').appendChild(safeProbe);
function fitHud(ww,hh,ratio){
 displayRatio=ratio;
 narrow=ww<=hh;
 const scale=narrow?ww/736:Math.min(ww/1300,hh/730);
 const css=getComputedStyle(safeProbe);
 for(const side of ['left','top','right','bottom'])insets[side]=(parseFloat(css.getPropertyValue('padding-'+side))||0)/scale;
 unit=ratio*scale;W=hud.width/unit;H=hud.height/unit;
 ctx.setTransform(unit,0,0,unit,0,0);
}
function fitText(str,x,y,sz,max,c='white',font='Street',ink=0){
 ctx.font=sz+'px '+font;
 const width=ctx.measureText(str).width;
 text(str,x,y,Math.min(sz,max*sz/(width||1)),c,'center',font,ink)
}
const hudEdge='#adcfff55';
function hudStats(r){
 const p=r.p,s=touchUI(),small=narrow,L=insets.left+(small?10:23),T=Math.max(small?14:22,insets.top+6);
 const R=W-insets.right-(s?(small?104:114):23);
 const leftWidth=small?147:176,rightWidth=small?197:220,mid=small?(L+leftWidth+R-rightWidth)*.5:W*.5;
 let bar=Math.min(small?190:W*.305,446,2*(mid-L-leftWidth-27),2*(R-rightWidth-mid-27));
 const up=r.promote>0;
 panel(L,T,leftWidth,100,dark,15,up?gold:hudEdge);
 text(r.rank,L+18,T+37,62,gold,'left');
 text(place(r.rank).slice(1).toUpperCase(),L+50,T+27,27,gold,'left');
 text('/ '+r.field,L+leftWidth-34,T+40,31,'#e6efff');
 ctx.save();ctx.translate(L+leftWidth/2-94,T-24);hearts(p.hearts);ctx.restore();
 panel(mid-bar/2-17,T,bar+34,small?100:85,dark,15,hudEdge);
 text(clock(r.time),mid,T+(small?35:29),small?38:36);
 const progress=T+(small?72:60),start=mid-bar*.5;
 meter(start,progress-3,bar,6,p.z/r.length,cyan);
 for(const z of r.checks)dot(start+bar*z/r.length,progress,3.6,'white');
 for(const a of r.rivals)dot(start+bar*Math.min(1,a.z/r.length),progress,5,r.tones[a.id]);
 dot(start+bar*p.z/r.length,progress,8,'#fff');dot(start+bar*p.z/r.length,progress,5,cyan);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  ctx.fillStyle=(i+j)%2?'#12152b':'white';ctx.fillRect(start+bar+4.5*i-5,progress-13+4.5*j,4.5,4.5)
 }
 const right=R-rightWidth;
 panel(right,T,rightWidth,100,dark,15,hudEdge);
 text('SCORE',right+15,T+29,small?16:14,'#ccdaff','left','Street');
 text(String(p.score).padStart(6,'0'),R-15,T+31,36,gold,'right');
 ctx.drawImage(images.shake,right+14,T+51,25,34);
 text(p.hits+' / '+r.jars.length,right+46,T+70,25,cyan,'left');
 ctx.drawImage(images.papi,R-87,T+51,30,36);
 text('× '+p.papi,R-52,T+70,25,'#ff94c4','left');
 if(count>0)return;
 const cooling=Math.max(p.cool,p.invul-1.4);
 const speed=Math.max(0,Math.round(p.v*3.6)),power=p.shake||p.surge||p.dash||p.boost;
 const floor=H-insets.bottom-(small?18:24);
 const draft=p.draft?'#084868ed':dark,charge=Math.floor(p.dad*10).toString().padStart(3,'0');
 const center=W*.5,j=r.jar,dx=(j?j.x:0)-p.x,dy=(j?j.y:2.55)-p.y;
 const ok=Math.abs(dx)<1.75&&Math.abs(dy)<1.5,accent=ok?'#88ffdc':gold;
 let nx=center,ny=floor-35;
 if(s||small){
  if(small)ny-=Math.min(330,174*displayRatio/unit);
  const width=small?211:196;
  const x=nx-112-width,b=nx+112;
  panel(x,ny-38,width,76,dark,14,hudEdge);
  text(speed,x+18,ny,50,power?cyan:'white','left');
  text('KM/H',x+width-15,ny+4,26,'#cbd8f8','right');
  panel(b,ny-38,width,76,draft,14,p.draft?cyan:hudEdge);
  text('DAD ZONE',b+15,ny,24,p.draft?cyan:'white','left');
  text(charge,b+width-15,ny,32,cyan,'right');
  if(!s){
   meter(x+7,ny+48,width-14,7,p.energy/100,cyan);meter(b+7,ny+48,width-14,7,1-cooling/2.3,gold);
   text('BOOST',x+width/2,ny+78,22,cyan);text('DASH',b+width/2,ny+78,22,gold)
  }
 }else{
  panel(L,floor-123,264,123,dark,14,hudEdge);
  text(speed,L+20,floor-88,49,power?cyan:'white','left');text('KM/H',L+103,floor-82,19,'#bac9f1','left');
  text('BOOST',L+21,floor-51,19,cyan,'left');meter(L+78,floor-57,164,11,p.energy/100,cyan);
  text('DASH',L+21,floor-25,19,gold,'left');meter(L+78,floor-31,164,11,1-cooling/2.3,gold);
  text(cooling?(Math.ceil(cooling*10)/10).toFixed(1)+' s':'SHIFT',L+240,floor-82,17,gold,'right','Street');
  panel(R-198,floor-120,198,55,draft,13,p.draft?cyan:hudEdge);
  text('DAD ZONE',R-182,floor-92,23,p.draft?cyan:'#dae5ff','left');
  text(charge,R-17,floor-92,28,cyan,'right');
 }
 panel(nx-102,ny-38,204,76,dark,14,accent);
 if(j)ctx.drawImage(images.shake,nx-89,ny-24,37,48);else text('END',nx-71,ny,24,gold);
 text(Math.max(0,Math.ceil((j?j.z:r.length)-p.z))+' M',nx-12,ny+1,32,'white');
 if(ok){
  ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.arc(nx+62,ny,19,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle=accent;ctx.stroke();
  ctx.beginPath();ctx.moveTo(nx+53,ny);ctx.lineTo(nx+60,ny+7);ctx.lineTo(nx+72,ny-7);ctx.lineWidth=4;ctx.stroke();ctx.restore()
 }else pointer(nx+62,ny,Math.atan2(Math.abs(dx)>1.72?dx:0,Math.abs(dy)>1.46?dy*1.45:0),23,accent)
}
// Keep the center of the road completely clear of chatter. The speaker's
// color and name identify them even when they are behind the player.
function sideBubble(r,goose){
 const saying=r.chat||r.say,a=saying?.a;
 const name=goose?'GOOSE':saying.name||r.names[a.id],phrase=goose?'HONK!':saying.msg||'Bob, why is your car purple?';
 const c=goose?gold:saying.name==='CLAUDIA'?pink:r.tones[a.id],w=goose?145:narrow?390:Math.min(338,.267*W),h=narrow?80:70;
 const x=W-insets.right-w-22,y=Math.max(insets.top+6,22)+116;
 const j=r.jar;
 if(j){
  const [jx,jy,k]=project(j.x,j.y,j.z);
  if(jx>x-k-12&&jy>y-h*.2-k*1.48&&jy<y+h+1.48*k+35)return
 }
 ctx.save();
 ctx.globalAlpha=goose?1:clamp((saying.end-r.time)*4,0,1);
 panel(x,y,w,h,'#f8fbff',14,'#200e47');
 ctx.fillStyle='#f8fbff';ctx.beginPath();ctx.moveTo(x+w-45,y+h-1);ctx.lineTo(x+w-22,y+h-1);ctx.lineTo(x+w-31,y+h+12);ctx.fill();
 panel(x+11,y+9,14,14,c,7,'#14173233');
 text(name,x+32,y+(narrow?20:17),narrow?18:14,'#4a337f','left','Street');
 fitText(phrase,x+w/2,y+h*.677,narrow?22:17,w-22,'#0a1030');
 ctx.restore()
}
function raceLabels(r){
 const p=r.p,j=r.jar;
 const points=[];
 if(j){
  const [x,y,k]=project(j.x,j.y,j.z);
  points.push({x,y,w:k*.88,h:k*1.39+27});
  if(!count&&j.z-p.z>3){
   const [ax,ay]=project(j.x,j.y+1.49,j.z);
   const px=clamp(ax,20,W-20),py=clamp(ay-14,126,H-120);
   if(ay>120&&ay<H-65)pointer(px,py,ax<14?-1.57:ax>W-14?1.57:Math.PI,clamp(k*.31,13,19),cyan)
  }
 }
 for(const a of r.rivals){
  const d=a.z-p.z,boss=a.id===1||a.kind===5;
  if((count||narrow)&&!boss||d<=.15||d>(boss?63:32)||a.won||r.rush?.a===a)continue;
  let [x,y]=project(a.x,a.y+(a.id===1?1.98:a.kind===5?2.74:1.4),a.z);
  if(count&&a.kind===5){x=Math.min(x-92,W/2-168);y+=35}
  const w=r.names[a.id].length*10+24;
  if(x<w/2||x>W-w/2||y<145+insets.top||y>H*.78)continue;
  if(points.some(b=>Math.abs(b.x-x)<b.w+w*.5&&Math.abs(b.y-y)<b.h+15))continue;
  points.push({x,y,w:w*.5,h:18});
  panel(x-w/2,y-26,w,25,'#080924e7',8,r.tones[a.id]);
  text(r.names[a.id],x,y-13,15,r.tones[a.id],'center','Street')
 }
 if(count)return;
 if(r.goose&&r.time-r.gt<.85&&r.goose>p.z-3)sideBubble(r,true);
 else if((r.chat||r.say)&&!r.rush&&!r.eggs.length)sideBubble(r,false);
}
function startTip(r){
 const n=Math.ceil(count),small=narrow;
 const y=small?Math.max(H*.231,insets.top+206):Math.max(175,H*.214);
 const shrink=clamp(1-(n-count)*5,0,1);
 text(n,W*.5,y,92+13*shrink,n===1?gold:'white','center','Sprint',11);
 fitText(r.track.name.toUpperCase(),W/2,y+64,small?26:20,W*.57,cyan,'Street',6);
 fitText('FINISH FIRST TO FREE CLAUDIA',W/2,y+94,small?22:17,W*.53,gold,'Street',5);
 const yHelp=H-insets.bottom-(small?345:touchUI()?78:87),width=Math.min(W-(touchUI()?605:85),1000);
 if(touchUI()){
  const w=small?628:Math.min(652,width);
  panel((W-w)/2,yHelp-44,w,87,dark,16,hudEdge);
  fitText('DRAG TO FLY   /   HOLD BOOST',W/2,yHelp-17,23,w-20);
  fitText('DASH THROUGH GOLD   /   TAP PAPI TO DROP',W/2,yHelp+17,20,w-22,gold)
 }else{
  const w=small?691:Math.min(W-393,984);
  panel((W-w)/2,yHelp-41,w,80,dark,15,hudEdge);
  const parts=[['WASD / ↑↓←→','Fly'],['SPACE','Boost'],['SHIFT','Dash'],['E','Drop PAPI'],['ESC','Pause']];
  let at=W/2-w*.5;
  for(const [key,label] of parts){
   let width=w*(key[0]==='W'?.277:key==='E'?.189:key==='SPACE'?.196:key==='ESC'?.16:.178);
   const size=small?14:18;
   ctx.font=size+'px Street';
   const keyWidth=ctx.measureText(key).width+18,full=keyWidth+ctx.measureText(label).width+10;
   const x=at+(width-full)*.5;
   panel(x,yHelp-31,keyWidth,31,'#293e60',6,'#b4e3ff99');
   text(key,x+keyWidth/2,yHelp-15,size,cyan,'center','Street');
   text(label,x+keyWidth+10,yHelp-15,size,'white','left','Street');at+=width
  }
  fitText('Collect SHAKES for speed. Dash through gold gates.',W/2,yHelp+18,17,w-20,gold)
 }
}
// Use the no-boost dash distance. The prompt remains valid if SHAKES expires
// before the gate. Leave one physics tick and one metre of margin.
function dashRange(type,v){
 const n=Math.floor(type.duration*120)-1,base=type.speed+type.dash;
 const minTravel=base*n/120+(v-base)*(109/120)*(1-(109/120)**n)/11;
 return Math.max(10,Math.min((type.duration-.075)*v+3,minTravel-1))
}
function callouts(r){
 const p=r.p,L=insets.left+(narrow?11:23),y=Math.max(insets.top+6,22)+116;
 if(r.zoneTime>0){
  const c=r.zone===4?gold:cyan,label=r.track.zones[r.zone].toUpperCase();
  ctx.save();ctx.globalAlpha=clamp(r.zoneTime*3,0,1);
  const w=Math.min(narrow?284:326,Math.max(179,label.length*14+38));
  panel(L,y,w,69,dark,11);panel(L,y+6,5,57,c,3);
  text('ZONE '+(r.zone+1)+' / 5',L+18,y+20,narrow?18:15,c,'left','Street');
  text(label,L+18,y+46,26,'white','left');ctx.restore()
 }
 if(r.promote>0){
  ctx.save();ctx.globalAlpha=Math.min(1,r.promote*3.5);
  const yy=y+(r.zoneTime>0?76:0);
  panel(L,yy,179,39,'#ffda45',9);
  text(r.rank===1?'IN THE LEAD!':place(r.rank).toUpperCase()+' PLACE',L+89,yy+20,24,'#140e32');
  ctx.restore()
 }
 const g=r.gate,dist=g?g.z-p.z:Infinity;
 let caption='',color='white',detail='';
 if(r.time<.78){caption='GO!';color=gold}
 else if(r.rush&&!r.rush.passed){
  const h=r.rush,danger=Math.abs(h.x-p.x)<1.65&&Math.abs(h.y-p.y)<1.4;
  caption=danger?'RED RUSH!':'HOLD CLEAR';detail=danger?'CLIMB, DIVE OR CHANGE LANES':'STAY OUTSIDE THE RED MARK';color=danger?'#ff5380':'#82ffbd';
  const [x,y,k]=project(h.x,h.y,p.z);
  ctx.save();ctx.setLineDash([16,8]);ctx.lineWidth=5;ctx.strokeStyle='#ff364c';ctx.translate(x,y);ctx.rotate(-scene.bank);
  ctx.strokeRect(-1.65*k,-1.4*k,3.3*k,2.8*k);ctx.restore()
 }else if(r.eggs.length){caption='EGGPLANT!';color='#ed90ff';detail='DODGE BOB’S SHOT'}
 else if(dist<Math.max(60,p.v*1.54)&&!p.dash){
  const cooling=Math.max(p.cool,p.invul-1.4);
  const now=cooling<=0&&dist<dashRange(r.type,p.v);
  caption=now?'DASH NOW!':'GOLD SHIELD';color=gold;
  detail=now?(touchUI()?'TAP DASH':'PRESS SHIFT'):cooling>0?'DASH RECHARGING':touchUI()?'GET READY TO DASH':'GET READY FOR SHIFT'
 }else if(p.invul>1.1){
  caption='CHECKPOINT REACHED';detail='EGO INTACT';color=gold
 }else if(r.tt>0){
  caption=r.msg;color=r.color;detail=r.note;
  if(touchUI())detail=detail.replace('PRESS E TO DROP','TAP PAPI TO DROP').replace('DASH WITH SHIFT','TAP DASH')
 }else if(p.draft){caption='DAD ZONE';detail='GRAB A SHAKE TO LAUNCH';color=cyan}
 else if(r.length-p.z<72){caption='FINAL STRETCH';color=gold}
 if(r.shakeTime>0&&!(narrow&&(r.chat||r.say))&&!caption.includes('SHAKES')&&!caption.includes('LAUNCH')){
  const x=W-insets.right-(narrow?14:26)-95,at=y+(((r.chat||r.say)&&!r.rush&&!r.eggs.length)?95:0);
  panel(x-96,at,192,38,'#06203cf9',10,cyan);
  text('SHAKES  +300',x,at+20,24,cyan)
 }
 if(caption){
  const top=narrow?Math.max(y+130,H*.216):Math.max(y+25,H*.191);
  fitText(caption,W/2,top,caption.length>15?41:51,narrow?W*.8:W*.37,color,'Sprint',9);
  if(detail)fitText(detail,W/2,top+40,narrow?21:18,narrow?W*.85:W*.35,'white','Street',6)
 }
}
