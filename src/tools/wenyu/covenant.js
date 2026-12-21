import * as T from 'three';
import {shoreSkin} from '../first-scroll/qx-player.js';
import {sampleFish} from './film-motion.js';
import {createSeal} from './seal.js';
import {sculpt} from '../characters/figurine.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
function aim(b,child,point){
 const base=b.getWorldPosition(V()),from=child.getWorldPosition(V()).sub(base).normalize(),to=point.clone().sub(base).normalize();
 const q=Q().setFromUnitVectors(from,to).multiply(b.getWorldQuaternion(Q()));
 b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));b.updateWorldMatrix(false,true);
}
function reach(a,b,c,end,pole){
 const p=a.getWorldPosition(V()),j=b.getWorldPosition(V()),w=c.getWorldPosition(V()),u=end.clone().sub(p);
 const l=p.distanceTo(j),r=j.distanceTo(w),d=T.MathUtils.clamp(u.length(),Math.abs(l-r)+.001,l+r-.001);u.normalize();
 const v=pole.clone().sub(p);v.addScaledVector(u,-v.dot(u)).normalize();
 const along=(l*l+d*d-r*r)/(2*d);aim(a,b,p.clone().addScaledVector(u,along).addScaledVector(v,Math.sqrt(Math.max(0,l*l-along*along))));aim(b,c,end);
}
function lastStroke(socket){
 const mark=new T.Group();mark.name='内缘半道水字';socket.add(mark);
 const gold=new T.MeshBasicMaterial({color:'#e3bb73'});
 for(const pts of [[[.025,.063],[.042,.045],[.039,.032],[.057,.015]],[[.042,.045],[.054,.049],[.061,.059]],[[.050,.022],[.066,.027]]])
   mark.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y,.022))),16,.0065,7,false),gold));
 return mark;
}
// Intersect the actual jade triangles at the same height and depth. The
// master has a small assembly clearance; matching origins alone leaves it.
function keyedSeam(half,band){
 const y=.019,z=0,ray=new T.Ray(V(-.25,y,z),V(1,0,0));
 function crossings(mesh){const g=mesh.geometry,p=g.attributes.position,idx=g.index,n=idx?idx.count:p.count,out=[];
   const a=V(),b=V(),c=V(),hit=V(),v=i=>idx?idx.getX(i):i;
   for(let i=0;i<n;i+=3)if(ray.intersectTriangle(a.fromBufferAttribute(p,v(i)),b.fromBufferAttribute(p,v(i+1)),c.fromBufferAttribute(p,v(i+2)),false,hit))out.push(hit.x);
   return out.sort((a,b)=>a-b);}
 const left=crossings(half).at(-1),right=crossings(band).find(x=>x>=left-.0001);
 if(!Number.isFinite(left)||!Number.isFinite(right)||right-left>.01)throw Error('Jade mating profile changed');
 return [V(left,y,z),V(right,y,z)];
}
export function wornResponse(actor){
 if(!actor)return false;let thumb;actor.traverse(o=>{if(o.isBone&&(o.userData.name??o.name)==='Thumb.R')thumb=o;});
 if(!thumb)return false;if(thumb.getObjectByName('归岸扳指'))return true;
 const jade=createSeal();jade.setFit(1,true);const holder=jade.group;holder.name='归岸扳指';thumb.add(holder);holder.scale.setScalar(.48);
 holder.rotation.x=-Math.PI/2;holder.position.x=.043;
 holder.getObjectByName('Rigid jade half seal').visible=false;lastStroke(holder);return true;
}
// Pose a private copy of the playable skin. The walking controller retains
// its mixer, ground contacts and transform for the return to exploration.
export function covenant(frame,fish,rig,real,api){
 const skin=shoreSkin(),actor=new T.Group();actor.name='青小墨 · 临水屈膝';actor.add(skin);frame.add(actor);
 actor.position.set(-.54,.10,.13);actor.rotation.y=Math.PI/2;frame.updateWorldMatrix(true,true);
 const bones={};skin.traverse(o=>{if(o.isBone)bones[o.userData.name??o.name]=o;});
 // The travel hand is a closed grip. Replace only its triangles in this
 // posed copy, keeping the head, left hand and the walking GLB untouched.
 const handMesh=skin.getObjectByName('QX2_HeadHands'),oldGeo=handMesh.geometry,cut=oldGeo.clone(),ix=cut.index?.array??Array.from({length:cut.attributes.position.count},(_,i)=>i);
 const digit=i=>{const idx=cut.attributes.skinIndex,w=cut.attributes.skinWeight;let weight=0;for(let j=0;j<4;j++){
   const b=handMesh.skeleton.bones[idx.getComponent(i,j)];if(b&&/^(Hand|Thumb|Finger.*|Grip)\.R$/.test(b.userData.name??b.name))weight+=w.getComponent(i,j);}
   return weight>.26;};
 const keep=[];for(let i=0;i<ix.length;i+=3)if(!digit(ix[i])&&!digit(ix[i+1])&&!digit(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);
 cut.setIndex(keep);handMesh.geometry=cut;
 const start=actor.position.clone(),saved=Object.values(bones).map(b=>[b,b.quaternion.clone()]);
 const wp=(x,y,z)=>frame.localToWorld(V(x,y,z));
 const soles=['.L','.R'].map(k=>[bones['Foot'+k].getWorldPosition(V()),bones['Foot'+k].getWorldQuaternion(Q())]);
 actor.position.y-=.62;actor.updateWorldMatrix(true,true);
 for(const [i,k] of ['.L','.R'].entries()){const foot=bones['Foot'+k];reach(bones['Thigh'+k],bones['Shin'+k],foot,soles[i][0],wp(-.39,.54,i?.50:-.34));
   foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(soles[i][1]));}
 for(const k of ['.L','.R']){const leg=bones['Thigh'+k],old=saved.find(([o])=>o===leg)[1],delta=leg.quaternion.clone().multiply(old.clone().invert());
   for(const [name,amount] of [['HemFront',.69],['HemBack',.31],['Sash',.42]]){const b=bones[name+k];b.quaternion.premultiply(Q().slerp(delta,amount));}}
 const chest=bones.Spine,lean=Q().setFromAxisAngle(V(0,0,1).applyQuaternion(frame.getWorldQuaternion(Q())),-1.03);
 chest.quaternion.copy(chest.parent.getWorldQuaternion(Q()).invert().multiply(lean).multiply(chest.getWorldQuaternion(Q())));chest.updateWorldMatrix(false,true);
 reach(bones['UpperArm.R'],bones['Forearm.R'],bones['Hand.R'],wp(.08,.075,.42),wp(-.23,.43,.48));
 reach(bones['UpperArm.L'],bones['Forearm.L'],bones['Hand.L'],wp(-.34,.52,-.02),wp(-.47,.65,-.36));
 frame.attach(rig);rig.position.set(0,0,0);rig.rotation.set(0,0,0);
 const size=rig.userData.size;rig.scale.setScalar(size);
 const fitT=5.45;sampleFish(fish,'close',fitT);
 const mount=fish.seal.getObjectByName('Wenyu forehead fitting');frame.updateWorldMatrix(true,true);
 const guard=mount.getObjectByName('Ink jade thumb ring').clone(true);guard.visible=true;guard.position.set(0,0,0);guard.rotation.set(0,0,0);
 const socket=new T.Group();frame.add(socket);
 const rel=new T.Matrix4().copy(frame.matrixWorld).invert().multiply(mount.matrixWorld);rel.decompose(socket.position,socket.quaternion,socket.scale);socket.add(guard);
 const wrist=bones['Hand.R'],wristAt=frame.worldToLocal(wrist.getWorldPosition(V()));
 const cuff=V(-.35,.29,-.18),seam=frame.worldToLocal(socket.localToWorld(cuff.clone()));
 const offset=wristAt.clone().sub(seam);socket.position.add(offset);rig.position.copy(offset);frame.updateWorldMatrix(true,true);
 const hand=sculpt(socket,'Relaxed thumb through bore; fingers clear of broken edge'),skinTone='#bd977a';
 const elbow=socket.worldToLocal(bones['Forearm.R'].getWorldPosition(V())),overlap=cuff.clone().lerp(elbow,.48),binding=cuff.clone().lerp(elbow,.29);
 hand.sweep([overlap.toArray(),binding.toArray(),cuff.toArray(),[-.30,.22,-.16],[-.244,.13,-.114],[-.210,.087,-.095]],[.088,.091,.073,.088,.098,.086],skinTone,.79);
 hand.oval(-.242,.109,-.106,.106,.099,.067,skinTone);
 hand.sweep([[-.245,.15,-.125],[-.179,.092,-.10],[-.119,.040,-.080],[-.104,.012,-.013],[-.103,.012,.072],[-.108,.020,.102]],[.057,.060,.057,.049,.044,.034],skinTone,.91,16);
 hand.oval(-.107,.019,.097,.036,.035,.040,skinTone);
 hand.oval(-.107,.044,.106,.026,.010,.023,'#d9b9a1');
 for(let i=0;i<4;i++){const x=-.177-i*.046;hand.sweep([[x,.13,-.11],[x-.01,.065,-.093],[x-.03,-.036,-.077],[x-.051,-.084+i*.010,-.043],[x-.062,-.072+i*.011,-.011]],[.033,.032,.030,.025,.018],skinTone,.88,12);}
 const newHand=hand.finish(),thumb=jointMarker(socket,V(-.104,.012,-.013));
 // Keep the exact keyed fitting on the thumb; the forehead retains its own half.
 wrist.attach(socket);
 // Put the knuckle at the surface, not merely in screen-space alignment.
 // The hip settles onto the heels; re-solve the two soles on the same stone.
 const knuckle=frame.worldToLocal(thumb.getWorldPosition(V())),drop=Math.max(0,knuckle.y-.070);
 actor.position.y-=drop;offset.y-=drop;rig.position.copy(offset);frame.updateWorldMatrix(true,true);
 for(const [i,k] of ['.L','.R'].entries()){const foot=bones['Foot'+k];
   reach(bones['Thigh'+k],bones['Shin'+k],foot,soles[i][0],wp(-.39,.48,i?.50:-.34));
   foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(soles[i][1]));}
 const posed=saved.map(([b,q])=>[b,q,b.quaternion.clone()]),bottom=actor.position.clone();
 const mark=lastStroke(socket);mark.visible=false;
 const [edge,boreEdge]=keyedSeam(mount.getObjectByName('Polished broken seal'),guard.getObjectByName('Bored and bevelled thumb guard'));
 const slide=frame.worldToLocal(socket.localToWorld(boreEdge.clone())).sub(frame.worldToLocal(mount.localToWorld(edge.clone())));
 offset.add(slide);rig.position.copy(offset);
 const contact=frame.worldToLocal(mount.getWorldPosition(V())),target=frame.worldToLocal(socket.getWorldPosition(V()));
 const startClose=()=>{rig.position.copy(offset);sampleFish(fish,'close',0);return frame.worldToLocal(fish.seal.getWorldPosition(V()));};
 const join=startClose(),loop=new T.CatmullRomCurve3([join.clone().add(V(1.52,-.21,-.40)),contact.clone().add(V(.18,-.18,-.38)),contact.clone().add(V(-.34,-.16,-.55)),
   contact.clone().add(V(.26,-.15,-1.12)),join.clone().add(V(.68,-.19,-.53)),join],false,'centripetal');
 const pathT=t=>T.MathUtils.clamp((t-.25)/5.55,0,1);
 const heading=t=>{const v=loop.getTangentAt(pathT(t));return Math.atan2(v.z,-v.x);};
 const originalVisible=real.children[0].visible;real.children[0].visible=false;
 const finish=13.65,closeAt=5.8,touch=closeAt+fitT,gap=()=>mount.localToWorld(edge.clone()).distanceTo(socket.localToWorld(boreEdge.clone()));
 const info={};
 function draw(t,plate=false){
   const bend=ease(t,0,1.15);actor.position.lerpVectors(start,bottom,bend);
   for(const [b,a,z] of posed)b.quaternion.slerpQuaternions(a,z,bend);
   frame.updateWorldMatrix(true,true);rig.position.copy(offset);
   if(t<closeAt){
     const turn=heading(t),delta=Math.atan2(Math.sin(heading(t+.02)-heading(t-.02)),Math.cos(heading(t+.02)-heading(t-.02)))/.04;
     fish.update(t,{turn,turnRate:delta,speed:.55,beat:t,headingAt:lag=>heading(t-lag),driveAt:lag=>.47+.26*Math.cos((t-lag)*2.28),showRing:false});
     fish.group.rotation.set(-.055*delta,0,0);fish.group.position.set(0,0,0);
     const nose=frame.worldToLocal(fish.seal.getWorldPosition(V()));rig.position.add(loop.getPointAt(pathT(t)).sub(nose));
   }else{
     const local=t-closeAt;sampleFish(fish,'close',Math.min(local,fitT));rig.position.x+=.20*(1-ease(local,1.5,fitT));
     if(t>touch+.63){const u=ease(t,touch+.63,finish);sampleFish(fish,'close',fitT+(t-touch-.63));
       rig.position.add(V(-1.18*u,-.32*u,-.88*u));}
   }
   mark.visible=t>=touch+.60;
   const close=plate?1:ease(t,4.8,9.6),focus=contact.clone().add(V(.09,.02,-.01));
   const camera=frame.localToWorld(V().lerpVectors(V(-.09,.89,2.45),focus.clone().add(V(-.27,.19,.56)),close));
   const center=frame.localToWorld(V().lerpVectors(V(.08,.46,-.11),focus,close));
   api.camera.position.copy(camera);api.camera.lookAt(center);api.camera.updateMatrixWorld();
   Object.assign(info,{t,gap:gap(),thumb:thumb.getWorldPosition(V()).toArray(),seat:target.toArray(),mark:mark.visible});
 }
 return {draw,info,finish,touch,frames:[closeAt+2.74,touch+.38,touch+1.23],dispose(){
   real.children[0].visible=originalVisible;actor.removeFromParent();cut.dispose();newHand.geometry.dispose();newHand.material.dispose();mark.traverse(o=>o.geometry?.dispose());mark.children[0].material.dispose();
   const skins=new Set();skin.traverse(o=>{if(o.isSkinnedMesh)skins.add(o.skeleton);});skins.forEach(s=>s.dispose());
 }};
}
function jointMarker(parent,p){const o=new T.Object3D();o.position.copy(p);parent.add(o);return o;}
