import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import bodyBytes from '../../art-assets/qing-xiaomo-v8-nose/Qing-Xiaomo-v8.glb';
import gaitBytes from '../../art-assets/qing-xiaomo-v6-gait/Travel-gaits.glb';
import {world} from './palette.js';
import {isReduced} from '../shared/presentation.js';
import {gaits,gaitBlend,gaitTiming,makeGroundSolver} from './qx-gait.js';

const SCALE=.94, gaitNames=new Set(gaits);
export function shoreSkin(){const model=clone(library.template);model.scale.setScalar(SCALE);return model;}
const {clamp}=T.MathUtils, up=new T.Vector3(0,1,0);
let library,active;
export async function preparePlayer(){
  const manager=new T.LoadingManager(),loader=new GLTFLoader(manager),start=performance.now();
  let missing=false;manager.onError=()=>{missing=true;};
  // ImageBitmapLoader fetches even a blob URL. The offline page forbids
  // connections; ImageLoader decodes the embedded PNG through <img src=blob:>.
  loader.register(parser=>{parser.textureLoader=new T.TextureLoader(manager);return {name:'QX_LOCAL_IMAGES'};});
  const [body,bank]=await Promise.all([bodyBytes,gaitBytes].map(bytes=>loader.parseAsync(bytes.buffer,'')));
  const clips=new Map([...body.animations,...bank.animations].map(c=>[c.name,c]));
  if(missing)throw Error('人物内嵌贴图解码失败');
  for(const n of ['Idle','BoatIdle','BoatStroke','CloudStep',...gaits])if(!clips.has(n))throw Error('缺少动作 '+n);
  library={template:body.scene,clips,parseMs:performance.now()-start};
}
export function releasePlayerLibrary(){
  active?.dispose();if(!library)return;
  const materials=new Set(),geos=new Set(),maps=new Set(),skeletons=new Set(),bitmaps=new Set();
  library.template.traverse(o=>{if(!o.isMesh)return;geos.add(o.geometry);if(o.skeleton)skeletons.add(o.skeleton);
    for(const m of [].concat(o.material))materials.add(m);});
  for(const m of materials){for(const item of Object.values(m))if(item?.isTexture)maps.add(item);m.dispose();}
  for(const t of maps){bitmaps.add(t.source?.data);t.dispose();}
  for(const b of bitmaps)b?.close?.();geos.forEach(g=>g.dispose());skeletons.forEach(s=>s.dispose());library=null;
}
// Presentation-only panorama factories also call traveller(). Don't instantiate a
// skeleton or publish a test probe until a playable controller actually poses it.
export function createPlayer(surface){
  let root,model,mixer,actions,bones,pole,skin,terrain,weights,gaps=null,meshCount=0;
  const chestForward=new T.Vector3(0,0,1),chestRotation=new T.Quaternion();
  let mode='idle',clip='Idle',phase=0,speed=0,slope=0,heading=Math.PI,lastY,boatTime,strokeLeft=0,wasPush=false,rate=0,dead=false;
  let motion=0,hasGait=false,duty=0;
  const gaitWeights=gaits.map(()=>0),targetWeights=gaits.map(()=>0);
  const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),legs=[],skeletons=new Set();
  function init(){
    if(root)return;
    if(dead||!library)throw Error('人物尚未就绪');
    root=new T.Group();root.name='qing-xiaomo';model=clone(library.template);model.scale.setScalar(SCALE);root.add(model);world.add(root);
    bones=new Map();model.traverse(o=>{if(o.isBone)bones.set(o.userData.name??o.name,o);
      if(o.isSkinnedMesh){
        meshCount++;
        // SkeletonUtils makes a skeleton per mesh even when the GLB has one skin.
        if(!skin)skin=o.skeleton;
        else if(o.skeleton!==skin&&o.skeleton.bones.every((b,i)=>b===skin.bones[i])){o.skeleton.dispose();o.skeleton=skin;}
        skeletons.add(o.skeleton);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
      }});
    for(const side of ['.L','.R'])legs.push(['Thigh','Shin','Foot','Toe'].map(n=>bones.get(n+side)));
    if(!bones.has('Grip.R')||!bones.has('Grip.L')||legs.flat().some(b=>!b))throw Error('人物骨架或握点不完整');
    chestForward.applyQuaternion(bones.get('Chest').getWorldQuaternion(chestRotation).invert());
    terrain=makeGroundSolver(legs,surface,model,model.getObjectByName('QX2_ShoeSoles'));
    pole=new T.Mesh(new T.CylinderGeometry(.009*SCALE,.012*SCALE,2.18*SCALE,10),new T.MeshStandardMaterial({color:0x846744,roughness:.91}));
    pole.name='QX-hand-pole';pole.visible=false;pole.castShadow=true;root.add(pole);
    mixer=new T.AnimationMixer(model);actions={};weights={};
    for(const [n,c] of library.clips){const a=mixer.clipAction(c);a.play();a.enabled=n==='Idle';weights[n]=n==='Idle'?1:0;
      if(n==='CloudStep'){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;}actions[n]=a;}
    active=walk;
    Object.defineProperty(window,'inkPose',{configurable:true,get:()=>{
      const feet=legs.map(([, ,foot,toe],i)=>{const f=foot.getWorldPosition(new T.Vector3()),t=toe.getWorldPosition(new T.Vector3());
        const y=Math.min(f.y-.079*SCALE,t.y-.026*SCALE),gap=gaps?.[i]??y-root.position.y;
        return {x:f.x,y,z:f.z,planted:gap<.025,lift:Math.max(0,gap),gap};});
      const front=chestForward.clone().applyQuaternion(bones.get('Chest').getWorldQuaternion(chestRotation));
      return {mode,clip,rate,phase,speed,slope,duty,motion,hips:heading-Math.PI,chest:Math.atan2(-front.x,-front.z),
        feet,scale:SCALE,heading,root:root.position.toArray(),weights:{...weights},time:actions[clip].time,parseMs:library.parseMs,
        meshes:meshCount,bones:bones.size,grips:[bones.get('Grip.R').name,bones.get('Grip.L').name],pole:pole.visible,
        gripDistance:bones.get('Grip.R').getWorldPosition(v1).distanceTo(bones.get('Grip.L').getWorldPosition(v2))};}});
  }
  function advance(target,dt,reduced,locomotion=false){
    terrain.restore();model.position.y=0;clip=target;
    const blend=1-Math.exp(-dt*(mode==='boat'?13:17));
    for(const [n,a] of Object.entries(actions)){
      const goal=+(n===clip);
      let w=locomotion&&gaitNames.has(n)?gaitWeights[gaits.indexOf(n)]*motion:
        locomotion&&n==='Idle'?1-motion:weights[n]+(goal-weights[n])*blend;
      if(!locomotion&&Math.abs(w-goal)<.001)w=goal;
      weights[n]=w;a.enabled=w>0;a.setEffectiveWeight(w);
      const locked=gaitNames.has(n)||n==='CloudStep'||reduced;
      a.paused=!!locked;
      if(gaitNames.has(n))a.time=phase*a.getClip().duration;
      else if(reduced)a.time=0;
    }
    mixer.update(dt);root.updateWorldMatrix(true,true);
    pole.visible=(weights.BoatIdle+weights.BoatStroke)>.55;
    if(pole.visible){
      root.worldToLocal(bones.get('Grip.L').getWorldPosition(v1));root.worldToLocal(bones.get('Grip.R').getWorldPosition(v2));
      v3.subVectors(v2,v1).normalize();pole.position.copy(v1).lerp(v2,.5).addScaledVector(v3,-.29*SCALE);
      pole.quaternion.setFromUnitVectors(up,v3);
    }
  }
  function orient(yaw,dt){heading+=Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading))*(1-Math.exp(-13*dt));root.rotation.y=heading;}
  function walk(p,dx,dz,dt){
    init();const reduced=isReduced(),moving=Math.hypot(dx,dz),raw=dt>0?moving/dt:0;
    boatTime=undefined;strokeLeft=0;wasPush=false;
    root.position.set(p.x,p.y,p.z);root.rotation.x*=Math.exp(-16*dt);
    const target=Math.atan2(dx,dz),turn=raw<.025?0:Math.atan2(Math.sin(target-heading),Math.cos(target-heading));
    if(moving>1e-5)orient(target,dt);else root.rotation.y=heading;
    speed=raw;slope=lastY===undefined||!moving?0:clamp((p.y-lastY)/moving,-.5,.5);lastY=p.y;
    mode=raw<.025?'idle':Math.abs(turn)>.45?'turn':'walk';
    const traveling=mode!=='idle',v=raw/SCALE;
    if(traveling||!hasGait){
      gaitBlend(v,targetWeights);
      const fade=hasGait&&motion>.03?1-Math.exp(-dt*14):1;
      targetWeights.forEach((w,i)=>{gaitWeights[i]+=(w-gaitWeights[i])*fade;});
      hasGait=true;
    }
    const meta=gaitTiming(gaitWeights);duty=meta.duty;
    motion+=((traveling?T.MathUtils.smoothstep(raw,.025,.34):0)-motion)*(1-Math.exp(-dt*(traveling?24:13)));
    if(motion<.001)motion=0;else if(motion>.999)motion=1;
    rate=traveling?v/meta.stride*meta.period:0;
    if(traveling)phase=(phase+moving/(SCALE*meta.stride))%1;
    advance(traveling?meta.name:'Idle',dt,reduced,true);
    gaps=terrain.apply(root.position.y,phase,duty,motion,dt,turn);
  }
  walk.reset=initialHeading=>{if(Number.isFinite(initialHeading))heading=initialHeading;
    phase=0;motion=0;hasGait=false;lastY=undefined;boatTime=undefined;strokeLeft=0;wasPush=false;terrain?.reset();};
  walk.aboard=(p,t,stroke,roll,opts={})=>{
    init();const dt=opts.dt??clamp(t-(boatTime??t-.016),0,.075),reduced=isReduced();boatTime=t;
    const push=opts.push??stroke>.23;
    if(push&&!wasPush&&strokeLeft<=0){actions.BoatStroke.time=0;strokeLeft=2;}
    if(push&&strokeLeft<=dt)strokeLeft=2;wasPush=push;
    strokeLeft=Math.max(0,strokeLeft-dt);
    mode='boat';speed=0;rate=reduced?0:1;root.position.copy(p);orient(opts.yaw??-Math.PI/2,dt);
    root.rotation.x=reduced?0:roll;
    advance(!reduced&&strokeLeft>0?'BoatStroke':'BoatIdle',dt,reduced);gaps=null;motion=0;terrain.reset();
  };
  walk.cloudStep=(p,amt,t,progress,dt=.016)=>{
    init();const reduced=isReduced();mode='cloud';speed=0;root.position.copy(p);orient(Math.PI,dt);root.rotation.x=0;
    const stepping=!reduced&&(progress!=null||amt>0);
    rate=stepping?1/.57:0;
    actions.CloudStep.time=clamp(progress??(amt>0?actions.CloudStep.time+dt/.57:0),0,1);
    advance(stepping?'CloudStep':'Idle',dt,reduced);gaps=null;motion=0;terrain.reset();
  };
  walk.dispose=()=>{dead=true;if(!root)return;root.removeFromParent();mixer.stopAllAction();mixer.uncacheRoot(model);
    skeletons.forEach(s=>s.dispose());pole.geometry.dispose();pole.material.dispose();root.clear();
    if(active===walk){active=null;delete window.inkPose;}};
  return walk;
}

