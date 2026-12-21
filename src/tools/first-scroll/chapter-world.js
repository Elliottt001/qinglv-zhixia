import {T,world,texture,pigments} from './palette.js';
import {riverFolk} from '../characters/river-folk.js';
import {carving,joinery,roofwork,riverboat,isletBank} from '../environment/dwellings.js';
import {floor,ground,barriers,obstacles,volumes} from './ground.js';
import {shoals,lights,eddies} from './crossing.js';
import {shallowPoint,shallowPilot} from './shallow-path.mjs';
export const points={poem:[1,22.4],tinder:[1.35,16.6],axun:[-5.55,-9.35],lamp:[-7.95,-7.45],
  gallery:[-8.55,-9.75],boat:[-6.8,-6.48],gate:[-35.45,0]};
export const anchors={start:[1,23,0],village:[1.24,16.9,0],dock:[-6.8,-9.1,Math.PI],island:[-30.85,0,Math.PI/2]};
const v=(x,y,z)=>new T.Vector3(x,y,z),mats=new Map(),unit=new T.BoxGeometry(),log=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,18,12);
function material(c){
  if(typeof c!=='string')return c;
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
  return mats.get(c);
}
function mesh(g,geo,c,x,y,z,a=1,b=1,d=1){
  const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;g.add(m);return m;
}
function group(x=0,y=0,z=0,parent=world){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;}
function beam(g,a,b,r,c){const dir=v(...b).sub(v(...a)),m=mesh(g,log,c,...a,r,dir.length(),r);
  m.position.addScaledVector(dir,.5);m.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return m;}
