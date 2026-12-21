import {readLetter} from '../letters/sheet.js';
import {waterApproach} from '../wenyu/shore-road.js';
import {shorePeaks} from '../two-faces/shore-peaks.js';
import {storyChapter,order,names} from '../two-faces/chapter.js';
import {wrapLateRoad} from '../two-faces/late-puzzles.js';
import {createFishLine} from '../two-faces/fish-line.js';
import {isReduced,motionSetting} from '../shared/presentation.js';
import {enter} from '../shared/scroll-stage.js';
import {protectWalk} from '../shared/scene-solids.js';
import {flush,world,walkingSurfaces,rng,resetSeed} from './palette.js';
import {ground,floor,advance,volumes,px,obstacles,barriers} from './ground.js';
import {landscape} from './landscape.js';
import {structures} from './timber.js';
import {preparePlayer,releasePlayerLibrary} from './qx-player.js';
import {traveller} from './traveller.js';
import {chapter,updateCover} from './chapter.js';
import {chapterWorld} from './chapter-world.js';
import {campaignBook,bridgeAccessBook,ONE,TWO,THREE,FOUR,FIVE} from '../campaign/book.js';
import {dress,outfit} from '../campaign/shell.js';
import {spring} from '../spring/scene.js';
import {rainbow} from '../rainbow-trial/scene.js';
import {bay} from '../bay/scene.js';
import {peak} from '../peak/scene.js';
import {finale} from '../finale/scene.js';
import {prepareArts,finishArts} from '../campaign/arts.js';
import {activateSound,referenceCue} from '../shared/sound.js';
const entry=window.scrollInvitation;
const access=true;
const book=access?bridgeAccessBook():campaignBook({readOnly:true}),seed=rng;
if(access){
  motionSetting(book.s.settings.motion||'system');
  const endPaper=readLetter(document.querySelector('#opening-paper'),{closed:()=>{endPaper();entry.operations();}});
}
updateCover(book);
prepareArts(book);
entry.syncMotion();
function first(){
  const time=landscape();structures();flush();const animate=traveller(),scenery=chapterWorld();
  const placeName=(type,p)=>['island','landing'].includes(type)?'孤屿渡口':type==='bridge'?'低木桥':type==='pavilion'?'临水榭中':type==='ramp'?'水榭入口':p.z>14?'烟村谷地':p.z>0?'桥头岸坡':Math.abs(p.x-px)<3?'水榭后岸':'对岸小径';
  return {time,animate,scenery,chapter:(api,sc,an)=>chapter(api,sc,an,host),ground,floor,advance,volumes,placeName};
}
function unload(){
  const geos=new Set(),mats=new Set(),maps=new Set();
  world.traverse(o=>{
    if(o.geometry)geos.add(o.geometry);
    if(o.isInstancedMesh||o.isReflector)o.dispose();
    if(o.shadow)o.shadow.dispose();
    if(!o.isReflector)for(const m of [].concat(o.material||[]))mats.add(m);
  });
  for(const m of mats){for(const value of Object.values(m))if(value?.isTexture)maps.add(value);m.dispose();}
  for(const g of geos)g.dispose();for(const m of maps)m.dispose();
  world.clear();walkingSurfaces.length=obstacles.length=barriers.length=volumes.length=0;resetSeed(seed);
  for(const k of ['twoFacesView','fishLineView','springView','trialView','chapterView','bayView','inkPose'])delete window[k];
}
function bindAccessTitle(game,api,returning){
  const play=game.resume;
  const fromEast=()=>{const firstArrival=!book.s.started;book.s.started=true;book.save();activateSound();
    if(book.s.currentSectionId===THREE)play(firstArrival);else host.resume(api);referenceCue('paper');};
  entry.setActions(fromEast,()=>{
    if(book.eraseProgress())api.swap(()=>{unload();return load(THREE,false,true);});
    else document.querySelector('#saveHint').textContent='未能删除本地进度，原记录保留。';
  },book.s.started);
  document.querySelector('#begin').textContent=book.s.started?'续游 · '+(book.s.story.waiting?'案头待触':book.s.currentSectionId===THREE&&book.s.millBank?'溪口水磨':names[order.indexOf(book.s.currentSectionId)]):'入卷';
  document.querySelector('#saveHint').textContent=book.warning||'虹桥水磨 · 本地记程';
  document.querySelector('#toTitle').onclick=()=>{
    api.swap(()=>{unload();book.clearVisit();return load(THREE,false,true);});
  };
  if(returning)game.resume=game.cover;
}
function load(id,visiting=false,returning=false,fresh=false,arrival=''){
  world.userData.rangeStudy=Number(id.slice(-2))-1;
  dress(id,access?'第'+'一二三四五六'[order.indexOf(id)]+'卷 · '+names[order.indexOf(id)]:undefined);const scene=id===ONE?first():id===TWO?spring(host):id===THREE?rainbow(host):id===FOUR?bay(host):id===FIVE?peak(host):finale(host),make=scene.chapter;
  if(access&&[FOUR,FIVE,'SEC-06'].includes(id)){
    const road=waterApproach(id,wrapLateRoad(id,world,scene.floor,scene.advance));
    Object.assign(scene,road);
    if(id===FIVE)scene.volumes.push([-.91,1.48,-18.00,-15.30,10.90,14.13]);
    scene.animate.dispose?.();scene.animate=traveller(road.floor);
  }
  scene.advance=protectWalk(world,scene.advance);
  scene.chapter=(api,sc,an)=>{
    const base=access&&id!==THREE?storyChapter({id,api,host,scene,arrival}):make(api,sc,an);
    if(access&&id===THREE){
      const fish=createFishLine({id,world,api,host,place:{},floor:scene.floor}),tick=base.tick;
      base.tick=dt=>{tick(dt);if(base.active())fish.tick(dt,isReduced());};
    }
    world.userData.observing=false;
    if(access){const peaks=shorePeaks(id,book,api),tick=base.tick,dispose=base.dispose;base.tick=dt=>{tick(dt);if(base.active())peaks(dt);};base.dispose=()=>{peaks.dispose?.();dispose?.();};}
    const g=finishArts(outfit(base,api,host),api,id);
    if(!access&&visiting&&id===ONE)g.resume=g.revisit;
    if(access&&id===THREE){bindAccessTitle(g,api,returning);if(fresh){const resume=g.resume;g.resume=()=>resume(true);}}
    else if(access)document.querySelector('#toTitle').onclick=()=>api.swap(()=>{unload();return load(THREE,false,true);});
    else if(id!==ONE){document.querySelector('#toTitle').onclick=()=>{api.close();api.swap(()=>{unload();return load(ONE);});};}
    const slider=document.querySelector('#sensitivity');slider.value=book.s.settings.sensitivity;slider.dispatchEvent(new Event('input'));
    slider.onchange=()=>{book.s.settings.sensitivity=Number(slider.value);book.save();};
    return g;
  };scene.book=book;scene.presentations=[first,()=>spring(host),()=>rainbow(host),()=>bay(host),()=>peak(host),()=>finale(host)];return scene;
}
const host={book,resume(api){api.swap(()=>{unload();return load(book.s.currentSectionId,book.s.endingCompleted);});},
  visit(id,api){
    const back=book.s.story?.returnTo===id;
    if(book.visit(id))api.swap(()=>{unload();return load(id,!access,false,false,back?'return':'');});
  },
  next(id,api){if(book.advance(id))this.resume(api);}};
addEventListener('pagehide',()=>{if(book.s.started&&book.s.currentSectionId===THREE)book.save();});
preparePlayer().then(()=>{
  enter(()=>load(access?THREE:ONE),{
    ready:entry.ready,
    fail(error){
      entry.fail('画境未能展开。请使用支持 WebGL 2 的浏览器并开启硬件加速，再重新打开。');
      console.error(error);
    }
  });
}).catch(error=>{
  entry.fail('青小墨未能载入。请确认游戏包已完整解压，再重新打开。');
  console.error(error);
});
addEventListener('pagehide',e=>{if(!e.persisted)releasePlayerLibrary();});
entry.register();
