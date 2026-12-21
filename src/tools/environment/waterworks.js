import * as T from 'three';
import {carving} from './dwellings.js';
import {nodes,dirs,trace} from '../spring/conduit.js';

const origin=[4.77,4.88,-21.45],dx=.63,dz=.60,grade=.062;
const dark='#605841',bark='#929064',fibre='#c2aa76',lash='#786346';
const dish=new T.LatheGeometry([[0,-.18],[.72,-.18],[.95,-.07],[1,.13],[.96,.18],[.82,.17],[.68,-.028],[0,-.042]].map(([r,h])=>new T.Vector2(r,h)),24);
const surface=new T.CircleGeometry(1,28);

// A downhill strip, with a ragged selvedge and two finer threads. The UV runs
// along the stream; reduced motion freezes the silk highlights, not its state.
function stream(parent,name,path,width){
  const p=[],uv=[],idx=[],col=[],tint=new T.Color();
  for(const [offset,w,color] of [[0,1,'#bbd1c5'],[-.43,.12,'#e7e3cc'],[.33,.09,'#f4ecdc']]){
    const start=p.length/3;let length=0;
    for(let j=0;j<path.length;j++){
      const [x,y,z,span]=path[j],a=path[Math.max(j-1,0)],b=path[Math.min(j+1,path.length-1)];
      // Width axis lies across the projected course, including the turned outlet.
      const xp=b[0]-a[0],zp=b[2]-a[2],len=Math.hypot(xp,zp)||1;
      if(j)length+=Math.hypot(x-a[0],y-a[1],z-a[2]);
      tint.set(color);for(const k of [-1,1]){
        const side=(offset+k*w*.5)*width*span;
        p.push(x+zp/len*side,y+(offset?.009:0),z-xp/len*side+(offset?.005:0));
        uv.push(k*.5+.5,length);col.push(tint.r,tint.g,tint.b);
      }
      if(j){const i=start+j*2;idx.push(i-2,i,i-1,i-1,i,i+1);}
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);
  const time={value:0},mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false,forceSinglePass:true});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.waterTime=time;
    shader.vertexShader='varying vec2 vRun;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRun=uv;');
    shader.fragmentShader='varying vec2 vRun; uniform float waterTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nfloat strand=sin(vRun.x*31.+1.2*sin(vRun.y*5.-waterTime)); diffuseColor.a*=.79+.21*strand*sin(vRun.y*14.-waterTime*2.4);');
  };
  const m=new T.Mesh(geo,mat);m.name=name;parent.add(m);return {m,time};
}

function bamboo(world){
  const stand=carving(),axle=new T.Group(),racks=[],wet=[];
  // One affine frame keeps the tips coincident even after a quarter-turn on
  // the non-square puzzle grid. Both outlets are downhill from the inlet.
  axle.matrixAutoUpdate=false;axle.matrix.set(dx,0,0,origin[0],-grade*dx,1,0,origin[1],0,0,dz,origin[2],0,0,0,1);
  world.add(axle);
  for(const [i,node] of nodes.entries()){
    const [a,b]=node.xy,x=origin[0]+a*dx,z=origin[2]+b*dz,y=origin[1]-a*dx*grade;
    stand.beam([x-.10,4.09,z],[x-.055,y-.05,z],.043,dark);
    stand.beam([x+.10,4.09,z],[x+.055,y-.05,z],.043,bark);
    stand.box(lash,x,y-.104,z,.23,.039,.13);
    const g=new T.Group(),s=carving(),w=carving();axle.add(g);g.position.set(a,0,b);racks.push(g);
    for(const d of node.ends){
      const [u,v]=dirs[d],pt=(l,h,r)=>[u*l+v*r,h,v*l-u*r];
      const edge=[[-.15,.089],[-.12,.018],[-.07,-.014],[.07,-.014],[.12,.018],[.15,.089]];
      for(let j=1;j<edge.length;j++){
        const [r0,h0]=edge[j-1],[r1,h1]=edge[j];
        s.face(pt(.10,h0,r0),pt(.50,h0,r0),pt(.50,h1,r1),pt(.10,h1,r1),j===3?'#ae955e':fibre);
        const ext=(r,h,l)=>pt(l,h-.024,r*1.14);
        s.face(ext(r0,h0,.10),ext(r1,h1,.10),ext(r1,h1,.50),ext(r0,h0,.50),j%2?bark:'#a29967');
        s.face(pt(.5,h0,r0),pt(.5,h1,r1),ext(r1,h1,.5),ext(r0,h0,.5),fibre);
        s.beam(ext(r0,h0,.33),ext(r1,h1,.33),.018,lash);
      }
      for(const k of [-1,1])s.beam(pt(.1,.087,k*.154),pt(.5,.087,k*.154),.011,bark);
      w.face(pt(.045,.028,-.115),pt(.50,.028,-.115),pt(.50,.028,.115),pt(.045,.028,.115),'#add4c7');
    }
    s.box('#9b895d',0,-.019,0,.32,.078,.32);
    w.box('#bddccd',0,.026,0,.245,.009,.245);
    s.finish(g,'split-culm-'+i);wet.push(w.finish(g,'wet-culm-'+i));
  }
  stand.finish(world,'trestles');return {racks,wet};
}

