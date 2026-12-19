'use strict';
const fronts=Array.from({length:5},()=>new Image());
const portraitLoad=Promise.all(fronts.map((img,i)=>new Promise((ok,fail)=>{
 img.onload=ok;img.onerror=()=>fail(Error('Could not load racer '+i));img.src='art/front'+i+'.webp'
})));
// Build a textured volume with two measured silhouettes. Distances to the fur
// outline control the relief of the chest, arms and feet on the two surfaces.
function shape(img,reverse,N){
 const c=makePaint(N,N,g=>{
  if(reverse){g.translate(N,0);g.scale(-1,1)}
  g.drawImage(img,0,0,N,N)
 });
 const data=c.getContext('2d').getImageData(0,0,N,N).data;
 const d=new Float32Array(N*N);
 for(let i=0;i<d.length;i++)d[i]=data[i*4+3]>45?N:0;
 for(let i=N+1;i<N*N-N-1;i++)d[i]=Math.min(d[i],d[i-1]+1,d[i-N]+1,d[i-N-1]+1.414,d[i-N+1]+1.414);
 for(let i=N*N-N-2;i>=N+1;i--)d[i]=Math.min(d[i],d[i+1]+1,d[i+N]+1,d[i+N-1]+1.414,d[i+N+1]+1.414);
 return d
}
class Garage{
 constructor(canvas){
  this.canvas=canvas;
  const gl=this.gl=canvas.getContext('webgl',{alpha:true,antialias:true});
  if(!gl)throw Error('Enable WebGL to view the racers.');
  const prog=this.prog=gl.createProgram();
  function add(type,src){
   let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(prog,sh)
  }
  add(gl.VERTEX_SHADER,`
   attribute vec3 p;
   attribute vec2 uv;
   uniform vec4 cam;
   uniform float scaleY;
   uniform vec2 wing;
   varying vec2 tc;
   varying float shade;
   void main(){
    tc=uv;vec3 q=p;
    if(abs(wing.x)>.1){
     float c=cos(wing.y),s=sin(wing.y);
     q=vec3(wing.x*(.19+p.x*c-p.y*s),.12+p.y*c+p.x*s,-.08-p.x*p.x*.36);
    }
    float X=cam.x*q.x+cam.y*q.z,Z=cam.x*q.z-cam.y*q.x;
    float w=1.-Z*.22;
    gl_Position=vec4(X*cam.z,q.y*scaleY+cam.w,-Z*.65,w);
    shade=.98+.13*Z;
   }`);
  add(gl.FRAGMENT_SHADER,`
   precision mediump float;
   uniform sampler2D skin;
   uniform float opacity;
   varying vec2 tc;
   varying float shade;
   void main(){
    vec4 pix=texture2D(skin,tc);
    if(pix.a<.075)discard;
    gl_FragColor=vec4(pix.rgb*shade,pix.a*opacity);
   }`);
  gl.bindAttribLocation(prog,0,'p');gl.bindAttribLocation(prog,1,'uv');gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  this.scaleY=gl.getUniformLocation(prog,'scaleY');this.opacity=gl.getUniformLocation(prog,'opacity');
  this.cam=gl.getUniformLocation(prog,'cam');this.wing=gl.getUniformLocation(prog,'wing');
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
  gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const make=(img,n,m,point)=>{
   let data=[],ids=[];
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m,k=j*(n+1)+i;
    data.push(...point(u,v,k));
    if(i<n&&j<m)ids.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
   }
   let buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
   let indices=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ids),gl.STATIC_DRAW);
   let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   return {buffer,indices,tex,len:ids.length}
  };
  this.feather=make(images.wing,22,12,(u,v)=>[(u-.082)*.79,(.82-v)*.58,0,u,v]);
  this.build=i=>{
   const n=90,back=i?images['back'+i]:images.yetti;
   const f=shape(fronts[i],false,n+1),b=shape(back,true,n+1);
   const face=(img,side)=>make(img,n,n,(u,v,k)=>{
    let d=side>0?f[k]:b[k],both=Math.min(f[k],b[k]);
    const depth=Math.sqrt(Math.min(d,23)/23)*.23+Math.min(1,both/3)*.045;
    const fist=Math.exp(-((v-.49)**2+(Math.abs(u-.5)-.3)**2)*88)*.13;
    const head=Math.exp(-((v-.24)**2+(u-.5)**2)*55)*.14;
    const toe=Math.exp(-((v-.83)**2)*60)*.1;
    return [u-.5,.5-v,side*depth+head+fist-toe,side>0?u:1-u,v]
   });
   return [face(fronts[i],1),face(back,-1)]
  };
  this.models=[];this.reset();
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);this.grab=e.clientX;this.move=this.target=this.angle};
  canvas.onpointermove=e=>{
   if(this.grab!=null)this.angle=this.target=this.move+(e.clientX-this.grab)*.012
  };
  canvas.onlostpointercapture=()=>{this.grab=null};
  document.getElementById('spin').onclick=()=>{this.target+=Math.PI};
 }
 reset(){this.angle=-.23;this.target=0;this.grab=null}
 draw(mesh,side=0,flap=0){
  const gl=this.gl;
  gl.uniform2f(this.wing,side,flap);
  gl.bindTexture(gl.TEXTURE_2D,mesh.tex);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
  gl.drawElements(gl.TRIANGLES,mesh.len,gl.UNSIGNED_SHORT,0)
 }
 render(id,t){
  const c=this.canvas,g=this.gl,ratio=Math.min(1.5,devicePixelRatio);
  let w=Math.round(c.clientWidth*ratio),h=Math.round(c.clientHeight*ratio);
  if(!h||!w)return;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const parts=this.models[id]??=this.build(id);
  this.angle=mix(this.angle,this.target,.18);
  const rot=this.angle+(this.grab==null?.165*Math.sin(t*1.09):0);
  const turn=Math.cos(rot),width=Math.min(1.48*h/w,.94);
  g.uniform4f(this.cam,turn,Math.sin(rot),width,.04+Math.sin(t*2.2)*.034);
  g.uniform1f(this.scaleY,Math.min(1.48,width*w/h*1.11));
  // Expose the reverse relief only around the curved side of the model.
  if(Math.abs(turn)<.52){
   g.uniform1f(this.opacity,smooth((.52-Math.abs(turn))/.43));
   this.draw(parts[turn<0?0:1])
  }
  g.uniform1f(this.opacity,1);
  for(let d of [-1,1])this.draw(this.feather,d,id===4?-.2:-.13+.15*Math.sin(t*3.7));
  if(Math.cos(rot)<0)this.draw(parts[1]);else this.draw(parts[0])
 }
}
