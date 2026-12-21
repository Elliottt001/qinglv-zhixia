import {T,world} from '../first-scroll/palette.js';
import {isReduced} from './presentation.js';
import {panoramaWorld,names} from './panorama-world.js';
import {toWorld,toLocal,fitDistance,smooth} from './panorama-math.js';
import {panoramaVeil} from './panorama-veil.js';
import {places} from '../campaign/atlas-sites.js';
const $=s=>document.querySelector(s),clamp=T.MathUtils.clamp;

export function installPanorama({renderer,camera,canvas,p,clear,ready,getSection,getBook,getPresentations,getClean,setClean,restore}){
  const panel=$('#panoramaPanel'),marker=$('#panoramaPin'),label=$('#panoramaState'),note=$('#panoramaNote'),labels=$('#panoramaLabels');
  let model=null,section=-1,phase='off',snap=null,flight=null,mode='local',center=new T.Vector3(),goal=null,elapsed=0,lastCapture=0;
  let drag=null,pointers=new Map(),pinch=null,clean=false,auto=false,autoClock=0,effects=[];
  const project=new T.Vector3(),tempCam=camera.clone(),direction=new T.Vector3();
  const volume=i=>(getBook()?.volumeLabels??'一二三四五六')[i];
  let veil;
  function make(){const i=getSection();if(model&&i===section)return;
    if(model)model.dispose();model=null;const next=panoramaWorld(i,getBook(),getPresentations());section=i;model=next;
    labels.replaceChildren(...model.labels.map(({name,i})=>{const b=document.createElement('span');b.textContent='卷'+volume(i)+' · '+name;b.dataset.section=String(i);return b;}));
  }
  function prepareLights(){model.scene.background=world.background?.clone()||new T.Color('#d8dcc4');model.scene.fog=world.fog?.clone()||null;
    model.scene.add(world);model.sun.intensity=0;model.scene.children.find(o=>o.isHemisphereLight).intensity=0;}
  function freezeEffects(){effects=[];world.traverse(o=>{if(!o.isReflector)return;
    const original=o.material,callback=o.onBeforeRender,mat=original.clone();mat.transparent=true;mat.depthWrite=false;
    mat.uniforms.panoramaOpacity={value:1};mat.fragmentShader='uniform float panoramaOpacity;\n'+mat.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n gl_FragColor.a*=panoramaOpacity;');
    o.material=mat;o.onBeforeRender=()=>{};effects.push({o,original,callback,mat});});}
  function fitted(bounds,yaw,pitch){
    const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    tempCam.position.copy(dir);tempCam.lookAt(0,0,0);const inverse=tempCam.quaternion.clone().invert();
    const box=new T.Box3();for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])box.expandByPoint(new T.Vector3(x,y,z).applyQuaternion(inverse));
    const half=box.getSize(new T.Vector3()).multiplyScalar(.5);return fitDistance(half.x,half.y,half.z,camera.fov,camera.aspect);
  }
  function pose(g){const pos=g.center.clone().add(new T.Vector3(Math.sin(g.yaw)*Math.cos(g.pitch),Math.sin(g.pitch),Math.cos(g.yaw)*Math.cos(g.pitch)).multiplyScalar(g.distance));
    tempCam.position.copy(pos);tempCam.lookAt(g.center);return {pos,q:tempCam.quaternion.clone(),center:g.center.clone()};}
  function retarget(next,duration=1){goal={...next,center:next.center.clone()};const end=pose(goal);
    flight={from:camera.position.clone(),q:camera.quaternion.clone(),center:center.clone(),end,elapsed:0,duration:isReduced()?0:duration};
  }
  function local(){mode='local';const c=new T.Vector3(-4,6,-3),pitch=.68,yaw=snap?.yaw??0;
    retarget({center:c,pitch,yaw,distance:fitted(model.sectionBounds,yaw,pitch)},1);if(phase!=='off')phase='moving';}
  function whole(){mode='whole';const c=new T.Vector3(...toLocal(section,model.wholeBounds.getCenter(new T.Vector3()).toArray())),yaw=-model.diagnostics().angles[section],pitch=.68;
    const box=model.wholeBounds.clone().applyMatrix4(model.frame.matrix);retarget({center:c,pitch,yaw,distance:fitted(box,yaw,pitch)},1.25);phase='moving';}
  function start(epilogue=false){
    if(phase!=='off')return;if(!ready()){note.textContent='完成当前互动后，再观山河。';return false;}
    clear();if(document.pointerLockElement===canvas)document.exitPointerLock();
    try{make();prepareLights();}catch(e){note.textContent='山河未能展开，可继续行旅。';const status=$('#panoramaFailure');status.textContent=note.textContent;status.hidden=false;setTimeout(()=>status.hidden=true,4500);console.warn('Panorama unavailable',e.message);return false;}
    const book=getBook();
    if(book.s.story)for(const el of labels.children){
      const i=Number(el.dataset.section),place=places[i],n=book.storyCount(place.id);
      el.textContent='卷'+volume(i)+' · '+names[i]+' · '+(n===place.sites.length?'已稳':n?'已稳 '+n+'/'+place.sites.length:'未稳');
    }
    direction.set(0,0,-1).applyQuaternion(camera.quaternion);center.copy(camera.position).addScaledVector(direction,6.2);
    snap={position:camera.position.clone(),q:camera.quaternion.clone(),center:center.clone(),near:camera.near,far:camera.far,yaw:Math.atan2(-direction.x,-direction.z),p:{...p},shadow:renderer.shadowMap.enabled};
    snap.shadowAuto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;freezeEffects();renderer.compile(model.scene,camera);
    camera.far=5000;camera.updateProjectionMatrix();phase='entering';elapsed=0;clean=false;auto=epilogue;autoClock=0;
    clean=getClean();document.body.classList.add('panorama');document.body.classList.toggle('panorama-clean',clean);panel.hidden=false;marker.hidden=clean;note.textContent='拖动平移 · 滚轮缩放 · C / Esc 回到人物';
    local();panel.querySelector('[data-pano="return"]').focus({preventScroll:true});return true;
  }
  function finish(){
    veil?.dispose();veil=null;model.scene.remove(world);camera.position.copy(snap.position);camera.quaternion.copy(snap.q);camera.near=snap.near;camera.far=snap.far;camera.updateProjectionMatrix();
    renderer.shadowMap.enabled=snap.shadow;const sky=world.getObjectByName('silk-sky');if(sky)sky.scale.setScalar(1);
    renderer.shadowMap.autoUpdate=snap.shadowAuto;for(const {o,original,callback,mat} of effects){o.material=original;o.onBeforeRender=callback;o.visible=true;mat.dispose();}effects=[];
    if(world.fog&&snap.fogDensity!==undefined)world.fog.density=snap.fogDensity;
    phase='off';flight=null;goal=null;auto=false;panel.hidden=true;marker.hidden=true;document.body.classList.remove('panorama','panorama-clean');setClean(clean);pointers.clear();drag=pinch=null;clear();restore();
  }
  function back(){if(phase==='off'||phase==='returning')return;clear();auto=false;phase='returning';
    flight={from:camera.position.clone(),q:camera.quaternion.clone(),center:center.clone(),end:{pos:snap.position,q:snap.q,center:snap.center},elapsed:0,duration:isReduced()?0:.8};
  }
  function toggle(){if(phase==='off')return start();back();}
  function zoom(delta){if(phase==='off'||phase==='returning')return;auto=false;
    if(mode==='local'&&delta>0){whole();return;}
    const max=fitted(model.wholeBounds.clone().applyMatrix4(model.frame.matrix),goal.yaw,goal.pitch);
    const distance=clamp(goal.distance*Math.exp(clamp(delta,-240,240)*.0025),35,max);
    if(delta>0&&distance>=max-.001){whole();return;}
    retarget({...goal,distance},.36);phase='moving';}
  function pan(dx,dy){if(!goal||phase==='returning')return;auto=false;
    const right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);right.y=0;right.normalize();
    const forward=new T.Vector3().crossVectors(right,new T.Vector3(0,1,0));
    const c=goal.center.clone().addScaledVector(right,-dx*goal.distance*.0011).addScaledVector(forward,-dy*goal.distance*.0011);
    const w=toWorld(section,c.toArray());w[0]=clamp(w[0],-500,500);w[2]=clamp(w[2],-120,120);c.fromArray(toLocal(section,w));
    retarget({...goal,center:c},.20);phase='moving';}
  function rotate(x,y){if(!goal||phase==='returning')return;const axis=-model.diagnostics().angles[section];
    retarget({...goal,yaw:clamp(goal.yaw+x*.008,axis-.52,axis+.52),pitch:clamp(goal.pitch+y*.008,.35,1.22)},.3);phase='moving';auto=false;}
  function locate(){if(!goal||phase==='returning')return;retarget({...goal,center:new T.Vector3(p.x,p.y+1,p.z),distance:Math.min(goal.distance,150)},.8);phase='moving';auto=false;}
  function action(a){if(phase==='returning')return;auto=false;
    if(a==='return')back();else if(a==='whole'||a==='reset'){mode==='local'?a==='whole'?whole():local():whole();}
    else if(a==='local')local();else if(a==='locate')locate();else if(a==='in')zoom(-160);else if(a==='out')zoom(160);
    else if(a==='left')pan(90,0);else if(a==='right')pan(-90,0);else if(a==='up')pan(0,90);else if(a==='down')pan(0,-90);
    else if(a==='turnLeft')rotate(-12,0);else if(a==='turnRight')rotate(12,0);else if(a==='tiltUp')rotate(0,12);else if(a==='tiltDown')rotate(0,-12);
    else if(a==='clean'){clean=!clean;document.body.classList.toggle('panorama-clean',clean);}
    else if(a==='photo')photo();}
  async function photo(){if(!(getBook().s.story?.complete??getBook().s.endingCompleted)){note.textContent='通关后可收作画卷留影。';return;}
    try{const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;const ctx=copy.getContext('2d');renderer.render(model.scene,camera);ctx.drawImage(canvas,0,0);
      ctx.fillStyle='#eadfc3';ctx.fillRect(0,copy.height-48,copy.width,48);ctx.fillStyle='#394f45';ctx.font='20px Songti SC,serif';ctx.fillText('青绿之下　／　观山河 · '+(mode==='whole'?'全卷':names[section]),24,copy.height-17);
      const b=await new Promise(r=>copy.toBlob(r,'image/png'));if(!b)throw Error('PNG');const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='青绿之下-观山河.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);note.textContent='山河已存为本地 PNG。';
    }catch{note.textContent='留影未成功，可继续观景或返回。';}}
  $('#panoramaBtn').onclick=toggle;panel.querySelectorAll('[data-pano]').forEach(b=>b.onclick=()=>action(b.dataset.pano));
  marker.onclick=locate;
  function key(e){if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)){e.preventDefault();toggle();return true;}
    if(phase==='off')return false;
    if(e.code==='Tab')return false;const buttons={Escape:'return',KeyV:'clean',Equal:'in',NumpadAdd:'in',Minus:'out',NumpadSubtract:'out',KeyI:'up',KeyJ:'left',KeyK:'down',KeyL:'right'};
    if(buttons[e.code]){e.preventDefault();action(buttons[e.code]);return true;}
    if(e.code==='Enter'||e.code==='Space'){if(document.activeElement?.closest('#panoramaPanel'))return false;}
    e.preventDefault();return true;
  }
  function pointerDown(e){if(phase==='off')return false;e.preventDefault();try{canvas.setPointerCapture(e.pointerId);}catch{/* Cancelled or synthetic pointers need no native capture. */}pointers.set(e.pointerId,[e.clientX,e.clientY]);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,rotate:e.button===2};if(pointers.size===2){const a=[...pointers.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}return true;}
  function pointerMove(e){if(phase==='off')return false;if(!pointers.has(e.pointerId))return true;e.preventDefault();pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch>0&&d>0)zoom(-Math.log(d/pinch)*400);pinch=d;return true;}
    if(drag?.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.rotate?rotate(dx,dy):pan(dx,dy);drag.x=e.clientX;drag.y=e.clientY;}return true;}
  const release=e=>{pointers.delete(e.pointerId);drag=null;pinch=null;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pointers.clear();drag=pinch=null;}});
  function tick(dt){if(phase==='off')return false;elapsed+=dt;
    if(flight){flight.elapsed+=dt;const u=flight.duration?Math.min(1,flight.elapsed/flight.duration):1,k=smooth(u);
      camera.position.lerpVectors(flight.from,flight.end.pos,k);camera.quaternion.slerpQuaternions(flight.q,flight.end.q,k);center.lerpVectors(flight.center,flight.end.center,k);
      if(u===1){flight=null;if(phase==='returning'){finish();renderer.render(world,camera);return true;}phase=mode;}}
    if(auto){autoClock+=dt;if(autoClock>1.3&&mode==='local')whole();if(autoClock>7){auto=false;note.textContent='六色归位 · 山河已成。可继续观景，或回到人物。';}}
    const dist=camera.position.distanceTo(center),fade=clamp((dist-70)/180,0,1);
    if(model.scene.fog?.isFogExp2)model.scene.fog.density=(world.fog?.density??.0123)/(1+dist*.026);
    const sky=world.getObjectByName('silk-sky');if(sky)sky.scale.setScalar(1+fade*8);
    model.sun.intensity=fade*.55;model.scene.children.find(o=>o.isHemisphereLight).intensity=fade*.45;
    for(const {o,mat} of effects){const opacity=1-clamp((dist-25)/45,0,1);mat.uniforms.panoramaOpacity.value=opacity;o.visible=opacity>.001;}
    camera.updateMatrixWorld();
    if(getBook().s.story&&getBook().storyCount()<9){
      veil??=panoramaVeil();veil.draw(renderer,camera,model,getBook(),isReduced()?0:elapsed*.64);
    }else renderer.render(model.scene,camera);
    project.set(p.x,p.y+1,p.z).project(camera);
    const off=Math.abs(project.x)>.93||Math.abs(project.y)>.85||project.z>1;
    const arrow=['→','↗','↑','↖','←','↙','↓','↘'][(Math.round(Math.atan2(-project.y,project.x)/(Math.PI/4))+8)%8];
    marker.style.left=clamp(50+project.x*50,5,95)+'%';marker.style.top=clamp(50-project.y*50,14,85)+'%';marker.textContent=(off?arrow+' ':'● ')+'你在此处';marker.hidden=clean||phase==='returning';
    label.textContent=(phase==='returning'?'回到人物':mode==='whole'?'全卷山河':'本卷全景')+' ／ 卷'+volume(section)+' · '+names[section];
    for(const el of labels.children){const i=Number(el.dataset.section),pt=new T.Vector3(...toLocal(section,toWorld(i,[0,20,-38]))).project(camera);
      el.hidden=clean||mode!=='whole'||Math.abs(pt.x)>.96||Math.abs(pt.y)>.88||pt.z>1;el.style.left=(50+pt.x*50)+'%';el.style.top=(50-pt.y*50)+'%';}
    if(performance.now()-lastCapture>200){lastCapture=performance.now();$('#panoramaBtn').disabled=false;}return true;
  }
  function status(){return {phase,mode,section,sections:model?6:0,transition:!!flight,elapsed,position:{...p},mapped:section>=0?toWorld(section,[p.x,p.y,p.z]):null,
    camera:camera.position.toArray(),quaternion:camera.quaternion.toArray(),center:center.toArray(),distance:goal?.distance,marker:marker.hidden?null:[marker.style.left,marker.style.top],model:model?.diagnostics(),resources:{...renderer.info.memory},programs:renderer.info.programs.length,
    wholeFrame:model?[-502,502].flatMap(x=>[-2,95].flatMap(y=>[-128,128].map(z=>new T.Vector3(...toLocal(section,[x,y,z])).project(camera).toArray()))):null,
    landmarks:model?.labels.map(({i,points})=>({i,points:points.map(({label,p})=>({label,position:p.toArray(),screen:p.clone().project(camera).toArray()}))}))};}
  Object.defineProperty(window,'panoramaView',{get:status});
  return {active:()=>phase!=='off',start,back,key,pointerDown,pointerMove,tick,wheel:zoom,resize(){if(phase==='off'||phase==='returning')return;mode==='whole'?whole():local();},
    cancel(){if(phase!=='off')finish();},updateEntry(){const available=ready();$('#panoramaBtn').disabled=!available;},};
}
