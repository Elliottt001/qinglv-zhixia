import {T,world,orb,stamp,beam,flush,pigments,geometry,walkingSurfaces,texture} from '../first-scroll/palette.js';
import {bayBackdrop} from '../first-scroll/landscape.js';
import {riverFolk} from '../characters/river-folk.js';
import {atelier,cliffPines,hall,hue} from '../environment/summit-workshop.js';
import {vessel} from '../environment/summit-boats.js';
import {ferryPose} from '../shared/berthing.mjs';
import {isReduced} from '../shared/presentation.js';
import {pigments as inks} from './art.js';

export const at={gate:[0,22,0],beach:[0,5.1,0],pine:[0,-14.4,0],desk:[0,-23.9,0]};
export const sites={first:[0,16],net:[0,2],west:[0,-3.1],desk:[0,-24.7]};
const strips=[[14.7,24.5,3.9],[ -4.75,6.8,4.3],[-17.7,-13,3.1],[-27,-20.5,3.65]];
const elev=z=>1.03+Math.max(0,z-17)*.16+Math.max(0,-z-20.5)*.39;
const width=(a,b,r,z)=>r*(.74+.26*Math.sin(Math.PI*(z-a)/(b-a)));
const buildings=[[2.9,20,1.05],[-3,18.5,.76],[3.05,-.9,.79],[-3.2,-1.9,.68]];
export function floor(x,z){
  for(const [a,b,r] of strips)if(z>=a&&z<=b&&Math.abs(x)<width(a,b,r,z))return {y:elev(z),kind:'bank'};
  if(z<=-17.65&&z>=-20.55&&Math.abs(x)<1.08)return {y:1.03,kind:'bridge'};
  return {y:0,kind:'water'};
}
export function advance(p,dx,dz){
  function tryStep(x,z){
    if([[.18,0],[-.18,0],[0,.18],[0,-.18]].some(([a,b])=>floor(x+a,z+b).kind==='water'))return false;
    if(buildings.some(([a,b,k])=>Math.abs(x-a)<1.45*k+.16&&Math.abs(z-b)<1.1*k+.16)||Math.abs(x)<1.35&&z< -25.35)return false;
    Object.assign(p,{x,z,y:elev(z)});return true;
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075));
  for(let i=0;i<n;i++)if(!tryStep(p.x+dx/n,p.z+dz/n)){tryStep(p.x+dx/n,p.z);tryStep(p.x,p.z+dz/n);}
}
const oak='#7d6145',silk='#ebdfb7';
function shore(a,b,r){
  const pos=[],idx=[],cols=[];
  for(let j=0;j<=28;j++){const z=a+(b-a)*j/28,w=width(a,b,r,z),y=elev(z);
    const shelf=.59+.30*Math.sin(1.4*z)+.16*Math.cos(z*.78),netEdge=a===strips[1][0]&&Math.abs(z-2.1)<2?.18:shelf;
    for(const [x,h,c] of [[-w-netEdge,-.48,'#848775'],[-w-netEdge*.69,.12,'#a49f82'],[-w-netEdge*.26,y*.67,'#83917c'],
      [-w,y,'#929b79'],[-1.50,y,'#b9ad8a'],[0,y,'#c8b590'],[1.50,y,'#bcac85'],[w,y,'#949b77'],
      [w+shelf*.32,y*.74,'#87947d'],[w+shelf,.11,'#aba387'],[w+shelf+.22,-.48,'#848c7e']]){
      pos.push(x,h,z);const color=new T.Color(c);cols.push(color.r,color.g,color.b);}
    if(j)for(let i=0;i<10;i++){const k=(j-1)*11+i;idx.push(k,k+11,k+1,k+1,k+11,k+12);}
  }
  for(const j of [0,28]){
    const k=j*11,tip=j?b:a,wharf=[14.7,6.8,-4.75,-13].includes(tip);
    for(let i=0;i<10;i++){
      const u=k+i,v=u+1,from=pos.length/3,lintel=wharf&&(i===4||i===5);
      for(const n of [u,v]){
        const extent=Math.min(1,Math.max(0,(Math.abs(pos[n*3])-1.50)*1.6));
        pos.push(pos[n*3],lintel?elev(tip)-.15:-.52,tip+(j?1:-1)*extent*(.28+.24*extent));
        const shade=new T.Color(lintel?hue.beam:hue.foot);cols.push(shade.r,shade.g,shade.b);
      }
      idx.push(u,v,from,v,from+1,from);
    }
  }
  const m=pigments();m.side=T.DoubleSide;const mesh=new T.Mesh(geometry(pos,idx,cols),m);world.add(mesh);walkingSurfaces.push(mesh);mesh.receiveShadow=true;
}
function threads(points,color,parent=world){
  const m=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.LineBasicMaterial({color}));parent.add(m);return m;
}
function settlement(){
  buildings.forEach(([x,z,k],i)=>{
    const y=elev(z),rx=(i===0?1.78:i===3?1.52:1.67)*k,rz=(i===3?1.04:1.28)*k;
    const style=['academy','library','cottage','store'][i];
    hall('Island '+style,x,y,z,rx,rz,(i===0?2.02:1.71)*k,style);
    const base=atelier('Bank footing: '+style,x,y,z);
    // Foundation follows the bank down to the water, not a floating house at a dry-land Y.
    for(const u of [-rx*.73,rx*.73])for(const v of [-rz*.64,rz*.64]){
      base.block(u,-(y+.18)*.5,v,.23*k,y+.18,.25*k,hue.foot);
    }
    if(i===0){
      base.block(0,.21,-rz*.78,rx*1.56,.33,.18,hue.beam);
      for(const h of [.74,.91,1.05])base.block(-rx*.56,h,-rz*.81,.44,.1,.16,'#b8ac89');
      const pathSide=-rx*.82;
      base.block(pathSide,1.10,0,.12,.86,.93,hue.beam);
      base.block(pathSide-.06,1.13,0,.043,.63,.79,'#cfc4a2');
      for(const v of [-.22,.17])base.block(pathSide-.09,1.14,v,.045,.69,.034,hue.timber);
      base.block(pathSide-.10,1.24,0,.04,.032,.81,hue.timber);
    }else if(i===3){
      const u=.78*rx;
      base.rod([u,.12,-.50],[u+.15,.83,-.51],.042,hue.timber);
      base.rod([u,.12,.46],[u+.15,.83,.46],.042,hue.timber);
      base.rod([u+.15,.82,-.55],[u+.15,.82,.52],.045,hue.end);
      base.face([[u+.16,.82,-.40],[u+.16,.82,.12],[u+.21,.28,.14],[u+.20,.35,-.37]],'#889483');
    }
    base.finish();
  });
}
function landings(){
  for(const [z,side,style] of [[14.7,1,'academy'],[6.8,-1,'beach'],[-4.75,1,'west'],[-13,-1,'pine']]){
    const dock=atelier('Ferry stair: '+style,0,0,z),w=1.50;
    for(let i=0;i<11;i++){
      const s=(i-1)*.26*side;
      dock.block(0,elev(z+s)-.032,s,2*w,.08,.248,i===4?'#a18867':'#98805f');
    }
    for(const u of [-w,w]){
      dock.block(u,.42,side*.14,.16,1.23,.16,hue.beam);
      dock.block(u,.88,side*1.05,.13,.13,2.82,hue.timber);
    }
    dock.rod([side*w,0,-side*.31],[side*w,1.39,-side*.31],.098,hue.beam);
    for(const h of [1.09,1.15])dock.rod([side*w,h,-side*.31],[side*w,h+.04,-side*.31],.107,hue.cord);
    dock.finish();
  }
  const b=atelier('Pine bridge: keyed stringers',0,1.03,-19.10);
  for(const x of [-1.13,1.13]){
    b.block(x,-.14,0,.22,.25,3.28,hue.beam);
    for(const z of [-1.32,1.34]){
      b.block(x,-.32,z,.20,2.03,.21,hue.timber);
      b.block(x,.67,z,.24,.10,.27,hue.end);
      b.block(x,-.35,z,.31,.15,.35,hue.end);
      b.rod([x,-.90,z],[x,-.20,z*.23],.081,hue.beam,true);
    }
    b.block(x,.48,0,.103,.12,2.99,hue.timber);
    b.block(x,.47,1.46,.083,.067,.11,hue.end);
  }
  for(let j=0;j<14;j++)b.block(0,-.056,-1.44+j*.222,2.34,.11,.214,['#988062','#a38a68','#9c8465'][j%3]);
  b.finish();
}
function liftNet(){
  const x=-2.89,y=2.52,z=2.10,l=2.60,drop=1.78;
  const frame=atelier('Lift-net shore trestle',x,0,z);
  for(const side of [-1,1]){
    frame.rod([-.22,1.0,side*.52],[0,y+.06,side*.15],.082,hue.beam);
    frame.rod([.46,1.01,side*.39],[0,y-.13,side*.17],.060,hue.timber);
  }
  frame.rod([0,y,-.30],[0,y,.30],.094,hue.end);frame.finish();
  const boom=atelier('Lift-net pivot and balance stone',x,y,z);
  boom.rod([1.02,0,0],[-l,0,0],.067,'#9a895f');
  boom.rod([.65,-.092,0],[-l*.60,-.074,0],.047,'#aa9269');
  for(const u of [-l+.09,-1.27,.65])boom.rod([u-.045,-.025,0],[u+.045,-.025,0],.09,hue.cord);
  boom.line([[.91,0,0],[.91,-.23,.1],[.91,-.39,0],[.91,-.23,-.1],[.91,0,0]],.018,hue.cord);
  boom.block(.91,-.28,0,.22,.23,.25,hue.foot);boom.finish();
  const basket=atelier('Suspended square net',0,0,0),r=1.12,grid=[];
  basket.rod([0,drop,0],[0,1.37,0],.031,hue.cord);
  for(const a of [-1,1])for(const b of [-1,1]){
    basket.line([[0,1.37,0],[a*.47,1.14,b*.47],[a*.91,.67,b*.91],[a*r,0,b*r]],.031,'#a79266');
    basket.rod([a*r,0,b*r],[-b*r,0,a*r],.015,hue.cord);
  }
  const sag=(a,b)=>-.48*(1-a*a)*(1-b*b),pt=(a,b)=>[a*r,sag(a,b),b*r];
  for(let i=0;i<=14;i++)for(let j=0;j<14;j++){
    const a=i/7-1,b=j/7-1,c=b+1/7;
    grid.push(...pt(a,b),...pt(a,c),...pt(b,a),...pt(c,a));
  }
  threads(grid,'#736f59',basket.g);basket.finish();
  function pose(lift){
    const theta=.22-.56*lift;boom.g.rotation.z=theta;
    basket.g.position.set(x-l*Math.cos(theta),y-l*Math.sin(theta)-drop,z);
  }
  pose(0);return pose;
}
function margins(){
  for(const [x,z,w] of [[-3.7,16,.83],[4.14,.9,.63],[-3.68,-3.62,.74],[2.98,-14.79,.56],[-3.43,-23.3,.86]]){
    const b=atelier('Riverbank shale and sedges',x,0,z),sign=Math.sign(x);
    for(const [u,h,v] of [[.12,.43,-.25],[.36,.26,.21],[-.10,.64,.12]]){
      b.block(sign*u,h-.22,v,w,.43,.56,hue.foot,.08,sign*.37,-.14*sign);
      b.block(sign*u,h+.006,v,w*.85,.065,.50,hue.moss,.08,sign*.37,-.14*sign);
    }
    for(let i=0;i<9;i++){
      const u=w*.42*Math.sin(i*7.34),v=.34*Math.cos(i*1.74),h=.63+.29*Math.sin(i*.87);
      b.face([[u-.025,.29,v],[u+.027,.29,v+.013],[u+sign*.10,h*.82,v-.025],[u+sign*.18,h,v-.09]],'#949973');
    }
    b.finish();
  }
}
function paintingDesk(y){
  const z=-25.85,b=atelier('Mortised painting table',0,y,z),top=.866;
  b.block(0,top-.061,0,2.54,.122,1.01,hue.end);
  for(const side of [-1,1]){
    b.block(0,.68,side*.40,2.22,.19,.07,hue.beam);
    for(const v of [-.35,.35]){
      const foot=elev(z+v)-y;
      b.block(side*1.08,(foot+top)/2,v,.13,top-foot,.14,hue.timber);
      b.block(side*1.08,.63,v,.18,.095,.18,hue.end);
    }
    b.block(side*1.08,.27,0,.077,.086,.86,hue.beam);
  }
  b.block(0,.29,0,2.32,.086,.09,hue.timber);
  b.block(-.03,top+.011,.025,1.95,.022,.73,silk);
  for(const u of [-1.016,.963]){
    b.rod([u,.94,-.40],[u,.94,.44],.049,hue.beam);
    b.rod([u,.94,-.346],[u,.94,.395],.069,'#ccb790');
  }
  const dish=(i)=>[1.10,.891,-.349+i*.14];
  for(let i=0;i<6;i++){
    const [x,h,v]=dish(i);
    const rim=Array.from({length:17},(_,j)=>[x+.100*Math.cos(j*Math.PI/8),h+.016,v+.058*Math.sin(j*Math.PI/8)]);
    b.face(rim.slice(0,-1),'#8f8268');b.line(rim,.010,'#cab999');
  }
  b.finish();
  // Six passes on one sheet: ink backbone, waterfall reserve, ochre bank,
  // malachite foothills, azurite peaks, then gamboge light and the signed tail.
  const base=.906,phase=inks.map((color,i)=>{
    const wash=atelier('Handscroll pass '+(i+1),0,y,z);
    const ridge=(u,f)=>.085-.10*Math.sin(u*Math.PI)-.16*Math.abs(Math.sin(7.7*u+f))**4-.10*Math.abs(Math.sin(14*u-f))**6;
    const strip=(lo,hi,upper,lower,tone)=>{
      for(let j=0;j<50;j++){
        const a=lo+(hi-lo)*j/50,c=lo+(hi-lo)*(j+1)/50,pt=(u,v)=>[-.91+1.60*u,base+i*.0016,v];
        wash.face([pt(a,upper(a)),pt(c,upper(c)),pt(c,lower(c)),pt(a,lower(a))],tone);
      }
    };
    if(i===0)strip(0,1,u=>ridge(u,.41),u=>ridge(u,.41)+.018,color);
    if(i===1)strip(.30,.56,u=>ridge(u,.41)+.025,u=>ridge(u,.41)+.079,'#f5eacc');
    if(i===2)strip(0,1,u=>.158+.043*Math.sin(u*8),u=>.208+.035*Math.sin(u*8.2),color);
    if(i===3)strip(.05,.95,u=>ridge(u,.41)+.073,u=>.11+.028*Math.sin(u*9),color);
    if(i===4){
      for(const [a,c] of [[.10,.33],[.51,.80]])strip(a,c,u=>ridge(u,.41)+.018,u=>ridge(u,.41)+.068,color);
    }
    if(i===5){
      strip(.04,.88,u=>.22+.03*Math.sin(u*14),u=>.233+.03*Math.sin(u*14),color);
      wash.block(.812,base+.01,.235,.084,.009,.084,'#9e513c');
    }
    const [x,h,v]=dish(i);
    wash.face(Array.from({length:16},(_,j)=>[x+.081*Math.cos(j*Math.PI/8),h+.019,v+.043*Math.sin(j*Math.PI/8)]),color);
    return wash.finish();
  });
  const slip=texture(80,224,g=>{
    g.fillStyle='#e3d2ab';g.fillRect(0,0,80,224);g.textAlign='center';g.textBaseline='middle';
    g.font='28px "Songti SC", serif';g.fillStyle='#574e3b';
    Array.from('希孟年十八歲').forEach((ch,i)=>g.fillText(ch,40,24+i*34));
  });
  const colophon=new T.Mesh(new T.PlaneGeometry(.146,.39),new T.MeshLambertMaterial({map:slip}));
  colophon.name='Colophon slip';colophon.rotation.x=-Math.PI/2;colophon.position.set(.809,base+.011,-.018);
  phase[5].add(colophon);
  phase.forEach(m=>m.visible=false);
  return count=>phase.forEach((m,i)=>m.visible=i<count);
}
export function finaleWorld(){
  const time=bayBackdrop((x,z)=>1-T.MathUtils.smoothstep(Math.min(...strips.map(([a,b,r])=>
    Math.hypot(Math.max(0,Math.abs(x)-width(a,b,r,T.MathUtils.clamp(z,a,b))-.45),Math.max(a-z,z-b,0)))),0,3.2));
  for(const s of strips)shore(...s);
  settlement();landings();margins();
  const pine=cliffPines();
  for(const [x,z,k] of [[-2,22,1.08],[3.5,3,.86],[-2.25,-16,1.21],[2.25,-21.8,1.1],[-2.85,-25.1,.88]])pine(x,elev(z),z,k);
  riverFolk(world,'axun',-1.27,1.03,2).rotation.y=.76;
  const setLift=liftNet(),firstBerth=ferryPose(0,false),active=vessel('ferry',firstBerth.x,.08,firstBerth.z);
  active.userData.riverWakeHull=true;
  const fleet=[vessel('sail',3.4,.08,10),vessel('barge',-5.44,.07,-12.72),vessel('covered',-7.84,.07,-11.04)];
  fleet[0].rotation.y=-.43;fleet[1].rotation.y=.27;fleet[2].rotation.y=.92;
  const mooring=atelier('Barge mooring and towline');
  mooring.rod([-3.10,-.28,-13.47],[-3.10,.99,-13.47],.115,hue.beam);
  const bitt=fleet[1].localToWorld(new T.Vector3(1.88,.77,-.18));
  mooring.line([[-3.10,.86,-13.47],[-3.04,.70,-13.37],[-3.29,.59,-13.30],bitt.toArray()],.025,hue.cord);
  mooring.finish();
  const y=elev(-25.85),setColors=paintingDesk(y);
  const wang=riverFolk(world,'wang',-.56,y,-26.42,{deskPose:true});wang.rotation.y=.24;
  const brush=wang.getObjectByName('brush');
  flush();return {time,render(t,lift,colors){
    const still=isReduced();
    setLift(still?Math.floor(lift*3+1e-7)/3:lift);setColors(colors);
    brush.rotation.z=still?-.42:-.42+.10*Math.sin(t*.9);
    fleet[0].rotation.x=still||lift<1?0:.011*Math.sin(t*.58);
  },boatYaw:()=>active.rotation.y,boat(u,t,long){
      const {x,z,yaw}=ferryPose(u,long),bob=isReduced()?0:.024*Math.sin(t*1.8);
      active.rotation.y=yaw;active.position.set(x,.08+bob,z);
      return new T.Vector3(x,.37+active.position.y,z);
    }};
}
