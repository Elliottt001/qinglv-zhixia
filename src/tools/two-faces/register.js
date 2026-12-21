import * as T from 'three';
import {sliced} from '../rainbow-trial/stall-sign.js';

// Common timbers and the door paper never enter this list. All substitutions
// are per mesh (including depth draws), not edits to a shared material.
export function register(front,back,floor){
 const u={floor:{value:floor},bands:{value:new T.Vector4()},shift:{value:0}},draw=[];
 for(const [group,reverse] of [[front,false],[back,true]]){
   const cache=new Map(),depth=sliced(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),reverse,u);
   function cut(m){if(!cache.has(m))cache.set(m,sliced(m,reverse,u));return cache.get(m);}
   group.traverse(o=>{if(o.isMesh)draw.push({o,base:o.material,depth:o.customDepthMaterial,cut:Array.isArray(o.material)?o.material.map(cut):cut(o.material),cutDepth:depth});});
 }
 let was=false;
 return (t,s)=>{
   const lock=s.done||s.completing;
   const beat=lock?0:s.sample??(s.still?(s.view==='back'?4:1):t%7.6);
   const edge=beat>=2.80&&beat<3.05?beat-2.80:beat>=5&&beat<5.25?beat-5:-1;
   const split=edge>=0,other=beat>=3.05&&beat<5;
   if(was!==split){for(const d of draw){d.o.material=split?d.cut:d.base;d.o.customDepthMaterial=split?d.cutDepth:d.depth;}was=split;}
   front.visible=!other;back.visible=other||split;
   if(split){const wide=edge>=.125;u.bands.value.fromArray(wide?[1.14,1.62,2.38,2.86]:[.62,.83,2.04,2.28]);u.shift.value=wide?-.13:.095;}
   return {beat,side:other?'back':split?'cut':'front'};
 };
}
