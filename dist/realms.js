'use strict';
// Mapping from a station on the flight path to the vertical profile of each bank.
const inTunnel=z=>z>=980&&z<1510;
function bankWidth(track,z,side){
 if(track===0)return 8.18;
 if(track===2)return inTunnel(z)?10.8:10.5+1.9*Math.sin(z*.043+side)+2.9*(1+Math.cos(z*.029+side));
 const narrow=tracks[1].gates.reduce((n,g)=>Math.max(n,1-smooth(Math.abs(g-z)/68)),0);
 return (side>0?12.6:9.05)+(1-narrow)*(4.4+2.2*Math.sin(z*.044+side)+2.2*Math.sin(z*.016-side));
}
function waves(size=512){
 return makePaint(size,size,(g,w,h)=>{
  const pixels=g.createImageData(w,h);
  let data=pixels.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=x*Math.PI*2/size,b=y*Math.PI*2/size,i=(y*w+x)*4;
   data[i]=128+46*Math.sin(b*6+2*Math.sin(a*3+b))+29*Math.cos(b*17-a*3+4*Math.cos(a*2))+20*Math.cos(b*45+a*6+4*Math.cos(a*5+b))+14*Math.random();
   data[i+1]=125+50*Math.sin(a*11+b*7+6*Math.sin(a+b*5))+38*Math.sin(b*27-a*6)+24*Math.random();
   data[i+2]=144+35*Math.sin(a*4+b*9)+40*Math.sin(b*13+3*Math.cos(4*a))+30*Math.random();
   data[i+3]=255
  }
  g.putImageData(pixels,0,0)
 })
}
function raceRings(){
 return makePaint(256,256,g=>{
  g.beginPath();g.arc(128,128,104,0,Math.PI*2);
  g.shadowBlur=22;g.shadowColor='#01ffff';g.lineWidth=9;g.strokeStyle='#30efef';
  g.stroke();g.stroke();g.lineWidth=4;g.strokeStyle='white';g.stroke()
 })
}
function wilderness(r,t){
 this.vaultLights=[];
 const peak=r.map===2,first=Math.floor((this.z-13)/5),last=first+Math.ceil((this.far+20)/5);
 const uvSlice=(key,n,div=4)=>{
  const [l,v,h,y]=this.uv[key],d=(h-l)/div;
  return [l+n*d,v,l+(n+1)*d,y]
 };
 const arch=(z,i,delta=0)=>{
  const angle=i*Math.PI/12,R=10.8+delta;
  return this.point(R*Math.cos(angle),2.75+R*Math.sin(angle),z)
 };
 for(let i=last;i>=first;i--){
  let z=i*5,b=z+5,n=(i+400)%4;
  if(peak&&inTunnel(z)){
   // A vault of faceted ice with recessed luminous hoops.
   for(let s of [-1,1]){
    this.wall('iceRock',s*10.8,-.3,z,s*10.8,2.79,b,0x7749ab);
    this.wall('white',s*10.61,.3,z,s*10.61,.42,b,0xff62ff);
    this.wall('white',s*10.61,1.1,z,s*10.61,1.18,b,0x5defff);
    if(i%3===1)this.wall('white',s*10.59,.02,z,s*10.59,2.8,z+.42,0xf88fff)
   }
   for(let k=0;k<12;k++){
    const c=k%2?0x66379b:0x7646ad;
    this.quad(uvSlice('iceRock',n),arch(z,k+1),arch(b,k+1),arch(b,k),arch(z,k),c);
    if(i%3===1){
     this.quad('white',arch(z,k+1,-.09),arch(z+.42,k+1,-.09),arch(z+.42,k,-.09),arch(z,k,-.09),0xffbaff);
     this.quad('white',arch(z-.65,k+1,-.08),arch(z-.52,k+1,-.08),arch(z-.52,k,-.08),arch(z-.65,k,-.08),0xb624ff);
     if(z-this.z<(this.level?75:39)){
      let a=(k+.5)*Math.PI/12;this.vaultLights.push([10.43*Math.cos(a),2.73+10.43*Math.sin(a),z-.18])
     }
    }
   }
   continue
  }
  for(let s of [-1,1]){
   const left=s<0,a=bankWidth(r.map,z,s)*s,d=bankWidth(r.map,b,s)*s;
   if(!peak){
    // Continuous banks use shared vertices even where successive strata change height.
    const shelf=v=>2.9+.88*Math.sin(v*.053+s);
    const rim=v=>14+4.8*Math.sin(v*.033+1.3*s)+3.4*Math.cos(v*.051)+4.4*Math.cos(v*.015+2*s);
    function rockPoint(v,x,k){
     let y=[-.6,shelf(v),shelf(v)+1.4,rim(v)*.73+3,rim(v)+5][k];
     return [x+s*[0,.6,2+.58*Math.sin(v*.12),3.3+1.4*Math.cos(v*.183),5.2+1.6*Math.cos(v*.21+1)][k],y,v]
    }
    const c0=[0xbfa7ae,0xffdfcf,0xe8c0b2,0xffffff],c1=[0x976580,0xc58e91,0xd2968b,0xebaea4];
    let pts0=[],pts1=[];
    for(let k=0;k<5;k++){
     pts0.push(this.point(...rockPoint(z,a,k)));pts1.push(this.point(...rockPoint(b,d,k)))
    }
    const [u,v,U,V]=uvSlice('redRock',n),levels=[1,.82,.74,.28,0];
    for(let k=0;k<4;k++){
     this.quad([u,mix(v,V,levels[k+1]),U,mix(v,V,levels[k])],pts0[k+1],pts1[k+1],pts1[k],pts0[k],(left?c0:c1)[k])
    }
    if(!left){
     let l=roadHeight(z),h=roadHeight(b);
     this.quad('white',this.point(7.68,h,b),this.point(d+.15,h,b),this.point(a+.15,l,z),this.point(7.68,l,z),0x553b46);
     this.quad(uvSlice('redRock',n),this.point(7.68,l,z),this.point(7.68,h,b),this.point(7.68,-.3,b),this.point(7.68,-.3,z),0xb17870);
     for(let x of [7.72,11.76])this.quad('white',this.point(x,l+.02,z),this.point(x+.115,l+.02,z),this.point(x+.115,h+.02,b),this.point(x,h+.02,b),0xffc97b);
     this.quad('white',this.point(9.78,l+.02,z),this.point(9.9,l+.02,z),this.point(9.9,(l+h)/2+.02,z+2.5),this.point(9.78,(l+h)/2+.02,z+2.5),0xf1b667);
     this.card('post',7.82,l+.38,z,.15,.76);
     if(i%3===0)this.card('glow',7.82,l+.8,z,1.1,1.1,0xffaa47,.89)
    }
   }else{
    const high=v=>4.3+2.3*Math.sin(v*.031+s*2)+1.15*Math.cos(v*.061);
    this.quad(uvSlice('iceRock',n),this.point(a+5*s,high(z),z),this.point(d+5*s,high(b),b),this.point(d,-.3,b),this.point(a,-.3,z),0xe0efff);
    this.quad(uvSlice('iceRock',n),this.point(a+18*s,high(z)*2.3,z),this.point(d+18*s,high(b)*2.3,b),this.point(d+5*s,high(b),b),this.point(a+5*s,high(z),z),0xb7bbf7);
    if(i%3!==0){
     this.flat('iceRock',(a+d)/2-s*.3,.075,z+2,1.9+Math.sin(i),5,0xbadaff)
    }
    let size=6.5+Math.cos(i*81+s*33)*2.8;
    this.card('pine',a+4.1*s,high(z)*.62+size*.44,z,4.9*s,size,0xdeeaff);
    if(z-this.z<(this.level?93:64)){
     this.card('pine',a+8*s,high(z)*1.16+4,z+2,6.4,10.2,0x9cdafa);
     this.card('pine',a+1.12*s,.6+size*.25,z+1.4,2.8,.59*size);
    }
   }
   if(z<this.z+92&&i%7===1){
    let k=peak?a-s*.65:left?a-s*.52:11.95;
    let dir=Math.sign(this.path(z+24)+this.path(z-24)-2*this.path(z))||1;
    this.card('white',k,2.92,z,1.8,1.36,0x141334);
    for(let m of [-1,1])for(let q of [-1,1])
     this.line(k+.32*m-.18*dir,2.92+.5*q,k+.32*m+.22*dir,2.92,z-.02,.15,peak?0x98fff4:0xffcf4c)
   }
  }
 }
 if(peak&&980-this.z<165&&this.z<987){
  for(let k=0;k<12;k++){
   this.quad(uvSlice('iceRock',k%4),arch(980,k+1,15),arch(980,k+1),arch(980,k),arch(980,k,15),0xb185e8);
   this.quad('white',arch(979.8,k+1,.47),arch(979.8,k+1),arch(979.8,k),arch(979.8,k,.47),0xe18aff)
  }
 }
}
