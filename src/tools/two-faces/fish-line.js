import * as T from 'three';
import {createFish} from '../wenyu/fish.js';
import {sampleFish,cuts} from '../wenyu/film-motion.js';
import {covenant,wornResponse} from '../wenyu/covenant.js';
import {toes,shoreHeight} from '../wenyu/shore-road.js';
import {joint,shape} from './late-ink.js';
import {riverFolk} from '../characters/river-folk.js';
import {isReduced} from '../shared/presentation.js';
import {referenceCue} from '../shared/sound.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// Positive local Z is the readable flank; local -X is the direction of travel.
const runs={
 'SEC-02':{after:'falls',bank:[5.35,-18.95],origin:[6.15,3.89,-16.18],yaw:Math.PI,pond:true},
 'SEC-01':{after:'rope',bank:[-7,-6.45],origin:[-13.6,.045,-.92],yaw:0},
 'SEC-04':{after:'grain',bank:[10.75,6.75],origin:[8.15,.045,7.91],yaw:0},
 'SEC-05':{after:'bell',bank:[-4.10,-16.88],origin:[-5.68,10.46,-16.95],yaw:-Math.PI/2,pond:true,seat:toes['SEC-05']},
 'SEC-06':{after:'bell',bank:[-4.52,-21.86],origin:[-5.65,.045,-21.15],yaw:-Math.PI/2,seat:toes['SEC-06']}
};
function basin(frame,temple){
 const L=temple?4.15:3.66,D=temple?1.86:1.64,N=46;
 const outline=Array.from({length:N},(_,i)=>{const a=i*2*Math.PI/N,r=1+.044*Math.sin(3*a)+.037*Math.sin(5*a+.4);return [L*Math.cos(a)*r,D*Math.sin(a)*r];});
 shape(frame,'Shelves of the spring-fed pool',0,0,0,b=>{
   for(let i=0;i<N;i++){const [x,z]=outline[i],[xx,zz]=outline[(i+1)%N],rim=.09+.052*Math.sin(i*.62),next=.09+.052*Math.sin((i+1)*.62);
     b.face([[x,rim,z],[xx,next,zz],[xx*1.16,-.34,zz*1.18],[x*1.16,-.34,z*1.18]],i%4?'#889788':'#9d9d83');
     b.face([[x*1.16,-.34,z*1.18],[xx*1.16,-.34,zz*1.18],[xx*1.31,-2.8,zz*1.27],[x*1.31,-2.8,z*1.27]],'#718474');
     b.face([[x,rim,z],[x*.90,-.44,z*.90],[xx*.90,-.44,zz*.90],[xx,next,zz]],'#99a894');
     b.face([[0,-.50,0],[xx*.90,-.44,zz*.90],[x*.90,-.44,z*.90]],'#819f95');
     if(i%3===1)b.rod([x*.73,-.47,z*.73],[x*.73+.05,-.38,z*.73],.082+.043*Math.sin(i),'#81948b');
     if(i%8===2){for(let f=-1;f<=1;f++)b.rod([x,.06,z],[x+f*.095,.29+.045*Math.cos(i*f),z+.07],.014,'#859273');}
   }
 });
 const geo=new T.BufferGeometry(),pos=[0,0,0],idx=[];
 outline.forEach(([x,z],i)=>{pos.push(x,0,z);idx.push(0,1+(i+1)%N,1+i);});
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);
 const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{clock:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:'varying vec3 waterAt;void main(){waterAt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 waterAt;uniform float clock;void main(){
     vec2 p=waterAt.xz;float crest=sin(p.x*14.+p.y*8.+clock*1.3+sin(p.y*9.-clock*.6)*1.7);
     float turn=sin(p.y*7.-p.x*5.+clock*.53);float glint=smoothstep(.85,1.,crest)*smoothstep(.20,.88,turn);
     float fres=pow(1.-abs(normalize(cameraPosition-waterAt).y),3.);vec3 c=mix(vec3(.10,.32,.29),vec3(.54,.66,.53),fres*.48+glint*.48);
     gl_FragColor=vec4(c,.29+fres*.12+glint*.24);
     #include <colorspace_fragment>
   }`}));frame.add(m);return t=>m.material.uniforms.clock.value=t;
}
function leafRun(local){
 const sh=new T.Shape();sh.moveTo(-.14,0);sh.quadraticCurveTo(-.03,.095,.18,.02);sh.quadraticCurveTo(.04,-.071,-.14,0);
 return Array.from({length:5},(_,i)=>{const o=new T.Mesh(new T.ShapeGeometry(sh,10),new T.MeshLambertMaterial({color:i%2?'#a18d54':'#89965e',side:T.DoubleSide}));
   o.rotation.x=-Math.PI/2;local.add(o);return o;});
}
const nothing={tick(){},action(){},onRepair(){},hud:()=>null,isSeeking:()=>false,locked:()=>false,dispose(){}};
export function createFishLine({id,api,world,host,floor}){
 let wearing=false;const wear=()=>{if(!wearing&&host.book.s.story.eye)wearing=wornResponse(world.getObjectByName('qing-xiaomo'));};
 if(!runs[id])return {...nothing,tick:wear};const cfg={...runs[id],size:.42};
 const book=host.book,story=book.s.story,water=joint(world,...cfg.origin,'文鱼 · 水路');water.rotation.y=cfg.yaw;
 const near=(p,r)=>Math.hypot(api.p.x-p[0],api.p.z-p[1])<r;
 const tide=cfg.pond?basin(water,id==='SEC-05'):null;
 if(cfg.seat){const [x,y,z]=cfg.seat;
   shape(world,'Sloping stones at the edge of the water',x,y,z,b=>{for(let i=0;i<(id==='SEC-05'?8:6);i++){
     const h=shoreHeight(id,x+.41*i)-y;const ring=(j,top)=>{const a=j*Math.PI/4+.18*i,r=1+.06*Math.sin(7*j+i);
       return [.41*i+(top?.43:.52)*Math.cos(a)*r,top?h+.013*Math.cos(a*2):-.49,-.59+(top?.57:.62)*Math.sin(a)*r];};
     for(let j=0;j<8;j++){b.face([[.41*i,h+.017,-.59],ring(j+1,true),ring(j,true)],i%2?'#929b85':'#8a9687');
       b.face([ring(j,true),ring(j+1,true),ring(j+1,false),ring(j,false)],j%3?'#798a79':'#808f80');}
   }});}
 if(id==='SEC-05'){const x=.81,z=-15.89;riverFolk(world,'jing',x,floor(x,z).y,z).rotation.y=-.81;}
 const leaf=id==='SEC-02'?leafRun(water):[];
 const rings=[1.817,4.644].map(at=>{const i=Math.round(at*120),[x,z]=cuts.leap.path[i];
   const m=new T.Mesh(new T.RingGeometry(.96,1,48),new T.MeshBasicMaterial({color:'#c1d2bd',side:T.DoubleSide,transparent:true,depthWrite:false}));
   m.rotation.x=-Math.PI/2;m.position.set(x*cfg.size,.018,z*cfg.size);m.visible=false;water.add(m);return {m,at};});
 const rig=joint(water,0,0,0,'Rigid course transform');rig.scale.setScalar(cfg.size);rig.userData.size=cfg.size;
 let fish=null,fit=null,seat=null,elapsed=0,time=0,watch=false,saveDone=false,stillFrame=0,entered=null,repeatCount=0;
 const ready=()=>!!story.repairs[cfg.after];
 function ensure(){if(!fish){fish=createFish();rig.add(fish.group);}return fish;}
 function swimming(t){
   ensure();const phase=t%cycle;
   if(phase<=6.6)sampleFish(fish,'leap',phase);
   else{
     // Rejoin the next pass underwater, beyond the observed lane. Tangents
     // at both joins follow the head; the posterior stations see delayed turns.
     const travel=phase-6.6,curve=returnCurve(),u=travel/returnSeconds,head=curve.getPointAt(distanceAt(u)),heading=v=>{
       if(v<0)return .07+.26*Math.sin(.71*(6.6+v*returnSeconds)-1);
       const dir=curve.getTangentAt(distanceAt(v));return Math.atan2(dir.z,-dir.x);};
     const a=heading(u),d=heading(Math.min(1,u+.002))-heading(u-.002);
     fish.update(t,{turn:a,turnRate:Math.atan2(Math.sin(d),Math.cos(d))/(.004*returnSeconds),speed:cuts.far.effort(travel),beat:t,
       driveAt:lag=>cuts.far.effort(travel-lag),headingAt:lag=>heading(u-lag/returnSeconds),showRing:false});
     fish.group.rotation.set(0,0,0);fish.group.position.set(head.x+1.25*Math.cos(a)*fish.group.scale.x,head.y,head.z-1.25*Math.sin(a));
   }
   for(const [i,o] of leaf.entries()){o.position.set(-2.15+4.30*((t*.095+i/5)%1),.021,.46+.13*Math.sin(i*1.8+t*.5));o.rotation.z=.4*i+.12*t;}
   for(const {m,at} of rings){const u=phase-at;m.visible=u>=0&&u<1.16;if(m.visible){m.scale.setScalar((.20+u*.86)*cfg.size);m.material.opacity=.5*(1-u/1.16);}}
   if(id==='SEC-01'){const boat=world.getObjectByName('river-skiff');if(boat){
     // On the far bank the unloaded boat coasts in the same direction as the fish.
     const glide=phase<6.6?T.MathUtils.smoothstep(phase,0,6.6):1-T.MathUtils.smoothstep(phase,6.6,cycle);
     boat.position.x=-14.05-1.65*glide;boat.position.z=-2.69+.12*glide;}}
 }
 const returnSeconds=10.2,cycle=6.6+returnSeconds;
 const distances=[0];for(let i=1;i<=612;i++)distances.push(distances[i-1]+cuts.far.velocity((i-.5)/60)/60);
 function distanceAt(u){const a=T.MathUtils.clamp(u,0,1)*612,i=Math.min(611,Math.floor(a));return T.MathUtils.lerp(distances[i],distances[i+1],a-i)/distances[612];}
 let backPath;function returnCurve(){if(!backPath){const end=sampleEnd(),a=cuts.leap.heading(0),b=cuts.leap.heading(6.6);
   backPath=new T.CatmullRomCurve3([end,end.clone().add(V(-.82*Math.cos(b),-.04,.82*Math.sin(b))),V(-2.8,-.48,-1.40),V(.9,-.51,-1.54),V(2.6+.65*Math.cos(a),-.29,-.24-.65*Math.sin(a)),V(2.6,-.25,-.24)],false,'centripetal');}return backPath;}
 function sampleEnd(){sampleFish(fish,'leap',6.6);const v=V(-1.25*fish.group.scale.x*Math.cos(.07+.26*Math.sin(.71*6.6-1)),0,1.25*Math.sin(.07+.26*Math.sin(.71*6.6-1)));return v.applyQuaternion(fish.group.quaternion).add(fish.group.position);}
 function lens(){const head=fish.seal.getWorldPosition(V()),local=water.worldToLocal(head.clone());
   const x=.70*local.x+.58*cfg.size,z=.62*local.z;
   const distance=(id==='SEC-02'?2.30:id==='SEC-01'?1.89:id==='SEC-04'?1.48:2.07)*Math.max(1,1.4/api.camera.aspect);
   const eye=water.localToWorld(V(x+.03,(cfg.pond?.90:.60)+.16*Math.max(0,local.y),z+distance));
   api.camera.position.copy(eye);api.camera.lookAt(water.localToWorld(V(x,Math.max(-.09,local.y*.5)+.057,z)));api.camera.updateMatrixWorld();
 }
 function start(){
   if(!cfg.seat||story.eye||!near(cfg.bank,1.76))return;
   watch=false;api.clear();rings.forEach(({m})=>m.visible=false);seat=joint(world,...cfg.seat,'合契岸石');seat.rotation.y=cfg.yaw;
   fit=covenant(seat,ensure(),rig,world.getObjectByName('qing-xiaomo'),api);
   elapsed=0;stillFrame=0;saveDone=false;entered=null;story.fish??={};story.fish.waterBookmark=id;book.save();fit.draw(isReduced()?fit.frames[0]:0,isReduced());
 }
 function stop(){if(fit){fit.dispose();fit=null;water.add(rig);rig.position.set(0,0,0);rig.rotation.set(0,0,0);rig.scale.setScalar(cfg.size);seat.removeFromParent();seat=null;}
   entered=null;watch=false;api.clear();}
 function commit(){if(!saveDone&&!story.eye){story.eye=true;delete story.fish.waterBookmark;book.save();saveDone=true;}}
 function action(k){if(!ready())return;
   if(fit){if(k==='F'){delete story.fish.waterBookmark;book.save();stop();return;}if(k==='E'&&isReduced()&&stillFrame<2){stillFrame++;fit.draw(fit.frames[stillFrame]);if(stillFrame===2)commit();}
     else if(k==='E'&&story.eye)stop();return;}
   if(k==='F'&&(watch||near(cfg.bank,3.0))){watch=!watch;time=0;entered=watch?[api.p.x,api.p.z,api.yaw(),api.pitch()]:null;return;}
   if(k==='E'&&cfg.seat)start();
 }
 function hud(){if(!ready())return null;
   if(fit)return {objective:'水边',direction:'',interact:story.eye?'E　收手':isReduced()?'E　看下一刻':'',inspect:'F　起身'};
   if(!near(cfg.bank,3.0)&&!watch)return null;
   return {objective:'水边',direction:'',inspect:watch?'F　退回岸边':'F　观水',interact:cfg.seat&&!story.eye&&near(cfg.bank,1.76)?'E　俯身候鱼':''};
 }
 function tick(dt,still){
   wear();
   rig.visible=ready();if(!ready())return;ensure();time+=dt;
   if(watch&&entered&&(Math.hypot(api.p.x-entered[0],api.p.z-entered[1])>.13||Math.abs(api.yaw()-entered[2])>.08||Math.abs(api.pitch()-entered[3])>.08)){watch=false;entered=null;}
   if(fit){const prev=elapsed;elapsed=Math.min(fit.finish,elapsed+dt);
     const t=still?fit.frames[stillFrame]:elapsed;fit.draw(t,still);
     if(!still&&prev<fit.touch&&elapsed>=fit.touch)referenceCue('jade');
     if(!still&&elapsed>=fit.finish)commit();
   }else{const phase=still?(watch?3.31:1.10):time;swimming(phase);
     if(watch)lens();repeatCount=Math.floor(time/cycle);}
   tide?.(still?0:time);
   if(watch||fit)world.userData.observing=true;
   if(location.search.includes('inspect=1')){window.fishPassage={id,phase:time%cycle,loops:repeatCount,watch,fit:fit?.info??null,eye:story.eye,dotted:story.dotted,bank:cfg.bank,stage:fit?'fit':'swim',stillFrame,stats:fish.stats};
     window.readWenyuPose=()=>({t:time%cycle,body:fish.inspect(),root:fish.group.position.toArray(),rotation:fish.group.quaternion.toArray(),seal:fish.seal.matrix.toArray()});}
 }
 return {hud,tick,action,resumeBank:()=>!story.eye&&story.fish?.waterBookmark===id?cfg.bank:null,isSeeking:()=>!!fit,locked:()=>!!fit,onRepair(k){if(k===cfg.after)time=0;},
   witness:()=>id==='SEC-05'&&ready()&&near([.81,-15.89],1.1)?[.81,-15.89,'守钟人','身上的字都在动，我倒记住了一笔没动的。']:null,
   dispose(){if(fit)stop();delete window.fishPassage;delete window.readWenyuPose;}};
}
