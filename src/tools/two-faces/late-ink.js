import * as T from 'three';
import {atelier,joint,hue} from '../environment/summit-workshop.js';

export {T,atelier,joint,hue};
export const ink='#494d43',silk='#ddcfaa',seal='#965343',reed='#b59a69',jade='#71998f';
export const clamp=n=>Math.max(0,Math.min(1,n));
export const smooth=n=>{const u=clamp(n);return u*u*(3-2*u);};
export function shape(parent,name,x,y,z,draw){
  const a=atelier(name,x,y,z,parent);draw(a);return a.finish();
}
export function paper(parent,name,text,w,h,x,y,z,background=silk,color=ink){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,512,256);
  ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(10,10,492,236);
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
  const rows=text.split('\n');ctx.font='bold '+(rows.length>1?67:82)+'px "Songti SC", SimSun, serif';
  rows.forEach((r,i)=>ctx.fillText(r,256,128+(i-(rows.length-1)/2)*91,470));
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);mesh.name=name;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
export const sealOutline=[[.21,.05],[.21,-.2],[-.21,-.2],[-.21,.2],[.08,.2],[.08,.11],[.17,.11]];
export const sealMarks=[[-.12,.11,.13,0],[-.055,.11,0,-.21],[-.13,-.05,.15,0],[.07,.03,0,-.14],[.035,-.08,.10,0]];
export function impression(a,x,y,z,k=1){
  // One broken upper-right corner is shared by all three material impressions.
  a.line(sealOutline.map(([u,v])=>[x+u*k,y+v*k,z]),.023*k,seal,true);
  for(const [u,v,du,dv] of sealMarks){
    a.rod([x+u*k,y+v*k,z],[x+(u+du)*k,y+(v+dv)*k,z],.014*k,seal,true);
  }
}
export function faces(t,s,offset=0){
  if(s.done||s.completing)return {front:true,back:false};
  if(s.view==='front'||s.view==='back')return {front:s.view==='front',back:s.view==='back'};
  if(s.still)return {front:true,back:true};
  const u=(t+offset)%6.7,back=u>3.2&&u<3.56||u>4&&u<4.68;
  return {front:!back,back};
}
export function ring(parent,name,r,color){
  const mesh=new T.Mesh(new T.TorusGeometry(r,.018,5,64),new T.MeshBasicMaterial({color}));
  mesh.name=name;parent.add(mesh);return mesh;
}
