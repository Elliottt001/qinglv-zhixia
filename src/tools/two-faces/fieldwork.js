import {T,joint,shape,hue} from './late-ink.js';
import {sculpt} from '../characters/figurine.js';
import {quayFace} from '../characters/river-folk.js';
import {skull,ribs,femur} from '../rainbow-trial/ridge-ossuary.js';
import {sliced} from '../rainbow-trial/stall-sign.js';
const ivory='#cec5aa';
export function cutPair(root,front,back,height){
 const u={bands:{value:new T.Vector4()},shift:{value:0},floor:{value:0}},all=[];
 for(const [obj,reverse] of [[front,false],[back,true]])obj.traverse(o=>{
   if(!o.isMesh)return;const mat=o.material,cut=sliced(mat,reverse,u);
   all.push([o,mat,cut,o.customDepthMaterial,sliced(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),reverse,u)]);
 });
 let used=false;const origin=new T.Vector3();
 return (phase,held,done)=>{
   const b=done?0:held!=null?(held?3.8:1):phase;
   const cut=b>=3&&b<3.24||b>=4.62&&b<4.86,full=b>=3.24&&b<4.62;
   if(cut!==used){for(const [o,mat,masked,d,depth] of all){o.material=cut?masked:mat;o.customDepthMaterial=cut?depth:d;}used=cut;}
   if(cut){root.getWorldPosition(origin);u.floor.value=origin.y;u.bands.value.set(.05,.23,.54,.78).multiplyScalar(height);
     u.shift.value=(Math.floor(b*9)%2?.085:-.065)*height;}
   front.visible=!full;back.visible=full||cut;return full?'bone':cut?'cut':'normal';
 };
}
export function boneBody(parent){
 const bone=new T.MeshLambertMaterial({color:ivory});
 function part(g,x,y,z){const m=new T.Mesh(g,bone);m.position.set(x,y,z);parent.add(m);return m;}
 part(skull().scale(.158,.166,.153),0,1.39,.02);
 part(ribs().scale(.16,.17,.19).rotateZ(Math.PI/2),0,1.02,0);
 function link(a,b,r){const d=new T.Vector3(...b).sub(new T.Vector3(...a)),m=part(femur(),...(a.map((x,i)=>(x+b[i])/2)));
   m.scale.set(d.length()/3.1,r,r);m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());}
 for(const k of [-1,1]){
   link([0,.83,0],[k*.12,.69,.02],.14);link([k*.12,.70,.02],[k*.15,.40,.055],.15);link([k*.15,.40,.055],[k*.15,.08,.07],.12);
   link([k*.16,1.16,0],[k*.23,.95,.09],.12);link([k*.23,.95,.09],[k*.17,.84,.22],.10);
 }link([0,.70,-.04],[0,1.29,-.05],.12);
}
export function clasp(parent,bony){
 const s=sculpt(parent,bony?'Radius, ulna and five curled rays':'Indigo cuff and pinching hand');
 const c=bony?ivory:'#bf9775';if(bony){
   for(const k of [-1,1])s.sweep([[k*.055,-.52,.10],[k*.035,-.25,.055],[k*.045,-.086,.013]],[.036,.021,.032],c);
   for(let i=0;i<5;i++)s.oval((i-2)*.031,-.054,.016+Math.sin(i)*.014,.027,.034,.028,c);
 }else{s.sweep([[0,-.55,.10],[0,-.32,.06],[0,-.10,.03]],[.14,.125,.093],'#627e72');
   s.sweep([[0,-.14,.036],[0,-.086,.025]],[.097,.093],'#b6aa91');s.oval(0,0,.015,.112,.096,.047,c);}
 for(let i=0;i<4;i++){const x=(i-1.5)*.052,z=.019*Math.cos(i),base=[x*.58,-.039,z];
   s.sweep([base,[x,.083,z],[x,.141,z-.046],[x,.125,z-.113],[x,.083,z-.117]],
     bony?[.018,.023,.017,.016,.010]:[.031,.027,.025,.021,.016],c,1,9);}
 s.sweep([[-.071,-.025,.009],[-.126,.01,-.038],[-.118,.053,-.092],[-.084,.073,-.10]],[.032,.029,.024,.018],c);
 s.finish();
}
export function sheet(parent,name,rows,cols,color){
 const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array((rows+1)*(cols+1)*3),3),ix=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i;ix.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);}
 g.setIndex(ix);g.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
 const m=new T.Mesh(g,new T.MeshLambertMaterial({color,side:T.DoubleSide}));m.name=name;m.frustumCulled=false;parent.add(m);
 return fn=>{for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)pos.setXYZ(j*(cols+1)+i,...fn(j/rows,i/cols));pos.needsUpdate=true;g.computeVertexNormals();};
}
export function fallsWork({world}){
 const g=joint(world,4.25,6.96,-22.31,'Bamboo laundry sill'),peg=[.57,-.16,.25];
 for(const k of ['stepped-fall','source-trickle','tea-spout']){const o=world.getObjectByName(k);if(o)o.visible=false;}
 shape(g,'Split bamboo drying rack',0,0,0,a=>{
   a.rod([-.93,-.07,0],[.81,-.07,0],.054,hue.beam);
   for(const x of [-.82,.12,.57]){a.rod([x,-.09,-.13],[x,-.07,.24],.062,hue.end);
     a.line([[x-.07,-.10,.155],[x,-.004,.16],[x+.063,-.08,.16]],.016,'#82654b');}
 });
 const hand=joint(g,...peg,'Hand at last pin'),soft=joint(hand,0,0,0,'Sleeved wrist'),bones=joint(hand,0,0,0,'Carpal arch');
 shape(g,'竹钉穿过布耳',...peg,a=>{
   a.rod([0,.02,-.26],[0,.02,.19],.066,hue.end);
   a.rod([0,.02,.13],[0,.02,.19],.085,hue.beam);
   const eye=Array.from({length:19},(_,i)=>[.103*Math.cos(i*Math.PI/9),.02+.111*Math.sin(i*Math.PI/9),.10]);
   a.line(eye,.023,'#cabc9b');a.line([[-.09,-.01,.10],[-.13,-.17,.08],[-.18,-.24,.08]],.029,'#b2a484');
 });
 const worker=joint(g,1.04,-1.58,.42,'Cloth worker on the rock lip');
 const tail=sculpt(worker,'Crossed collar and rolled-up right sleeve');
 for(const k of [-1,1]){
   tail.sweep([[k*.10,.70,0],[k*.125,.39,.05],[k*.15,.09,.07]],[.098,.086,.060],'#646c62');
   tail.oval(k*.15,.061,.09,.081,.053,.134,'#514e42');
 }
 tail.loft([[.54,.226,.151],[.58,.231,.158],[.82,.19,.14],[.96,.175,.13],[1.12,.214,.145],[1.23,.15,.104],[1.26,.073,.062]],'#6b8279',.07);
 tail.loft([[.85,.19,.145],[.91,.18,.143]],'#88745b');
 tail.cord([[-.06,1.24,.074],[-.09,1.18,.121],[.12,.98,.126]],.021,'#c4b79b');
 tail.oval(0,1.26,.01,.064,.081,.06,'#be9674');quayFace(tail,'alan','#b9997a','#484639',1,.022);
 tail.oval(0,1.58,-.06,.067,.070,.064,'#484639');
 tail.sweep([[-.17,1.15,.01],[-.25,1.02,-.01],[-.10,1.03,-.07]],[.095,.092,.098],'#647e72');
 tail.sweep([[.17,1.15,0],[.24,.91,.11],[.12,.86,.21]],[.09,.085,.061],'#647e72');tail.oval(.12,.86,.23,.048,.047,.052,'#b9997a');tail.finish();
 shape(worker,'Damp shelf tied into the outcrop',0,-.025,0,a=>{for(let i=0;i<4;i++)a.block(0,0,-.19+i*.124,1.22,.085,.119,i%2?hue.foot:'#889079');});
 clasp(soft,false);clasp(bones,true);const flip=cutPair(hand,soft,bones,.42);
 const cloth=sheet(g,'Selvedge and diagonal gathers',22,18,'#c4b79a'),seam=sheet(g,'Indigo hem stitches',1,32,'#647a70'),
   water=sheet(g,'Spilling lip folded over the two ledges',42,12,'#9dc6bc'),white=sheet(g,'Foamy centre of the chute',42,3,'#dae3cf');
 const hem=sheet(g,'卷回的布边，有厚度的翻口',3,28,'#ab9876');
 const ring=shape(world,'Pool lip on impact',6.78,4.46,-21.45,a=>a.line(Array.from({length:31},(_,i)=>[.42*Math.cos(i*Math.PI/15),0,.29*Math.sin(i*Math.PI/15)]),.022,'#cfdfcd'));
 const path=[[.01,-.03,-.12],[.04,-1.14,.15],[.14,-1.31,.56],[.19,-1.97,.92],[.38,-2.02,1.05],[2.15,-2.12,.99],[2.53,-2.51,.86]];
 return(t,s)=>{const fixed=s.done||s.completing,beat=t%8,held=s.still?s.side:null;
   const lift=fixed?.35:s.wrong?1:held!=null?Number(held):.24+.70*(.5+.5*Math.sin(t*1.86));const tm=s.still||held!=null?0:t;
   const linen=(u,w)=>{const v=w*2-1;return [-.17+v*.72+.11*u*u, -.095-1.57*u+lift*1.02*u*u+.045*Math.cos(w*29)*u,
     .10+.14*Math.cos(w*26-u*2)*Math.sin(Math.PI*u*.70)+(.18+.82*lift)*u*u+.035*Math.sin(tm*2-u*6)*u];};
   cloth(linen);seam((u,w)=>linen(.945+u*.027,w).map((x,i)=>x+(i===2?.009:0)));
   hem((u,w)=>{const [x,y,z]=linen(1,w);return [x,y+.074*u,z+.052*Math.sin(Math.PI*u)-.044*u];});
   const reaches=fixed?1:Math.min(.82,.64+.13*(1-lift));
   const flow=(u,w)=>{const f=u*reaches*6,i=Math.min(5,Math.floor(f)),a=path[i],b=path[i+1],v=w-.5;
     return a.map((x,j)=>T.MathUtils.lerp(x,b[j],f-i)+(j===0?v*.62:j===2?v*.09+.02*Math.sin(17*u-tm*3):0));};
   water(flow);white((u,w)=>flow(u,.44+.06*w+.055*Math.sin(15*u-tm*2)).map((x,i)=>x+(i===1?.014:.007)));
   ring.visible=fixed;ring.scale.setScalar(s.still?1:.78+.32*(tm%1));hand.rotation.z=.74;
   flip(beat,held,fixed);
 };
}
export function ferryWork({world}){
 const hull=world.getObjectByName('river-skiff'),g=joint(world,0,0,0,'Two mooring eyes'),a=[-5.30,2.68,-5.17],b=[-11.58,2.56,-4.47];
 shape(g,'Adzed twin posts and polished belaying grooves',0,0,0,s=>{for(const p of [a,b]){
   s.rod([p[0],-.43,p[2]],[p[0],p[1]+.25,p[2]],.145,hue.beam);
   s.rod([p[0]-.23,p[1]-.08,p[2]],[p[0]+.23,p[1]-.08,p[2]],.064,hue.end);
   for(let i=0;i<3;i++)s.rod([p[0],p[1]+i*.035,p[2]],[p[0],p[1]+i*.035+.022,p[2]],.153,hue.end);
 }});
 const wrist=joint(g,0,0,0,'Knuckles hooked over haul'),palm=joint(wrist,0,0,0,'Grasp');clasp(palm,true);palm.scale.setScalar(1.68);
 const line=(name,c)=>sheet(g,name,36,8,c),slack=line('Three ply painter','#b59b6d'),haul=line('Water-polished ferry hawser','#6d6651');
 function rope(p,q,sag,width){return (u,w)=>{const a=w*2*Math.PI;return [T.MathUtils.lerp(p[0],q[0],u),
   T.MathUtils.lerp(p[1],q[1],u)-sag*Math.sin(u*Math.PI)+width*Math.cos(a),T.MathUtils.lerp(p[2],q[2],u)+width*Math.sin(a)];};}
 return(t,s)=>{const fixed=s.done||s.completing,f=s.done?1:s.completing?T.MathUtils.smoothstep(s.progress,0,1):0;
   const tension=fixed?0:s.wrong?1:s.view?Number(s.view==='back'):s.still?1:T.MathUtils.smoothstep((t%6.3),1.25,2.6)*(1-T.MathUtils.smoothstep(t%6.3,4.9,6.2));
   const x=-7.3-6.75*f-.35*tension,z=-4.24+1.55*f;
   hull.position.set(x,.05,z);hull.rotation.y=.16*f;
   const bow=[x+1.07,.57,z+.15],end=bow.map((x,i)=>T.MathUtils.lerp(x,[a[0]-.35,.09,a[2]+.28][i],Math.min(1,4*f)));
   slack(rope(a,end,.54,.048));const target=s.wrong&&s.stage?bow:b,sag=.62-.59*tension;haul(rope(a,target,sag,.050));
   const grip=rope(a,target,sag,0)(.46,0);wrist.position.set(grip[0],grip[1]-.18,grip[2]+.132);
   wrist.rotation.z=.21;wrist.visible=!fixed&&tension>.20;
 };
}
