import {T,world,box,orb,wood,stamp,beam,flush,geometry,pigments,walkingSurfaces,rand} from '../first-scroll/palette.js';
import {bayBackdrop} from '../first-scroll/landscape.js';
import {skiff} from '../first-scroll/chapter-world.js';
import {riverFolk} from '../characters/river-folk.js';
import {sheet,tiledHall,tone} from '../environment/wharf-forms.js';
import {willowCrown,archStones,bankWorks} from '../environment/wharf-banks.js';
import {lugRig,cargoHull,eddyMark,mooringLine} from '../environment/wharf-boats.js';
import {position,sailingPosition,route,winds} from './route.js';
import {banks,berths,fleetX} from './fleet.mjs';

export const spots={bridge:[16,12],fleet:[16,5.4],flag:[16,5.4],boy:[14.5,3.85],gate:[-33.6,-1]};
export const anchors={willow:[16,18.4,0],dock:[15.45,4.9,0],cape:[-28.8,-1,Math.PI/2],gate:[-33.15,-1,Math.PI/2]};
const inBank=(x,z,[cx,cz,a,b])=>((x-cx)/a)**2+((z-cz)/b)**2<=1;
const arch=z=>1.08+.98*Math.cos((z-12)*Math.PI/8)**2;
export function floor(x,z){
  if(Math.abs(x-16)<1.16&&z>=8&&z<=16)return {kind:'bridge',y:arch(z)};
  if(banks.some(k=>inBank(x,z,k)))return {kind:'bank',y:1.08};
  return {kind:'water',y:0};
}
export function advance(p,dx,dz){
  function move(x,z){
    if([[0,0],[.16,0],[-.16,0],[0,.16],[0,-.16]].some(([a,b])=>floor(x+a,z+b).kind==='water'))return false;
    if(Math.abs(floor(x,z).y-p.y)>.1)return false;
    p.x=x;p.z=z;p.y=floor(x,z).y;return true;
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
  for(let i=0;i<n;i++)if(!move(p.x+dx/n,p.z+dz/n)){move(p.x+dx/n,p.z);move(p.x,p.z+dz/n);}
}
const clay='#c0b495',stone='#a49d85',oak='#745b43';
function part(root,g,c,x,y,z,sx=1,sy=1,sz=1){
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  root.add(m);m.castShadow=m.receiveShadow=true;return m;
}
function line(g,pts,c,r=.023){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  return part(g,new T.TubeGeometry(curve,Math.max(10,pts.length*2),r,5,false),c,0,0,0);
}
function bank(cx,cz,a,b){
  const p=[],colors=[],idx=[],n=60;
  for(const [radius,y,col] of [[1.26,-.62,'#838672'],[1.13,.22,'#9e987d'],[1.045,.82,'#ada083'],[1,1.08,'#90a080'],[.69,1.08,'#a9ac86'],[0,1.08,'#b1ad8b']]){
    for(let j=0;j<n;j++){const t=2*Math.PI*j/n,wet=radius>1,delta=.45*Math.cos(3*t+cz)+.27*Math.sin(5*t+cx)+.19*Math.cos(8*t);
      const r=radius+(wet?(radius-1)*delta:radius===.69?.07*delta:0);
      p.push(cx+a*r*Math.cos(t),y+(wet?.12*delta:0),cz+b*r*Math.sin(t));const c=new T.Color(col).multiplyScalar(.95+.07*delta);colors.push(c.r,c.g,c.b);}
  }
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const k=j*n+i,l=j*n+(i+1)%n;idx.push(k,k+n,l);if(j<4)idx.push(l,k+n,l+n);}
  const m=pigments();m.side=T.DoubleSide;const mesh=new T.Mesh(geometry(p,idx,colors),m);mesh.receiveShadow=true;world.add(mesh);walkingSurfaces.push(mesh);
}
function bridge(){
  const p=[],idx=[],n=40;
  for(let j=0;j<=n;j++){
    const z=8+j*8/n,y=arch(z),soffit=-.34+1.82*Math.sqrt(Math.max(0,1-((z-12)/3.05)**2));
    for(const [x,h] of [[14.64,soffit],[14.64,y],[17.36,y],[17.36,soffit]])p.push(x,h,z);
    if(j)for(let k=0;k<4;k++){const a=(j-1)*4+k,b=(j-1)*4+(k+1)%4;idx.push(a,a+4,b,b,a+4,b+4);}
    if(j%4===2){const tilt=-Math.atan((arch(z+.02)-arch(z-.02))/.04);
      stamp(box,16,y+.008,z,2.34,.016,.031,clay,tilt);}
  }
  const m=part(world,geometry(p,idx),stone,0,0,0);walkingSurfaces.push(m);
  archStones(arch);
}
function shoreline(cx,cz,a,b){
  // Clumps rather than a uniform rim keep the landing and bridge approaches legible.
  for(const ang of (cx<0?[.45,.64,2.09,2.38,3.82,5.13]:cz>12?[.46,.72,2.32,2.57,3.83,5.98]:[.15,.36,1.12,2.22,3.18,5.92])){
    const x=cx+a*Math.cos(ang)*.98,z=cz+b*Math.sin(ang)*.98;
    if(Math.abs(x-16)<2.1||Math.hypot(x-14.3,z-4.35)<2||Math.abs(z+1)<1.75&&cx<0)continue;
    stamp(orb,x,1,z,rand(.29,.71),rand(.17,.31),rand(.25,.55),'#899987',.21,ang,.12);
    for(let k=0;k<8;k++){const px=x+rand(-.32,.32),pz=z+rand(-.22,.22),h=rand(.22,.68);
      beam([px,1.06,pz],[px+.12,1.06+h,pz+.04],.017,k%2?'#919b68':'#818c5c');
      stamp(orb,px+.09,1.03+h,pz+.03,.03,.15,.022,'#aba371',0,ang,-.29);}
  }
}
function hoop(g,x,z,r,c){
  const m=part(g,new T.TorusGeometry(r,.028,5,56),c,x,.075,z);m.rotation.x=-Math.PI/2;return m;
}
export function bayWorld(){
  const time=bayBackdrop((x,z)=>1-T.MathUtils.smoothstep(Math.min(...banks.map(([cx,cz,a,b])=>
    (Math.hypot((x-cx)/a,(z-cz)/b)-1.13)*Math.min(a,b))),0,3.2));
  banks.forEach(k=>{bank(...k);shoreline(...k);});bridge();
  bankWorks();
  for(const [x,z,s,seed] of [[12.7,18.9,1.20,3],[19.1,16.8,.92,6],[19.7,6.9,1.06,5],[-35.3,.86,1.10,9],[-31.4,-3.15,.87,4]])willowCrown(x,z,s,seed);
  // A low spillway feeds the willow channel behind the bridge.
  const weir=sheet();
  for(let j=0;j<8;j++){
    const z=9.1+j*.94,x=20.75+.64*Math.sin(j*.46);
    weir.block(x,.18,z,1.20,.94,1.09,j%3?'#949b85':'#a4a48b');
    weir.block(x+.32,.62,z,.58,.20,1.0,'#a6aa91');
    if(j===2||j===3||j===5){
      const pour=(u,v)=>[x-.06-.87*v,.68-.62*v*v,z-.38+.64*u+.06*v];
      for(let k=0;k<5;k++)for(let v=0;v<3;v++)weir.face([pour(k/5,v/3),pour((k+1)/5,v/3),
        pour((k+1)/5,(v+1)/3),pour(k/5,(v+1)/3)],k===2?'#cdcfb8':'#adbfb0');
    }
  }
  weir.finish('willow-feeder-weir');
  for(const [x,z,k] of [[19.75,21.3,1.08],[21.82,19.18,.80],[-35.35,-2.36,.74]]){
    const ry=1.08+1.75*k;
    tiledHall(x,ry,z,1.58*k,1.12*k,.74*k,{name:'bank-store-half-hip'});
    const h=sheet(),wall=1.08+.875*k;
    h.block(x,.96,z,2.55*k,.36,1.74*k,tone.stone);
    h.block(x,wall,z,2.43*k,1.75*k,1.60*k,tone.wall);
    for(const sign of [-1,1]){
      h.block(x+sign*1.19*k,wall,z+.81*k,.11*k,1.77*k,.11*k,tone.beam);
      h.block(x-1.22*k,wall+.13*k,z+sign*.39*k,.054*k,.62*k,.43*k,'#736e5a');
      h.block(x-1.255*k,wall+.13*k,z+sign*.39*k,.04*k,.64*k,.044*k,tone.end);
    }
    h.block(x,ry-.11*k,z+.82*k,2.51*k,.13*k,.13*k,tone.beam);
    h.block(x-.31*k,1.08+.61*k,z+.82*k,.53*k,1.23*k,.07*k,tone.beam);
    h.block(x+.66*k,wall+.12*k,z+.82*k,.44*k,.57*k,.07*k,'#817c67');
    h.finish('bank-store-framing');
  }
  for(let i=0;i<14;i++)stamp(box,15+i*.17,1.015,3.54,.163,.13,2.05,i%2?'#987956':'#ac8c65',0,0,0,wood);
  const flag=new T.Group();world.add(flag);flag.position.set(16.53,1.10,5.38);part(flag,box,oak,0,.51,0,.075,1.25,.075);
  part(flag,geometry([0,1.06,0,.76,1.21,.06,.42,.91,.09,.76,.79,.1,0,.83,0],[0,1,2,0,2,4,2,3,4]),'#90a063',0,0,0);
  stamp(box,16.53,1.24,5.38,.21,.30,.23,oak,0,0,0,wood);
  const knot=sheet();knot.rod([0,.81,0],[0,.91,0],.055,tone.hemp);
  knot.path([[.10,.87,.05],[.15,.76,.07],[.13,.65,.07]],.014,tone.hemp);
  knot.finish('wind-flag-lashing',flag);
  const boy=riverFolk(world,'zhou',14.02,1.08,4.55);boy.rotation.y=.7;boy.scale.setScalar(.91);
  const boats=[];for(const [x,z,k,ry,style] of berths){
    const g=cargoHull(world,style);g.position.set(x,.05,z);g.scale.setScalar(k);g.rotation.y=ry;
    const i=boats.length,sail=lugRig(g,{height:style==='lighter'?1.77:2.68,breadth:style==='lighter'?.77:1.37,canvas:i%3?'#d3c5a3':'#c2b69c'});
    const bow=g.localToWorld(new T.Vector3(1.26,.49,0));
    const tie=i<2?mooringLine(world,i===0?[11.08,.84,6.16]:[11.40,.84,7.64],bow.toArray()):null;
    boats.push({g,sail,tie});}
  const active=skiff(),yard=new T.Group();active.g.add(yard);yard.rotation.y=Math.PI;yard.position.x=-.48;
  active.g.userData.riverWakeHull=true;
  const sail=lugRig(yard,{height:2.76,breadth:1.41,offset:.14,trim:.48});const items=new T.Group();world.add(items);const spinners=[],lanterns=[];
  for(const h of route.hazards){const [x,z]=position(h.at,h.lane);
    if(h.name==='货船'){const g=cargoHull(items,'barge');g.position.set(x,.04,z);g.scale.setScalar(1.23);g.rotation.y=h.lane===2?0:Math.PI;lugRig(g,{breadth:1.38,canvas:'#beaa83'}).scale.y=.55;continue;}
    const g=new T.Group();items.add(g);g.position.set(x,0,z);spinners.push(g);
    eddyMark(g);
  }
  for(const l of route.lights){const [x,z]=position(l.at,l.lane),g=new T.Group();items.add(g);g.position.set(x,0,z);lanterns.push(g);
    const lamp=sheet();lamp.rod([0,.04,0],[0,.18,0],.25,tone.beam,.30,10);
    lamp.rod([0,.18,0],[0,.24,0],.22,tone.dark,.17,8);
    lamp.rod([0,.24,0],[0,.56,0],.15,'#e4c585',.18,8);
    lamp.rod([0,.56,0],[0,.69,0],.23,tone.lip,.06,8);
    for(let j=0;j<4;j++){const t=j*Math.PI/2;lamp.rod([.15*Math.cos(t),.24,.15*Math.sin(t)],
      [.18*Math.cos(t),.56,.18*Math.sin(t)],.015,tone.beam);}
    lamp.finish('floating-channel-lantern',g);}
  const leaves=sheet();for(const w of winds){for(const u of [0,.13,.44,.76,1]){
    const [x,z]=position(w.from+(w.to-w.from)*u,w.lane);
    const p=[x+.31,.073,z+.07],q=[x-.37,.073,z-.015];
    leaves.face([p,[x+.03,.073,z-.13],q],'#ebe5c8');
    leaves.face([p,q,[x-.05,.073,z+.075]],'#b9cbb6');
  }}
  const marks=leaves.finish('wind-lane-willow-strokes',items);marks.castShadow=marks.receiveShadow=false;
  route.eddies.forEach(h=>{const [x,z]=position(h.at,h.lane);hoop(items,x,z,.42,'#d4b474');});
  flush();
  const crewParent=boy.parent;
  return {time,update(s,b,t){
    if(isReduced())t=0;
    flag.visible=!s.flag;items.visible=!!b;
    const [x,z]=b?sailingPosition(b.u,b.lane):position(s.seal?1:0,1);
    active.pole.visible=!b;
    active.g.position.set(x,.05+.025*Math.sin(t*2.2),z);sail.scale.y=b?.sailing||s.seal?1:.64;
    spinners.forEach((m,i)=>m.rotation.y=-t*(.34+i*.027));lanterns.forEach((m,i)=>m.position.y=.04*Math.sin(t*2+i));
    boats.forEach(({g,sail,tie},i)=>{g.position.y=.05+.025*Math.sin(t*1.7+i);g.rotation.x=.022*Math.sin(t+i);
      sail.scale.y=s.seal?1:.16+.10*(i%3);if(tie)tie.visible=!s.seal;
      g.position.x=fleetX(i,s.seal,t);});
    if(b){if(boy.parent!==active.g)active.g.add(boy);boy.position.set(.9,.32,-.08);boy.rotation.y=Math.PI/2;}
    else{if(boy.parent!==crewParent)crewParent.add(boy);boy.position.set(s.seal?-28.75:14.02,1.08,s.seal?-2.15:4.55);boy.rotation.y=.7;}
    const roll=isReduced()?0:b?.bump>0?.13*Math.sin(b.bump*22):.023*Math.sin(t*2);active.g.rotation.x=roll;
    return {point:new T.Vector3(x-.48,active.g.position.y+.27,z),roll};
  }};
}
import {isReduced} from '../shared/presentation.js';
