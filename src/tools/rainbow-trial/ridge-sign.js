import {T} from '../first-scroll/palette.js';
import {sliceBeat} from './porter-slices.js';
import {isReduced} from '../shared/presentation.js';
import {buildOssuary} from './ridge-ossuary.js';

import {bridgeClear} from '../campaign/bridge-progress.js';
const spacing=[4.72,4.96,4.81,4.88],end=1.36;
const strikes=[0,.31,.93,1.18,1.36];
const stripeSets=[[8.10,.52,12.5,1.15,.70,1.26],[9.32,1.22,15.65,.68,1.22,-.94],[6.75,.62,10.8,1.65,-.86,1.02]];
function nextStart(ideal){
  // Choose an onset near the absolute deadline. Only edges matter: the two
  // subjects may coexist in a held pose. No accumulating wait for a full gap.
  let best=ideal,score=Infinity;
  for(let i=-10;i<=10;i++){
    const t=ideal+i*.025;
    const conflicts=strikes.reduce((n,d)=>n+Number(sliceBeat(t+d-.052)!==sliceBeat(t+d+.052)),0);
    const cost=conflicts+Math.abs(i)*.015;if(cost<score){score=cost;best=t;}
  }return best;
}
function reverseMaterials(surface,gray){
  const u={bands:{value:new T.Vector4()},shift:{value:0},compare:{value:0}};
  const original=surface.material,rock=original.clone();
  const declarations='uniform vec4 boneBands; uniform float boneCompare; varying vec3 bonePos;\n';
  const test=`
    float ax=dot(bonePos.xz+vec2(17.,47.),vec2(.91308894,-.40776045));
    bool stripA=bonePos.y>=boneBands.x && bonePos.y<=boneBands.y;
    bool stripB=bonePos.y>=boneBands.z && bonePos.y<=boneBands.w;
    bool area=boneCompare<.5 || (ax>3.15 && ax<6.95);
  `;
  function mask(shader,terrain){
    shader.uniforms.boneBands=u.bands;shader.uniforms.boneCompare=u.compare;shader.uniforms.boneShift=u.shift;
    shader.vertexShader='varying vec3 bonePos; uniform float boneShift;\n'+shader.vertexShader
      .replace('#include <project_vertex>',(terrain?'bonePos=position;':'bonePos=(instanceMatrix*vec4(position,1.)).xyz;')+
        '\n#include <project_vertex>'+(terrain?'':'\ngl_Position.x+=projectionMatrix[0][0]*boneShift;'));
    shader.fragmentShader=declarations+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n'+test+(terrain?
        'if(ax+.16*sin(bonePos.y*.83+bonePos.z*.47)>=0. && ax+.16*sin(bonePos.y*.83+bonePos.z*.47)<=11.12 && area && (stripA||stripB))discard;':
        'if(!area||!(stripA||stripB))discard;'));
  }
  rock.onBeforeCompile=s=>{original.onBeforeCompile(s);mask(s,true);};
  rock.customProgramCacheKey=()=>'bridge-spur-aperture-v2';
  const bones=new T.MeshStandardMaterial({color:gray?'#969696':'#ffffff',roughness:1});
  bones.onBeforeCompile=s=>{mask(s,false);s.vertexShader=s.vertexShader.replace('#include <fog_vertex>',
    '#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth*=.42;\n#endif');};
  bones.customProgramCacheKey=()=>'bridge-ossuary-v2';
  return {original,rock,bones,u};
}
export function installRidgeSign(surface){
  const gray=new URLSearchParams(location.search).get('ridge')==='gray';
  const {original,rock,bones,u}=reverseMaterials(surface,gray);
  const {root,counts,instances}=buildOssuary(surface,bones,gray);
  // One extra set of instance drawables during the second translated strip;
  // share geometry AND transforms. No transparent sprites or depth bias.
  const second=new T.Group();
  const slice=bones.clone(),secondShift={value:0},secondBands={value:new T.Vector4()};
  slice.onBeforeCompile=s=>{bones.onBeforeCompile(s);s.uniforms.boneShift=secondShift;s.uniforms.boneBands=secondBands;};
  slice.customProgramCacheKey=bones.customProgramCacheKey;
  for(const src of root.children){
    const mesh=new T.InstancedMesh(src.geometry,slice,0);mesh.count=src.count;
    mesh.instanceMatrix=src.instanceMatrix;mesh.instanceColor=src.instanceColor;
    mesh.boundingSphere=src.boundingSphere.clone();second.add(mesh);
  }
  root.visible=second.visible=false;surface.add(root,second);
  // The rock aperture is the union of the strips; each bone pass is just one.
  const firstBands={value:new T.Vector4()},oldCompile=bones.onBeforeCompile;
  bones.onBeforeCompile=s=>{oldCompile(s);s.uniforms.boneBands=firstBands;};
  let age=-1,ideal=0,due=0,episodes=0,lastZ=18.7,walked=0,stage='green';
  const shoulder=new T.Vector3(-13.55,14.65,-47.5),probe=new T.Vector3();
  function show(lo,hi,dx=0,lo2=1,hi2=0,dx2=0,compare=false){
    surface.material=rock;root.visible=true;second.visible=lo2<=hi2;
    u.bands.value.set(lo,hi,lo2,hi2);firstBands.value.set(lo,hi,1,0);secondBands.value.set(lo2,hi2,1,0);
    u.shift.value=dx;secondShift.value=dx2;u.compare.value=+compare;
  }
  function tick(dt,p,camera,book,clock){
    root.visible=second.visible=false;surface.material=original;stage='green';
    walked+=Math.max(0,lastZ-p.z);const moving=lastZ-p.z>.0001;lastZ=p.z;
    if(bridgeClear(book.s)){age=-1;return;}
    if(gray){stage='gray';show(-5,30);return;}
    if(isReduced()){show(7.1,16.3,0,1,0,0,true);stage='still';age=-1;due=clock+spacing[0];ideal=due;return;}
    if(age<0){
      if(!episodes){probe.copy(shoulder).project(camera);
        if(!moving||walked<1.7||Math.abs(probe.x)>.88||Math.abs(probe.y)>.92||probe.z>=1)return;
        if(!due){ideal=clock;due=nextStart(ideal);}
        if(clock<due)return;
      }else if(clock<due)return;
      episodes++;age=0;ideal+=spacing[(episodes-1)%spacing.length];due=nextStart(ideal);
    }
    age+=dt;
    if(age<.31){
      const [y,w,z,v,dx,dz]=stripeSets[age<.10?0:age<.20?1:2];
      show(y-w,y+w,dx,z-v,z+v,dz);stage='cut';
    }else if(age<.93){show(-5,30);stage='back';}
    else if(age<1.18){show(-5,13.7);stage='crest';}
    else if(age<end){show(8.75,10.45,.65);stage='last';}
    else age=-1;
  }
  const triangles=root.children.reduce((n,m)=>n+m.geometry.index.count/3*m.count,0);
  return {tick,view:()=>({stage,episodes,age,instances,counts,triangles})};
}
