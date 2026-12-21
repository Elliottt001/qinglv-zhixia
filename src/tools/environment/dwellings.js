import * as T from 'three';

const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(1,1,1,10);
const stone=new T.DodecahedronGeometry(1), up=new T.Vector3(0,1,0);
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
paint.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vWash;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWash=position;');
  s.fragmentShader='varying vec3 vWash;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=vec2(vWash.x+.73*vWash.z,vWash.y+.29*vWash.z);
    float brush=sin(q.x*3.1+q.y*2.2+sin(q.y*4.3))*sin(q.y*5.1-.63*q.x);
    float line=q.y*59.+q.x*2.7+1.7*sin(q.x*3.3+brush);
    diffuseColor.rgb*=1.+.036*brush+.021*sin(line)*(1.-smoothstep(.5,2.6,fwidth(line)));`);
};
const slate=['#586c6d','#627578','#657879','#5e7172','#647577'];
const clay=['#a6997c','#ad9c7d','#b2a286','#ac997a','#b4a184'];
const timber='#805e45',endgrain='#a5825e',joint='#594d40',twine='#ad9772';

// A local, rigid piece of scenery. Transform positions AND normals once; the
// entire piece can then be culled, moved or rotated with a single draw.
export function carving(){
  const p=[],n=[],c=[],idx=[],color=new T.Color(),v=new T.Vector3(),w=new T.Vector3();
  const pose=new T.Object3D(),normal=new T.Matrix3();
  function vertex(x,y,z,nx,ny,nz){
    p.push(x,y,z);n.push(nx,ny,nz);c.push(color.r,color.g,color.b);
  }
  function form(geo,col,x,y,z,sx,sy,sz,orient){
    pose.position.set(x,y,z);pose.scale.set(sx,sy,sz);
    if(orient?.isQuaternion)pose.quaternion.copy(orient);else pose.rotation.set(...(orient||[0,0,0]));
    pose.updateMatrix();normal.getNormalMatrix(pose.matrix);color.set(col);
    const start=p.length/3,{position,normal:ns,color:cs}=geo.attributes,base=color.clone();
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(pose.matrix);w.fromBufferAttribute(ns,i).applyNormalMatrix(normal);
      if(cs)color.fromBufferAttribute(cs,i).multiply(base);
      vertex(v.x,v.y,v.z,w.x,w.y,w.z);
    }
    if(geo.index){for(const i of geo.index.array)idx.push(start+i);}
    else for(let i=0;i<position.count;i++)idx.push(start+i);
  }
  function beam(a,b,r,col,depth=r,square=false){
    const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)),len=dir.length();
    if(len<1e-6)return;
    form(square?cube:round,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,depth,
      new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function face(a,b,d,e,col){
    const start=p.length/3;
    const normal=v.fromArray(b).sub(w.fromArray(a)).cross(w.fromArray(d).sub(new T.Vector3(...a))).normalize();
    color.set(col);for(const pt of e?[a,b,d,e]:[a,b,d])vertex(...pt,normal.x,normal.y,normal.z);
    idx.push(start,start+1,start+2);if(e)idx.push(start,start+2,start+3);
  }
  function finish(parent,name,x=0,y=0,z=0){
    const geo=new T.BufferGeometry();
    for(const [key,arr] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3));
    geo.setIndex(idx);geo.computeBoundingSphere();
    const m=new T.Mesh(geo,paint);m.name=name;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  return {form,beam,face,finish,box:(...args)=>form(cube,...args),rock:(...args)=>form(stone,...args)};
}

// X is the ridge axis; local coordinates also allow a quarter turn for a
// village gable. The tile rolls are part of the skin, not rows of cylinders.
export function roofwork(s,rx,rz,h,{y=0,ridge=rx*.45,turn=false,near=false,reed=false}={}){
  const rot=(x,h,z)=>turn?[z,h,-x]:[x,h,z];
  function point(side,u,t,relief=0){
    const span=rx+(ridge-rx)*t, flank=side%2===1, sign=side<2?1:-1;
    const x=flank?sign*span:u*span,z=flank?u*rz*(1-t):sign*rz*(1-t);
    const lift=Math.min(reed?.07:.23,h*.19)*Math.abs(u)**3*(1-t)**2;
    return rot(x,y+h*Math.max(0,t)**(reed?1.12:1.62)+lift+relief,z);
  }
  const tiles=reed?clay:slate;
  for(let side=0;side<4;side++){
    const flank=side%2===1, runs=Math.max(5,Math.round(2*(flank?rz:rx)/(near?.21:.34)));
    const rows=near?6:4;
    for(let i=0;i<runs;i++){
      const u=2*i/runs-1,du=2/runs;
      for(let j=0;j<rows;j++){
        const t=j/rows,nt=(j+1)/rows;
        const roll=(q,v)=>point(side,u+q*du,v,Math.sin(q*Math.PI)**6*(reed?.013:.035)*(1-v*.89));
        for(const [a,b] of [[0,.36],[.36,.55],[.55,.74],[.74,1]]){
          const tint=tiles[(i*7+side+(j===2&&i%5===0?2:0)+(a===.36?1:0))%tiles.length];
          const A=roll(a,t),B=roll(b,t),C=roll(b,nt),D=roll(a,nt);
          if(flank&&j===rows-1)s.face(A,B,D,null,tint);else s.face(A,B,C,D,tint);
        }
      }
      const a=point(side,u,0),b=point(side,u+du,0);
      const low=pt=>[pt[0],pt[1]-(reed?.15+.019*Math.sin(i*8.3):.085),pt[2]];
      s.face(a,b,low(b),low(a),reed?'#847251':'#495758');
      if(reed){
        for(const [f,length] of [[.16,.21],[.45,.33],[.77,.26]]){
          const u0=u+f*du,tip=point(side,u0,-.018-.012*Math.sin(i*9+f),-.11);
          s.face(tip,point(side,u0-du*.045,length,.018),point(side,u0+du*.088,length,.018),null,i%3?'#aa9770':'#9c8964');
        }
      }
      if(near&&i%3===1)for(const [a,b] of [[.015,.26],[.26,.61]])
        s.beam(point(side,u,a,-.14),point(side,u,b,-.14),.071,timber,.087,true);
    }
    for(let j=0;j<5;j++){
      if(!flank)for(const u of [-1,1])s.beam(point(side,u,j/5,.03),point(side,u,(j+1)/5,.03),reed?.045:.056,reed?'#978767':'#728080');
      for(let i=0;i<6;i++){
        const a=2*i/6-1,b=2*(i+1)/6-1,t=j/5,u=(j+1)/5;
        const A=point(side,a,t,-.095),B=point(side,b,t,-.095),C=point(side,b,u,-.095),D=point(side,a,u,-.095);
        s.face(A,B,flank&&j===4?D:C,flank&&j===4?null:D,'#796349');
      }
    }
  }
  const ridgeTone=reed?'#88795e':'#768384';
  s.beam(rot(-ridge,y+h+.03,0),rot(ridge,y+h+.03,0),.084,ridgeTone);
  for(const k of [-1,1])s.beam(rot(k*(ridge-.04),y+h+.035,0),rot(k*(ridge+.19),y+h+.115,0),.061,ridgeTone);
}

export function joinery(s,x,y,z,width=.48){
  s.box(timber,x,y-.18,z,.21,.19,.21);
  s.box(endgrain,x,y-.075,z,width,.13,.18);
  s.box(timber,x,y+.02,z,.17,.12,width*.94);
}

// Keep the original walkable ellipse flat. Only the exposed collar spreads
// into fractured ledges, below the jetty and outside the path.
export function isletBank(parent,material,x,rx,rz,top,phase){
  const s=carving(),N=44;
  function ring(i,j){
    const a=i%N/N*Math.PI*2,d=.066*Math.sin(3*a+phase)+.037*Math.cos(5*a-.4)+.019*Math.sin(9*a+.5);
    const r=[1.30+d*1.4,1.21+d,1.12+d,.998,.73][j],cs=Math.cos(a);
    const y=[-.56,.13+d*.55,.48+.12*Math.cos(2*a)+d,top,top][j];
    return [rx*r*cs,y,rz*r*Math.sin(a)];
  }
  const shade=(a,colors)=>colors[Math.sin(a*3+phase)>.53?2:Math.cos(a*5-.8)>.23?1:0];
  for(let i=0;i<N;i++){
    const a=i/N*Math.PI*2;
    for(let j=0;j<4;j++)s.face(ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j),
      j===0?'#7a867b':j===1?shade(a,['#94917c','#a0997f','#859182']):j===2?
        shade(a,['#aa9e82','#a7a588','#a89f85']):shade(a,['#aca382','#a8a587','#b4aa87']));
    s.face(ring(i,4),[0,top,0],ring(i+1,4),null,'#afa788');
  }
  for(const [a,k,h] of [[1.92,.74,.44],[2.1,.53,.33],[2.24,.29,.25],[-1.14,.83,.48],[-1.42,.44,.36],[.68,.59,.32]]){
    const v=a+phase*.23;
    s.rock(a<0?'#8e9989':'#9c9c86',1.12*rx*Math.cos(v),.38,1.13*rz*Math.sin(v),k,h,k*.83,[.24,v,.11]);
  }
  const m=s.finish(parent,'weathered-islet-bank',x,0,0);material.side=T.DoubleSide;m.material=material;return m;
}

export function riverboat(parent){
  const s=carving(),g=new T.Group();parent.add(g);g.name='river-skiff';
  const stations=[[-1.46,.058,.59],[-1.24,.27,.43],[-.82,.433,.355],[-.12,.50,.34],[.65,.463,.354],[1.13,.31,.41],[1.48,.046,.56]];
  const section=([x,w,h],sign)=>[[x,h,sign*w],[x,h*.53,sign*w*.89],[x,.035+(h-.34)*.62,sign*w*.65],[x,-.053+(h-.34)*.6,0]];
  for(let i=1;i<stations.length;i++)for(const k of [-1,1]){
    const a=section(stations[i-1],k),b=section(stations[i],k);
    for(let j=0;j<3;j++)s.face(a[j],b[j],b[j+1],a[j+1],['#917054','#79634d','#514f46'][j]);
    s.beam(a[0],b[0],.033,'#b79669');
    if(i===2||i===5)s.beam(b[0],b[2],.029,joint);
  }
  for(const at of [0,stations.length-1]){
    const a=section(stations[at],1),b=section(stations[at],-1);
    s.face(a[0],b[0],b[2],a[2],endgrain);
  }
  for(const [x,w] of [[-.72,.59],[-.43,.72],[-.14,.77],[.15,.76],[.44,.69],[.73,.60]])
    s.box('#9e805d',x,.24,0,.283,.072,w);
  for(const x of [-.86,.76])s.box(timber,x,.33,0,.145,.094,x<0?.81:.84);
  s.box(joint,.99,.34,.17,.11,.19,.09);
  // Two slack turns of painter's line around the bow thwart.
  let prev;
  for(let i=0;i<=28;i++){const a=i*.47,r=.073+i*.0018,pt=[.77+r*Math.cos(a),.395+i*.00055,.21+r*.72*Math.sin(a)];
    if(prev)s.beam(prev,pt,.014,twine);prev=pt;}
  s.beam(prev,[1.01,.4,.18],.014,twine);
  s.finish(g,'strakes-thwarts-and-painter');
  const o=carving(),len=Math.hypot(1.17,2.09,-.32);
  o.beam([0,-len/2,0],[0,len/2,0],.026,'#ac9867');
  for(const f of [-.36,-.13,.19,.41])o.box('#857853',0,len*f,0,.059,.021,.059);
  const pole=o.finish(g,'punting-pole',-.085,.945,.46);
  pole.quaternion.setFromUnitVectors(up,new T.Vector3(1.17,2.09,-.32).normalize());
  return {g,pole};
}