export function springworks(world,rockPaint){
  const stone=carving(),{racks,wet}=bamboo(world);
  const fallPath=[[4.22,6.95,-22.97,.68],[4.22,6.92,-22.68,1],[4.22,6.76,-22.56,.88],
    [4.25,5.97,-22.37,.62],[4.30,5.82,-22.29,1.13],[4.34,5.77,-21.91,.98],
    [4.35,5.62,-21.81,.87],[4.31,5.03,-21.46,.73],[4.30,4.96,-21.33,1.08],[4.30,4.94,-21.16,.65]];
  // Only the ledges that carry the local waterfall, not the mountain backdrop.
  for(const [x,y,z,rx,ry,rz,c,r] of [
    [4.55,4.96,-23.96,1.06,1.79,1.07,'#728d84',.16],[4.34,6.68,-23.64,.74,.47,.62,'#80988c',-.08],
    [3.61,5.38,-22.98,.49,1.20,.73,'#79948e',-.25],[4.99,5.52,-22.90,.42,.99,.69,'#698783',.28],
    [3.83,4.51,-21.97,.39,.65,.61,'#9b9e85',-.16],[4.95,4.55,-22.02,.46,.67,.73,'#82978b',.24]
  ])stone.rock(c,x,y,z,rx,ry,rz,[.08,r,r*.36]);
  // Cut the stair from the same longitudinal section as the water. This
  // keeps the falling veil in front of (rather than inside) both rock lips.
  function cut(j,i){
    const [x,y,z]=fallPath[j],u=[-1,-.36,.36,1][i],edge=Math.abs(u)===1;
    return [x+u*(edge?.58+.09*Math.cos(j*1.4):.72),y-(edge?.13+.069*Math.sin(j):.048),z-(edge?.12:.048)];
  }
  for(let j=1;j<fallPath.length;j++){
    for(let i=0;i<3;i++)stone.face(cut(j-1,i),cut(j-1,i+1),cut(j,i+1),cut(j,i),
      i===1?'#6e8981':j===5?'#a3a78b':'#8d9a88');
    for(const i of [0,3]){
      const a=cut(j-1,i),b=cut(j,i);
      stone.face(a,b,[b[0],3.84,b[2]],[a[0],3.84,a[2]],j%3?'#77877c':'#839082');
    }
  }
  stone.box('#8b927f',4.32,4.84,-20.97,.35,.12,.49);
  for(const x of [4.16,4.47])stone.box('#969a81',x,4.93,-21.01,.054,.13,.42);
  stone.form(dish,'#989984',6.78,4.34,-21.45,.53,1,.40);
  stone.form(dish,'#808d7d',6.76,4.29,-20.25,.47,.85,.23);
  for(const [x,z,k] of [[6.99,-20.46,.19],[7.21,-20.30,.14],[7.05,-20.09,.16]])
    stone.rock('#8d967e',x,4.32,z,k,.135,k*.86);
  const bed=stone.finish(world,'spring-ledges-and-basins');rockPaint.side=T.DoubleSide;bed.material=rockPaint;
  function pool(name,x,y,z,a,b){
    const m=new T.Mesh(surface,new T.MeshLambertMaterial({color:'#93bcb0'}));
    m.name=name;m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(a,b,1);world.add(m);return m;
  }
  const tea=pool('tea-water',6.78,4.42,-21.45,.442,.33),brook=pool('brook-water',6.76,4.36,-20.25,.38,.18);
  const veil=stream(world,'stepped-fall',fallPath,.43),thread=stream(world,'source-trickle',fallPath,.082);
  const feed=stream(world,'culm-inlet',[[4.30,4.94,-21.17,1],[4.30,4.938,-20.94,1.1],[4.35,4.936,-20.85,1],[4.46,4.928,-20.85,1]],.13);
  function spout(name,z,base){
    return stream(world,name,[[6.345,4.811,z,1],[6.44,4.79,z,1],[6.53,4.70,z,.86],[6.61,base,z,.68]],.139);
  }
  const teaRun=spout('tea-spout',-21.45,4.385),brookRun=spout('brook-spout',-20.25,4.335);
  let last='';
  return (turns,pressure,t)=>{
    const key=turns.join('')+':'+pressure;
    if(key!==last){
      last=key;const f=trace(turns,pressure);
      racks.forEach((g,i)=>{g.rotation.y=-turns[i]*Math.PI/2;wet[i].visible=f.wet.has(i);});
      feed.m.visible=f.wet.has(0);veil.m.visible=feed.m.visible;thread.m.visible=!feed.m.visible;
      tea.visible=teaRun.m.visible=f.tea;brook.visible=brookRun.m.visible=f.brook;
      for(const [i,pool,run] of [[0,tea,teaRun],[2,brook,brookRun]]){
        const head=f.balanced?.5:pressure===i?1:0;
        pool.position.y=(i===0?4.395:4.346)+head*.044;
        run.m.material.opacity=.29+head*.19;
      }
    }
    for(const r of [veil,thread,feed,teaRun,brookRun])if(r.m.visible)r.time.value=t;
  };
}
