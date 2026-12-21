import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

const V=(x,y,z)=>new T.Vector3(x,y,z),ca=Math.cos(-.42),sa=Math.sin(-.42);
export const axial=(x,z)=>(x+17)*ca+(z+47)*sa;
const loc=(u,y,v)=>V(-17+u*ca-v*sa,y,-47+u*sa+v*ca);
function combine(parts){
  const gs=parts.map(g=>{if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');return g;});
  const g=mergeVertices(mergeGeometries(gs));g.computeBoundingSphere();return g;
}
function oval(x,y,z,w,h,d){
  return new T.SphereGeometry(1,10,7).scale(w,h,d).translate(x,y,z);
}
function tube(points,radius,segments=12){
  return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),segments,radius,7,false);
}
export function femur(){
  const section=[[-1.56,.04],[-1.49,.26],[-1.31,.31],[-1.12,.23],[-.87,.147],[-.28,.12],
    [.39,.125],[.80,.145],[1.04,.22],[1.26,.26],[1.43,.20],[1.52,.035]];
  const shaft=new T.LatheGeometry(section.map(([x,r])=>new T.Vector2(r,x)),10).rotateZ(Math.PI/2);
  return combine([shaft,oval(-1.28,.14,.10,.29,.26,.27),oval(1.27,-.07,-.18,.27,.24,.22)]);
}
export function ribs(){
  const parts=[tube([[-1.18,-.15,-.44],[-.55,.12,-.61],[.32,.11,-.58],[1.1,-.16,-.41]],.154)];
  for(let i=0;i<4;i++){
    const x=-.89+i*.56,w=.71+.19*Math.sin(.55+i*.78),h=.76+.19*Math.sin(i*.91+.44);
    const pts=Array.from({length:12},(_,k)=>{const a=-1.26+4.86*k/11;
      return [x+.16*Math.sin(a),-.06+h*Math.sin(a),-.01+w*Math.cos(a)];});
    parts.push(tube(pts,.127-i*.007,14));
  }
  return combine(parts);
}
export function skull(){
  // Open eye sockets: extrude the facial rim with two holes, not black dots.
  const plate=new T.Shape();plate.moveTo(-.74,.22);plate.bezierCurveTo(-.78,.71,.72,.75,.76,.23);
  plate.lineTo(.66,-.20);plate.lineTo(.28,-.43);plate.lineTo(-.31,-.43);plate.lineTo(-.7,-.21);plate.closePath();
  for(const k of [-1,1]){const hole=new T.Path();hole.absellipse(k*.33,.19,.225,.213,0,Math.PI*2,true,k*.13);plate.holes.push(hole);}
  const nose=new T.Path();nose.moveTo(0,.01);nose.lineTo(.105,-.20);nose.lineTo(-.11,-.20);nose.closePath();plate.holes.push(nose);
  const mask=new T.ExtrudeGeometry(plate,{depth:.22,bevelEnabled:true,bevelThickness:.04,bevelSize:.045,bevelSegments:1,curveSegments:6});
  mask.translate(0,0,.28);
  return combine([oval(0,.22,-.25,.754,.66,.62),mask,
    tube([[-.62,.02,.08],[-.53,-.46,.06],[-.35,-.65,.35],[0,-.67,.47],[.36,-.63,.34],[.55,-.46,.06],[.62,.04,.08]],.13),
    oval(0,-.31,.41,.35,.113,.14)]);
}
function bentLimb(){
  return combine([tube([[-1.32,-.27,.08],[-.70,-.16,0],[-.18,.38,-.08],[.08,.44,-.06]],.253),
    oval(.04,.39,-.05,.345,.30,.30),tube([[.07,.39,-.04],[.31,.16,.03],[.8,-.38,.18],[1.13,-.48,.19]],.184),
    oval(-1.28,-.24,.06,.28,.28,.31),oval(1.15,-.49,.18,.23,.16,.19)]);
}
export function steel(fragment){
  // Diamond-section silhouette with a real ridge, edges and a closed, irregular broken tip.
  const rings=fragment?[[-1.28,.17],[-.9,.24],[.71,.21],[1.1,.12]]:[[-1.38,.16],[-1.19,.235],[.9,.206],[1.66,.008]];
  const pos=[],ix=[];for(const [x,w] of rings)pos.push(x,-w,0,x,0,.09,x,w,0,x,0,-.09);
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++){const a=4*i+j,b=4*i+(j+1)%4;ix.push(a,b,a+4,b,b+4,a+4);}
  ix.push(0,2,1,0,3,2,12,13,14,12,14,15);
  const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute(pos,3));blade.setIndex(ix);
  const faces=blade.toNonIndexed();faces.computeVertexNormals();
  if(fragment)return combine([faces]);
  return combine([faces,tube([[-1.39,-.46,-.04],[-1.26,0,0],[-1.4,.45,.04]],.105,5),
    tube([[-1.34,0,0],[-1.94,.02,.01]],.115,4),oval(-2,.02,.01,.14,.18,.14)]);
}
export function buildOssuary(surface,material,gray){
  const shapes=[femur(),ribs(),skull(),bentLimb(),steel(false),steel(true)];
  const names=['long-bone','rib-vault','cranium','folded-limb','buried-sword','blade-shard'];
  const placements=shapes.map(()=>[]),o=new T.Object3D(),ray=new T.Raycaster();
  let seed=0xa303b;const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function top(u,v){
    const p=loc(u,55,v);ray.set(p,V(0,-1,0));
    return ray.intersectObject(surface,false)[0]?.point.y??-4;
  }
  function put(k,p,scale,rx,ry,rz){
    o.position.copy(p);o.rotation.set(rx,ry,rz,'ZYX');o.scale.setScalar(scale);o.updateMatrix();
    placements[k].push(o.matrix.clone());
  }
  // Each course fills an entire horizontal section through the relief. Reject
  // empty air above the original surface, not points beneath its skin.
  for(let level=0;level<21;level++){
    const y=-.30+level*.98;
    for(let row=0;row<14;row++)for(let col=0;col<6;col++){
      const u=.4+col*1.91+(level%2)*.57+(random()-.5)*.68,v=-11+row*1.79+(random()-.5)*.9;
      const py=y+(random()-.5)*.51,h=top(u,v);if(py>h-.22||u>10.65)continue;
      const r=random(),k=r<.44?0:r<.62?3:r<.78?1:r<.88?2:r<.946?4:5;
      const scale=(k===2?1.0:1.12)*(.80+.38*random());
      const slant=(random()-.5)*.86+(k>=4?(random()>.48?.52:-.31):0);
      put(k,loc(u,py,v),scale,(random()-.5)*1.5,(random()-.5)*(k===2?2.3:2.9),slant);
    }
  }
  // The leading shoulder is a vault of nested ribs, crossed by a long shaft.
  // Their depths differ by metres: the foremost shaft covers the second arch.
  const featured=[
    [1,4.1,14.7,1.85,1.38,.72,-.31,-.49],[0,4.60,15.22,2.85,1.30,.10,.28,-.58],
    [2,3.14,16.87,.95,1.21,-.06,-.19,-.25],[0,3.51,17.88,.46,1.04,.23,.64,-.57],
    [1,6.25,11.66,3.65,1.55,.89,-.18,-.57],[0,6.90,12.37,4.75,1.46,.12,.14,-.51],
    [3,6.42,10.02,4.10,1.16,-.29,.60,-.38],[4,8.45,7.2,3.55,1.33,.33,-.12,1.06],
    [1,4.08,7.12,6.10,1.43,.47,.24,-.18],[0,3.68,6.23,7.03,1.45,-.21,.38,.22],
    [4,5.4,3.58,7.11,1.36,.41,.45,.88],[2,7.66,4.12,6.98,1.22,.36,-.71,.28]
  ];for(const [k,u,y,v,s,rx,ry,rz] of featured)put(k,loc(u,y,v),s,rx,ry,rz);
  const root=new T.Group();root.name='Reverse of bridge spur';const counts={};
  const colors=[
    ['#c7bca4','#a99e87','#baae94'],['#c2b399','#d4c9ae','#b2a58b'],
    ['#bcb09a','#cec3aa','#a89a86'],['#756e61','#88776a','#76695b'],
    ['#a8b1b1','#b3b8b2','#909e9f'],['#a1a9a5','#97a1a4','#aaa79c']
  ];
  shapes.forEach((g,k)=>{
    const mesh=new T.InstancedMesh(g,material,placements[k].length);mesh.name=names[k];counts[mesh.name]=mesh.count;
    placements[k].forEach((m,i)=>{
      mesh.setMatrixAt(i,m);
      if(!gray){
        const color=k===3&&i%9===0?'#896851':colors[k][i%3];
        mesh.setColorAt(i,new T.Color(color).multiplyScalar(.91+.09*random()));
      }
    });
    mesh.computeBoundingSphere();root.add(mesh);
  });
  return {root,counts,instances:placements.reduce((n,p)=>n+p.length,0)};
}
