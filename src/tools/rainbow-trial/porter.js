import {portage as buildCarrier} from './portage.js';
import {carrierSlices,sliceBeat} from './porter-slices.js';
import {T} from '../first-scroll/palette.js';
import {deck} from './road.js';
import {isReduced} from '../shared/presentation.js';
import {bridgeRepairs,remember} from '../campaign/bridge-progress.js';

const V=(x,y,z)=>new T.Vector3(x,y,z), limit=T.MathUtils.clamp;
const anchor=[-.78,10.15];
const rails=[
  [anchor,[-.50,9.65],[-.17,9.05],[.16,8.45],[.38,7.8],[.5,7.1]],
  [anchor,[-1.05,9.65],[-1.25,8.95],[-1.17,8.30],[-.78,8.64],[-.64,9.32]]
];
const gaps=[3.4,2.3,4.6,3.1],cycle=gaps.reduce((sum,g)=>sum+g+1.4,0);
function backFrame(t){
  t%=cycle;
  for(const gap of gaps){if(t<gap+1.4)return t>=gap&&(t<gap+.35||t>=gap+.75);t-=gap+1.4;}
  return false;
}
function ink(color){return new T.MeshLambertMaterial({color});}
function mesh(parent,geo,mat){const o=new T.Mesh(geo,mat);parent.add(o);return o;}
function thread(parent,points,width,color){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),18,width,6,false),ink(color));
}
function onDeck(x,z,dy){return V(x,deck(x,z)+dy,z);}
function impressions(parent){
  const g=new T.Group();parent.add(g);
  const outline=new T.Shape();outline.moveTo(-.55,-.98);outline.quadraticCurveTo(-1,-.64,-.65,-.18);outline.bezierCurveTo(-.92,.48,-1.04,1,.07,.98);outline.quadraticCurveTo(.88,.91,.72,.42);outline.lineTo(.45,-.12);outline.quadraticCurveTo(.92,-.99,-.55,-.98);
  const sole=new T.ExtrudeGeometry(outline,{depth:.60,bevelEnabled:false}).rotateX(-Math.PI/2),heel=ink('#543c29'),toe=ink('#b8ac8a'),reed=ink('#987b54');
  function mark(line,i,x,z,angle,heavy){
    const shoe=new T.Group();g.add(shoe);
    shoe.position.copy(onDeck(x,z,.045));shoe.rotation.y=angle;
    const solePart=(x,z,w,l,m)=>{const o=mesh(shoe,sole,m);o.position.set(x,.018,z);o.scale.set(w,.024,l);};
    if(line===0){
      solePart(0,0,heavy?.144:.105,heavy?.235:.19,heavy?heel:reed);
      for(const z of [-.13,-.06,.01,.08])solePart(0,z,.086,.014,reed);
    }else{
      solePart(0,-.035,.095,.16,toe);
      solePart(0,-.192,.068,.054,heel);
      for(let k=-1;k<=1;k++)solePart(k*.054,.105,.021,.072,toe);
    }
    return shoe;
  }
  const trace=rails.map((pts,j)=>pts.slice(1).map(([x,z],i)=>{
    const [px,pz]=pts[i];return mark(j,i,x+(i%2?.09:-.09),z,Math.atan2(x-px,z-pz),!(i%2));
  }));
  // A broken length of hemp and its binding repeat the knot under the heavy basket.
  const [ax,az]=anchor;thread(g,[onDeck(ax-.29,az,.07),onDeck(ax,az,.08),onDeck(ax+.28,az+.09,.07)],.044,'#a48855');
  // The short surviving line points from the loaded sandal towards the splice.
  for(let n=1;n<=3;n++){const x=ax-.10*n,z=az+.42*n;mark(0,n,x,z,Math.PI-.2,n%2);}
  for(const offset of [-.055,0,.055]){
    const turn=mesh(g,new T.TorusGeometry(.075,.022,7,12),ink('#97492f'));
    turn.position.copy(onDeck(ax+offset,az,.087));turn.rotation.y=Math.PI/2;
  }
  const lines=rails.map(pts=>thread(g,pts.map(([x,z])=>onDeck(x,z,.056)),.035,'#ca9c55'));
  const echo=thread(g,rails[1].slice(2).map(([x,z])=>onDeck(x+.19,z,.075)),.034,'#725246');
  return {update(state,selected,t,still){
    const fixed=['finishing','repaired'].includes(state),wrong=state==='wrong',loose=wrong&&(still||backFrame(t));
    for(let j=0;j<2;j++){
      lines[j].visible=(state==='drawing'&&selected===j)||(wrong&&j===1)||(fixed&&j===0);
      trace[j].forEach((o,i)=>{o.visible=j===0||!fixed;o.position.x=rails[j][i+1][0]+(i%2?.09:-.09)+(j===1&&i>1&&loose?.19:0);});
    }
    echo.visible=loose;
  }};
}
export function mountPorter(world,footSurface){
  const rig=buildCarrier(),{root,torso,yoke,legs,pans}=rig,slices=carrierSlices(rig);
  world.add(root);
  const tracks=impressions(world), west=-14.88, east=12.8, brokenEnd=5.95, speed=1.65;
  let z=11.2,wharf=0,dir=-1,heading=Math.PI,t=0,step=0,settle=0,back=false,beat=-1,held=null,lastState;
  // One root drives both bodies and the single yoke. Changing a face never
  // changes the locomotion clock, contact point, or camera.
  function update(dt,state,selected,finish){
    const still=isReduced(),done=state==='repaired',closing=state==='finishing';
    if(lastState!==state){
      if(lastState==='repaired'&&!done){z=11.2;dir=-1;wharf=settle=0;held=null;}
      if(closing){held=null;dir=-1;}
      lastState=state;
    }
    t+=dt;
    const before=z,beforeWharf=wharf;
    if(done){z=west;wharf=5.3;settle=2.2;}
    else if(closing){
      if(z>west)z=Math.max(west,z-speed*dt);
      else if(wharf<5.3)wharf=Math.min(5.3,wharf+speed*dt);
      else settle=Math.min(2.2,settle+dt);
    }
    else if(held===null){z+=dir*speed*dt;if(z>=east||z<=brokenEnd){z=limit(z,brokenEnd,east);dir=-dir;}}
    const distance=Math.abs(z-before)+Math.abs(wharf-beforeWharf);step+=distance*4.5;
    const target=wharf>0?-Math.PI/2:dir<0?Math.PI:0;
    if(done)heading=target;
    else if(held===null)heading+=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))*Math.min(1,dt*8);
    // Step over the old crossbar near its post. Only the porter takes this
    // stride; neither the barrier nor the player's collision rule changes.
    const x=.82+.49*Math.exp(-((z-5.44)**2)/1.15)-wharf;
    const over=closing?.84*Math.exp(-((z-5.44)**2)/.28):0;
    root.position.set(x,footSurface(x,z)+over,z);root.rotation.y=heading;
    beat=!closing&&!done&&held===null&&!still?sliceBeat(t):-1;
    const registerTime=t%7.4;
    if(!closing&&!done&&held===null&&!still)beat=registerTime>=2.70&&registerTime<2.94||registerTime>=4.32&&registerTime<4.57?Math.floor(registerTime*10)%3:-1;
    const full=!closing&&!done&&(held===1||held===null&&!still&&registerTime>=2.94&&registerTime<4.32);
    back=full||beat>=0;
    const both=still&&held===null&&!closing&&!done;
    slices(beat,full,both);
    const walking=settle===0&&!done,phase=walking?step:0;
    const stride=walking?Math.sin(step)*.31:0,scale=root.scale.x;
    for(const [i,leg] of legs.entries()){
      const side=i?1:-1,a=side*stride;leg.rotation.x=a;
      // Plant the stance shoe on the actual sloping deck, not the railing or
      // a flat plane through the root. The other shoe clears it in swing.
      const dx=side*.132,dz=-.715*Math.sin(a)+.035;
      const fx=x+dx*Math.cos(heading)*scale+dz*Math.sin(heading)*scale;
      const fz=z-dx*Math.sin(heading)*scale+dz*Math.cos(heading)*scale;
      const floor=footSurface(fx,fz);
      const lift=walking?Math.max(0,side*Math.cos(step))*.077:0;
      leg.position.y=(floor-root.position.y+over)/scale+.715*Math.cos(a)+.035*Math.sin(a)+lift;
    }
    const crouch=Math.sin(Math.PI*limit(settle/2.2,0,1)),lower=limit(settle/1.3,0,1);
    torso.position.set(.042,-.18*crouch+(walking?.016*Math.cos(2*phase):0),0);
    torso.rotation.set(.044+.24*crouch,0,-.063);
    yoke.position.set(.40*lower,1.217-.17*lower,0);yoke.rotation.y=-.58*lower;
    pans.forEach((pan,i)=>{
      const lag=i?.97:.76,amplitude=i?.078:.113;
      pan.rotation.x=(walking?Math.sin(phase-lag)*amplitude:0)-torso.rotation.x;
      pan.rotation.z=-torso.rotation.z+(walking?.032*Math.sin(phase-lag-.32):0);
    });
    tracks.update(state,selected,t,still);
    if(closing&&settle===2.2)finish();
  }
  return {update,hold(i){held=i;},get held(){return held;},
    view:()=>({z,wharf,dir,back,beat,held,step,t,settle,yokeY:yoke.position.y,still:isReduced()})};
}

