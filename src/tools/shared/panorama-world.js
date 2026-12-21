import {T,world,walkingSurfaces,rng,resetSeed,batches} from '../first-scroll/palette.js';
import {obstacles,barriers,volumes} from '../first-scroll/ground.js';
import {CENTERS,toWorld,toLocal,ANGLES} from './panorama-math.js';
import {carving,roofwork} from '../environment/dwellings.js';
import {groveGeometry,treeBark} from '../environment/ink-trees.js';

export const names=['烟村水榭','叠瀑山庄','虹桥水磨','泊舟清湾','主峰古刹','渔罾孤屿'];
// Actual local-space landmarks. Only the presentation layer uses these; no
// collision, NPC, challenge, teleport or save callbacks run in this scene.
export const landmarks=[
  [[1,17,'烟村'],[0,0,'低木桥'],[-6.8,-8,'水榭'],[-34,0,'孤屿']],
  [[-29,0,'孤屿'],[-6,-11,'湖西栈道'],[0,-19,'山庄'],[6,-21.6,'叠瀑'],[12,-19,'西岸木栈']],
  [[0,16,'桥东'],[0,0,'十字亭'],[0,-15,'桥西'],[-7,-12,'水磨'],[-7,-18.6,'村口']],
  [[16,18,'柳堤'],[16,12,'拱桥'],[16,5,'泊舟滩'],[-26,-1,'岬角']],
  [[0,18,'泽畔'],[0,5,'古刹'],[0,-16.5,'钟楼'],[11.5,-3.6,'水门']],
  [[0,22,'书院'],[0,3,'东滩方罾'],[0,-3,'西村'],[0,-18,'松桥'],[0,-25,'画案']]
];
const rnd=(x,z)=>Math.sin(x*12.9898+z*78.233)*43758.5453%1;
const wheelGeo=new T.TorusGeometry(1.4,.14,6,20);
const waterZ=x=>3*Math.sin(x*.012)+2*Math.sin(x*.031);
const bankZ=(x,side)=>waterZ(x)+side*(18+4*Math.sin(x*.023+side)+2*Math.sin(x*.083));

// Build the existing scenery only, never call its chapter / tick / resume.
// Restore every shared construction buffer before the playable world resumes.
function scenerySnapshots(active,factories,book){
  const old=[...world.children],fog=world.fog,background=world.background,data={...world.userData},seed=rng;
  const arrays=[walkingSurfaces,obstacles,barriers,volumes],copies=arrays.map(a=>[...a]),known=new Set(),ownG=new Set(),ownM=new Set(),ownT=new Set();
  world.traverse(o=>{if(o.geometry)known.add(o.geometry);for(const m of [].concat(o.material||[])){known.add(m);for(const v of Object.values(m))if(v?.isTexture)known.add(v);}});
  const groups=[];
  try{world.clear();for(let i=0;i<6;i++){
    if(i===active)continue;world.userData.rangeStudy=i;resetSeed(seed);const raw=factories[i]();
    // Initialize static appearance from a read-only progress snapshot. Calling
    // scenery once sets lamps, gates and sluices without ticking any gameplay.
    if(i===0)raw.scenery?.update(0,book.s,false,{x:1,y:1,z:23},0,false);
    if(i===1)raw.scenery?.update(book.s.spring,0);
    if(i===2){
      raw.scenery?.update({...book.s.bridge,finishAt:0},0,null,book.s.porter===undefined?book.s.bridge.repaired:book.s.porter==='repaired');
      if(book.s.porter!==undefined){
        raw.scenery.porter?.update(0,book.s.porter,0,()=>{});
        raw.scenery.mill?.(book,{p:{x:0,z:18.7}}).tick(0);
      }
    }
    if(i===3)raw.scenery?.update(book.s.bay,null,0);
    if(i===4)raw.scenery?.update(book.s.peak,null,0);
    if(i===5)raw.scenery?.render(0,book.s.finale.pulls/3,book.s.finale.colors);
    const g=new T.Group();g.name='panorama-scene-'+i;g.position.set(CENTERS[i],0,0);g.rotation.y=ANGLES[i];
    for(const o of [...world.children]){
      if(o.isLight||o.name==='silk-sky'||o.isReflector||o.name==='qing-xiaomo'){
        o.traverse(n=>{if(n.geometry&&!known.has(n.geometry))ownG.add(n.geometry);for(const m of [].concat(n.material||[]))if(!known.has(m))ownM.add(m);});continue;}
      g.add(o);o.traverse(n=>{n.castShadow=false;n.receiveShadow=false;
        if(n.geometry&&!known.has(n.geometry))ownG.add(n.geometry);
        for(const m of [].concat(n.material||[])){if(!known.has(m))ownM.add(m);for(const v of Object.values(m))if(v?.isTexture&&!known.has(v))ownT.add(v);}});
    }
    groups.push(g);world.clear();
  }}finally{world.clear();world.add(...old);world.fog=fog;world.background=background;world.userData=data;resetSeed(seed);batches.clear();arrays.forEach((a,i)=>a.splice(0,a.length,...copies[i]));}
  return {groups,dispose(){ownG.forEach(g=>g.dispose());ownM.forEach(m=>m.dispose());ownT.forEach(t=>t.dispose());groups.forEach(g=>g.clear());}};
}

