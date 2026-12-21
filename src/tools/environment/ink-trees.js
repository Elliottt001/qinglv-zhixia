import {T,geometry,stamp} from '../first-scroll/palette.js';

const TAU=2*Math.PI,cache=new Map(),farCache=new Map();
const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const V=(x,y,z)=>new T.Vector3(x,y,z);
const add=(p,x,y,z)=>V(p.x+x,p.y+y,p.z+z);
const polar=(p,a,r,y)=>add(p,r*Math.cos(a),y,r*Math.sin(a));
const between=(a,b,t)=>a.clone().lerp(b,t);
// Main washes and minority pigments sampled separately from trees_atlas.png.
// A single average swatch loses the azurite on individual crowns.
const paint={
  pine:['#243b35','#32734b','#458f6e','#57967c','#76a86f'],
  village:['#4d6043','#557f58','#629269','#74ac6a','#89bc6f'],
  willow:['#475045','#62715f','#728065','#89a886','#a8bd8c']
};
const washes={
  pine:[
    ['#293027','#455245','#557136','#6c8c56','#7ba074'],
    ['#243b35','#256a59','#4e7c76','#439cb5','#629894'],
    ['#293746','#4c5079','#327eaf','#0c7ce2','#5e75cf']
  ],
  village:[
    ['#4d6043','#718156','#86925a','#8db16e','#94a17b'],
    ['#3f6652','#3f916e','#65af74','#66b878','#66c88e'],
    ['#394b4d','#467276','#558f99','#626f9b','#7288bb']
  ],
  willow:[
    ['#435035','#647453','#75804c','#838f64','#8f9f6c'],
    ['#475045','#57735e','#708f63','#8fb790','#a5bf92'],
    ['#475045','#57807d','#62848f','#4ba09b','#74b29c']
  ]
};
function localWash(p,kind,phase){
  // Related boughs share a wash. Keep the blue as small islands, not a blue
  // tint on every leaf. This field never consumes the geometry's random stream.
  const field=.50*Math.sin(4.3*p.x+2.7*p.z+phase)+.31*Math.cos(5.9*p.y-2.2*p.z-phase)+.19*Math.sin(7*p.z-p.x);
  const blue=kind==='pine'?.32:kind==='village'?.64:.78;
  return field>blue?washes[kind][2]:field>.06?washes[kind][1]:field<-.38?washes[kind][0]:paint[kind];
}
// Tiny pigment marks break up the wash on the existing surface. Derivative
// filtering lets them disappear in distant views rather than shimmer.
foliage.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vTreePaper;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvTreePaper=position;');
  s.fragmentShader='varying vec3 vTreePaper;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 brush=vec2(vTreePaper.x+.71*vTreePaper.z,vTreePaper.y+.39*vTreePaper.z)*32.;
    float dab=sin(brush.x+.7*sin(brush.y*.35))*cos(brush.y*.81);
    float leafMask=smoothstep(.0,.035,diffuseColor.g-diffuseColor.r);
    float grain=leafMask*(1.-smoothstep(.45,2.,max(fwidth(brush.x),fwidth(brush.y))));
    diffuseColor.rgb*=1.+grain*(.18*smoothstep(.32,.82,dab)-.23*smoothstep(.30,.8,-dab));`);
};
export const treeBark={
  pine:['#4d4433','#5a412f','#625542','#70624e'],
  village:['#493c2d','#595441','#605748','#64604b'],
  willow:['#635d4f','#6e6756','#746d5c','#7b7262']
};
function builder(seed){
  const pos=[],idx=[],col=[],ink=new T.Color();
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const vertex=(p,c,t=1)=>{
    pos.push(p.x,p.y,p.z);ink.set(c).multiplyScalar(t);col.push(ink.r,ink.g,ink.b);return pos.length/3-1;
  };
  const tri=(a,b,c)=>idx.push(a,b,c);
  function wood(points,radii,c,sides=6){
    const first=pos.length/3;
    let right=V(0,0,1);
    points.forEach((p,j)=>{
      const dir=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(j-1,0)]).normalize();
      right.addScaledVector(dir,-right.dot(dir));
      if(right.lengthSq()<.0001)right.crossVectors(dir,V(1,0,0));
      right.normalize();const up=V(0,0,0).crossVectors(dir,right);
      for(let i=0;i<sides;i++){
        const a=TAU*i/sides;
        vertex(p.clone().addScaledVector(right,radii[j]*Math.cos(a)).addScaledVector(up,radii[j]*Math.sin(a)),c,.88+.12*Math.cos(a));
        if(j){const k=first+j*sides+i,l=first+j*sides+(i+1)%sides;
          tri(k-sides,l-sides,k);tri(l-sides,l,k);}
      }
    });
  }
  function cloud(p,rx,ry,rz,palette,n){
    const phase=r()*TAU,start=pos.length/3;
    for(let j=0;j<3;j++)for(let i=0;i<n;i++){
      const a=TAU*i/n+phase,rad=[.54,1,.68][j]*(.95+.12*Math.sin(a*3+phase)+.08*r());
      vertex(add(p,Math.cos(a)*rx*rad,ry*([-.50,-.08,.55][j]+.18*r()),Math.sin(a)*rz*rad),palette[j+(r()<.28?1:0)]);
      if(j){const k=start+j*n+i,l=start+j*n+(i+1)%n;tri(k-n,k,l-n);tri(l-n,k,l);}
    }
    const top=vertex(add(p,rx*.09,ry*.85,-rz*.08),palette[3]),bottom=vertex(add(p,0,-ry*.66,0),palette[0]);
    for(let i=0;i<n;i++){const k=start+i,l=start+(i+1)%n;tri(k,l,bottom);tri(k+2*n,top,l+2*n);}
  }
  function leaf(p,a,len,width,fall,c){
    const mid=polar(p,a,len*.5,-fall*.42),tip=polar(p,a,len,-fall);
    const root=vertex(p,c),left=vertex(polar(mid,a-Math.PI/2,width,0),c,.81);
    const spine=vertex(add(mid,0,width*.65,0),c,1.08),end=vertex(tip,c);
    const right=vertex(polar(mid,a+Math.PI/2,width,0),c,.94);
    tri(root,left,spine);tri(left,end,spine);tri(end,right,spine);tri(right,root,spine);
  }
  return {r,wood,cloud,leaf,finish(name){const g=geometry(pos,idx,col);g.name=name;g.computeBoundingSphere();return g;}};
}

function broadCrown(b,kind,variant,near){
  const pine=kind==='pine',{r}=b;
  const stem=[V(0,0,0),V(.17,.43,-.09),V(pine?-.19:.09,.91,.12),V(.16,1.42,-.08)];
  b.wood(stem,[.098,.085,.061,.036],treeBark[kind][1],8);
  const count=pine?4:5,phase=variant*.73;
  for(let i=0;i<count;i++){
    const a=phase+i*2.40+.29*r(),base=stem[Math.min(3,i)];
    const span=pine?[1.65,1.19,1.01,.76][i]:1.25-i*.11+.16*r();
    const elbow=polar(base,a-.19,span*.48,pine?-.09:.31);
    const end=polar(elbow,a+.14,span*.54,pine?.32:.39);
    b.wood([base,elbow,end],[.077-i*.008,.050,.024],treeBark[kind][2]);
    for(let j=0;j<(pine?3:2);j++){
      const dir=a+(j===0?-.91:j===1?.84:0);
      const fork=between(elbow,end,.51+.16*j);
      const tip=polar(fork,dir,.34+.22*r(),.11+.20*r());
      b.wood([fork,between(fork,tip,.56),tip],[.031,.021,.011],treeBark[kind][3],5);
      const radius=(pine?.51:.49)+r()*.13, height=pine?.18:.45;
      b.cloud(tip,radius,height,radius*(.70+.24*r()),localWash(tip,kind,phase),near?10:8);
      for(let k=0;k<(near?5:3);k++){
        const turn=k*2.40+r(),lobe=polar(tip,turn,radius*(.48+.34*r()),height*(r()-.17));
        const p=localWash(lobe,kind,phase);
        b.cloud(lobe,radius*.54,height*.72,radius*.41,p,near?7:5);
        if(near)for(let t=0;t<6;t++){
          const yaw=r()*TAU,fringe=polar(lobe,yaw,radius*(.16+.27*r()),height*(.18+.33*r()));
          for(let n=0;n<(pine?5:3);n++){
            const ray=yaw+(n-(pine?2:1))*(pine?.36:.65);
            b.leaf(fringe,ray,.12+.16*r(),pine?.013:.043,pine?-.13*r():.07*r(),p[2+Math.floor(r()*3)]);
          }
        }
      }
    }
  }
}
function willowCrown(b,variant,near){
  const {r}=b,origin=V(0,0,0);
  const forks=[V(-.22,.28,.10),V(.24,.39,-.06),V(.10,.20,.27)];
  forks.forEach((f,i)=>b.wood([origin,between(origin,f,.46),f],[.085-i*.008,.067,.042],treeBark.willow[1]));
  for(let j=0;j<7;j++){
    const a=variant*.21+j*2.40,reach=.80+.70*r()+.36*Math.cos(a);
    const base=forks[j%3],knee=polar(base,a-.18,reach*.46,.26+.20*r()),tip=polar(knee,a+.18,reach*.55,.12+.16*r());
    b.wood([base,polar(base,a-.32,reach*.22,.18),knee,tip],[.049,.042,.032,.016],treeBark.willow[2]);
    for(let k=0;k<(near?6:3);k++){
      const f=.12+k/(near?8:5),dir=a+(k%2?-1:1)*(.52+.47*r());
      const root=between(knee,tip,f),bend=polar(root,dir,.22,.12),end=polar(bend,dir,.27,-.18);
      const p=localWash(bend,'willow',variant);
      b.wood([root,bend,end],[.018,.012,.004],treeBark.willow[3],4);
      for(let m=0;m<9;m++){
        const t=m/9,at=t<.45?between(root,bend,t/.45):between(bend,end,(t-.45)/.55);
        b.leaf(at,dir+(m%2?-.74:.65),.15+.13*r(),.035+.017*r(),.13+.16*r(),p[1+(m+k)%4]);
      }
    }
    for(let k=0;k<(near?6:4);k++){
      const dir=a+(k-2.4)*.21,root=between(knee,tip,.52+.46*r());
      const q=polar(root,dir,.25+.38*r(),.13+.13*r());
      const p=localWash(q,'willow',variant);
      const drop=(.56+.91*r()+.42*Math.cos(a))*(.85+.22*r());
      const points=[root,q,polar(q,dir,.17,-.26*drop),polar(q,dir,.19,-.65*drop),polar(q,dir,.12,-drop)];
      b.wood(points,[.023,.017,.013,.009,.003],treeBark.willow[3],4);
      for(let l=0;l<(near?13:8);l++){
        const f=(l+.3)/(near?13:8)*3,i=Math.floor(f);
        const at=between(points[1+i],points[2+i],f-i);
        b.leaf(at,dir+(l%2?-1:1)*(.65+.52*r()),.09+.13*r(),.024+.015*r(),.12+.11*r(),p[(l+j+k)%4+1]);
      }
    }
  }
}
export function crownGeometry(kind,variant=0,near=true){
  const key=kind+variant+near;
  if(!cache.has(key)){
    const b=builder(7901+variant*779+(kind==='pine'?11:kind==='village'?72:95));
    if(kind==='willow')willowCrown(b,variant,near);else broadCrown(b,kind,variant,near);
    cache.set(key,b.finish('ink-crown-'+kind+'-'+variant+(near?'-near':'-mid')));
  }
  return cache.get(key);
}
export function plantCrown(kind,x,y,z,width,height,angle,near=true){
  const variant=Math.abs(Math.round(x*7+z*13))%3;
  stamp(crownGeometry(kind,variant,near),x,y,z,width,height,width,0xffffff,0,angle,0,foliage);
}
export function groveGeometry(pine){
  if(!farCache.has(pine)){
    const b=builder(pine?562:109),kind=pine?'pine':'village';
    for(const [x,y,z,s] of [[-.28,-.03,.06,.68],[.28,.03,.13,.64],[.03,.18,-.17,.67]]){
      const center=V(x,y,z);
      b.cloud(center,s,pine?.21:.39,s*.73,localWash(center,kind,.32),7);
    }
    farCache.set(pine,b.finish('ink-grove-'+(pine?'pine':'village')));
  }
  return farCache.get(pine);
}
