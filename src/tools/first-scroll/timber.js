import {world,rand,pick,stamp,beam,box,stick,wood} from './palette.js';
import {carving,roofwork} from '../environment/dwellings.js';
import {px,deck,floorY,bridgeEnd,barriers,volumes,obstacles} from './ground.js';
import {boardBlank,boardSkin} from './woodcut.js';
const timber=['#a58c70','#ad9477','#ba9f7e','#ad9679','#aa9479'],ink='#47463c',frame='#796347';
const plank=(x,y,z,w,h,l,col,rx=0)=>stamp(box,x,y,z,w,h,l,col,rx,0,0,wood);
const blank=boardBlank(),walkedWood=boardSkin();
const tread=(x,y,z,w,h,l,col,rx=0)=>stamp(blank,x,y,z,w,h,l,col,rx,0,0,walkedWood);
function bridge(){
  const N=72,d=2*bridgeEnd/N;
  for(let i=0;i<N;i++){
    const z=-bridgeEnd+(i+.5)*d,y=deck(z);
    tread(0,y-.068,z,2.55+rand(-.035,.035),.136,d-.007,pick(timber),Math.sign(z)*Math.atan(.36/bridgeEnd));
    if(i%6===2)for(const x of [-.96,.96])stamp(stick,x,y+.002,z,.023,.007,.023,'#5d5140');
  }
  for(const sign of [-1,1]){
    let x=sign*1.19;
    for(let q=0;q<8;q++){
      let z=-bridgeEnd+q*bridgeEnd/4,b=z+bridgeEnd/4;
      const y=deck(z),h=deck(b);
      beam([x,y-.25,z],[x,h-.25,b],.16,frame,.16,box,wood);
      for(const [dy,w] of [[.75,.062],[.36,.044]])beam([x,y+dy,z],[x,h+dy,b],w,dy>.5?'#aa8863':'#8c7858',w,stick,wood);
    }
    for(let q=0;q<=8;q++){
      let z=-bridgeEnd+q*bridgeEnd/4,y=deck(z);
      plank(x,y+.36,z,.139,.94,.139,frame);
      stamp(stick,x,y+.821,z,.095,.092,.095,'#9a805e',0,.39,0,wood);
      for(const h of [.35,.75]){stamp(stick,x+sign*.073,y+h,z,.018,.018,.018,'#65573e',0,0,Math.PI/2);
        if(q===0||q===4||q===8)for(let n=0;n<2;n++)stamp(stick,x,y+h-.045+.016*n,z,.097,.012,.097,'#b19c72',0,.39,0);}
      if(q%2===0){
        beam([x*.93,-1,z+.045],[x,y-.17,z],.135,'#66583f');
        beam([x*.934,-.55,z+.04],[x*.952,.23,z+.026],.139,'#48554b');
        if(sign===1)beam([-x-.15,y-.29,z],[x+.15,y-.29,z],.16,frame,.14,box,wood);
        for(let k=0;k<3;k++)stamp(stick,x*.99,y-.47+k*.049,z,.153,.028,.153,'#b29868');
        if(q<8)beam([x,.03,z+.12],[x,deck(z+2.6)-.33,z+2.55],.072,'#68563d',.072,box,wood);
      }
    }
    barriers.push([x,-bridgeEnd,x,bridgeEnd,.086]);
  }
}
function pavilion(){
  const cz=-8.3,w=2.55,l=2.4,y=floorY;
  for(let i=0;i<28;i++)tread(px,y-.074,cz-l+(i+.5)*2*l/28,5.22,.148,2*l/28-.008,pick(timber));
  for(let i=0;i<13;i++){
    const z=-13+(i+.5)*2.3/13,h=1.42+(z+13)/2.3*(y-1.42);
    tread(px,h-.068,z,2.09,.136,2.3/13-.006,pick(timber),-Math.atan((y-1.42)/2.3));
  }
  for(let s of [-1,1]){
    const x=px+s*1.04;
    beam([x,1.56,-12.37],[x,1.83,-10.7],.08,frame,.08,box,wood);
    barriers.push([x,-12.37,x,-10.7,.04]);
  }
  function railing(x1,z1,x2,z2){
    const length=Math.hypot(x2-x1,z2-z1),n=Math.ceil(length/.68);
    for(let i=0;i<=n;i++){
      const t=i/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
      plank(x,y+.31,z,.076,.62,.076,'#7c573c');
    }
    for(const h of [.19,.58])beam([x1,y+h,z1],[x2,y+h,z2],.074,frame,.077,box,wood);
    barriers.push([x1,z1,x2,z2,.065]);
  }
  railing(px-w,cz+l,px+w,cz+l);railing(px-w,cz-l,px-w,cz+l);railing(px+w,cz-l,px+w,cz+l);
  railing(px-w,cz-l,px-1.04,cz-l);railing(px+1.04,cz-l,px+w,cz-l);
  for(let dx of [-2.22,0,2.22])for(let dz of [-2.05,2.05]){
    const x=px+dx,z=cz+dz,post=dx!==0;
    beam([x,-.85,z],[x,y-.1,z],.15,'#665744');
    if(!post)continue;
    stamp(stick,x,y+.08,z,.19,.16,.19,'#9d957c');
    beam([x,y+.12,z],[x,y+2.45,z],.112,'#74563c');
    obstacles.push([x,z,.12]);volumes.push([x-.13,x+.13,z-.13,z+.13,y,y+2.6]);
    for(let i=0;i<3;i++){
      plank(x,y+2.02+i*.11,z,.28+i*.17,.10,.26,'#825f42');
      plank(x,y+2.06+i*.11,z,.25,.09,.3+i*.16,'#a08155');
    }
    for(let v of [-1,1])beam([x,y+1.87,z],[x+.47*v,y+2.32,z],.055,frame,.065,box,wood);
  }
  for(let dz of [-2.12,2.12]){
    plank(px,y-.18,cz+dz,5.22,.23,.16,ink);plank(px,y+2.36,cz+dz,5.17,.23,.17,frame);
    plank(px,y+2.34,cz+dz+.012,5.2,.048,.18,'#ba975e');
  }
  for(let dx of [-2.3,2.3]){
    plank(px+dx,y-.19,cz,.18,.25,4.94,ink);plank(px+dx,y+2.36,cz,.17,.23,4.94,frame);
    for(let e of [-1,1])beam([px+dx,.04,cz+e*1.7],[px+dx,y-.23,cz+e*.38],.091,frame,.1,box,wood);
  }
  const roof=carving();
  roofwork(roof,3.12,2.95,1.37,{ridge:1.03,near:true});
  // The roof load lands on two transverse bents, above the original headroom.
  for(const x of [-1.64,1.64]){
    roof.box('#876648',x,-.042,0,.15,.15,4.49);
    for(const k of [-1,1])roof.beam([x,.036,k*1.97],[x,.60,k*.69],.092,'#82664a',.12,true);
  }
  roof.box('#8e7054',0,.59,0,3.5,.15,.18);
  roof.finish(world,'waterside-hall-roof',px,y+2.45,cz);
  volumes.push([px-3.02,px+3.02,cz-2.88,cz+2.88,y+2.39,y+3.9]);
}
export function structures(){bridge();pavilion();}
