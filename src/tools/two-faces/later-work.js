import {T,joint,shape,paper,hue,impression} from './late-ink.js';
import {cutPair,boneBody} from './fieldwork.js';
import {riverFolk} from '../characters/river-folk.js';
export function carvedTablet(shrine){
 const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,256,96);
 c.fillStyle='#000';c.font='bold 54px "Songti SC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('岁饥民散',128,47);
 const mask=c.getImageData(0,0,256,96).data,g=new T.PlaneGeometry(1.47,.50,228,72),p=g.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){const x=Math.min(255,Math.max(0,Math.round((p.getX(i)/1.47+.5)*255))),y=Math.min(95,Math.max(0,Math.round((.5-p.getY(i)/.5)*95)));
   const stone=mask[4*(y*256+x)]/255;p.setZ(i,-.029*(1-stone));const col=new T.Color(stone>.5?'#a6ad98':'#5b6559');colors.push(col.r,col.g,col.b);}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.position.set(-.005,1.09,.164);shrine.add(m);return m;
}
export function flangedBell(bell,hammer){
 for(const o of [...bell.children,...hammer.children])o.visible=false;
 const lathe=new T.LatheGeometry([[.07,-.18],[.21,-.22],[.32,-.31],[.36,-.49],[.405,-.91],[.47,-1.06],[.62,-1.20],[.63,-1.25],[.57,-1.244],[.45,-1.10],[.335,-.53],[.17,-.30]].map(p=>new T.Vector2(...p)),54);
 const m=new T.Mesh(lathe,new T.MeshLambertMaterial({color:'#867b54',side:T.DoubleSide}));bell.add(m);
 shape(bell,'Six framed sound bosses',0,0,0,a=>{for(let i=0;i<6;i++){const f=i*Math.PI/3;
   for(let j=0;j<3;j++){const r=.38+j*.01;a.rod([r*Math.cos(f),-.54-j*.12,r*Math.sin(f)],[(r+.043)*Math.cos(f),-.54-j*.12,(r+.043)*Math.sin(f)],.040,'#a89969');}}
   a.line([[-.10,-.24,0],[-.12,-.08,0],[0,.01,0],[.12,-.08,0],[.10,-.24,0]],.033,hue.bronze);});
 shape(hammer,'Bound striker with raised striking shoe',0,0,0,a=>{a.rod([-.53,-.86,0],[.50,-.86,0],.091,hue.beam);
   for(const x of [-.46,.29]){a.rod([x,-.86,0],[x+.09,-.86,0],.119,'#b59a6f');a.line([[x,0,.04],[x,-.84,.11],[x+.04,-.95,0],[x,-.84,-.11],[x,0,-.04]],.018,hue.cord);}});
}
export function commandRuin(world,house){
 const root=joint(world,...house.position.toArray(),'Lower village lintel register'),ruin=joint(root,0,0,0,'Breached west room');
 shape(ruin,'Collapsed east tiles and wall teeth',0,0,0,a=>{
   a.block(0,.025,0,1.46,.22,.95,hue.stone);a.block(-.56,.64,-.30,.21,1.14,.48,hue.wall);
   a.face([[-.64,.10,-.45],[.69,.10,-.45],[.69,.54,-.45],[.40,.47,-.45],[.26,.79,-.45],[-.06,.67,-.45],[-.27,1.13,-.45],[-.64,1.20,-.45]],hue.wall);
   a.rod([-.64,1.30,-.28],[.47,.32,-.19],.083,hue.beam,true);
   for(let i=0;i<5;i++)a.block(.29+i*.062,.19+i*.029,-.03,.24,.044,.43,i%2?hue.tile:hue.lip,0,.08*i,.41);});
 const bones=joint(ruin,.03,.11,.085,'Bones behind closed door');bones.scale.setScalar(.76);boneBody(bones);
 const flip=cutPair(root,house,ruin,1.5);
 return (p,s)=>flip(p-2.44,s.still?s.side:null,s.done||s.completing);
}
export function lostHousehold(basket){
 const root=joint(basket,.77,-.08,.77,'Single missed corner cell'),front=joint(root,0,0,0,'Household'),back=joint(root,0,0,0,'Missing household');
 root.scale.setScalar(.46);
 riverFolk(front,'walker',0,0,0);boneBody(back);
 const flip=cutPair(root,front,back,.75);
 return (t,s)=>{root.visible=!s.done&&!s.completing&&s.stage<2;
   const u=t%7.6;root.position.y=-.08-(s.still?0:.86*T.MathUtils.smoothstep(u,4.86,6.04)*(1-T.MathUtils.smoothstep(u,6.8,7.55)));
   flip(u,s.still?!s.side:null,s.done||s.completing);};
}