function box(g,c,x,y,z,a,b,d){return mesh(g,unit,c,x,y,z,a,b,d);}
function sphere(g,c,x,y,z,a,b,d){return mesh(g,ball,c,x,y,z,a,b,d);}
const oak='#75593f',bamboo='#aa9264';
function hut(x,z,k){
  const y=ground(x,z),g=group(x,y,z);g.scale.setScalar(k);
  const s=carving(),near=k>.9;
  s.box('#8e8672',0,-.22,0,3.15,.76,3.52);
  s.box(near?'#c2b8a1':'#b4ad98',0,1.1,0,3.05,2.18,3.45);
  for(const side of [-1,1]){
    for(const at of [-1.62,.54,1.62])s.box(oak,side*1.52,1.12,at,.115,2.26,.13);
    for(const h of [.24,1.93])s.box(oak,side*1.54,h,0,.10,.12,3.46);
    s.box('#80664c',0,2.12,side*1.72,3.24,.16,.13);
    s.box(oak,-.43,1.15,side*1.73,.12,2.23,.095);
    s.box('#716652',.57,1.30,side*1.74,.98,.75,.055);
    s.box('#b4a587',.55,1.30,side*1.78,.78,.54,.04);
    for(const at of [.34,.67])s.box(oak,at,1.3,side*1.81,.046,.57,.039);
  }
  s.box('#544c3e',-1.545,.96,-.51,.07,1.77,.90);
  s.box('#997856',-1.60,.94,-.71,.064,1.70,.45);
  s.box(oak,-1.59,1.88,-.51,.13,.12,1.07);
  s.box('#9b8e77',-1.61,.09,-.51,.21,.13,1.01);
  if(near){
    s.box('#887459',-1.58,1.21,1.10,.075,.72,.80);
    for(const at of [.92,1.22])s.box('#baa987',-1.631,1.21,at,.038,.57,.23);
    for(const at of [-1.52,1.56])joinery(s,-1.50,2.11,at);
    // A rolled rush blind leaves the lower half of the window in shade.
    s.beam([-1.67,1.58,.66],[-1.67,1.58,1.55],.079,'#b6a078');
    for(const at of [.81,1.37]){
      s.beam([-1.67,1.58,at],[-1.67,1.58,at+.031],.083,'#75644e');
      s.beam([-1.71,1.53,at],[-1.72,1.31,at+.02],.012,'#8e7859');
    }
  }else{
    s.box('#988663',0,1.65,1.83,2.55,.105,.43);
    for(const at of [-.94,.94])s.beam([at,1.30,1.74],[at,1.64,2],.048,oak);
  }
  roofwork(s,2.12,1.97,.92,{y:2.17,ridge:near?1.58:1.25,near,turn:true});
  if(near){
    s.box('#797868',.75,2.95,1,.36,.64,.37);
    s.box('#5c6055',.75,3.21,1,.44,.085,.45);
    s.box('#494c44',.75,3.26,1,.22,.022,.23);
  }
  s.finish(g,near?'smoke-house':'upper-village-house');
  barriers.push([x-1.53*k,z-1.7*k,x-1.53*k,z+1.7*k,.06],[x+1.53*k,z-1.7*k,x+1.53*k,z+1.7*k,.06],
    [x-1.53*k,z-1.7*k,x+1.53*k,z-1.7*k,.06],[x-1.53*k,z+1.7*k,x+1.53*k,z+1.7*k,.06]);
  volumes.push([x-1.6*k,x+1.6*k,z-1.8*k,z+1.8*k,y-.4,y+2.85*k]);return g;
}
function fisherman(){
  const [x,z]=points.axun,g=riverFolk(world,'axun',x,1.78,z);
  obstacles.push([x,z,.28]);return g;
}
function lantern(g,x,y,z,r){
  const h=group(x,y,z,g),paper=new T.MeshLambertMaterial({color:'#bab397',emissive:'#e7a64b',emissiveIntensity:0});
  const profile=[[-1.18,.53],[-.84,.86],[-.24,1],[.54,.94],[1.04,.70],[1.18,.50]];
  const skin=new T.LatheGeometry(profile.map(([v,w])=>new T.Vector2(w*r,v*r)),8);
  mesh(h,skin,paper,0,0,0);const frame=carving();
  for(const k of [-1,1])frame.form(log,'#674e3b',0,k*r*1.18,0,r*.64,.045,r*.64);
  for(let j=0;j<8;j+=2){const a=j*Math.PI/4;
    const edge=([v,w])=>[w*r*Math.sin(a),r*v,w*r*Math.cos(a)];
    for(let i=1;i<profile.length;i++)frame.beam(edge(profile[i-1]),edge(profile[i]),.008,oak);}
  frame.beam([0,1.22*r,0],[0,1.65*r,0],.012,'#9e8765');
  frame.beam([0,-1.22*r,0],[0,-1.65*r,.009],.014,'#98573b');
  frame.finish(h,'lantern-cane');return paper;
}
export function skiff(){
  const g=group(),pos=[],idx=[],colors=[],N=16;
  for(let j=0;j<=N;j++){let t=j/N*2-1,shape=.11+.89*Math.pow(Math.sin(Math.PI*j/N),.68),raise=.26*Math.pow(Math.abs(t),3);
    for(const [z,y,c] of [[-.50,.34,'#998462'],[-.36,.047,'#755f47'],[0,-.054,'#4c4c42'],[.36,.047,'#755f47'],[.5,.34,'#a48d68']]){
      pos.push(t*1.47,y+raise,z*shape);const cc=new T.Color(c);colors.push(cc.r,cc.g,cc.b);}
    if(j<N)for(let i=0;i<4;i++){let k=j*5+i;idx.push(k,k+5,k+1,k+1,k+5,k+6);}
    if(j){for(const s of [-1,1]){let k=(j-1)*15+(s<0?0:12),l=k+15;
      beam(g,pos.slice(k,k+3),pos.slice(l,l+3),.032,'#b8996d');}}
  }
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('color',new T.Float32BufferAttribute(colors,3));b.setIndex(idx);b.computeVertexNormals();
  mesh(g,b,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0);
  for(let i=-3;i<=3;i++)box(g,'#9b8260',i*.28,.24,0,.26,.07,.69-.055*Math.abs(i));
  box(g,oak,.68,.34,0,.21,.085,.81);const pole=beam(g,[-.67,-.1,.62],[.50,1.99,.3],.027,bamboo);
  return {g,pole};
}
export function course(u,lane){
  const [x,z]=shallowPoint(u,lane);return v(x,.025,z);
}
function island(){
  const g=group(-34.6,0,0),s=carving();
  isletBank(g,pigments(),0,3.45*.91,2.95*.91,1.02,.7);
  for(let i=0;i<14;i++)s.box(i%3?'#978165':'#a58e6d',2.02+i*.188,.958,0,.185,.13,1.66);
  for(const z of [-.7,.7])for(const x of [3.1,4.38]){
    s.beam([x,-.4,z],[x,1.09,z],.08,oak);
    if(x>4)s.beam([x,.68,z],[x,.83,z],.091,'#ac9670');
  }
  for(const x of [-1.68,.4])for(const z of [-.94,.94]){
    s.beam([x,1.02,z],[x,2.94,z],.088,oak);joinery(s,x,2.91,z,.36);
  }
  for(const z of [-.94,.94])s.box(oak,-.64,2.96,z,2.46,.16,.15);
  s.finish(g,'landing-bank-and-bents');
  const r=carving();roofwork(r,1.62,1.42,.76,{ridge:.62});
  r.finish(g,'landing-tea-shelter',-.64,3.02,0);
}
export function chapterWorld(){
  hut(3.53,16.4,1);hut(7.9,20.15,.78);const elder=fisherman();island();
  const [x,z]=points.tinder,y=ground(x,z);box(world,oak,x,y+.45,z,.7,.10,.48);
  for(const s of [-.25,.25])box(world,oak,x+s,y+.24,z,.09,.48,.28);
  const tinder=group(x,y+.56,z);beam(tinder,[-.17,0,0],[.18,.043,.04],.052,'#b2774d');
  const [lx,lz]=points.lamp,bracket=carving();
  bracket.beam([0,1.78,0],[0,3.45,0],.05,oak);
  bracket.beam([-.09,3.39,0],[.39,3.39,0],.034,bamboo);
  bracket.beam([0,3.13,0],[.22,3.37,0],.025,oak);
  for(const h of [3.34,3.37])bracket.beam([0,h,0],[0,h+.02,0],.057,'#ae9771');
  bracket.finish(world,'lashed-lamp-arm',lx,0,lz);
  const lamp=lantern(world,lx+.32,3.09,lz,.187);
  const boat=riverboat(world),courseItems=group(),guides=[],pilot=shallowPilot();
  boat.g.userData.riverWakeHull=true;
  function hoop(g,c,x,z,rx,rz){const m=mesh(g,new T.TorusGeometry(1,.034,5,46),c,x,.069,z,rx,rz,1);
    m.rotation.x=-Math.PI/2;return m;}
  shoals.forEach((h,i)=>{const p=course(h.at,h.lane),g=group(p.x,0,p.z,courseItems);
    for(let j=0;j<5;j++){let a=j*2.37,r=.17+j*.031;
      const m=mesh(g,new T.DodecahedronGeometry(1),'#414d49',Math.cos(a)*r,.091,Math.sin(a)*r,.24,.26+.11*(j%2),.22);
      m.rotation.set(i*.29,j*.43,.28*j);}
    hoop(g,'#c9baa0',0,0,.62,.64);for(let j=0;j<5;j++)beam(g,[.11*j-.3,.06,.35],[.11*j-.36,.35+.055*j,.41],.013,'#6c7253');});
  lights.forEach(h=>{const p=course(h.at,h.lane),g=group(p.x,0,p.z,courseItems);
    mesh(g,log,'#806748',0,.10,0,.21,.13,.21);const paper=lantern(g,0,.47,0,.165);paper.emissiveIntensity=.68;guides.push(g);});
  eddies.forEach(h=>{const p=course(h.at,h.lane);hoop(courseItems,'#d9b76f',p.x,p.z,.49,.37);hoop(courseItems,'#c6a75f',p.x,p.z,.59,.47);});
  const pulse=mesh(world,new T.RingGeometry(.95,1,90),new T.MeshBasicMaterial({color:'#86c5bb',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,0,0);
  pulse.rotation.x=-Math.PI/2;pulse.castShadow=false;
  const smoke=[],mist=new T.SpriteMaterial({color:'#e2debf',transparent:true,opacity:.18,depthWrite:false,
    map:texture(64,64,(ctx)=>{let grad=ctx.createRadialGradient(32,32,0,32,32,31);grad.addColorStop(0,'#fff');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);})});
  for(let i=0;i<8;i++){let s=new T.Sprite(mist);world.add(s);smoke.push(s);}
  const gateFog=Array.from({length:4},(_,i)=>{const s=new T.Sprite(mist);s.scale.set(5.2,.78,1);s.position.set(-12-i*2,.72+(i%2)*.24,-1+i*.32);world.add(s);return s;});
  const ripples=Array.from({length:17},(_,i)=>hoop(world,'#c8b880',-10-i*1.02,1.6*Math.sin(i*9),.24,.07));
  return {update(t,s,active,p,ink,tinderFound=false){
    if(isReduced()){t=0;ink=0;}
    tinder.visible=!s.tinder&&tinderFound;lamp.color.set(s.lit?'#e5ba71':'#abae98');lamp.emissiveIntensity=s.lit?.79+.07*Math.sin(t*2):0;
    elder.rotation.y=-.53+.04*Math.sin(t*.8);courseItems.visible=active;
    boat.pole.visible=!active;
    if(!active){boat.g.position.copy(course(0,1));boat.g.rotation.set(0,0,.017*Math.sin(t));}
    guides.forEach((g,i)=>g.position.y=.035*Math.sin(t*2+i));
    smoke.forEach((m,i)=>{m.visible=s.seal;let u=(t*.19+i/8)%1;m.position.set(4.28+u*.78,ground(3.53,16.4)+3.26+u*2.4,17.4);m.scale.setScalar(.35+.76*u);});
    gateFog.forEach((m,i)=>{m.visible=!s.seal&&!active;m.position.x=-12-i*2+.55*Math.sin(t*.16+i);});
    ripples.forEach((m,i)=>{m.visible=s.seal;m.scale.x=.22+.12*Math.sin(t*1.23+i);});
    pulse.visible=ink>0;if(pulse.visible){pulse.position.set(p.x,p.y+.046,p.z);pulse.scale.setScalar(.3+(1-ink)*6);pulse.material.opacity=ink*.48;}
  },sail(b,t){
    const [x,z]=pilot(b.u,b.lane),pos=v(x,.025,z),swing=Math.sin(t*3.3),stroke=b.boost>0?Math.sin(b.boost/.78*Math.PI):.2*swing;
    const roll=isReduced()?0:(b.bump>0?.12*Math.sin(b.bump*22):.024*swing);boat.g.position.copy(pos);if(!isReduced())boat.g.position.y+=.019*swing;
    boat.g.rotation.x=roll;boat.pole.rotation.z=.48+stroke*.45;return {point:v(pos.x,boat.g.position.y+.278,pos.z),roll,stroke};
  }};
}
import {isReduced} from '../shared/presentation.js';