export function investigation(book,art,api){
  const state=()=>book.s.porter,set=v=>remember(book,'porter',v);
  const p=api.p, near=(x,z,d)=>Math.hypot(p.x-x,p.z-z)<=d;
  const atRope=()=>near(0,14.55,1.85),atPrints=()=>near(0,9.7,1.85);
  let selected=1;
  const count=()=>bridgeRepairs(book.s);
  const unworked=()=>['unseen','front','knot','compared'].includes(state());
  function use(){
    if(!atPrints())return;
    if(unworked()){selected=p.x>0?0:1;set('drawing');}
    else if(state()==='drawing'){set(selected===0?'finishing':'wrong');art.hold(null);}
  }
  function alternate(){
    if(!atPrints())return;
    if(state()==='wrong')set('unseen');
    else if(state()==='drawing')selected=1-selected;
  }
  function tick(dt){
    art.update(dt,state(),selected,()=>set('repaired'));
  }
  function hud(){
    const s=state(),feet=atPrints();
    const E=feet&&(unworked()||s==='drawing'),F=feet&&['drawing','wrong'].includes(s);
    const $=id=>document.getElementById(id);
    $('tier').textContent='虹桥水磨　／　下桥辨足迹';
    $('objective').textContent='桥上挑担人';$('direction').textContent='';
    $('satchel').textContent='虹桥水磨：已修 '+count()+'/2';
    $('beacon').hidden=true;$('interact').hidden=!E;$('inspect').hidden=!F;
    if(E)$('interact').textContent=s==='drawing'?'E　续上此笔':'E　从结处起笔';
    if(F)$('inspect').textContent=s==='wrong'?'F　撤回这一笔':'F　换一段足迹';
  }
  return {use,alternate,tick,hud,count,view:()=>({...art.view(),selected,state:state(),atRope:atRope(),atPrints:atPrints()})};
}
