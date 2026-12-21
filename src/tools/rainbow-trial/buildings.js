import {T,world,box,wood,stamp,beam,stick,flush,geometry,texture} from '../first-scroll/palette.js';
import {mountPorter} from './porter.js';
import {millWork} from './mill.js';
import {riverFolk} from '../characters/river-folk.js';
import {ground,volumes} from '../first-scroll/ground.js';
import {end,deck,millY,sites} from './road.js';
import {sheet,tiledHall} from '../environment/wharf-forms.js';
import {bridgeBents,pavilionFrame,millWheel,millYard,inkTrade} from '../environment/wharf-mill.js';
const timber='#9d704b',light='#bd9569',dark='#694b37',slate='#617263',ochre='#b8844f';
const plank=(x,y,z,a,b,c,color=timber,rx=0,ry=0,rz=0)=>stamp(box,x,y,z,a,b,c,color,rx,ry,rz,wood);
const peg=(a,b,r=.09,c=dark)=>beam(a,b,r,c,r,stick,wood);
function group(x,y,z,parent=world){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
const mats=new Map(),ball=new T.SphereGeometry(1,14,10);
function part(parent,geo,c,x,y,z,a=1,b=1,d=1){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
  const m=new T.Mesh(geo,mats.get(c));m.scale.set(a,b,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
// Hipped roof in four folded sheets: concave slope and lifted corner tips.
export function roof(x,y,z,rx,rz,h,swap=false){
  const pos=[],idx=[],col=[],N=18,segments=4,base=new T.Color(slate);
  function point(side,u,v){
    const ridge=(rx>rz?(rx-rz)/rx:0),e=.23*Math.pow(Math.abs(u),4);
    const X=side%2===0?u*(v+(1-v)*ridge):Math.sign(side===1?1:-1)*(v+(1-v)*ridge);
    const Z=side%2===0?(side===0?-1:1)*v:u*v;
    const a=rx*X,b=rz*Z;return [x+(swap?b:a),y+h*(1-v)**1.75+e*v*v,z+(swap?a:b)];
  }
  for(let s=0;s<4;s++){
    const start=pos.length/3;
    for(let j=0;j<=segments;j++)for(let i=0;i<=N;i++){
      const pt=point(s,i/N*2-1,j/segments);pos.push(...pt);const c=base.clone().multiplyScalar(.93+.08*(i%2)+.08*j/segments);col.push(c.r,c.g,c.b);
      if(i&&j){const k=start+j*(N+1)+i;idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1);}
      if(j&&i%2===0)peg(point(s,i/N*2-1,(j-1)/segments),pt,.034,'#77806a');
      if(i&&j===segments)peg(point(s,(i-1)/N*2-1,1),pt,.069,dark);
    }
  }
  const m=new T.Mesh(geometry(pos,idx,col),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.castShadow=m.receiveShadow=true;world.add(m);
}
export function makeWorld(withPorter=false){
  const pins=[];
  for(let z=-end+.13,i=0;z<end;z+=.26,i++){
    let h=deck(0,z);const tilt=-Math.atan((deck(0,z+.05)-deck(0,z-.05))/.1);
    if(z>=2.45&&z<3.75){
      const k=pins.length,m=part(world,box,light,0,h-.075,z,3.58,.15,.252);pins.push({m,h,z,k});
      const join=sheet();
      for(const sign of [-1,1]){
        const x=sign*.401;
        join.face([[x-.033,.506,-.26],[x+.033,.506,-.26],[x+.020,.506,.26],[x-.020,.506,.26]],'#896749');
        join.block(sign*.505,-.055,0,.038,.54,.48,'#9f794e');
      }
      join.finish('repair-board-through-tenons',m);
    }else plank(0,h-.075,z,3.58,.15,.251,['#a47c56','#ac855e','#a17955'][Math.abs(Math.floor(Math.sin(i*2.4)*9))%3],tilt);
  }
  for(const x of [-1.66,1.66])for(let j=0;j<16;j++){
    const a=-end+j*2*end/16,b=a+2*end/16,y=deck(x,a),v=deck(x,b);
    plank(x,y+.47,a,.14,1.04,.14,dark);
    for(const lift of [.45,.87])peg([x,y+lift,a],[x,v+lift,b],.061,light);
    peg([x,y-.21,a],[x,v-.21,b],.14,timber);
  }
  bridgeBents(deck);
  const roofY=deck(0,0)+2.9;pavilionFrame(roofY);
  tiledHall(0,roofY,0,2.77,1.88,1.30,{cross:2.70,name:'bridge-cross-hipped-roof'});
  tiledHall(0,roofY+1.50,0,1.25,1.09,.61,{name:'bridge-raised-centre'});
  const fence=group(0,deck(0,5.44),5.44);
  for(const z of [-.05,.12]){const m=part(fence,box,z<0?dark:light,0,.52,z,3.23,.12,.10);m.rotation.z=z<0?.17:-.17;}
  for(const x of [-1.4,1.4])part(fence,box,dark,x,.45,0,.13,.96,.16);
  // The eastern ink stall and its suspended cloth sign.
  // Close the previous batch before stamping the stall. Its five timber
  // instances must never hide the bridge or mill when the roof disappears.
  const house=withPorter?group(0,0,0):null;
  if(house){house.name='East ink stall';flush();}
  const hy=ground(3.45,17.1);plank(3.45,hy+.53,17.1,2.1,.15,2.35,light);
  for(const x of [2.55,4.35])for(const z of [16.15,18.05])peg([x,hy-.35,z],[x,hy+2.45,z],.065);
  const stallRoof=tiledHall(3.45,hy+2.35,17.1,1.69,1.44,.77,{turn:Math.PI/2,name:'ink-stall-roof'});
  const stock=inkTrade(3.45,hy,17.1);
  plank(2.32,hy+1.7,16.75,.05,.93,.64,'#c6ae82');
  const line=group(2.52,hy+.65,16.7);part(line,box,dark,0,.1,0,.28,.19,.37);
  const coil=part(line,new T.TorusGeometry(.145,.045,8,18),ochre,0,.2,0);coil.rotation.x=Math.PI/2;
  if(house){house.add(stallRoof,stock,line);flush(house);}
  const luan=riverFolk(world,'luan',-1.43,ground(-1.43,15.35),15.35);luan.rotation.y=.24;
  for(let j=0;j<13;j++){const x=.25-j*.55,z=-14.8-.54*Math.sin(j/12*Math.PI);
    stamp(box,x,ground(x,z)-.034,z,.51,.10,1.18,j%3?'#ada789':'#bcb296',0,.10*Math.sin(j),0);}
  const wy=ground(...sites.wedge),wedge=group(sites.wedge[0],wy+.15,sites.wedge[1]);
  const key=part(wedge,box,ochre,0,0,0,.64,.18,.20);key.rotation.z=.16;
  for(let z=-15.55;z< -9.7;z+=.22){const t=T.MathUtils.clamp((z+15.6)/1.55,0,1);
    plank(-6.6,ground(-6.6,z)*(1-t)+millY*t-.09,z,3.6,.18,.215,light);}
  // Mill stands on the water side of the footway, leaving the sluice accessible.
  const mx=-10.45,mz=-10.3;
  for(const x of [mx-1.7,mx+1.7])for(const z of [mz-1.4,mz+1.4]){
    peg([x,-.6,z],[x,4.51,z],.17,timber);plank(x,3.25,z,.20,2.63,.20,dark);}
  plank(mx,1.68,mz,4.2,.22,3.7,light);
  plank(mx,4.10,mz-1.49,3.5,.56,.12,'#c4b294');plank(mx,1.84,mz-1.49,3.5,.18,.12,'#a38e73');
  plank(mx-.95,2.97,mz-1.49,1.58,1.63,.12,'#c4b294');
  plank(mx+.77,1.92,mz-1.53,1.86,.10,.22,dark);
  for(let i=0;i<9;i++)plank(mx-1.55+i*.39,2.25,mz+1.45,.33,.95,.10,timber);
  tiledHall(mx,4.55,mz,2.60,2.12,1.16,{name:'mill-half-hipped-roof'});volumes.push([mx-1.75,mx+1.75,mz-1.6,mz+1.6,1.6,4.6]);
  millYard(mx,mz,ground);
  const wheel=group(-9.45,1.55,-7.87);millWheel(wheel);
  for(let i=0;i<6;i++){const sack=part(world,ball,i%2?'#b7a17e':'#ac956f',mx-1.25+(i%3)*.51,1.99+.32*Math.floor(i/3),mz+.64,.36,.28,.35);
    sack.rotation.z=.11*Math.sin(i);}
  peg([-9.45,1.55,-8.90],[-9.45,1.55,-7.35],.14,timber);
  // Lower boards pass between the stone feet; the cap only passes the uprights.
  const sluice=group(-6.7,1.18,-9.42);sluice.name='sliding-sluice';
  for(let i=0;i<5;i++)part(sluice,box,i%2?dark:timber,0,i*.14,0,1.20,.138,.16);
  for(const x of [-7.55,-5.85]){
    stamp(box,x,.56,-9.43,.46,1.72,.69,'#9b9988');
    plank(x,2.47,-9.43,.20,2.78,.23,dark);
    plank(x,3.57,-9.43,.37,.22,.34,light);
  }
  plank(-6.7,3.82,-9.43,2.22,.20,.24,timber);
  peg([-7.78,3.48,-9.38],[-5.57,3.48,-9.38],.10,timber);
  peg([-6.99,3.48,-9.38],[-6.41,3.48,-9.38],.17,'#a08a65');
  for(const x of [-.49,.49])part(sluice,box,light,x,.28,.12,.09,.77,.075);
  part(sluice,box,dark,0,.65,0,1.46,.14,.19);
  const liftCord=part(world,stick,'#a8946d',-6.7,0,-9.40,.043,1,.043);
  const trough=group(-7.98,1.12,-8.84);trough.rotation.y=.39;trough.rotation.z=.13;
  part(trough,box,timber,0,0,0,3.17,.09,.55);
  for(const z of [-.28,.28])part(trough,box,dark,0,.075,z,3.17,.17,.055);
  const stream=part(trough,box,'#abc2b2',0,.07,0,3.1,.04,.46);
  const haze=new T.SpriteMaterial({map:texture(48,48,ctx=>{const g=ctx.createRadialGradient(24,24,0,24,24,23);
    g.addColorStop(0,'#fff5d8');g.addColorStop(1,'#fff5d800');ctx.fillStyle=g;ctx.fillRect(0,0,48,48);}),transparent:true,opacity:.18,depthWrite:false});
  const smoke=Array.from({length:3},()=>{const a=new T.Sprite(haze);world.add(a);return a;});
  const foam=group(-8.52,.05,-7.67);
  for(let j=0;j<17;j++)part(foam,ball,'#e0dcc3',Math.sin(j*13)*.69,0,Math.cos(j*7)*.38,.12+(j%3)*.09,.055,.12);
  const alan=riverFolk(world,'alan',withPorter?-5.49:-7.62,millY,-13.4),sieve=alan.getObjectByName('sieve');
  const walker=withPorter?null:riverFolk(world,'walker',0,0,0);
  const footSurface=(x,z)=>{
    if(Math.abs(z)>end)return ground(x,z);
    for(const {m} of pins)if(Math.abs(z-m.position.z)<.13){
      const a=m.rotation.z;return m.position.y+x*Math.tan(a)+.075/Math.cos(a);
    }
    return deck(x,z);
  };
  const porter=withPorter?mountPorter(world,footSurface):null;
  flush();
  const mill=withPorter?millWork(world,wheel):null;
  return {porter,house,mill,update(s,t,r,passable=s.repaired){
    if(isReduced())t=s.finishAt||0;
    fence.visible=!passable;line.visible=!s.line;wedge.visible=s.repaired&&!s.wedge;
    for(const {m,h,z,k} of pins){const fit=passable||k<(r?.joints??0);m.position.y=h-.075-(fit?0:.46);m.rotation.z=fit?0:(k%2?.14:-.17);m.position.z=z;}
    sluice.position.y=1.18+s.gate/10*1.4;foam.visible=stream.visible=s.seal;
    liftCord.scale.y=3.48-(sluice.position.y+.65);liftCord.position.y=3.48-liftCord.scale.y/2;
    smoke.forEach((a,i)=>{a.visible=s.seal;if(s.seal){const u=((t-s.finishAt)*.13+i/smoke.length)%1;
      a.position.set(mx-.65+u*.72,6.01+u*1.66,mz-.25);a.scale.setScalar(.35+u*.71);}});
    if(s.seal){wheel.rotation.z=-(t-s.finishAt)*Math.PI*.8;foam.scale.setScalar(.91+.12*Math.sin(t*9));}
    if(walker){walker.visible=s.seal;if(s.seal){const z=Math.sin(t*.24)*10;walker.position.set(.94,deck(.94,z),z);walker.rotation.y=Math.cos(t*.24)>0?0:Math.PI;}}
    luan.rotation.z=.014*Math.sin(t*1.3);sieve.rotation.x=.12*Math.sin(t*1.7);
  }};
}
import {isReduced} from '../shared/presentation.js';
