import {T,world} from '../first-scroll/palette.js';
import {ground} from '../first-scroll/ground.js';
import {isReduced} from '../shared/presentation.js';
import {sliceBeat} from './porter-slices.js';
import {bridgeClear} from '../campaign/bridge-progress.js';
import {ruinedStall} from './stall-ruin.js';

// Only tag the separated stall draws. Never patch a shared timber or tile
// material, which would also cut the bridge, stall sign or mill elsewhere.
function sliced(source,reverse,u){
  const m=source.clone();
  m.onBeforeCompile=s=>{
    s.uniforms.hBands=u.bands;s.uniforms.hShift=u.shift;s.uniforms.hFloor=u.floor;
    s.vertexShader='varying float hHeight; uniform float hShift,hFloor;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 localHouse=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        localHouse=instanceMatrix*localHouse;
      #endif
      hHeight=(modelMatrix*localHouse).y-hFloor;
      ${reverse?'gl_Position.x+=projectionMatrix[0][0]*hShift;':''}
    `);
    s.fragmentShader='varying float hHeight;uniform vec4 hBands;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      bool cut=(hHeight>=hBands.x&&hHeight<=hBands.y)||(hHeight>=hBands.z&&hHeight<=hBands.w);
      if(${reverse?'!cut':'cut'})discard;
    `);
  };
  m.customProgramCacheKey=()=>reverse?'ink-stall-reverse':'ink-stall-front';return m;
}
export function installStallSign(front){
  const mode=new URLSearchParams(location.search).get('house');
  if(mode==='off')return null;
  const hy=ground(3.45,17.1),back=ruinedStall(hy);back.visible=false;world.add(back);
  const gray=new T.MeshLambertMaterial({color:0x999999,side:T.DoubleSide});
  const u={bands:{value:new T.Vector4()},shift:{value:0},floor:{value:hy}};
  const draw=[];
  for(const [group,reverse] of [[front,false],[back,true]]){
    const cache=new Map(),depth=sliced(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),reverse,u);
    group.traverse(m=>{if(!m.isMesh)return;
      const source=mode==='gray'&&reverse?gray:m.material;
      function get(mat){if(!cache.has(mat))cache.set(mat,sliced(mat,reverse,u));return cache.get(mat);}
      draw.push({m,source,cut:Array.isArray(source)?source.map(get):get(source),depth});
      m.material=source;
    });
  }
  let stage='normal',age=-1,n=0,due=2.05,lastPeak=-100,wasCut=false;
  function show(s,bands,dx=0){
    stage=s;const split=!!bands;
    if(split!==wasCut){for(const d of draw){d.m.material=split?d.cut:d.source;d.m.customDepthMaterial=split?d.depth:undefined;}wasCut=split;}
    front.visible=s!=='back';back.visible=s!=='normal';
    if(split){u.bands.value.fromArray(bands);u.shift.value=dx;}
  }
  function tick(dt,clock,ridge,book){
    if(bridgeClear(book.s)){age=-1;show('normal');return;}
    if(mode==='gray'||mode==='ruin'){show('back');return;}
    if(isReduced()){age=-1;due=clock+2.05;show('still',[1.12,1.62,2.15,3.6]);return;}
    if(ridge&&ridge.age>=0)lastPeak=clock-ridge.age;
    if(age<0){
      show('normal');if(clock<due)return;
      const peakTime=clock-lastPeak;
      if(ridge?.episodes>0&&(peakTime<1.42||peakTime>3.02))return;
      if(!['finishing','repaired'].includes(book.s.porter)&&[0,.13,.25,1.17,1.36].some(t=>sliceBeat(clock+t)>=0))return;
      n++;age=0;due=clock+[7.15,7.85,7.40][(n-1)%3];
    }
    age+=dt;
    if(age<.125)show('cut',[2.24,2.42,.91,1.08],.095);
    else if(age<.25)show('cut',[2.49,2.83,1.34,1.63],-.13);
    else if(age<1.17)show('back');
    else if(age<1.30)show('return',[.35,1.92,2.22,2.39],-.07);
    else if(age<1.42)show('return',[1.05,1.35,2,1],.05);
    else {age=-1;show('normal');}
  }
  return {tick,view:()=>({stage,n,age})};
}

export {sliced};
