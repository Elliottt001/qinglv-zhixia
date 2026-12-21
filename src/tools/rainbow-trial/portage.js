import {T,shape,joint,hue} from '../two-faces/late-ink.js';
import {sculpt} from '../characters/figurine.js';
import {quayFace} from '../characters/river-folk.js';
import {boneBody} from '../two-faces/fieldwork.js';
export function portage(){
 const root=new T.Group(),torso=joint(root,0,0,0,'Weighted shoulder'),coat=joint(torso,0,0,0,'Short hemp jacket'),bone=joint(torso,0,0,0,'Bare bearer');
 const s=sculpt(coat,'Left collar folded under shoulder pad');
 s.loft([[.58,.236,.153],[.62,.24,.16],[.82,.19,.15],[.93,.161,.135],[1.12,.23,.15],[1.22,.175,.105],[1.26,.064,.068]],'#5e7566',.068);
 s.loft([[.85,.19,.15],[.91,.185,.15]],'#84694b');s.cord([[-.08,1.24,.07],[-.10,1.18,.116],[.116,1.02,.132],[.144,.93,.082]],.022,'#b8ac8d');
 s.oval(0,1.27,.015,.071,.08,.066,'#bb9673');quayFace(s,'walker','#bb9673','#493e32',1,.018);
 s.loft([[1.50,.167,.157],[1.52,.179,.163],[1.56,.122,.121],[1.60,.027,.034]],'#879385',.04);
 for(const k of [-1,1]){
   const w=k>0?[.18,1.23,.31]:[-.23,.82,.14];
   s.sweep([[k*.171,1.16,.013],[k*.27,.96,.066],w],[.094,.10,.064],'#5a6f62');
   s.oval(...w,.048,.044,.054,'#bd9773');
 }
 s.finish();boneBody(bone);
 const legs=[-1,1].map(k=>{const g=joint(root,0,.73,0,'Bound shin');const p=sculpt(g,'Sandals and wrapped calf');
   p.sweep([[k*.12,-.03,0],[k*.14,-.33,.03],[k*.135,-.63,.005]],[.104,.092,.055],'#65685b');
   p.oval(k*.135,-.675,.056,.081,.055,.147,'#73664f');
   for(let i=0;i<4;i++)p.loft([[-.60+i*.048,.067,.072,k*.135],[-.581+i*.048,.067,.072,k*.135]],'#b1a58c');p.finish();return g;});
 const yoke=joint(torso,0,1.217,0,'Bent ash pole');
 shape(yoke,'Flat spring pole and shoulder wrap',0,0,0,a=>{
   a.line([[.17,-.125,-.88],[.17,-.032,-.44],[.17,.014,0],[.18,.008,.31],[.18,-.09,.88]],.030,hue.end,true);
   for(let i=0;i<6;i++)a.block(.17,.003,-.10+i*.038,.095,.093,.031,'#8d6d49');
 });
 const pans=[-1,1].map(k=>{const g=joint(yoke,.18,-.105,k*.87,'Pendulous hamper');
   const p=sculpt(g,'Laced split bamboo hamper'),h=k>0?-.81:-.73;
   const ring=(r,y)=>Array.from({length:25},(_,i)=>[r*Math.cos(i*Math.PI/12),y,.83*r*Math.sin(i*Math.PI/12)]);
   p.loft([[h,.13,.12],[h+.05,.17,.146],[h+.25,.224,.187],[h+.27,.22,.181],[h+.21,.19,.157]],'#ac9065',.09);
   for(let i=0;i<5;i++)p.cord(ring(.16+.015*i,h+.04+.054*i),.012,'#796649');
   for(const sign of [-1,1])p.cord([[0,0,0],[sign*.14,(h+.25)*.54,0],[sign*.22,h+.25,0]],.015,'#887659');
   if(k>0)p.loft([[h+.22,.18,.16],[h+.32,.144,.13],[h+.39,.028,.03]],'#baa17b',.08);p.finish();return g;});
 return {root,torso,coat,bone,legs,yoke,pans};
}
