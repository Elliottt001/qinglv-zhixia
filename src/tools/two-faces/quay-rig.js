import * as T from 'three';
import {sculpt} from '../characters/figurine.js';
import {quayFace} from '../characters/river-folk.js';
import {carrierSlices} from '../rainbow-trial/porter-slices.js';
const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
const bone='#e0d6b8',skin='#bc9072',dark='#3d3931';
function group(p,name){const g=new T.Group();g.name=name;p.add(g);return g;}
function carved(p,name,draw){const g=group(p,name),s=sculpt(g,name);draw(s);s.finish();return g;}
// Build the sleeve and forearm as tapered, independently posed sections.
function link(p,r,c,bony=false){
 const g=carved(p,'Articulated link',s=>s.loft((bony?[[0,.92],[.08,1.23],[.22,.69],[.75,.53],[.94,1.15],[1,.84]]:
 [[0,.74],[.10,1.00],[.46,.94],[.88,.80],[.96,.85],[1,.80]]).map(([y,w])=>[y,r*w,r*w*.93]),c,.045,14));
 const d=v();return(a,b)=>{d.subVectors(b,a);g.position.copy(a);g.scale.y=d.length();g.quaternion.setFromUnitVectors(up,d.normalize());};
}
export function bearer(parent,receiver){
 const root=group(parent,receiver?'Quay receiver':'Deck bearer'),coat=group(root,'Cotton figure'),bones=group(root,'Other register');
 const facing=receiver?-1:1, cloth=receiver?'#496c69':'#9d6e4e', trim=receiver?'#c0b59c':'#d3b38b';
 const bodies=[false,true].slice(0,receiver?2:1).map(b=>{
 const p=b?bones:coat, core=carved(p,'Bent shoulder and head',s=>{
   if(!b){
     s.loft([[-.45,.20,.15],[-.43,.22,.155],[-.23,.16,.14],[-.11,.18,.14],[.02,.22,.145],[.075,.16,.12],[.10,.08,.07]],cloth,.065);
     s.loft([[-.23,.174,.15],[-.17,.175,.15]],dark);
     s.sweep([[-.08,.10,.068],[-.10,.042,.12],[.03,-.065,.156],[.14,-.15,.105]],[.023,.024,.022,.016],trim);
     s.loft([[.055,.064,.061],[.154,.063,.064]],skin);
     if(receiver)s.oval(0,.38,-.04,.058,.06,.056,dark);
     else s.loft([[.30,.23,.21],[.316,.24,.224],[.36,.17,.155],[.408,.05,.048]],'#ae925f');
   }else{
     s.loft([[.074,.052,.056],[.112,.087,.089,0,.024],[.147,.092,.101,0,.027],[.181,.104,.11],[.226,.138,.127],[.302,.128,.117],[.349,.088,.082],[.367,.018,.02]],bone);
     for(const k of [-1,1]){
       s.oval(k*.055,.217,.120,.042,.035,.014,'#403d34');
       s.cord([[0,.048,0],[k*.105,.057,.012],[k*.20,.012,0]],.023,bone);
       for(let i=0;i<5;i++){const y=.007-i*.043,w=.172-i*.008;s.cord([[0,y,-.082],[k*w,y+.014,-.033],[k*w,y-.011,.065],[k*.041,y-.035,.114]],.013,bone);}
     }
     s.oval(0,.168,.11,.016,.021,.012,dark);s.cord([[-.053,.121,.107],[0,.115,.119],[.053,.121,.107]],.006,dark);
     s.cord([[0,-.32,-.05],[0,-.10,-.08],[0,.10,0]],.031,bone);
     s.loft([[-.37,.104,.076],[-.31,.16,.095],[-.266,.108,.072]],bone);
   }
 });
 core.rotation.y=facing*.98;
 if(!b){const head=carved(core,'Working face',s=>quayFace(s,receiver?'luan':'walker',skin,dark,1,.022));head.position.y=-1.185;}
 const arms=[-1,1].map(k=>{
   const upper=link(p,b?.032:.092,b?bone:cloth,b),lower=link(p,b?.023:.068,b?bone:trim,b);
   const palm=carved(p,'Curled fingers on hemp',s=>{
     s.oval(0,0,0,.049,.043,.048,b?bone:skin);
     for(let j=0;j<4;j++){const z=(j-1.5)*.019;s.sweep([[0,.012,z],[facing*.049,.014,z],[facing*.055,-.016,z],[facing*.030,-.030,z]],[.012,.012,.010,.008],b?bone:skin);}
   });return {k,upper,lower,palm};
 });
 const legs=[-1,1].map(k=>({k,thigh:link(p,b?.039:.09,b?bone:'#56594f',b),shin:link(p,b?.027:.061,b?bone:'#6d6857',b),
 shoe:carved(p,'Planted shoe',s=>s.oval(facing*.04,.034,0,.115,.043,.063,'#463f34'))}));
 return {core,arms,legs};
 });
 const slices=receiver?carrierSlices({root,torso:root,coat,bone:bones}):null;
 const copies=receiver?root.children.filter(c=>c.name.startsWith('Broken register')).map(c=>c.children):[];
 return (foot,shoulder,hands,brace,cut,full)=>{
 root.position.copy(foot);
 for(const {core,arms,legs} of bodies){
   core.position.copy(shoulder);core.rotation.z=-facing*(.10+brace*.19);
   for(const {k,upper,lower,palm} of arms){
     const a=shoulder.clone().add(v(-k*.055,.005,k*.13)),w=hands[k<0?0:1].clone().sub(foot);
     const e=a.clone().lerp(w,.50).add(v(-facing*.12,-.14-brace*.055,k*.075));
     upper(a,e);lower(e,w);palm.position.copy(w);
   }
   for(const {k,thigh,shin,shoe} of legs){
     const h=shoulder.clone().add(v(-facing*.08,-.34,k*.083)),f=v(-k*.12,0,k*.085),knee=h.clone().lerp(f,.48).add(v(facing*(.09+.09*brace),0,0));
     thigh(h,knee);shin(knee,f.clone().add(v(0,.07,0)));shoe.position.copy(f);
   }
 }
 if(cut>=0)for(const parts of copies)parts.forEach((part,i)=>{const src=bones.children[i];
   part.position.copy(src.position);part.quaternion.copy(src.quaternion);part.scale.copy(src.scale);});
 slices?.(cut,full,false);
 };
}
export {v,carved};
