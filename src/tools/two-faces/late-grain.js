import {T,shape,joint,smooth,paper,impression} from './late-ink.js';
import {bearer,carved,v} from './quay-rig.js';
const mix=T.MathUtils.lerp,ramp=(t,a,b)=>smooth((t-a)/(b-a));
// The upper ring is the knot origin. Full, grounded and spent use the same topology.
function canvasBag(world){
 const rings=[[0,.048],[-.045,.095],[-.13,.188],[-.24,.234],[-.34,.231],[-.417,.195],[-.45,.113],[-.45,.001]];
 const oval=(y,r,i)=>{const a=Math.PI*2*i/36,fold=1+(.052+.105*Math.exp(8*y))*Math.cos(7*a-9*y);
   return [Math.sin(a)*r*fold*1.20,y,Math.cos(a)*r*fold*.87];};
 const g=carved(world,'Gathered linen / load-bearing gusset',s=>{
   s.rows(rings.map(([y,r])=>Array.from({length:36},(_,i)=>oval(y,r,i))),'#c69b67');
   for(const i of [3,15,21,33])s.cord(rings.slice(0,-1).map(([y,r])=>oval(y,r*1.008,i)),.006,'#846c50');
   s.loft([[0,.049,.05],[.024,.078,.072],[.062,.081,.07],[.072,.059,.054]],'#d4ac78',.20);
   s.loft([[-.018,.059,.052],[.008,.061,.054]],'#66523d',.05);
 });
 const m=g.children[0],geo=m.geometry,rest=geo.attributes.position;
 geo.morphAttributes.position=[false,true].map(empty=>{const attr=rest.clone();for(let i=0;i<rest.count;i++){
   const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i),d=Math.max(0,-y/.45);
   if(empty)attr.setXYZ(i,x*(.73-.16*d)-.09*d,y*.18+.009*Math.sin(33*x)*d,z*(1-.86*Math.min(1,d*5))+.026*d*Math.sin(31*x));
   else attr.setXYZ(i,x*(1+.28*d),y*.73,z*(1+.38*d));
 }return attr;});m.updateMorphTargets();
 return {g,m};
}
function cord(p){
 const geo=new T.CylinderGeometry(.012,.014,1,8),mat=new T.MeshLambertMaterial({color:'#715838'});
 const mesh=new T.Mesh(geo,mat);p.add(mesh);const axis=v(0,1,0),d=v();
 return(a,b)=>{d.subVectors(b,a);mesh.position.copy(a).lerp(b,.5);mesh.scale.y=d.length();mesh.quaternion.setFromUnitVectors(axis,d.normalize());};
}
export function buildGrain({world}){
 const hull=world.getObjectByName('bay-covered-hull'),painter=world.getObjectByName('tied-painter');if(painter)painter.visible=false;
 const send=bearer(world,false),take=bearer(world,true),bag=canvasBag(world);
 const lines=Array.from({length:4},()=>cord(world));
 const deck=.66,z=7.19;
 shape(world,'Landing lip and fixed mooring post',0,0,0,a=>{
   for(let i=0;i<8;i++)a.block(10.11+i*.12,deck-.048,z,.116,.096,.60,i%3?'#99764f':'#876743');
   a.block(10.52,deck-.15,z+.18,1.05,.15,.10,'#684d38');
   a.rod([11.13,.14,7.49],[11.13,1.03,7.49],.076,'#77583e');
   for(const y of [.88,.91,.94])a.rod([11.13,y,7.49],[11.13,y+.018,7.49],.085,'#b09368');
 });
 // Follow the sixteen original clinker stations, including the narrowing bow.
 function strake(x,y,side,lift=0){
   const k=x/1.6,w=.48*(.13+.87*Math.cos(Math.PI*k/2)**.63),h=.28*k**2.4;
   const lo=.025+h*.65,mid=.13+h*.69,hi=.30+h;
   const width=y<mid?mix(.59,.86,(y-lo)/(mid-lo)):mix(.86,1,(y-mid)/(hi-mid));
   return [x,y,(w*width+.009+lift)*side];
 }
 const accents=[0,1].map(i=>{
   const y=.12+i*.134;
   shape(hull,'Chiselled waterline '+i,0,0,0,a=>{for(const side of [-1,1]){
     const pts=Array.from({length:7},(_,j)=>strake(j*.2,y,side));
     a.line(pts,.014,i?'#e6d6b4':'#91b7a6');
     for(const x of [.2,.6,1])a.rod(strake(x,y-.018,side),strake(x+.025,y+.034,side),.009,'#dcc49b');
   }});
   return shape(hull,'Selected brush stroke',0,0,0,a=>{for(const side of [-1,1])a.line(Array.from({length:7},(_,j)=>strake(j*.2,y,side,.015)),.014,'#edca7f');});
 });
 const ticket=joint(world,10.81,deck+.18,z+.14,'Receipt hinged on landing tray');
 ticket.rotation.y=.40;ticket.scale.setScalar(1.14);
 shape(ticket,'Hewn tally rest',0,0,0,a=>a.block(0,0,-.025,.45,.22,.032,'#725a42'));
 paper(ticket,'Receipt','赈米交足',.435,.189,0,.012,0);
 shape(ticket,'Broken seal',.164,-.048,.006,a=>impression(a,0,0,0,.145));
 let key='',origin=0;
 return(t,s)=>{
   const mode=[s.wrong,s.stage,s.completing,s.done].join('/');
   if(key!==mode){origin=t;key=mode;}
   const cycle=(t-origin)%12.7;
   let beat=s.sample??(s.still?(s.view==='back'||s.wrong?6.55:2.65):cycle);
   if(s.wrong&&!s.still)beat=4.1+(t-origin)%8.6;
   const fix=s.done||s.completing;
   if(fix)beat=s.done?3.25:3.25*ramp(s.progress,0,.66);
   const second=!fix&&beat>=4.0,pass=second?beat-4:beat;
   const transfer=ramp(pass,.10,1.22),lower=ramp(pass,1.24,2.62),release=ramp(pass,2.66,3.30);
   const collapse=second?ramp(pass,1.15,1.82):0,flat=lower*(1-collapse);
   const settle=fix?(s.done?1:ramp(s.progress,.66,.97)):0;
   const sink=second?ramp(beat,6.1,7.18):0;
   hull.position.set(9,-.115-.155*sink+.17*settle,6.75);hull.rotation.set(0,0,0);
   const sx=9.58,rx=10.80,fy=.36+hull.position.y,br=transfer*(1-.55*collapse);
   const donorFoot=v(sx,fy,z-.12),receiverFoot=v(rx,deck,z-.07);
   const shoulderA=v(.085+.18*transfer,.92-.10*transfer,-.012);
   const shoulderB=v(-.12-.13*br+.15*collapse,.915-.18*br-.12*lower+.085*collapse,0);
   const mouth=v(mix(sx+.22,10.29,transfer)+.055*lower,
     mix(fy+1.13,deck+.68,transfer)-(.68-.45*.73)*lower+.002*lower,z+.055+.082*lower);
   mouth.y-=collapse*.247*lower;
   const lift=collapse*(.205+.247*lower);
   const wrist=[-1,1].map(k=>v(mouth.x+.045+.073*collapse+k*(.067+.060*collapse),mouth.y+.050+lift+k*.022,mouth.z+k*(.055+.046*collapse)));
   const donor=[v(mouth.x-.065,mouth.y-.055,mouth.z-.042),v(mouth.x-.13,mouth.y-.235*(1-collapse),mouth.z+.114)];
   donor.forEach((h,i)=>h.lerp(v(sx+.27,fy+.69+i*.08,z+i*.10),ramp(pass,1.18,1.82)));
   const incoming=wrist.map((w,i)=>v(rx-.27,deck+.69,z+(i?1:-1)*.09).lerp(w,transfer));
   if(!second)incoming.forEach((h,i)=>h.lerp(v(rx-.28,deck+.61,z+(i?1:-1)*.08),release));
   send(donorFoot,shoulderA,donor,.4+.55*transfer,-1,false);
   const cut=!fix&&!s.still&&(beat>=9.15&&beat<9.45||beat>=10.95&&beat<11.25)?(Math.floor(beat*14)%3):-1;
   take(receiverFoot,shoulderB,incoming,br,cut,!fix&&beat>=9.45&&beat<10.95);
   bag.g.position.copy(mouth);bag.m.morphTargetInfluences[0]=flat;bag.m.morphTargetInfluences[1]=collapse;
   for(let i=0;i<2;i++){
     const base=mouth.clone().add(v(0,0,(i?1:-1)*.037)),grip=wrist[i],bend=base.clone().lerp(grip,.52);
     bend.y-=.019*(1-collapse);lines[2*i](base,bend);lines[2*i+1](bend,grip);
   }
   ticket.rotation.x=-1.42+1.27*(fix?settle:ramp(beat,7.2,7.89));
   accents.forEach((m,i)=>m.visible=!fix&&s.site==='work'&&s.selected===i);
   if(location.search.includes('inspect=1')){window.quayBeat=beat;window.quaySample={hull:hull.position.y,bag:mouth.toArray(),flat,collapse,done:s.done,full:!fix&&beat>=9.45&&beat<10.95};}
 };
}
