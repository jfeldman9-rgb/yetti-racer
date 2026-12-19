'use strict';
// Forward-positive Z, metres, Y up. The camera follows the local street tangent.
const imageNames='sky canyonSky peaksSky redRock iceRock pine back1 back2 back3 back4 cobbles facade0 facade1 facade2 facade3 bob yetti wing shake egg papi claudia taxi goose'.split(' ');
const images={},resources=Promise.all(imageNames.map(name=>new Promise((resolve,reject)=>{
 const im=images[name]=new Image();im.onload=resolve;im.onerror=()=>reject(Error('Could not load '+name));im.src='art/'+name+'.webp';
})));
function makePaint(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');draw(g,w,h);return c
}
function touchRacer(){
 return typeof touchUI==='function'?touchUI():typeof touch!=='undefined'&&touch.enabled()
}
function signage(){
 const paints={};
 paints.white=makePaint(24,24,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)});
 paints.glow=makePaint(128,128,g=>{
  let grad=g.createRadialGradient(64,64,0,64,64,64);
  ['#fff','#ffffffaf','#ffffff43','#ffffff16','#ffffff00'].forEach((c,i)=>grad.addColorStop([0,.1,.3,.6,1][i],c));g.fillStyle=grad;g.fillRect(0,0,128,128)
 });
 paints.lamp=makePaint(128,512,g=>{
  g.fillStyle='#090e25';g.fillRect(56,113,16,398);g.fillRect(42,433,44,79);g.fillRect(32,493,64,19);
  g.fillStyle='#b17655';g.fillRect(58,111,3,323);g.fillStyle='#6d355f';g.fillRect(68,111,4,323);g.fillRect(48,440,6,68);
  g.fillStyle='#0b1225';g.beginPath();g.moveTo(64,1);g.lineTo(80,30);g.lineTo(120,59);g.lineTo(92,156);g.lineTo(36,156);g.lineTo(8,59);g.lineTo(48,30);g.fill();
  g.fillStyle='#fff5ba';g.shadowBlur=19;g.shadowColor='#ff8900';for(let i=0;i<3;i++)g.fillRect(26+i*28,61,22,70)
 });
 const signs=[['I','#ff2698'],['HOTEL','#fa4897'],['★','#fb9e33'],['BAR','#22eaff'],['♫','#ab67ff'],['PAPI','#ff166f'],['☾','#57efff'],['GO','#e566fb']];
 signs.forEach(([label,color],i)=>paints['n'+i]=makePaint(144,360,(g,w,h)=>{
  g.fillStyle='#0f0c28';g.fillRect(10,2,124,352);g.shadowColor=g.strokeStyle=color;g.shadowBlur=17;g.lineWidth=5;
  g.strokeRect(17,12,110,333);g.strokeRect(17,12,110,333);
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  if(i===0){g.fillStyle='#fff0fb';for(let j=0;j<4;j++)for(let r of [[68,76,9,208],[37,70,72,9],[37,281,72,9]])g.fillRect(...r)}
  else{
   g.font='bold '+Math.min(94,296/label.length)+'px Arial';
   for(let j=0;j<label.length;j++)for(let k=0;k<4;k++)g.fillText(label[j],72,182+(j-(label.length-1)*.5)*Math.min(96,303/label.length))
  }
 }));
 paints.walk=makePaint(256,512,(g,w,h)=>{
  let b=g.createLinearGradient(0,0,w,0);
  ['#161329','#434564','#343855','#232341','#100e29'].forEach((a,i)=>b.addColorStop(i*.25,a));
  g.fillStyle=b;g.fillRect(0,0,w,h);
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   let x=j*w/6,y=i*h/12,b=w/6;
   g.fillStyle='rgba(0,0,25,'+Math.random()*.28+')';g.fillRect(x,y,b,b);
   g.strokeStyle='#0e0d27';g.lineWidth=1;g.strokeRect(x,y,b,b);
   g.fillStyle='#c3bffa46';g.fillRect(x+1,y+1,b-1,1)
  }
 });
 paints.post=makePaint(32,144,(g,w,h)=>{
  let b=g.createLinearGradient(0,0,w,0);['#ff9fcc','#15244b','#080f28','#041436','#8ed5ff'].forEach((a,i)=>b.addColorStop(i*.25,a));g.fillStyle=b;g.fillRect(0,15,w,h-15);g.beginPath();g.arc(16,16,16,0,7);g.fill();
  g.fillStyle='#ffe098';g.fillRect(0,31,w,9);g.fillRect(0,50,w,4)
 });
 paints.shield=makePaint(1024,384,(g,w,h)=>{
  let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#ffcf00ef');grad.addColorStop(.52,'#ff800032');grad.addColorStop(1,'#ffcd00cd');
  g.fillStyle=grad;g.fillRect(0,0,w,h);g.strokeStyle='#fff578ac';g.lineWidth=2;
  g.beginPath();for(let i=-1;i<18;i++)for(let j=0;j<7;j++)for(let k=0;k<7;k++){
   let a=k*Math.PI/3;g[k?'lineTo':'moveTo'](i*60+40*Math.cos(a),j*69+(i%2)*34.5+40*Math.sin(a))
  }g.stroke();g.strokeStyle='#fffab4';g.lineWidth=12;g.strokeRect(0,0,w,h);
  // The lit double chevrons and inset plate stay readable against either skyline.
  for(let side of [-1,1]){
   g.save();g.translate(512,192);g.scale(side,1);
   g.shadowColor='#ffd536';g.shadowBlur=22;
   for(let x of [205,285,365]){
    g.beginPath();g.moveTo(x,-60);g.lineTo(x-42,0);g.lineTo(x,60);
    g.strokeStyle='#f19100';g.lineWidth=30;g.stroke();
    g.strokeStyle='#fff9b6';g.lineWidth=16;g.stroke()
   }
   g.restore()
  }
  g.beginPath();g.moveTo(363,135);g.lineTo(391,113);g.lineTo(633,113);g.lineTo(661,135);g.lineTo(661,224);
  g.lineTo(512,272);g.lineTo(363,224);g.closePath();
  g.fillStyle='#332140ec';g.fill();g.strokeStyle='#ffda45';g.lineWidth=7;g.stroke();
  g.fillStyle='#fff8d5';g.font='101px Sprint';g.textAlign='center';
  g.fillText(touchRacer()?'DASH':'SHIFT',512,218);
 });
 for(let [id,txt,color] of [['finish','CLAUDIA','#ffa5cf'],['check','CHECKPOINT','#4cffe4']]){
  paints[id]=makePaint(768,96,(g,w,h)=>{
   g.fillStyle='#121333';g.fillRect(0,0,w,h);g.fillStyle=color;g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6);
   for(let i=0;i<7;i++)for(let j=0;j<4;j++)if((i+j)%2===0)for(let x of [i*21,w-i*21-21])g.fillRect(x,j*21+6,21,21);
   g.fillStyle='white';g.textAlign='center';g.font='77px Sprint';g.fillText(txt,384,75)
  })
 }
 paints.ring=raceRings();
 return paints
}
const vertexSource=`
attribute vec3 p;
attribute vec2 uv;
attribute vec4 tint;
uniform vec4 cam;
uniform vec4 lens;
uniform float mirror;
uniform vec4 track;
varying vec2 tc;
varying vec4 col;
varying float fog;
void main(){
 float dz=p.z-track.z;
 float z=dz+cam.z;
 vec2 xy=vec2(p.x-track.x-dz*track.y-cam.x,p.y*mirror-cam.y)*lens.x;
 vec2 v=mat2(lens.z,lens.w,-lens.w,lens.z)*xy;
 gl_Position=vec4(v.x*lens.y,v.y+cam.w*z,z*1.002-0.4,z);
 tc=uv; col=tint;fog=smoothstep(36.,track.w,z)*.94;
}`;
const baseFrag=`
precision highp float;
uniform sampler2D tex;
varying vec2 tc;
varying vec4 col;
varying float fog;
uniform vec3 haze;
`;
const streetFrag=baseFrag+`
uniform sampler2D water;
uniform vec2 res;
void main(){
 vec3 rock=texture2D(tex,tc).rgb;
 vec2 q=gl_FragCoord.xy/res;
 float ripple=rock.r*.7+rock.b*.3-.22;
 vec2 shift=vec2(ripple*.032,ripple*.15);
 vec3 refl=texture2D(water,q+shift).rgb;
 vec3 r2=texture2D(water,q-shift*.74).rgb;
 vec3 wet=(refl*.67+r2*.33)*vec3(.89,.84,1.06);
 vec3 color=rock*.82+(wet*wet*1.15+wet*.27)*(.81+ripple);
 color+=vec3(.12,.24,.44)*max(0.,ripple);
 gl_FragColor=vec4(mix(color,haze,fog),1.);
}`;
const riverFrag=baseFrag+`
uniform sampler2D water;
uniform vec2 res;
uniform vec2 flow;
void main(){
 vec2 q=gl_FragCoord.xy/res;
 vec3 a=texture2D(tex,tc*vec2(.31,.42)+flow.x*vec2(.017,.066)).rgb-.5;
 vec3 b=texture2D(tex,tc*vec2(.52,.69)-flow.x*vec2(.014,.035)).rgb-.5;
 vec2 d=(a.xy+b.yz)*vec2(.034,.082)*(1.-flow.y*.71);
 vec3 env=texture2D(water,q+d).rgb;
 vec3 shine=texture2D(water,q-d*.56).rgb;
 vec3 base=mix(vec3(.03,.13,.17),vec3(.035,.13,.31),flow.y);
 vec3 color=(env*.67+shine*.33)*mix(vec3(.84,.78,.75),vec3(.81,.84,.98),flow.y)+base*(.61+a.z+b.y*.33);
 color+=max(0.,a.x+b.y-.28)*vec3(.28,.45,.57);
 color+=smoothstep(.4,.85,env.r+shine.g*.28)*max(.0,b.z+.15)*vec3(.49,.29,.16);
 gl_FragColor=vec4(mix(color,haze,fog),1.);
}`;
const mainFrag=baseFrag+`
void main(){
 vec4 color=texture2D(tex,tc);
 if(color.a<.015)discard;
 gl_FragColor=vec4(mix(color.rgb*col.rgb,haze*color.a,fog),color.a)*col.a;
}`;
class Boulevard{
 constructor(canvas){
  this.canvas=canvas;
  const gl=this.gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL is disabled. Enable hardware acceleration and reload.');
  function program(v,f){
   let p=gl.createProgram();
   for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
    let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s)
   }
   ;['p','uv','tint'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
   let u={p};for(let n of ['cam','lens','tex','res','water','mirror','skybox','haze','flow','track'])u[n]=gl.getUniformLocation(p,n);
   return u
  }
  this.river=program(vertexSource,riverFrag);this.surface=program(vertexSource,streetFrag);this.objects=program(vertexSource,mainFrag);
  this.sky=program('attribute vec3 p;varying vec2 t;uniform vec4 skybox;void main(){t=p.xy*skybox.xy+skybox.zw;gl_Position=vec4(p.xy,.9999,1.);}',
   'precision mediump float;varying vec2 t;uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,t);}');
  this.buf=gl.createBuffer();this.dynamic=gl.createBuffer();
  const maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  this.compact=touchRacer()||maxTex<4096;
  this.level=this.compact?1:2;
  this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');this.vaultLights=[];this.playerCards=[];
  for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);
  this.a=new Float32Array(54*4000);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.DEPTH_TEST);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const skies=[images.sky,images.canyonSky,images.peaksSky];
  const texture=(image,wrap=false,mip=true)=>{
   let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
   if(mip)gl.generateMipmap(gl.TEXTURE_2D);
   const aniso=this.aniso;
   if(aniso&&wrap)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,2);
   return tex
  };
  let {sky,canyonSky,peaksSky,cobbles,...all}=images;Object.assign(all,signage());
  this.skyTex=[];this.uv={};
  // Keep only the current panorama on the GPU. Small iOS textures are capped at 2048.
  this.uploadSky=map=>{
   for(const tex of this.skyTex)if(tex)gl.deleteTexture(tex);
   this.skyTex.length=0;
   const image=skies[map],shrink=image.width>maxTex;
   const source=shrink?makePaint(1920,640,g=>g.drawImage(image,0,0,1920,640)):image;
   this.skyTex[map]=texture(source,false,false);
   if(shrink)source.width=source.height=1
  };
  const ripple=waves(this.compact?256:512);this.waves=texture(ripple,true);ripple.width=ripple.height=1;
  this.roadTex=texture(cobbles,true);
  let coords=this.uv;
  const atlas=makePaint(this.compact?2048:4096,2048,(g,W,H)=>{
   let factor=1,packed;
   do{
    packed=[];let x=5,y=5,h=0;
    const entries=Object.entries(all).map(([s,img])=>{
     let scale=(s.startsWith('facade')?.76:s.endsWith('Rock')?.91:s==='pine'?.63:s==='yetti'||s==='wing'?1:Math.min(1,336/img.height))*factor;
     return [s,img,Math.floor(img.width*scale),Math.floor(img.height*scale)]
    }).sort((a,b)=>b[3]-a[3]);
    for(let [s,img,w,hh] of entries){
     if(x+w>W-4){y+=h+9;x=5;h=0}
     packed.push([s,img,x,y,w,hh]);h=Math.max(h,hh);x+=w+9
    }
    if(y+h<H-3)break;
    factor*=.96
   }while(factor>.25);
   for(let [s,img,x,y,w,hh] of packed){
    g.drawImage(img,x,y,w,hh);coords[s]=[(x+1)/W,(y+1)/H,(x+w-1)/W,(y+hh-1)/H]
   }
  });
  this.atlas=texture(atlas);
  // Explicitly release scratch backing stores on Safari, where GC can lag behind WebGL.
  atlas.width=atlas.height=1;
  for(const im of Object.values(all))if(im instanceof HTMLCanvasElement)im.width=im.height=1;
  this.refl=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.refl);
  this.rw=this.compact?288:416;this.rh=this.compact?162:234;
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.rw,this.rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for(let dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.refl,0);
  let db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.rw,this.rh);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 setQuality(q){
  const level=q<.67?0:(this.compact||q<.88)?1:2;
  if((level===0)!==(this.level===0)){
   // Interpolate within one mip level on slow devices and avoid multisampling the ground.
   const gl=this.gl;
   gl.activeTexture(gl.TEXTURE0);
   for(const texture of [this.atlas,this.roadTex,this.waves]){
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,level?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR_MIPMAP_NEAREST);
    if(this.aniso&&texture!==this.atlas)gl.texParameterf(gl.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,level?2:1)
   }
  }
  this.level=level
 }
 bind(buf){
  const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);
  gl.vertexAttribPointer(1,2,gl.FLOAT,false,36,12);
  gl.vertexAttribPointer(2,4,gl.FLOAT,false,36,20)
 }
 // Interleaved vertex batches. Premultiplied alpha keeps the fur edges clean.
 vertex(p,u,v,c,a){
  let i=this.n,b=this.a;
  b[i]=p[0];b[i+1]=p[1];b[i+2]=p[2];b[i+3]=u;b[i+4]=v;
  b[i+5]=(c>>16)/255;b[i+6]=((c>>8)&255)/255;b[i+7]=(c&255)/255;b[i+8]=a;
  this.n+=9
 }
 quad(key,A,B,C,D,c=0xffffff,a=1){
  if(this.sorted){
   this.sorted.push({z:(A[2]+B[2]+C[2]+D[2])*.25,args:[key,A,B,C,D,c,a]});return
  }
  const uv=typeof key==='string'?this.uv[key]:key;
  this.vertex(A,uv[0],uv[1],c,a);this.vertex(B,uv[2],uv[1],c,a);this.vertex(C,uv[2],uv[3],c,a);
  this.vertex(A,uv[0],uv[1],c,a);this.vertex(C,uv[2],uv[3],c,a);this.vertex(D,uv[0],uv[3],c,a)
 }
 point(x,y,z){return [x+this.path(z),y,z]}
 project(x,y,z){
  const dz=z-this.z,d=dz+this.back,dx=(x+this.path(z)-this.origin-dz*this.slope-this.x)*this.f/d,dy=(y-this.y)*this.f/d;
  return {x:.5+(dx*this.cos-dy*this.sin)*this.aspect,y:this.horizon-(dy*this.cos+dx*this.sin),scale:this.f/d}
 }
 card(k,x,y,z,w,h,c=0xffffff,a=1,r=0){
  if(this.collect&&(k==='wing'||k==='yetti'||k.startsWith('back'))){
   this.playerCards.push({k,x,y,z,w,h,r});return
  }
  let [xx,yy,zz]=this.point(x,y,z),u=Math.cos(r),v=Math.sin(r),l=w*.5,b=h*.5;
  const pt=(i,j)=>[xx+u*i-v*j,yy+v*i+u*j,zz];
  this.quad(k,pt(-l,b),pt(l,b),pt(l,-b),pt(-l,-b),c,a)
 }
 flat(k,x,y,z,w,h,c=0xffffff,a=1){
  let l=x-w*.5,r=x+w*.5,b=z+h*.5,t=z-h*.5;
  this.quad(k,this.point(l,y,b),this.point(r,y,b),this.point(r,y,t),this.point(l,y,t),c,a)
 }
 wall(k,x,y,z,x2,y2,z2,c=0xffffff,a=1){
  this.quad(k,this.point(x,y2,z),this.point(x2,y2,z2),this.point(x2,y,z2),this.point(x,y,z),c,a)
 }
 line(x,y,X,Y,z,w,c){
  this.card('white',(x+X)*.5,(y+Y)*.5,z,Math.hypot(x-X,y-Y)+.02,w,c,1,Math.atan2(Y-y,X-x))
 }
 architecture(){
  let z0=Math.floor((this.z-15)/12),z1=z0+Math.ceil((this.far+15)/12);
  for(let i=z1;i>=z0;i--){
   const z=i*12,b=z+12;
   for(let s of [-1,1]){
    let idx=(i+200+(s===1?1:0)),j=[0,2,1,3,1,0,3,2,3,0,1,2,0,1,3,2][(idx* (s===1?7:1))%16],
      h=14+(idx*7%5)*1.1,x=s*(11.2+.53*((idx*3)%4)),light=[0xff439c,0x5afaff,0xffb45d,0xff37eb][j];
    this.wall('white',x,.05,z,s*15,h+.2,z,0x1a1833);
    this.wall('white',x,0,b,s*15,h,b,0x242140);
    this.wall('facade'+j,x,0,s<0?z:b,x,h,s<0?b:z);
    if(this.level||z-this.z<50){
    this.wall('white',x-s*.25,h-.12,z,x-s*.25,h+.13,b,0x595685);
    this.wall('white',x-s*.08,0,z,x-s*.08,.34,b,0x171627);
    this.wall('white',x-s*.34,h*.321,z,x-s*.34,h*.33,b,light);
    this.wall('white',x-s*.33,h*.312,z,x-s*.33,h*.321,b,0x3d2349)
    }
    this.flat('walk',s*11,.16,z+6,5.64,12);
    if(this.level||z-this.z<38)this.flat('glow',s*10.78,.165,z+6,4.85,11,light,.25);
    if(z-this.z<(this.level===0?33:56)){
     for(let q of [4.85,8.8]){
      this.flat('glow',s*8.5,.17,z+q,1.2,2,0x00011a,.86);
      this.card('post',s*8.49,.66,z+q,.21,1);
     }
     this.flat('glow',s*9.28,.174,z+1.9,2,5.5,0xffab6b,.32)
    }
    this.wall('white',s*8.19,0,z,s*8.19,.17,b,0x8588a9);
    this.flat('white',s*8.11,.185,z+6,.145,11.8,light);
    this.flat('white',s*7.7,.02,z+3,.076,4,0xffe1a1,.76);
    if(this.level||z-this.z<45)this.flat('glow',s*7.7,.025,z+6,5,10,light,.21);
    if(z-this.z>(this.level?96:76))continue;
    if(idx%2===1){
     let m=s<0&&i%8===1?0:1+(Math.floor(idx/2)+s+12)%7;
     this.card('n'+m,s*9.95,6.5,z+6,1.9,4.85);
     this.card('glow',s*9.95,6.5,z+5.94,5.6,8,m===0?0xff1f76:light,.28)
    }
    this.card('lamp',s*8.82,2.44,z+1.9,1.16,4.68);
    this.card('glow',s*8.82,3.94,z+1.83,3.9,3.9,0xffb567,.69);
    if(idx%5===2){
     this.card('white',s*8.58,1.52,z+4.1,1.86,1.94,0x11142e);
     for(let u=0;u<2;u++)for(let sign of [-1,1]){
      let dir=course(z+26)-2*course(z)+course(z-26)>0?1:-1;
      let ax=s*8.35+u*.63;
      this.line(ax,1.52+sign*.72,ax+dir*.41,1.52,z+4,.2,0x73fcff)
     }
    }
   }
   if(i%4===1&&z-this.z<(this.level?90:49)){
    for(let k=-11;k<11;k++){
     let y=8.5+k*k*.019;
     this.line(k,y,k+1,8.5+(k+1)*(k+1)*.019,z,.039,0x1d1937);
     this.card('white',k,y-.08,z-.02,.11,.17,0xffeeaa);
     this.card('glow',k,y-.08,z-.05,.99,.99,0xffb947,.71)
    }
   }
  }
 }
 cage(race){
  let z=race.length+8,open=race.rank===1?smooth((race.post-.12)/1.55):0;
  this.card('glow',0,3,z+3,16,14,0xff389f,.86);
  this.flat('glow',0,.04,z,14,16,0xffae3d,.7);
  this.flat('white',0,.19,z,6.7,4.4,0x7d3e56);
  this.card('white',0,.15,z-2.2,6.7,.29,0xffb036);
  for(let end of [-1.95,1.95]){
   for(let i=-4;i<=4;i++){
    let x=i*.72;if(end<0)x+=Math.sign(i||1)*open*3.1;
    if(Math.abs(x)>3.12||(!i&&end<0))continue;
    this.card('white',x,3.13,z+end,i%4===0?.16:.087,5.9,end<0?0xf8ad35:0x805b4c);
    this.card('white',x-.033,3.13,z+end-.03,.032,5.9,0xffeb88)
   }
   for(let y of [.48,5.62,5.92])this.card('white',0,y,z+end-.04,6.19,.13,0xffba33)
  }
  for(let s of [-1,1]){
   for(let i=0;i<=4;i++)this.card('white',3.02*s,3.13,z-1.95+i*.96,.16,5.9,0xe89321);
   this.line(s*3.09,5.98,0,6.8,z-2,.15,0xffdc48)
  }
  this.card('finish',0,7.22,z-1.94,8.72,1.09);
  this.card('claudia',0,2.48+.22*open,z-.16-open*2.49,3.14,4.46);
  if(open>.4)for(let i=0;i<34;i++){
   let d=(i*.789+race.post*.62)%1;
   this.card('white',Math.sin(i*5.27)*3.89,d*6,z-3,.087,.19,[0xff5984,0xffef50,0xffffff,0x61dfff][i%4],.94,i+race.post*5)
  }
 }
 objectsOnRoad(r,t){
  let p=r.p,near=z=>z-this.z<125&&z-this.z>-5;
  if(!r.map)for(let z of [68,386,633,913,1233,1341,1600,1817,2022]){
   if(!near(z))continue;
   let x=z%2===0?-7.46:7.54;
   this.card('taxi',x,1.25,z,3.25,2.5,0xffffff,smooth((z-p.z+2.25)/4));
   this.flat('glow',x,.1,z-1.5,4,5,0xff3300,.45)
  }
  let gz=r.goose&&near(r.goose)?r.goose:r.honks[0];
  if(near(gz)){
   let d=gz===r.goose?r.time-r.gt:0;
   this.card('goose',.65+smooth(d/.91)*7.35,.74+Math.abs(Math.sin(d*25))*.34,gz,1.36,1.5,0xffffff,1,Math.sin(d*23)*.14)
  }
  for(let z of r.checks)if(near(z)){
   const fade=smooth((z-p.z-1)/15);
   if(fade>.01)this.card('check',0,7.8,z,13.2,1.65,0xffffff,fade);
   for(let s of [-1,1]){
    this.card('white',s*6.55,3.5,z,.12,7,0x77ffe4,fade);
    this.card('glow',s*6.55,3.5,z-.04,2,13,0x22ffd2,.63*fade)
   }
   this.flat('white',0,.023,z,13,.32,0x62fede)
  }
  for(const g of r.gates)if(near(g.z)&&!g.done){
   this.card('shield',0,4.2,g.z,17.2,8.4);
   for(let s of [-1,1]){
    this.card('white',s*8.55,4.2,g.z,.18,8.4,0xffed83);
    this.card('glow',s*8.55,4.2,g.z-.01,3.8,15,0xffbe10,.86)
   }
   this.flat('glow',0,.03,g.z,23,12,0xffb300,.65)
  }
  for(const group of [r.jars,r.items])for(let a of group){
   if(a.hit||!near(a.z)||a.z<p.z-.8)continue;
   let jar=group===r.jars;
   let y=a.y+.119*Math.sin(t*4+a.z),size=jar?2.28:1.7,c=jar?0x00eeff:0xff2279;
   if(jar&&r.map===2)this.card('ring',a.x,y,a.z+.17,4.1,4.1,0xffffff,.98);
   this.card('glow',a.x,y,a.z+.14,size*2.6,size*2.8,c,.84);
   this.card(jar?'shake':'papi',a.x,y,a.z,size*.75,size,0xffffff,1,Math.sin(t*3+a.z)*.085);
   this.flat('glow',a.x,.05,a.z,3.5,6,c,.69);
   if(this.level||a.z-p.z<28)for(let i=0;i<5;i++){
    let b=t*2.3+i*1.256;
    this.card('white',a.x+Math.sin(b)*1.05,y+Math.cos(b)*1.28,a.z-.1,.068,.068,0xffffff,.9,b)
   }
  }
  // Dropped PAPI starts two metres behind the pilot. Keep it visible between
  // the pilot and chase camera until it drops below the frame.
  for(const m of r.mines)if(m.t>0&&near(m.z)){
   const fade=smooth((m.z-p.z+5)*.6);
   this.card('glow',m.x,m.y,m.z+.06,2.06,2.1,0xff2571,.65*fade);
   this.card('papi',m.x,m.y,m.z,.65,.82,0xffffff,fade,(12-m.t)*6)
  }
  for(let e of r.eggs){
   // Keep each egg in front of the camera until its one impact tick.
   const f=1-e.life/e.max,z=p.z+e.gap*(1-f);
   let x=mix(e.x,e.tx,f),y=mix(e.y,e.ty,f)+Math.sin(f*3.14)*2.3;
   this.card('glow',x,y,z+.12,3.5,3.5,0xff32ee,.75);
   this.card('egg',x,y,z,1.21,1.3,0xffffff,1,7*f)
  }
  if(near(r.length+8))this.cage(r)
 }
 racer(a,t,flash=false){
  let id=a.id,x=a.x,y=a.y,z=a.z;
  let spin=a.spin||0;
  let drive=a.shake||a.boost||a.dash||a.surge;
  let roll=-a.vx*.037+spin*8+(id?-.065:.38)*this.sin;
  const fade=id?clamp((z-this.z+1.85)/2.6,0,1):1;
  this.flat('glow',x,.058,z,4.5,3.5,0x030018,.88);
  if(drive||flash){
   this.card('glow',x,y,z+.15,6.1,4.4,flash?0xff101c:a.launch?0xffca1a:0x00cfff,.73*fade);
   this.flat('glow',x,.08,z,5,8,flash?0xff0022:0x00cfff,.45*fade)
  }
  const tint=flash&&Math.sin(t*27)>-.4?0xff2028:0xffffff;
  if(id===1){
   this.card('bob',x,y+.14,z,3.27,3.02,0xffffff,fade,roll*.27+spin*7);
   for(let s of [-1,1])this.card('glow',x+s*.93,y-.48,z-.1,1.38,.72,0xff1e36,.82*fade);
   return
  }
  const hover=a.kind===4,phase=id?t*(6.5+.19*id)+id:this.phase;
  const beat=Math.sin(phase),lift=hover?Math.sin(t*3.1+id)*.052:-Math.cos(phase)*.064;
  y+=lift;
  let wingColor=[0xffffff,0xffe8ce,0xe2f6ff,0xffefcc,0xc3fff9,0xefceff][a.kind];
  const b=(a.kind===5?3.92:!id?1.92:1.75)*(1-.012*Math.abs(a.vy||0));
  const co=Math.cos(roll),si=Math.sin(roll);
  // Halo on each portrait sits 19 texels from the top. Rotate its glow with the head.
  if(!id||flash||z-this.z<51){
   const flare=(drive?1.25:1)+.07*Math.sin(t*4.2+id);
   this.card('glow',x-.462*b*si,y+.462*b*co,z+.065,b*.78*flare,b*.34*flare,
    flash?0xff2d33:0xffc641,fade*(drive?.84:.65),roll)
  }
  this.collect=!id&&!this.atFinish;
  this.card(a.kind>0&&a.kind<5?'back'+a.kind:'yetti',x,y,z,b,b,tint,fade,roll);
  const root=a.kind===3?.19:.12;
  // Quicker power stroke, folded recovery and a tucked pose while dashing.
  const stroke=beat+.12*Math.sin(phase*2);
  const flap=hover?.145:mix(.10+stroke*.36-.012*(a.vy||0),.41,id?0:this.tuck);
  const span=(hover?1:.97-.11*Math.max(0,-Math.cos(phase)))*(id?1:1-.21*this.tuck);
  for(let s of [-1,1]){
   const ang=roll-s*flap,wx=s*b*1.16*span,wy=b*.709;
   const xx=x+b*(s*root*co-.18*si),yy=y+b*(.18*co+s*root*si);
   this.card('wing',xx+wx*.42*Math.cos(ang)-wy*.32*Math.sin(ang),yy+wx*.42*Math.sin(ang)+wy*.32*Math.cos(ang),z-.035,wx,wy,tint===0xffffff?wingColor:tint,fade,ang)
  }
  this.collect=false
 }
 // Composite the three player layers at display resolution, independent of the street scaler.
 hero(context,W,H){
  for(const part of this.playerCards){
   const q=this.project(part.x,part.y,part.z),sc=H*q.scale;
   context.save();context.translate(q.x*W,q.y*H);context.rotate(-this.bank-part.r);
   context.scale(sc*part.w,sc*part.h);context.drawImage(images[part.k],-.5,-.5,1,1);context.restore()
  }
 }
 render(r,t,count){
  let p=r.p,gl=this.gl,W=this.canvas.width,H=this.canvas.height;
  this.atFinish=r.done;
  if(!t||this.last==null||this.last>t){this.phase=0;this.zoom=0;this.tuck=0}
  const dt=clamp(t-(this.last||0),0,.15);
  this.phase+=dt*(p.dash||p.shake||p.boost?10.7:6.75);this.last=t;
  const target=p.dash||p.launch?1:p.shake||p.surge?.78:p.boost?.56:0;
  this.zoom=mix(this.zoom,target,1-Math.exp(-dt*(target>this.zoom?15:5)));
  this.tuck=mix(this.tuck,p.dash?1:0,1-Math.exp(-dt*10));
  let end=smooth(r.post/1.38),portrait=W<=H;
  let kick=r.jolt*Math.sin(t*99)*.25;
  this.aspect=H/W;this.z=p.z;
  const course=this.path=r.track.path;
  this.origin=course(this.z);this.slope=(course(this.z+10)-course(this.z-3))/13;
  this.back=8.3+Math.min(1,count/3)*1.1;
  this.horizon=mix(.448,portrait?.267:.49,end);
  const cruise=.98-.064*smooth((p.v-32)/26)-.11*this.zoom;
  this.f=mix(cruise*Math.min(1,W/H*1.09),portrait?Math.min(.63,1.49*W/H):Math.min(1.18,.78*W/H),end);
  this.x=mix(p.x*.83-p.vx*.037,portrait?0:-Math.min(10.3,.222/this.aspect*16.3/this.f),end)+kick;
  this.y=mix(p.y+clamp(2.98-p.y*.17-p.vy*.055,1.6,2.63),3.85,end);
  let bend=(course(this.z+18)+course(this.z-18)-2*this.origin)*.047;
  let bank=clamp(bend+p.vx*.006,-.238,.238)*.95*(1-end);
  this.bank=bank;this.sin=Math.sin(bank);this.cos=Math.cos(bank);
  this.n=0;this.playerCards.length=0;
  if(!this.skyTex[r.map])this.uploadSky(r.map);
  // Geometry stays in world space. Rebuild only on entering the next stretch of
  // road. The vertex shader applies the chase transform to both buffers.
  const section=Math.floor(this.z/8);
  if(section!==this.section||this.map!==r.map||this.level!==this.bakedLevel){
   this.section=section;this.map=r.map;this.bakedLevel=this.level;
   this.far=this.level===0?126:this.level===1?147:163;
   this.quad('white',[-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0]);
   for(let i=section*2-3;i<section*2+44;i++){
    let z=i*4,span=r.map?23:12;
    this.quad([0,0,6,1],this.point(-span,0,z+4),this.point(span,0,z+4),this.point(span,0,z),this.point(-span,0,z))
   }
   this.streetEnd=this.n/9;
   if(r.map)wilderness.call(this,r,t);else this.architecture();
   this.scenery=this.n/9-this.streetEnd;
   gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
   gl.bufferData(gl.ARRAY_BUFFER,this.a.subarray(0,this.n),gl.STREAM_DRAW);
   this.n=0
  }
  const streetEnd=this.streetEnd;
  // Blend pickups, shields, cutouts and their translucent glows back to front.
  this.sorted=[];
  // Blend light halos once all opaque vault panels have written depth.
  if(r.map===2)for(let l of this.vaultLights)this.card('glow',...l,5.8,5.8,0xd53dff,.83);
  this.objectsOnRoad(r,t);
  let playerAt;
  if(!r.done){
   for(let a of r.rivals){
    if(a.z-p.z>119||a.z-p.z< -1.85||a.won||r.rush?.a===a)continue;
    this.racer(a,t)
   }
   if(r.rush){
    let h=r.rush,u=smooth((h.t-1.06)/.82);
    let dx=h.s*(1-2*u)*5.4;
    this.racer({...h.a,x:h.x+dx,y:h.y,z:p.z+(1-u*2)*10.6,vx:h.s*8},t,true)
   }
  }
  const objects=this.sorted;this.sorted=null;
  objects.sort((a,b)=>b.z-a.z);
  for(let o of objects)this.quad(...o.args);
  if(!r.done){
   playerAt=this.n/9;this.racer(p,t);
   for(let i=0;i<r.fx.length;i+=this.level===0?2:1){
    const a=r.fx[i];
    this.card('white',a.x,a.y,a.z,.069,.21,parseInt(a.color.slice(1),16),Math.min(1,a.life*4),t*5+a.x)
   }
  }else if(end<1)this.racer({...p,x:mix(p.x,-7,end),y:p.y+5*end,z:p.z+2*end},t);
  let total=this.n/9;playerAt=playerAt??total;
  gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,this.a.subarray(0,this.n),gl.STREAM_DRAW);
  let use=(prog,tex,mirror)=>{
   gl.useProgram(prog.p);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.uniform1i(prog.tex,0);
   gl.uniform4f(prog.cam,this.x,this.y,this.back,1-2*this.horizon);
   gl.uniform4f(prog.lens,2*this.f,this.aspect,this.cos,this.sin);
   gl.uniform1f(prog.mirror,mirror);
   gl.uniform4f(prog.track,this.origin,this.slope,this.z,this.far);
   if(prog.haze)gl.uniform3fv(prog.haze,[[.17,.215,.47],[.75,.318,.245],[.21,.27,.63]][r.map])
  };
  const sy=r.map===1?.956:.98,skyH=r.map===1?.976:1.02;
  const skyX=(r.map?.50:.52)+this.slope*(r.map===1?.085:.053);
  // On slower GPUs cap just the mirror pass. The road, ripples, racers,
  // chase view and input still update on every frame. Refresh at once after a cut.
  if(this.level||r.done||!this.mirrorAt||t<=this.mirrorAt||t-this.mirrorAt>=.025||
     Math.abs(this.mirrorZ-p.z)>2.5||this.mirrorMap!==r.map){
   this.mirrorAt=t;this.mirrorZ=p.z;this.mirrorMap=r.map;
   this.bind(this.buf);
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);
   gl.viewport(0,0,this.rw,this.rh);gl.clearColor(.042,.093,.25,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.SCISSOR_TEST);
   gl.scissor(0,0,this.rw,Math.ceil(this.rh*.71));
   if(r.map){
    gl.disable(gl.BLEND);use(this.sky,this.skyTex[r.map],1);
    gl.uniform4f(this.sky.skybox,sy/this.aspect/3,sy,skyX,skyH-2*sy*(1-2*this.horizon));
    gl.drawArrays(gl.TRIANGLES,0,6)
   }
   gl.enable(gl.BLEND);use(this.objects,this.atlas,-1);gl.drawArrays(gl.TRIANGLES,streetEnd,this.scenery);
   this.bind(this.dynamic);gl.drawArrays(gl.TRIANGLES,0,playerAt);
   gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  gl.viewport(0,0,W,H);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  this.bind(this.buf);gl.disable(gl.BLEND);use(this.sky,this.skyTex[r.map],1);
  gl.uniform4f(this.sky.skybox,sy/this.aspect/3,-sy,skyX,skyH);
  gl.enable(gl.SCISSOR_TEST);gl.scissor(0,Math.floor(H*.35),W,H);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.disable(gl.SCISSOR_TEST);
  let base=r.map?this.river:this.surface;
  use(base,r.map?this.waves:this.roadTex,1);
  if(r.map)gl.uniform2f(base.flow,t,r.map-1);
  gl.uniform2f(base.res,W,H);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.refl);gl.uniform1i(base.water,1);
  gl.drawArrays(gl.TRIANGLES,6,streetEnd-6);
  gl.enable(gl.BLEND);use(this.objects,this.atlas,1);gl.drawArrays(gl.TRIANGLES,streetEnd,this.scenery);
  this.bind(this.dynamic);gl.drawArrays(gl.TRIANGLES,0,playerAt);
  gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,playerAt,total-playerAt);gl.enable(gl.DEPTH_TEST)
 }
}