export function panoramaWorld(active,book,factories){
  const scene=new T.Scene(),land=new T.Group(),frame=new T.Group();
  scene.add(frame);frame.add(land);
  const snapshots=scenerySnapshots(active,factories,book);snapshots.groups.forEach(g=>frame.add(g));
  // A single continuous ground/water domain, not six disconnected cards.
  const pos=[],cols=[],idx=[],color=new T.Color(),N=256,M=44;
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
    const x=-500+i*1000/N,z=-125+j*250/M,side=z<waterZ(x)?-1:1,edge=bankZ(x,side);
    const d=Math.max(0,side*(z-edge));
    const height=d<1?-1+2*d:1+.25*Math.sin(x*.09+z*.12)+.12*Math.cos(z*.41);
    const ridge=Math.max(0,1-Math.abs((z+74)/42))**.85;
    const crowns=names.reduce((v,_,k)=>v+[[-28,15],[0,k===4?67:35+k%3*5],[23,23]].reduce((a,[dx,h])=>a+h*Math.exp(-(Math.abs((x-CENTERS[k]-dx)/(k===4?15:12))**1.7)),0),0);
    const rib=1+.11*Math.sin(x*.8+z*.23)+.06*Math.cos(x*1.7-z*.32);
    const h=height+ridge*crowns*rib+Math.max(0,d-52)*.025;
    pos.push(x,h,z);
    color.set(h>12?'#4b9789':h>3?'#829772':'#b4ab80').lerp(new T.Color('#397d88'),Math.min(.45,h/160));
    color.multiplyScalar(.94+.06*Math.sin(x*.47+z*.33));cols.push(color.r,color.g,color.b);
    if(i<N&&j<M){const k=j*(N+1)+i,midX=x+500/N,midZ=z+125/M;
      // Leave the centre of the current real landscape unobstructed. Feather
      // terrain into its external mountains, with a continuous river below.
      if(CENTERS.some(c=>Math.hypot((midX-c)/23,midZ/31)<1))continue;
      idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals();
  const groundMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});land.add(new T.Mesh(geo,groundMat));
  const waterMat=new T.MeshBasicMaterial({color:'#98b6ab',side:T.DoubleSide});const water=new T.Mesh(new T.PlaneGeometry(1000,250),waterMat);water.rotation.x=-Math.PI/2;water.position.y=-.09;land.add(water);
  const structures=carving(),trees=carving(),routes=[];
  function house(x,z,y=1.4,scale=1,open=false){
    if(!open)structures.box('#d7ccb0',x,y+1.1*scale,z,3.2*scale,2.2*scale,2.6*scale);
    for(const dx of [-1.4,1.4])for(const dz of [-1.1,1.1])structures.box('#79694f',x+dx*scale,y+1.2*scale,z+dz*scale,.16*scale,2.4*scale,.16*scale);
    // Reuse the current game's roof language, flattened into the one batch.
    const s=carving();roofwork(s,2*scale,1.65*scale,1.1*scale,{y:y+2.35*scale});
    const g=new T.Group();const roof=s.finish(g,'panorama-roof');roof.position.x=x;roof.position.z=z;land.add(roof);
    if(!open)structures.box('#775f49',x,y+.85*scale,z+1.31*scale,.7*scale,1.7*scale,.06);
  }
  function bridge(x,z,length=20){
    structures.box('#ad9871',x,1.4,z,2.4,.25,length);
    for(let n=-length/2;n<=length/2;n+=2)for(const d of [-1,1]){
      structures.box('#796444',x+d*1.3,1.9,z+n,.11,1.3,.12);structures.box('#6b5a45',x+d*.8,.5,z+n,.24,1.8,.24);
    }
    for(const d of [-1,1])structures.box('#907654',x+d*1.3,2.25,z,.12,.13,length);
  }
  const records=[book.s,book.s.spring,book.s.bridge,book.s.bay,book.s.peak,book.s.finale];
  for(let i=0;i<6;i++){
    // All six volumes now use the established game scenery; the procedural
    // domain supplies the connected banks and mountains between them.
    if(factories)continue;
    if(i===active)continue;
    const map=(x,z)=>toWorld(i,[x,0,z]),stamp=(x,z,y=1.4,s=1,o=false)=>{const p=map(x,z);house(p[0],p[2],y,s,o);};
    if(i===0){stamp(1,17);stamp(7,19,.9,.7);stamp(-6.8,-8,1.6,1.25,true);const p=map(0,0);bridge(p[0],p[2],16);stamp(-34,0,1.5,.7,true);}
    if(i===1){stamp(-29,0,1.4,.7,true);stamp(0,-19,4,1.6);stamp(-7,-11);stamp(8,-18,3,.8);const p=map(6,-21);structures.box('#d9e6d4',p[0],9,p[2],1.7,15,.4);}
    if(i===2){const p=map(0,0);bridge(p[0],p[2],32);stamp(0,0,1.55,1.3,true);stamp(-7,-12,1.4,1.2);stamp(4,17);const w=map(-9,-12);structures.form(wheelGeo,'#78694c',w[0],1.8,w[2],1,1,1,[0,Math.PI/2,0]);
      if(!records[i].repaired)structures.box('#79513c',p[0],2.2,p[2]+8,2.7,1.3,.25);}
    if(i===3){stamp(18,18,1.3,.8);const p=map(16,12);bridge(p[0],p[2],9);
      for(let n=0;n<7;n++){const p=map(12+n*1.7,2+n%2);structures.box('#695f49',p[0],.5,p[2],.7,.5,3);structures.box('#ddc69c',p[0],1.8,p[2],.07,2,.9);}}
    if(i===4){stamp(0,5,4,1.7);stamp(0,-16.5,18,1,true);stamp(11.5,-3.6,3,.8);for(let n=0;n<6;n++){const p=map(0,-n*2.7);structures.box('#b6aa88',p[0],5+n*2,p[2],2.8,.4,2.3);}}
    if(i===5){stamp(0,22,2,1.4);stamp(5,-3,1.3,.9);stamp(-5,-4,1.4,.7);const p=map(0,-18);bridge(p[0],p[2],12);stamp(0,-25,4,.65,true);const f=map(0,3);structures.beam([f[0],1,f[2]],[f[0]-4,5,f[2]],.12,'#796544');structures.box('#b7b7a0',f[0]-4,.8,f[2],5,.1,5);}
    const route=landmarks[i].map(([x,z])=>{const p=map(x,z);return [p[0],1.9,p[2]];});
    for(let k=1;k<route.length;k++)routes.push(...route[k-1],...route[k]);
  }
  structures.finish(land,'six-scroll-landmarks');
  // Sparse instanced-looking batched foliage along the continuous banks.
  for(let n=0;n<310;n++){
    const x=-494+n*988/309,side=n%2?1:-1,z=bankZ(x,side)+side*(5+9*Math.abs(rnd(n,3))),y=1.4,h=1.5+Math.abs(rnd(n,7))*2;
    if(Math.abs(x-CENTERS[active])<48&&Math.abs(z)<48)continue;
    trees.box(treeBark[n%3===0?'pine':'village'][1],x,y+h/2,z,.13,h,.13);
    trees.form(groveGeometry(n%3===0),0xffffff,x,y+h,z,h*.65,h*.80,h*.6,[0,n*2.4,0]);
  }
  trees.finish(land,'riverbank-groves');
  const routeGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(routes,3));
  const paths=new T.LineSegments(routeGeo,new T.LineBasicMaterial({color:'#c7b38d',transparent:true,opacity:.72}));land.add(paths);
  const sun=new T.DirectionalLight('#ffedcb',1.6);sun.position.set(-300,600,120);scene.add(sun,new T.HemisphereLight('#e6efe2','#a29b77',1.7));
  const inv=new T.Matrix4().makeRotationY(-ANGLES[active]);inv.setPosition(...toLocal(active,[0,0,0]));frame.matrixAutoUpdate=false;frame.matrix.copy(inv);
  const wholeBounds=new T.Box3(new T.Vector3(-502,-2,-128),new T.Vector3(502,95,128));
  return {scene,land,frame,sun,wholeBounds,sectionBounds:new T.Box3(new T.Vector3(-40,-1,-28),new T.Vector3(24,17,31)),
    labels:landmarks.map((points,i)=>({name:names[i],i,points:points.map(([x,z,label])=>({label,p:new T.Vector3(...toLocal(active,toWorld(i,[x,3,z])))}))})),
    dispose(){const geos=new Set(),mats=new Set();land.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of [].concat(o.material||[]))mats.add(m);});geos.forEach(g=>g.dispose());
      // carving's shared material belongs to the existing environment library.
      groundMat.dispose();waterMat.dispose();paths.material.dispose();snapshots.dispose();scene.clear();},
    diagnostics:()=>({sections:6,seams:5,range:[-500,500],landVertices:pos.length/3,landTriangles:idx.length/3,active,centers:CENTERS,angles:ANGLES})};
}
