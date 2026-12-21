import {T,world,box,stick,wood,stamp,beam,flush,geometry,texture,walkingSurfaces,pigments} from '../first-scroll/palette.js';
import {carving,roofwork,joinery,riverboat,isletBank} from '../environment/dwellings.js';
import {springworks} from '../environment/waterworks.js';
import {ground,clamp} from '../first-scroll/ground.js';
import {riverFolk} from '../characters/river-folk.js';
export const anchors={isle:[-28.1,0,-Math.PI/2],dock:[-6.35,-10.5,0],court:[-.7,-18.95,-Math.PI/2],falls:[4.35,-19.1,-Math.PI/2],west:[9.1,-19.1,-Math.PI/2]};
export const spots={hut:[-28,0],ferry:[-25.95,0],pin:[-6.3,-12.7],shen:[.20,-19.05],yard:[-.45,-19.05],puzzle:[5.45,-19.05],exit:[11.9,-19.05]};
const high=z=>1.77+2.37*clamp((-z-13)/6,0,1);
export function springRoad(s){
  function floor(x,z){
    if(Math.hypot((x+28.6)/3.4,z/2.45)<=1||x>=-26.9&&x< -24.95&&Math.abs(z)<.81)return {kind:'isle',y:1.05};
    if(x>=-8.7&&x<=-3.9&&z>=-21.6&&z<=-9.05)return {kind:'dock',y:high(z)};
    if(z>=-21.6&&z<=-17.8&&x>=-8.7&&x<=7.55)return {kind:'court',y:high(z)};
    if(s.seal&&x>=7.51&&x<=13.12&&z>=-20.16&&z<=-18.38)return {kind:'west',y:4.14};
    return {kind:'outside',y:ground(x,z)};
  }
  function advance(p,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));function step(x,z){
      const f=floor(x,z);if(f.kind==='outside'||Math.abs(f.y-p.y)>.15)return false;
      for(const [a,b] of [[.17,0],[-.17,0],[0,.17],[0,-.17]])if(floor(x+a,z+b).kind==='outside')return false;
      p.x=x;p.z=z;p.y=f.y;return true;}
    for(let i=0;i<n;i++)if(!step(p.x+dx/n,p.z+dz/n)){if(dx)step(p.x+dx/n,p.z);if(dz)step(p.x,p.z+dz/n);}
  }return {floor,advance};
}
const oak='#896446',light='#b29870';
const plank=(x,y,z,a,b,d,c=oak)=>stamp(box,x,y,z,a,b,d,c,0,0,0,wood);
const pole=(a,b,r=.075,c=oak)=>beam(a,b,r,c,r,stick,wood);
function obj(g,geo,c,x,y,z,a,b,d){const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
function terrace(x0,x1,z0,z1){
  const pos=[],idx=[],cols=[],N=Math.ceil((z1-z0)/.24),c=new T.Color();
  for(let j=0;j<=N;j++){const z=z0+(z1-z0)*j/N,h=high(z);
    for(const [x,k] of [[x0,'#b7ad87'],[x1,'#c2b691']]){
      pos.push(x,h,z);c.set(k);cols.push(c.r,c.g,c.b);}
    if(j){const k=2*j;idx.push(k-2,k,k-1,k-1,k,k+1);}
  }const mat=pigments();mat.side=T.DoubleSide;const m=new T.Mesh(geometry(pos,idx,cols),mat);m.receiveShadow=true;world.add(m);walkingSurfaces.push(m);
}
function terraceFootings(){
  const s=carving(),rim=[[-8.7,-9.05],[-3.9,-9.05],[-3.9,-17.8],[7.55,-17.8],[7.55,-21.6],[-8.7,-21.6]];
  const stones=['#988f78','#aaa083','#969880','#a39b83','#8f907c'];
  const normal=i=>{const a=rim[i],b=rim[(i+1)%rim.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(a[1]-b[1])/l,(b[0]-a[0])/l];};
  const tuft=(x,y,z)=>{for(const [a,h,b] of [[-.09,.14,.01],[.05,.19,-.04],[.13,.10,.04]])
    s.face([x-.024,y,z],[x+.028,y,z+.009],[x+a,y+h,z+b],null,'#7b805a');};
  for(const [i,a] of rim.entries()){
    const b=rim[(i+1)%6],n=normal(i),before=normal((i+5)%6),after=normal((i+1)%6);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/len,tz=(b[1]-a[1])/len;
    // The two corner profiles are shared by neighbouring runs. Batter the
    // dock face inward only behind the decking, clear of the ferry's bow.
    function section(d){
      const x=a[0]+tx*d,z=a[1]+tz*d,y=high(z),nx=n[0]+before[0]*Math.max(0,1-d)+after[0]*Math.max(0,1-len+d),
        nz=n[1]+before[1]*Math.max(0,1-d)+after[1]*Math.max(0,1-len+d);
      const notch=i===0?Math.min(1,d,len-d):0,roll=Math.sin(x*2.31+z*.7)*.10+Math.cos(z*1.81-x*.9)*.055;
      const shoulder=.30+roll-notch*.56,foot=.82+roll*2-notch*1.16;
      const base=Math.min(y-.31,ground(x+nx*foot,z+nz*foot)-.28),h=Math.min(.26,(y-base)*.28);
      return [[x,y,z],[x+nx*shoulder,y-h,z+nz*shoulder],[x+nx*foot,base,z+nz*foot]];
    }
    const N=Math.ceil(len/.36);
    for(let j=0;j<N;j++){
      const l=section(len*j/N),r=section(len*(j+1)/N);
      s.face(l[0],r[0],r[1],l[1],'#aaa181');s.face(l[1],r[1],r[2],l[2],'#898875');
    }
    // Offset courses of split fieldstone sit in the earth, with occasional
    // open joints. Keep stones and grass beneath the unchanged walking lip.
    for(let row=0;row<3;row++){
      let d=.10+row*.17,j=0;
      while(d<len-.24){
        const w=Math.min(len-.08-d,.54+.34*(1+Math.sin(j*2.73+i*.67+row*3.9)));
        const mid=d+w*.5,[,lip,toe]=section(mid),h=.19+.035*Math.cos(mid*3+i),cy=lip[1]-.14-row*.31;
        const t=clamp((lip[1]-cy)/(lip[1]-toe[1]),0,1);
        const x=lip[0]+(toe[0]-lip[0])*t,z=lip[2]+(toe[2]-lip[2])*t;
        if(cy+h>ground(x,z)&&!(i===0&&mid>1&&mid<len-1)&&w>.26){
          s.rock(stones[(j+i+row*3)%5],x,cy,z,w*.54,h,.16,[0,-Math.atan2(tz,tx),.065*Math.sin(j+row)]);
          if(row===0&&(i===1||i===2)&&j%6===2)tuft(x+n[0]*.08,cy+h*.70,z+n[1]*.08);
        }
        d+=w+.025;j++;
      }
    }
  }
  const wall=s.finish(world,'rubble-terrace-footings');wall.material=pigments(true);wall.material.side=T.DoubleSide;
}
function dockFrame(){
  const cap=1.695;
  for(const z of [-9.015,-10.47,-11.98]){
    plank(-6.35,cap-.095,z,3.43,.19,.19,'#785d45');
    for(const x of [-7.82,-4.88]){
      const bottom=Math.min(cap-.46,ground(x,z)-.34);
      pole([x,bottom,z],[x,cap-.13,z],.108,'#745d45');
    }
  }
  for(const x of [-7.69,-5.01])plank(x,cap-.21,-10.56,.15,.19,3.18,'#80674c');
}
function cottage(x,y,z,size,kind){
  const s=carving(),hall=kind==='hall',width=hall?1.50:1.39,depth=1.22;
  const base=Math.min(-.26,(ground(x,z)-y)/size-.18);
  s.box('#95917f',0,base*.5,0,2*width+.14,-base,2*depth+.14);
  s.box(hall?'#c6c0ac':'#b8b5a0',0,1.13,0,width*2,2.26,depth*2);
  for(const k of [-1,1]){
    for(const a of [-.97,0,.97])s.box(oak,a*width,1.12,k*depth,.10,2.28,.115);
    for(const h of [.18,1.98])s.box('#826751',0,h,k*(depth+.023),2*width+.10,.12,.10);
    s.box('#786751',k*width,1.98,0,.12,.15,2*depth+.11);
    s.box('#8b775b',k*(width+.011),1.23,.13,.08,.83,.92);
    s.box('#c6bda6',k*(width+.065),1.23,.13,.055,.62,.72);
    s.box(oak,k*(width+.10),1.23,.13,.035,.64,.059);
  }
  const entry=hall?-.59:.54;
  s.box('#5e5548',entry,.91,depth+.016,.79,1.70,.087);
  s.box('#917154',entry-.18,.91,depth+.074,.35,1.68,.059);
  const win=hall?.72:-.63;
  s.box('#79634d',win,1.28,depth+.050,.94,.89,.095);
  s.box('#c6bca0',win,1.28,depth+.109,.76,.71,.05);
  for(const a of [-.16,.16])s.box(oak,win+a,1.28,depth+.142,.045,.74,.031);
  s.box(oak,win,1.41,depth+.145,.77,.046,.035);
  if(hall){
    s.box('#827e6e',.17,3.03,-.19,.41,1.28,.38);
    s.box('#5e635b',.17,3.68,-.19,.50,.105,.47);
    s.box('#b9b09a',0,2.40,0,2*width,.32,2*depth);
    for(const z of [-depth,depth])s.box('#765e4a',0,2.47,z,2*width+.14,.115,.13);
  }
  roofwork(s,width+.40,depth+.39,hall?.97:.76,{y:hall?2.57:2.26,ridge:hall?.98:.68,near:hall});
  s.finish(world,kind,x,y,z).scale.setScalar(size);
}
function court(){
  cottage(-8.53,2.17,-13.77,.70,'dock-house');cottage(-1,4.14,-22.82,1.04,'hall');cottage(2.65,4.14,-23.2,.82,'study');
  const s=carving();
  for(const x of [-2.77,2.78]){
    s.box('#9d9989',x,.10,0,.29,.21,.28);
    s.beam([x,.19,0],[x,2.23,0],.103,'#816045');joinery(s,x,2.18,0,.52);
    s.beam([x,1.83,0],[x-Math.sign(x)*.46,2.32,0],.09,oak,.104,true);
  }
  s.box('#83664d',0,2.28,0,5.91,.21,.16);
  roofwork(s,3.17,.84,.38,{y:2.34,ridge:2.42});
  // A tea-drying shelf in the west end bay, well away from Shen and the turn.
  s.box('#866c50',-2.23,.71,-.44,.97,.105,.49);
  for(const x of [-2.60,-1.86])s.box(oak,x,.36,-.44,.094,.69,.36);
  const tray=new T.CylinderGeometry(1,.87,1,14);
  s.form(tray,'#b39868',-2.18,.80,-.43,.29,.076,.18);
  s.form(tray,'#767e58',-2.18,.844,-.43,.24,.017,.14);
  s.finish(world,'tea-court-gallery',-.95,4.14,-20.95);
}
function isleLanding(){
  const s=carving();
  walkingSurfaces.push(isletBank(world,pigments(),-28.6,3.48,2.55,1.05,2.8));
  for(const x of [-1.50,0])for(const z of [-.90,.90]){
    s.box('#969483',x,1.12,z,.25,.14,.25);
    s.beam([x,1.19,z],[x,3.37,z],.085,'#816249');joinery(s,x,3.32,z,.34);
  }
  for(const z of [-.9,.9])s.box(oak,-.75,3.35,z,2.11,.16,.14);
  for(const x of [-1.5,0])s.box(oak,x,3.35,0,.13,.15,2.28);
  // Leave the ferry-facing side entirely open. The far bay has a resting bench.
  s.box('#9c805e',-.75,1.52,-.85,1.49,.11,.30);
  for(const x of [-1.29,-.21])s.box(oak,x,1.27,-.85,.09,.42,.21);
  for(let j=0;j<11;j++)s.box(j%4?light:oak,1.47+j*.20,.987,0,.195,.132,1.63);
  for(const x of [2.63,3.52])for(const z of [-.67,.67]){
    s.beam([x,-.42,z],[x,1.08,z],.081,oak);s.beam([x,.78,z],[x,.85,z],.09,'#a48d68');
  }
  s.finish(world,'ferry-timber',-28.6,0,0);
  const cap=carving();roofwork(cap,1.76,1.45,.98,{ridge:.62,near:true,reed:true});
  cap.finish(world,'reed-rest',-29.35,3.39,0);
}
const ell=new T.SphereGeometry(1,20,12);
export function springWorld(){
  terrace(-8.7,-3.9,-21.6,-9.05);terrace(-3.9,7.55,-21.6,-17.8);
  terraceFootings();dockFrame();
  for(let j=0;j<19;j++){const z=-12.95-j*.31;plank(-6.3,high(z)+.023,z,1.8,.063,.27,j%3?'#bdad88':'#c8b899');}
  for(let j=0;j<13;j++)plank(-6.35,1.75,-9.1-j*.25,3.45,.11,.24,j%2?light:oak);
  isleLanding();court();
  riverFolk(world,'shen',.42,4.14,-20.47).rotation.y=.12;
  const pin=obj(world,box,'#a47d42',-6.31,1.95,-12.65,.45,.077,.105);
  const water=springworks(world,pigments(true)),deck=carving();
  for(let i=0;i<25;i++)deck.box(i%3?light:oak,7.53+i*.226,4.062,-19.27,.221,.156,1.81);
  for(const z of [-19.98,-18.56])deck.box('#756147',10.25,3.91,z,5.64,.18,.15);
  const span=deck.finish(world,'west-walk');
  for(let i=0;i<4;i++)pole([7.7+i*1.62,0,-20.05],[7.7+i*1.62,4.08,-20.05],.12);
  // Mist masks the submerged western planks before the spring runs clear.
  const vapor=new T.SpriteMaterial({color:'#e4e5d2',transparent:true,opacity:.38,depthWrite:false,map:texture(64,64,g=>{
    const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'white');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);})});
  const mist=Array.from({length:12},()=>{const m=new T.Sprite(vapor);world.add(m);return m;});
  const {g:boat,pole:restingPole}=riverboat(world);
  boat.userData.riverWakeHull=true;
  flush();return {setPassenger(aboard){restingPole.visible=!aboard;},
    boatAt(u,t){const bob=isReduced()?0:.018*Math.sin(t*3);boat.position.set(-23.30+16.95*u,.06+bob,-.12-8.27*u);return new T.Vector3(boat.position.x,boat.position.y+.276,boat.position.z);},
    update(s,t){if(isReduced())t=0;pin.visible=!s.pin;span.position.y=s.seal?0:-3.24;
      water(s.turns,s.pressure,t);
      mist.forEach((m,i)=>{const u=(t*.18+i/12)%1;
        if(i<6){m.visible=true;m.position.set(9.5+.65*i+.29*Math.sin(t+i),s.seal?2.45:3.53,-19.22+.41*Math.cos(i));m.scale.set(s.seal?1.7:3.8,s.seal?.52:1.2,1);}
        else{m.visible=s.seal;m.position.set(-.82+u*.86,8.02+u*2,-23.02);m.scale.setScalar(.32+.8*u);}});
    }};
}
import {isReduced} from '../shared/presentation.js';
