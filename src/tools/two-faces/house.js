import {T,joint,shape,hue} from './late-ink.js';
import {tiledRoof} from '../environment/summit-workshop.js';
import {ground} from '../first-scroll/ground.js';
import {sculpt} from '../characters/figurine.js';
import {quayFace} from '../characters/river-folk.js';
import {seated} from '../rainbow-trial/stall-ruin.js';
import {register} from './register.js';
const wood=hue.beam,oak=hue.timber,lime='#c3b89d',tile='#586b68',ash='#605e50';
function plaster(p,outline,x,z,turn=0){
 const poly=new T.Shape(outline.map(([u,y])=>new T.Vector2(u,y)));
 const m=new T.Mesh(new T.ExtrudeGeometry(poly,{depth:.17,bevelEnabled:false}),
   [new T.MeshLambertMaterial({color:lime}),new T.MeshLambertMaterial({color:'#958269'})]);
 m.position.set(x,0,z);m.rotation.y=turn;m.castShadow=m.receiveShadow=true;p.add(m);
}
function inscription(p){
 const c=document.createElement('canvas');c.width=192;c.height=384;const a=c.getContext('2d');
 a.fillStyle='#cfbb91';a.fillRect(0,0,192,384);a.strokeStyle='#a79878';a.strokeRect(13,10,166,365);
 a.font='bold 86px "Songti SC",serif';a.fillStyle='#493e31';a.textAlign='center';
 [...'已归户'].forEach((s,i)=>a.fillText(s,95,101+i*104));a.fillStyle='#945a44';a.fillRect(131,323,27,29);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(.35,.68),new T.MeshBasicMaterial({map:tex}));
 m.position.set(-.51,1.46,1.693);m.rotation.z=.035;p.add(m);
}
function tenant(p){
 const g=joint(p,.96,.35,1.12,'Seated mender');g.rotation.y=.50;
 const s=sculpt(g,'Indigo jacket, folded legs and hand wound bobbin');
 s.loft([[.02,.20,.17],[.08,.215,.163],[.26,.168,.14],[.47,.192,.14],[.62,.214,.129],[.68,.10,.087]],'#586e65',.05);
 s.loft([[.24,.18,.145],[.29,.177,.143]],'#7f6952');
 s.cord([[-.068,.69,.075],[-.11,.60,.117],[.05,.46,.151],[.146,.36,.091]],.024,'#c2b39b');
 s.oval(0,.697,.01,.071,.085,.063,'#b38b68');
 for(const k of [-1,1]){
   const knee=[k*.17,.065,.295],foot=[k*.20,-.235,.41];
   s.sweep([[k*.095,.10,.01],knee,foot],[.112,.096,.059],'#565b54');
   s.oval(foot[0],-.245,.445,.064,.045,.115,'#4d4c40');
   const wrist=[k*.085,.215+(k+1)*.045,.315];
   s.sweep([[k*.165,.59,.013],[k*.224,.36,.105],wrist],[.094,.096,.063],'#61776d');
   s.oval(...wrist,.045,.045,.057,'#b79676');
 }
 s.cord([[-.10,.23,.35],[.11,.31,.32]],.014,'#ab865b');s.finish();
 const head=joint(g,0,-.55,.008,'Head inclined over the work');const f=sculpt(head,'Mender');
 quayFace(f,'alan','#bc9675','#413c32',1,.02);f.oval(0,1.57,-.073,.084,.070,.074,'#413c32');f.finish();
}
function hearth(p){
 return shape(p,'Split fired clay hearth and wood',0,0,0,a=>{
   for(let i=0;i<8;i++){const h=i*.785+.10;
     a.block(.255*Math.cos(h),.07,.215*Math.sin(h),.20,.134+(i%3)*.017,.157,i%2?'#817766':'#9a8c74',.14,h,.11);}
   for(const k of [-1,1])a.rod([k*.21,.039,.34],[k*.055,.075,-.12],.036,'#544738');
   a.rod([0,.035,0],[0,.105,0],.165,'#5c5041');a.rod([.02,.04,.09],[.09,.07,.20],.024,'#ac7150');
   const pt=(r,y,i)=>[r*Math.cos(i*Math.PI/10),y,r*Math.sin(i*Math.PI/10)];
   for(let i=0;i<20;i++){
     for(const [r,y,r2,y2] of [[.12,.15,.215,.23],[.215,.23,.252,.33],[.252,.33,.225,.37],[.225,.37,.19,.36],[.19,.36,.155,.29]])
       a.face([pt(r,y,i),pt(r,y,i+1),pt(r2,y2,i+1),pt(r2,y2,i)],y>.32?'#625d4f':'#4d4d43');
     a.face([[0,.292,0],pt(.16,.292,i),pt(.16,.292,i+1)],'#474239');
   }
   for(const k of [-1,1])a.line([[k*.22,.30,0],[k*.31,.35,0],[k*.31,.394,0],[k*.23,.37,0]],.018,'#5a594d');
 });
}
// A pair of feathered washes share a narrow throat; the hearth remains visible.
function plume(p,name,color){
 const n=26,k=9,pos=new Float32Array((n+1)*k*3),rgba=[],idx=[],g=new T.BufferGeometry();
 for(let j=0;j<=n;j++)for(let i=0;i<k;i++){
   const w=i/(k-1);
   rgba.push(1,1,1,.81*Math.sin(w*Math.PI)**1.7*(1-j/n)**.63*(.86+.14*Math.sin(j*.7)));
   if(j<n&&i<k-1){let a=j*k+i,b=a+1;idx.push(a,b,a+k,b,b+k,a+k);}
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.setIndex(idx);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));m.name=name;m.frustumCulled=false;p.add(m);
 return (start,end,t)=>{for(let j=0;j<=n;j++){
   const u=j/n,r=.085+.48*u*(.77+.23*Math.cos(14*u-t)),dx=Math.sin(u*10-t*.7)*.24*u;
   for(let i=0;i<k;i++){const w=2*i/(k-1)-1;
     g.attributes.position.setXYZ(j*k+i,T.MathUtils.lerp(start[0],end[0],u*u)+dx+r*.54*w,
       T.MathUtils.lerp(start[1],end[1],u),T.MathUtils.lerp(start[2],end[2],u*u)+r*.85*w+dx*.66);}
 }g.attributes.position.needsUpdate=true;};
}
export function household({world}){
 const y=ground(3.53,16.4),root=joint(world,3.53,y,16.4,'Sealed household');root.rotation.y=-Math.PI/2;
 const front=joint(root,0,0,0,'Dwelling'),back=joint(root,0,0,0,'Broken dwelling'),fixed=joint(root,0,0,0,'Survey datums');
 world.getObjectByName('smoke-house').visible=false; // Ground barriers and volumes remain authoritative.
 shape(fixed,'Sill, red thread, corner and weaving bench',0,0,0,a=>{
   a.block(0,-.59,0,3.54,1.42,3.14,'#948c75');
   for(let row=0;row<3;row++)for(let i=0;i<8;i++){
     const x=-1.56+i*.44+(row%2)*.09;a.block(x,-.06-.21*row,1.572,.426,.197,.039,i%3?'#918b76':'#a49b81');
   }
   for(let i=0;i<3;i++)a.block(-.51,-.14-.126*i,1.65+.14*i,1.10-.045*i,.21,.31,'#978e76');
   for(let i=0;i<12;i++)a.block(0,.122,-1.44+.26*i,3.50,.055,.249,i%3?'#9b8362':'#917859');
   a.block(-.51,.18,1.59,1.15,.16,.33,'#a09a83');
   for(const x of [-1.01,-.01])a.block(x,1.1,1.55,.13,1.95,.16,wood);
   for(let i=0;i<6;i++)a.block(-.91+.16*i,.99,1.566,.153,1.69,.12,i%2?'#9b7e5c':'#a38764');
   a.block(-.51,1.99,1.56,1.25,.15,.22,wood);
   a.block(1.67,.54,1.45,.18,.88,.22,'#98947d');a.block(1.67,.98,1.45,.21,.075,.25,'#787e6b');
   for(const h of [.65,.70])a.block(1.67,h,1.45,.20,.035,.238,'#977352');
   for(const x of [-.92,-.11])a.block(x,1.16,1.685,.092,.103,.047,'#915740');
   a.line([[-.92,1.16,1.71],[-.51,1.105,1.72],[-.11,1.16,1.71]],.018,'#a06549');
   a.block(.96,.34,1.06,.83,.10,.72,oak);for(const x of [.64,1.28])a.block(x,.23,1.12,.09,.22,.58,wood);
   for(let i=0;i<11;i++)a.block(.60+i*.072,.402,1.07,.067,.023,.70,i%2?'#ae9b70':'#9f926e');
   a.block(-1.22,1.45,-.91,.46,2.75,.45,'#827d69');a.block(-1.22,2.99,-.91,.40,.48,.39,'#807865');
   a.block(-1.22,3.24,-.91,.51,.085,.51,'#6b6a58');a.block(-1.22,3.286,-.91,.29,.018,.26,'#514f40');
 });inscription(fixed);
 shape(front,'Occupied cloth workers bay',0,0,0,a=>{
   tiledRoof(a,2.08,1.92,1.12,2.20);
   a.block(0,1.15,-1.47,3.44,2.04,.16,lime);a.block(-1.64,1.13,0,.16,2.02,3.05,lime);
   a.block(1.64,1.12,-.40,.16,2.00,2.13,lime);a.block(-1.36,1.15,1.45,.59,2.04,.17,lime);
   a.block(.80,1.94,1.43,1.60,.40,.15,lime);
   for(const x of [-1.65,-.03,1.66])a.block(x,1.16,1.46,.126,2.1,.14,wood);
   a.block(0,2.13,1.48,3.65,.16,.18,oak);
   a.block(1.736,1.26,-.53,.047,.85,1.10,wood);a.block(1.766,1.26,-.53,.031,.69,.94,'#aea387');
   for(let i=0;i<5;i++)a.block(1.79,1.26,-.94+i*.204,.025,.71,.038,oak);
   a.block(1.79,1.27,-.53,.025,.046,1.0,oak);a.block(1.75,.81,-.53,.19,.085,1.19,wood);
   for(const z of [-1.40,.60])a.block(1.68,1.18,z,.15,2.05,.125,wood);
   a.block(1.66,.42,-.39,.16,.10,2.12,oak);
   for(let i=0;i<3;i++)a.rod([.04,1.71+i*.045,1.54],[1.57,1.71+i*.045,1.54],.030,'#af9a73');
   for(const x of [.28,1.42])a.rod([x,1.72,1.54],[x,1.56,1.54],.016,'#776a50');
   for(let i=0;i<7;i++)a.rod([-.91+i*.13,.69,-1.36],[-.91+i*.13,1.53,-1.36],.026,wood);
   a.block(.59,.63,-.52,.69,.1,.57,oak);a.block(.55,.33,-.55,.10,.57,.38,wood);
 });tenant(front);
 plaster(back,[[-1.7,.15],[1.7,.15],[1.7,.81],[1.37,.89],[1.26,.72],[1.03,1.16],[.69,1.02],[.49,1.34],[.28,1.24],[.11,1.62],[-.24,1.48],[-.46,2.08],[-1.7,2.12]],0,-1.50);
 plaster(back,[[0,.15],[2.89,.15],[2.89,.66],[2.52,.64],[2.40,.94],[2.09,.82],[1.70,1.24],[1.34,1.11],[1.08,1.55],[.68,1.45],[.23,1.96],[0,2.02]],1.55,-1.46,-Math.PI/2);
 plaster(back,[[-1.72,.15],[-1.03,.15],[-1.03,1.9],[-1.19,1.76],[-1.29,1.85],[-1.43,1.45],[-1.72,1.57]],0,1.37);
 shape(back,'Split ridge, slumped tile bed and exposed mortises',0,0,0,a=>{
   a.rod([-1.83,3.27,0],[-1.04,3.25,0],.085,wood,true);
   a.rod([-1.04,3.25,0],[.43,1.42,-.63],.09,oak,true);
   a.rod([.47,1.35,-.67],[1.56,.44,-.36],.078,wood,true);
   for(let i=0;i<5;i++){const x=-1.82+.17*i;for(const k of [-1,1]){
     const tip=1.58-.12*(i%3);
     a.rod([x,3.20,0],[x,2.16,k*tip],.048,oak,true);
     a.face([[x-.09,3.30,0],[x+.086,3.30,0],[x+.086,2.27,k*tip],[x-.09,2.24,k*tip]],i%2?tile:'#687975');
   }}
   a.rod([-.77,2.86,-.12],[-.72,1.76,.98],.056,wood,true);a.rod([-.72,1.76,.98],[-.68,1.64,1.19],.026,'#b09268',true);
   for(const [z,h] of [[-.83,1.67],[-.61,1.42],[-.39,1.22],[-.18,1.33],[.04,1.06],[.26,.99],[.47,.90]]){
     a.rod([1.562,.40,z],[1.564,h,z+.045],.022,'#997f60');
     a.rod([1.57,.69,z-.074],[1.57,.72,z+.105],.018,'#87785c');
   }
   a.rod([1.56,.87,-1.02],[1.56,.80,-.32],.045,oak,true);
   for(let i=0;i<6;i++)for(let j=0;j<3;j++)a.block(.26+.21*i,.26+.052*i+.015*(j%2),-.63+j*.22,.205,.055,.264,i%2?tile:'#79817a',.12,.04*(i%3),.22);
   for(let i=0;i<5;i++)a.block(1.44,.40+i*.082,-.89,.18,.04,.14,'#a79879',0,.3*i);
 });
 const seat=joint(back,.96,-.34,1.04,'Same rush seat');seat.rotation.y=1.02;seated(seat);
 const fire=joint(world,1.00,ground(1,19.03),19.03,'Outdoor field stove');hearth(fire);
 const inside=joint(root,-1.18,.14,-.90,'Indoor flue base');hearth(inside);
 const roof=[4.44,y+3.29,15.18],yard=[1,fire.position.y+.38,19.03];
 const cook=plume(world,'Kitchen vapour','#d6d3c1'),stray=plume(world,'Ash from outside','#797765');
 const brush=shape(world,'Choosing smoke root',0,0,0,a=>a.line(Array.from({length:25},(_,i)=>[.26*Math.cos(i*Math.PI/12),.03,.26*Math.sin(i*Math.PI/12)]),.019,'#bc985c'));
 const show=register(front,back,y),debug=location.search.includes('inspect=1'),sentinels=[];
 if(debug){for(const name of ['upper-village-house','smoke-house','Survey datums'])world.getObjectByName(name)?.traverse(o=>{
   if(o.isMesh)sentinels.push([o,o.material,o.material.onBeforeCompile,o.customDepthMaterial]);
 });}
 return (t,s)=>{
   const {side,beat}=show(t,s),still=s.still||s.sample!=null;
   const tm=still?0:t,cross=s.wrong&&s.stage>0;
   cook(roof,[roof[0]-.75,roof[1]+1.65,roof[2]+.26],tm);
   const end=s.done||s.completing?[yard[0]-.46,yard[1]+2.19,yard[2]+.81]:[2.76,roof[1]+1.23,17.93];
   stray(cross?roof:yard,end,tm+.8);
   brush.visible=s.site==='work'&&!s.done&&!s.completing;
   const at=s.stage?(!s.selected?yard:roof):s.selected?[3.53,y+3.27,15.0]:[1.83,y+1.11,15.89];brush.position.set(...at);
   if(debug)window.householdView={side,beat,done:s.done,still,stage:s.stage,wrong:s.wrong,sentinels:sentinels.length,
     clean:sentinels.every(([o,m,hook,depth])=>o.material===m&&m.onBeforeCompile===hook&&o.customDepthMaterial===depth)};
 };
}
