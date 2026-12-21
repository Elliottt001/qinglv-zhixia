import {T,world,walkingSurfaces} from '../first-scroll/palette.js';
import {isReduced} from './presentation.js';
import {installPanorama} from './panorama.js';
import {walkingCamera} from './walk-camera.mjs';
const {clamp}=T.MathUtils;
const $=s=>document.querySelector(s);
function start(setup,entry){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));$('#stage').append(renderer.domElement);
  const camera=new T.PerspectiveCamera(53,1,.075,370);
  let {time,animate,scenery,chapter,ground,floor,advance,volumes,placeName,book,presentations}=setup();
  const p={x:1,y:ground(1,23),z:23},focus=new T.Vector3(p.x,p.y+1.0,p.z);
  const aim=new T.Vector3(),delta=new T.Vector3();
  const canvas=renderer.domElement,distance=6.2,walkSpeed=3.25,wheelTravel=new T.Vector2();
  const orbit=walkingCamera(distance);
  let nearPad=.12,hideForWalk=false;
  canvas.tabIndex=-1;
  let yaw=0,pitch=.239,reach=distance,dialog=null,drag=null,hidden=false;
  let lastMouse=null,pointerType='mouse',mousePaused=false,mouseLocked=false,sensitivity=3,game=null;
  const keys=new Set();
  const clear=()=>{keys.clear();drag=null;lastMouse=null;wheelTravel.set(0,0);};
  const panorama=installPanorama({renderer,camera,canvas,p,clear,getSection:()=>world.userData.rangeStudy??0,getBook:()=>book,
    getPresentations:()=>presentations,
    getClean:()=>hidden,setClean:v=>{if(hidden!==v)clean();},
    ready:()=>!dialog&&!!game?.active()&&!game?.held(),restore:()=>{mousePaused=true;lastMouse=null;showMouseState();}});
  function clean(){
    hidden=!hidden;document.body.classList.toggle('clear',hidden);
    $('#restore').hidden=!hidden||!matchMedia('(pointer:coarse)').matches;
  }
  function close(){if(dialog){dialog.close();dialog=null;clear();}}
  function open(id){
    if(panorama.active())return;
    const next=$(id);if(dialog===next){if(id!=='#page'&&id!=='#cover')close();return;}close();clear();
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    if(id==='#atlas'){$('#pin').setAttribute('cx',p.x);$('#pin').setAttribute('cy',p.z);}
    game?.syncDialog(id);dialog=next;if(!dialog.open)dialog.showModal();
  }
  for(const [id,target] of [['#map','#atlas'],['#original','#plate'],['#pause','#rest']])$(id).onclick=()=>{if(game?.canOpen(target))open(target);};
  for(const el of document.querySelectorAll('dialog'))el.addEventListener('cancel',e=>{if(e.defaultPrevented)return;e.preventDefault();if(!game?.escape(el.id))close();});
  for(const el of document.querySelectorAll('[data-close]'))el.onclick=close;
  $('#clean').onclick=$('#restore').onclick=clean;
  $('#zoom').onclick=()=>{
    const paper=$('#paper'),large=paper.classList.toggle('large');
    $('#zoom').textContent=large?'适合窗口':'按原大细看';
    if(large){paper.scrollTop=paper.scrollHeight-paper.clientHeight;paper.scrollLeft=(paper.scrollWidth-paper.clientWidth)*.72;}
  };
  const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(panorama.key(e))return;
    if(game?.key(e,dialog?.id)){if(!dialog&&game.inChallenge()&&(movement.has(e.code)||e.code==='Space'))keys.add(e.code);e.preventDefault();return;}
    if(e.code==='Escape'){
      e.preventDefault();if(e.repeat)return;
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      else if(dialog){if(!game?.escape(dialog.id))close();}else open('#rest');
      return;
    }
    if(e.code==='KeyO'||e.code==='KeyM'){const id=e.code==='KeyO'?'#plate':'#atlas';if(!e.repeat&&(!dialog||['plate','atlas'].includes(dialog.id))&&game?.canOpen(id))open(id);return;}
    if(dialog||game?.held())return;
    if(e.code==='KeyV'&&!e.repeat){clean();return;}
    if(movement.has(e.code)){e.preventDefault();if(!e.repeat)keys.add(e.code);}
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
  const lockButton=$('#look-lock'),lookHint=$('#look-hint');
  function showMouseState(){
    lockButton.textContent=mouseLocked?'释放鼠标':mousePaused?'继续环视':'锁定鼠标';
    lockButton.setAttribute('aria-pressed',String(mouseLocked));
    lookHint.textContent=mouseLocked?'移动鼠标环视 · Esc 释放':mousePaused?'视角已暂停 · 点击画面继续':'移动鼠标环视 · 点击锁定';
    canvas.style.cursor=mousePaused?'pointer':'crosshair';
    $('#reticle').hidden=!mouseLocked;
  }
  function lockDenied(){
    mouseLocked=false;mousePaused=true;clear();showMouseState();
    lookHint.textContent='无法锁定鼠标 · 点击「继续环视」';
  }
  async function toggleMouseLock(){
    if(dialog||panorama.active())return;
    if(document.pointerLockElement===canvas){document.exitPointerLock();return;}
    mousePaused=false;lastMouse=null;showMouseState();
    if(!canvas.requestPointerLock)return;
    try{await canvas.requestPointerLock();}catch{lockDenied();}
  }
  lockButton.onclick=()=>{
    if(mousePaused){mousePaused=false;lastMouse=null;showMouseState();}
    else toggleMouseLock();
  };
  $('#sensitivity').oninput=e=>{
    sensitivity=Number(e.target.value)/100;$('#sensitivity-value').textContent=sensitivity.toFixed(1)+'×';
  };
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')lastMouse={x:e.clientX,y:e.clientY};});
  canvas.addEventListener('pointerleave',()=>{lastMouse=null;});
  canvas.addEventListener('pointerdown',e=>{
    if(panorama.pointerDown(e))return;
    pointerType=e.pointerType;canvas.focus({preventScroll:true});
    if(e.pointerType==='mouse'||drag||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
  });
  function lookWithMouse(dx,dy){
    if(panorama.active())return;
    if(game?.inChallenge()&&!dialog){game.challengeLook(dx,dy);return;}
    if(dialog||mousePaused||Math.abs(dx)+Math.abs(dy)<.25)return;
    yaw-=dx*.0025*sensitivity;
    // The orbit camera tilts in the opposite coordinate direction to a first-person view.
    pitch=clamp(pitch+dy*.0022*sensitivity,-1.35,1.35);
  }
  canvas.addEventListener('pointermove',e=>{
    if(panorama.pointerMove(e))return;
    if(e.pointerType==='mouse'){
      if(mouseLocked)return;
      const previous=lastMouse;lastMouse={x:e.clientX,y:e.clientY};
      if(previous)lookWithMouse(e.clientX-previous.x,e.clientY-previous.y);
      return;
    }
    if(!drag||drag.id!==e.pointerId)return;
    if(game?.inChallenge()){game.challengeLook(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;return;}
    yaw-=(e.clientX-drag.x)*.006;pitch=clamp(pitch+(e.clientY-drag.y)*.004,.065,1.04);drag.x=e.clientX;drag.y=e.clientY;
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  canvas.addEventListener('click',e=>{if(panorama.active())return;if(game?.inChallenge()){game.challengeClick();return;}if(e.button===0&&(e.pointerType||pointerType)==='mouse')toggleMouseLock();});
  document.addEventListener('mousemove',e=>{if(mouseLocked)lookWithMouse(e.movementX,e.movementY);});
  document.addEventListener('pointerlockchange',()=>{
    const wasLocked=mouseLocked;mouseLocked=document.pointerLockElement===canvas;
    if(wasLocked&&!mouseLocked){mousePaused=true;clear();}
    showMouseState();
  });
  document.addEventListener('pointerlockerror',lockDenied);
  showMouseState();
  canvas.addEventListener('wheel',e=>{
    if(panorama.active()){e.preventDefault();panorama.wheel?.(e.deltaY);return;}
    if(dialog||game?.held())return;
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    // Keep the reference's wheel travel, scaled to our grounded walking speed.
    const travel=-clamp(pixels,-150,150)*.065*(walkSpeed/22)*(game?.walkPace?.()??1)*Math.cos(pitch);
    wheelTravel.x-=Math.sin(yaw)*travel;wheelTravel.y-=Math.cos(yaw)*travel;
  },{passive:false});
  for(const el of document.querySelectorAll('[data-key]')){
    el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(el.dataset.key);};
    el.onlostpointercapture=()=>keys.delete(el.dataset.key);
  }
  function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();panorama.resize();
    const halfHeight=.075*Math.tan(camera.fov*Math.PI/360);
    nearPad=Math.hypot(.075,halfHeight,halfHeight*camera.aspect);}
  addEventListener('resize',resize);resize();
  function blocked(x,y,z,pad){
    if(y<ground(x,z)+Math.max(.22,pad))return true;
    const margin=Math.max(.11,pad);
    for(const [l,r,b,f,lo,hi] of volumes)if(x>l-margin&&x<r+margin&&z>b-margin&&z<f+margin&&y>lo-margin&&y<hi+margin)return true;
    return false;
  }
  function follow(dt){
    delta.set(p.x,p.y+1.03,p.z);focus.lerp(delta,1-Math.exp(-16*dt));
    const view=orbit.solve(dt,yaw,pitch,focus,p,nearPad,blocked);
    reach=view.reach;hideForWalk=view.hideActor;camera.position.set(view.x,view.y,view.z);
    const cos=Math.cos(view.tilt);
    aim.set(-Math.sin(yaw)*cos,-Math.sin(view.tilt),-Math.cos(yaw)*cos).add(camera.position);
    camera.lookAt(aim);
  }
  function teleport(x,z,a){clear();p.x=x;p.z=z;p.y=floor(x,z).y;yaw=a;pitch=.239;reach=distance;
    orbit.reset();focus.set(x,p.y+1.03,z);follow(.075);camera.updateMatrixWorld();}
  const api={p,camera,open,close,clear,teleport,panorama:()=>panorama.start(true),yaw:()=>yaw,pitch:()=>pitch,renderStats:()=>({...renderer.info.memory}),down:code=>keys.has(code),capture(hide,draw,redraw=true,plate=false){
    const actor=world.getObjectByName('qing-xiaomo'),was=actor?.visible;
    const size=plate&&camera.aspect<.85?renderer.getSize(new T.Vector2()):null,aspect=camera.aspect;
    try{if(size){const h=Math.round(size.x*.63);renderer.setSize(size.x,h,false);camera.aspect=size.x/h;camera.updateProjectionMatrix();}
      if(actor&&hide)actor.visible=false;renderer.render(world,camera);draw(canvas);}
    finally{if(size){renderer.setSize(size.x,size.y,false);camera.aspect=aspect;camera.updateProjectionMatrix();}
      if(actor)actor.visible=was;if(redraw)renderer.render(world,camera);}
  },swap(factory){
    panorama.cancel();
    close();clear();if(hidden)clean();if(document.pointerLockElement===canvas)document.exitPointerLock();
    mousePaused=false;showMouseState();lastLabel='';
    game?.dispose?.();animate.dispose?.();
    ({time,animate,scenery,chapter,ground,floor,advance,volumes,placeName}=factory());
    game=chapter(api,scenery,animate);game.resume();
  }};
  game=chapter(api,scenery,animate);
  let last=performance.now(),t=0,lastLabel='',frame=0;
  function draw(now){
    const dt=Math.min(.075,Math.max(0,(now-last)/1000));last=now;
    if(dialog&&frame>0)return;const reduced=isReduced();
    if(document.hidden)return;
    if(panorama.tick(dt)){frame++;return;}
    panorama.updateEntry();
    if(game.held()){
      t+=dt;game.tick(dt);time(reduced?0:t);renderer.render(world,camera);frame++;return;
    }
    let side=+(keys.has('KeyD')||keys.has('ArrowRight'))-+(keys.has('KeyA')||keys.has('ArrowLeft'));
    let fw=+(keys.has('KeyW')||keys.has('ArrowUp'))-+(keys.has('KeyS')||keys.has('ArrowDown'));
    let l=Math.hypot(side,fw)||1,dx=(side*Math.cos(yaw)-fw*Math.sin(yaw))/l,dz=(-side*Math.sin(yaw)-fw*Math.cos(yaw))/l;
    const ox=p.x,oz=p.z,wheelStep=1-Math.exp(-7*dt);
    const wx=wheelTravel.x*wheelStep,wz=wheelTravel.y*wheelStep;
    wheelTravel.x-=wx;wheelTravel.y-=wz;
    if(wheelTravel.lengthSq()<1e-8)wheelTravel.set(0,0);
    const stride=dt*walkSpeed*(game.walkPace?.()??1);
    advance(p,dx*stride+wx,dz*stride+wz);t+=dt;
    animate(p,p.x-ox,p.z-oz,dt,reduced?0:t);follow(dt);
    camera.updateMatrixWorld();game.tick(dt);time(reduced?0:t);
    const actor=hideForWalk&&!game.held()&&world.getObjectByName('qing-xiaomo');
    if(actor?.visible){
      // No safe orbit fits. Hide only for this walking draw, never for a scripted camera.
      actor.visible=false;try{renderer.render(world,camera);}finally{actor.visible=true;}
    }else renderer.render(world,camera);
    frame++;
    const type=floor(p.x,p.z).kind;
    const place=placeName(type,p);
    if(place!==lastLabel){$('#place').textContent=lastLabel=place;}
  }
  function loop(now){
    if(entry&&frame===0){
      try{draw(now);}catch(error){entry.fail(error);return;}
      if(frame>0)entry.ready();
    }else draw(now);
    requestAnimationFrame(loop);
  }
  // Read-only probe for black-box input tests. It cannot move the character or camera.
  Object.defineProperty(window,'isletView',{get:()=>({x:p.x,y:p.y,z:p.z,yaw,pitch,reach,kind:floor(p.x,p.z).kind,
    cam:camera.position.toArray(),frame,webgl:renderer.capabilities.isWebGL2,screen:dialog?.id??null,mouseLocked,mousePaused})});
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.27);
  Object.defineProperty(window,'isletSupportError',{get:()=>{
    for(const offset of [0,.016,-.016]){
      ray.ray.origin.set(p.x,p.y+.12,p.z+offset);
      const hit=ray.intersectObjects(walkingSurfaces,false)[0];
      if(hit)return Math.abs(hit.point.y-p.y);
    }
    return null;
  }});
  if(!entry)$('#loading').hidden=true;
  game.cover();requestAnimationFrame(loop);
}
export function enter(setup,entry){
  try{start(setup,entry);}catch(error){
    if(entry)entry.fail(error);
    else{$('#loading').textContent='未能建立三维试场。请使用支持 WebGL 2 的浏览器并开启硬件加速。';console.error(error);}
  }
}
