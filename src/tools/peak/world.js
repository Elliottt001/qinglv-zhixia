import {T,world,box,orb,stick,geometry,pigments,flush,texture,walkingSurfaces} from '../first-scroll/palette.js';
import {bayBackdrop} from '../first-scroll/landscape.js';
import {riverFolk} from '../characters/river-folk.js';
import {atelier,cliffPines,column as post,hall,hue,joint,tiledRoof} from '../environment/summit-workshop.js';
import {ledges,point} from './ascent.js';
const clamp=T.MathUtils.clamp,yard=z=>1+3.8*clamp((18-z)/16,0,1),top=point(6);
const down=x=>top.y-(top.y-2.35)*clamp((x-1.4)/9.25,0,1);
const arc=z=>2.35+.56*Math.sin(Math.PI*clamp((z+15)/10,0,1))**2;
export const anchors={path:[0,17.8,0],lamp:[0,12.7,0],court:[0,1.4,0],summit:[0,top.z,-Math.PI/2],gate:[11.5,-3.9,Math.PI]};
export const spots={lamp:[.45,12.4],monk:[-.48,5.35],temple:[-3.85,.85],peak:[3.9,-.25],start:[0,-2.7],gate:[11.5,-3.65]};
export function peakRoad(s){
  function floor(x,z){
    if(Math.abs(x)<=2.24&&z>=2&&z<=20){
      const y=yard(z);
      // The flagstones have a shallow raised tread over the collision plane.
      const soleY=y+.025*clamp((1.41-Math.abs(x))/.16,0,1)*clamp((z-2.97)/.16,0,1);
      return {kind:'path',y,soleY};
    }
    if(Math.abs(x)<=5.25&&z>=-3.95&&z<=3.1)return {kind:'court',y:yard(z)};
    if(Math.abs(z-top.z)<=1.2&&x>=-1.75&&x<=12.52)return {kind:x<1.4?'summit':'descent',y:down(x)};
    if(x>=10.48&&x<=12.55&&z>=top.z&&z<=-2.15)return {kind:'bridge',y:arc(z)};
    for(let n=1;n<=6;n++){for(const lane of ledges[n-1].lanes){
      const a=point(n,lane);if(Math.hypot((a.x-x)/.83,(a.z-z)/.88)<=1)return {kind:'ledge',y:a.y};
    }}
    return {kind:'ravine',y:-.4};
  }
  const allowed=(x,z)=>['path','court',...(s.rung?['summit','descent','bridge']:[])].includes(floor(x,z).kind);
  function advance(p,dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));function move(x,z){
    if(![[0,0],[.14,0],[-.14,0],[0,.14],[0,-.14]].every(([a,b])=>allowed(x+a,z+b)))return false;
    const y=floor(x,z).y;if(Math.abs(y-p.y)>.11)return false;p.x=x;p.z=z;p.y=y;return true;}
    for(let i=0;i<n;i++)if(!move(p.x+dx/n,p.z+dz/n)){move(p.x+dx/n,p.z);move(p.x,p.z+dz/n);}
  }
  return {floor,advance,ground:(x,z)=>floor(x,z).y,volumes:[]};
}
const sand='#ad9d7b',ink='#524e42',bronze='#897241';
function part(g,geo,c,x,y,z,a=1,b=1,d=1){
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(a,b,d);
  g.add(m);m.castShadow=m.receiveShadow=true;return m;
}
function group(x,y,z){const g=new T.Group();g.position.set(x,y,z);world.add(g);return g;}
function stoneRibbon(x0,x1,z0,z1,height,depth=1.0){
  const pos=[],idx=[],colors=[];
  for(let j=0;j<=30;j++){const z=z0+(z1-z0)*j/30;
    for(const [x,offset,c] of [[x0-.52,-depth-.48,'#697c72'],[x0,-.18,'#a49c74'],[x0,0,'#b9b190'],[x1,0,'#b4ae90'],[x1,-.18,'#a09372'],[x1+.55,-depth-.48,'#77816d']]){
      pos.push(x,height(x,z)+offset,z);const col=new T.Color(c);colors.push(col.r,col.g,col.b);}
    if(j)for(let i=0;i<5;i++){const k=(j-1)*6+i;idx.push(k,k+6,k+1,k+1,k+6,k+7);}
  }
  for(const j of [0,30]){const k=j*6;for(let i=1;i<5;i++)idx.push(k,k+i,k+i+1);}
  const mat=pigments();mat.side=T.DoubleSide;const m=new T.Mesh(geometry(pos,idx,colors),mat);world.add(m);walkingSurfaces.push(m);m.receiveShadow=true;
}
function crag(x,z,rx,rz,h,base=-.6,crown=.055){
  const pos=[],idx=[],cs=[],N=22,L=17,mat=pigments(true);
  for(let k=0;k<=L;k++)for(let j=0;j<N;j++){const f=k/L,a=j/N*2*Math.PI,fold=Math.sin(a*7+z)*.091+.07*Math.sin(a*11+f*6);
    // Widen only the last ring on needle-like summits, not the whole crag.
    const lip=k===L?Math.max(crown,.12):crown;
    const r=(lip+(1.055-crown)*Math.pow(1-f,.63))*(1+fold+.08*Math.sin(f*13+a*3));pos.push(x+Math.cos(a)*rx*r+f*rx*.22,base+h*f,z+Math.sin(a)*rz*r);
    const c=new T.Color('#ad9877').lerp(new T.Color('#559083'),clamp(f*2.4,0,1)).lerp(new T.Color('#365e80'),clamp((f-.48)*2,0,1));
    c.multiplyScalar(1+fold+Math.sin(a*6+f)*.115);cs.push(c.r,c.g,c.b);
    if(k<L){const u=k*N+j,v=k*N+(j+1)%N;idx.push(u,u+N,v,v,u+N,v+N);}
  }for(let i=1;i<N-1;i++)idx.push(N*L,N*L+i,N*L+i+1);
  mat.side=T.DoubleSide;const m=new T.Mesh(geometry(pos,idx,cs),mat);m.receiveShadow=true;world.add(m);
}
function lantern(x,y,z){
  const g=group(x,y,z);part(g,box,ink,0,.12,0,.51,.24,.5);part(g,stick,sand,0,.48,0,.13,.63,.13);
  part(g,box,'#615b49',0,.82,0,.46,.13,.46);const flame=part(g,box,'#e4b662',0,1.02,0,.34,.32,.34);
  for(const a of [-.18,.18])for(const b of [-.18,.18])part(g,box,ink,a,1.02,b,.045,.38,.045);
  part(g,new T.ConeGeometry(.42,.28,4),ink,0,1.31,0).rotation.y=Math.PI/4;return {g,flame};
}
function approach(){
  const b=atelier('Temple causeway and worn flags');
  // Split only a few stones; keep the walking plane and the line of ascent.
  for(let i=0,z=2.98;z<19.93;i++){
    const end=Math.min(19.96,z+[.57,.79,.64,.91,.71][i%5]),cut=i%4===1?.36:1.37;
    const edge=[-1.26+.10*Math.sin(i*2.7),cut,1.42+.12*Math.sin(i*1.6)];
    for(let j=0;j<2;j++){
      const l=edge[j]+.014,r=edge[j+1]-.013;if(r-l<.15)continue;
      const slab=(x,s)=>[x,yard(s)+.025,s];
      b.face([slab(l,z+.012),slab(l+.03,end-.014),slab(r-.03,end-.02),slab(r,z+.015)],
        ['#a99f85','#b5ab90','#b6af97','#9da18c'][(i+2*j)%4]);
    }
    z=end;
  }
  for(const [side,a,d] of [[-1,14.6,2.8],[1,7.5,2.3],[-1,3.35,1.34]]){
    const x=side*2.18;
    for(const z of [a,a+d])b.block(x,yard(z)+.27,z,.22,.62,.25,hue.foot);
    b.line([[x,yard(a)+.48,a],[x,yard(a+d/2)+.31,a+d/2],[x,yard(a+d)+.48,a+d]],.025,hue.cord);
  }
  b.finish();
}
function monastery(y){
  // The enclosed hall is outside the court. The CL-10 spot lies in an open gallery.
  const b=atelier('Cliff plinth and temple cloister',-4.67,y,-.12);
  b.block(-1.65,-2.58,0,3.62,5.16,3.70,'#7b8578');
  b.block(-1.63,-.18,0,3.72,.33,3.81,hue.stone);
  for(const x of [-1.10,1.10])for(const z of [-1.26,1.26])post(b,x,z,2.30);
  for(const z of [-1.26,1.26])b.block(0,2.20,z,2.67,.20,.17,hue.beam);
  for(const x of [-1.10,1.10])b.block(x,2.26,0,.19,.18,2.98,hue.end);
  tiledRoof(b,1.49,1.56,.66,2.34);b.finish();
  hall('Main hall above west cliff',-6.94,y+.05,-.34,1.98,1.91,2.86,'temple');
  const view=atelier('Stone sill at waterfall outlook',4.97,y,-.25);
  for(const z of [-1.0,1.32])view.block(.18,.31,z,.24,.67,.25,hue.foot);
  view.block(.18,.38,.16,.15,.14,2.38,hue.stone);view.finish();
}
function platform(g,n,lane){
  const b=atelier('Stratified ledge',0,0,0,g),rim=[];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5+.16*lane,r=1+.045*Math.sin(i*3+n);
    rim.push([.85*r*Math.cos(a),.83*r*Math.sin(a)]);
  }
  for(let i=0;i<10;i++){
    const at=(j,k,h)=>[rim[j%10][0]*k,h,rim[j%10][1]*k];
    b.face([at(i,.69,-.76),at(i+1,.69,-.76),at(i+1,1,-.18),at(i,1,-.18)],i%3?hue.foot:'#758a80');
    b.face([at(i,1,-.18),at(i+1,1,-.18),at(i+1,.96,-.068),at(i,.96,-.068)],i%4?hue.stone:hue.moss);
  }
  b.finish();
}
function bellHouse(){
  const b=atelier('Summit belfry',0,top.y,top.z);
  for(const x of [-1.52,1.52])for(const z of [-1.03,1.03]){
    post(b,x,z,3.32);
    b.rod([x,2.67,z],[x-Math.sign(x)*.43,3.13,z],.068,hue.timber,true);
  }
  for(const z of [-1.03,1.03])b.block(0,3.16,z,3.52,.24,.21,hue.beam);
  for(const x of [-1.52,1.52])b.block(x,3.20,0,.19,.20,2.60,hue.end);
  tiledRoof(b,2.04,1.56,.99,3.32);b.finish();
  const bell=joint(world,-.16,top.y+3.07,top.z-.96,'Hanging bronze bell');
  const shell=[[.085,-.16],[.22,-.21],[.35,-.29],[.43,-.47],[.48,-.90],[.53,-1.10],[.61,-1.24],[.59,-1.30],[.51,-1.26],[.43,-1.05],[.38,-.58],[.25,-.31]];
  part(bell,new T.LatheGeometry(shell.map(([r,y])=>new T.Vector2(r,y)),40),bronze,0,0,0);
  const fittings=atelier('Cast bands and crown',0,0,0,bell);
  fittings.line([[-.12,-.22,0],[-.14,-.09,0],[-.07,.02,0],[.07,.02,0],[.14,-.09,0],[.12,-.22,0]],.044,hue.bronze);
  for(const [y,r] of [[-.39,.405],[-.79,.479],[-1.13,.554]]){
    fittings.line(Array.from({length:33},(_,i)=>[r*Math.cos(i*Math.PI/16),y,r*Math.sin(i*Math.PI/16)]),.015,'#ab965c');
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.34;
    for(const off of [-.14,.14]){
      const x=Math.cos(a+off),z=Math.sin(a+off);
      fittings.rod([x*.447,-.59,z*.447],[x*.487,-.59,z*.487],.035,'#a48a55');
    }
  }
  fittings.finish();
  const striker=atelier('Slung timber striker',.92,top.y+3.06,top.z-.96);
  for(const x of [-.29,.29]){
    striker.line([[x,0,0],[x-.05,-.83,.087],[x,-.94,0],[x+.05,-.83,-.087],[x,0,0]],.018,hue.cord);
  }
  striker.rod([-.53,-.85,0],[.53,-.85,0],.11,hue.timber);striker.finish();
  return {bell,mallet:striker.g};
}
function postHouse(){
  const x=11.52,y=2.35,z=-3.15,travel=2.60,axle=5.19,tie=2.29;
  const gate=atelier('Inn gate tower',x,y,z);
  for(const u of [-1.10,1.10])for(const v of [-.44,.57])post(gate,u,v,5.45,0,.92);
  // A U-shaped chase at each jamb guides the board edges into the upper storey.
  for(const side of [-1,1]){
    gate.block(side*1.10,2.52,0,.16,5.04,.32,hue.beam);
    for(const v of [-.13,.13])gate.block(side*1.03,2.52,v,.18,5.04,.06,hue.timber);
    gate.block(side*1.08,axle,0,.23,.28,.53,hue.end);
  }
  for(const v of [-.44,.57]){
    gate.block(0,2.59,v,2.65,.20,.21,hue.beam);
    gate.block(0,3.90,v,2.19,2.52,.10,hue.wall);
    gate.block(0,5.16,v,2.48,.16,.18,hue.timber);
    gate.block(0,3.91,v,.12,2.47,.15,hue.beam);
  }
  gate.rod([-1.18,axle,0],[1.18,axle,0],.11,hue.beam);
  gate.block(0,2.53,-.56,.68,.26,.08,'#53645d');
  tiledRoof(gate,1.66,1.05,.73,5.45);gate.finish();
  const quay=atelier('Riverside inn trestle',14.38,y,-3.62);
  for(const u of [-1.39,1.39])for(const v of [-1.25,1.25]){
    quay.block(u,-1.47,v,.32,3.03,.32,'#6b6853');
    quay.rod([u,-1.32,v],[u*.38,-.22,v],.076,hue.beam,true);
  }
  quay.block(0,-.15,0,3.58,.28,3.06,hue.beam);quay.finish();
  hall('Waterside postal lodge',14.40,y,-3.79,1.87,1.45,2.08,'store');
  const panel=atelier('Vertical water gate shutter',x,y,z);
  for(let j=0;j<8;j++)panel.block(-.89+j*.252,1.19,0,.244,2.38,.16,j%2?hue.timber:'#8b7153');
  for(const h of [.28,1.06,tie])panel.block(0,h,-.095,1.84,.14,.085,hue.beam);
  const shutter=panel.finish(),lines=atelier('Water gate lifting cords',x,y+axle,z);
  for(const u of [-.66,.66])lines.rod([u,-1,-.11],[u,0,-.11],.022,hue.cord);
  const cords=lines.finish();
  return opening=>{
    const lift=travel*opening;
    shutter.position.y=y+lift;
    cords.scale.y=axle-tie-lift;
  };
}
export function peakWorld(){
  const rocks=[[-9,-28,6,5,19],[-3,-36,9,7,30],[4,-40,8,5,26],[14,-26,5,4,15],[-15,-12,4,5,9],[7,10,2.1,2,4.5],[-5.7,8,2.6,2.6,4.5]];
  const time=bayBackdrop((x,z)=>1-T.MathUtils.smoothstep(Math.min(
    Math.hypot(Math.max(0,Math.abs(x)-(z<3.1?5.25:2.24)),Math.max(-3.95-z,z-20,0)),
    ...rocks.map(([cx,cz,a,b])=>(Math.hypot((x-cx)/a,(z-cz)/b)-1)*Math.min(a,b))),0,3));
  world.fog=new T.FogExp2('#d1d4c7',.018);
  for(const k of rocks)crag(...k);
  for(const [x,z,w,d,h] of [[-11,-15,3.5,3.2,8.6],[9.3,-24,3.1,2.9,5.6],[-3.45,15,1.75,2.1,1.93],[3.3,13,1.5,2,2.26]])crag(x-w*.22,z,w,d,h);
  // The climbing route is a broken ridge, not unsupported floating discs.
  for(let n=1;n<=6;n++){const p=point(n),w=2.5+.16*n;
    crag(-w*.22,p.z,w,2.2,p.y+.11,-.6,.30);
    for(const lane of ledges[n-1].lanes){if(!lane)continue;const a=point(n,lane);crag(a.x-.25,a.z+.02,1.24,1.1,a.y+.14,-.6,.47);}
  }
  for(let j=0;j<4;j++){const x=1.6+j*2.7,w=2.7-j*.21;crag(x-w*.22,top.z,w,2,down(x)+.03);}
  stoneRibbon(-2.24,2.24,2.95,20,(_,z)=>yard(z),2);stoneRibbon(-5.25,5.25,-3.95,3.1,(_,z)=>yard(z),5);
  approach();
  const pine=cliffPines();
  for(const [x,y,z,k] of [[-3.45,1.3,15,1.25],[3.3,1.64,13,.88],[-4.9,4.75,-2.4,1.06],[4.88,4.61,2.12,.82],[-11,8,-15,1.24],[9.3,5,-24,1.26]])pine(x,y,z,k);
  monastery(yard(.65));
  const lamp=lantern(.91,yard(12.35),12.35);
  riverFolk(world,'jing',-1.22,yard(5.32),5.32);
  const stairs=[];for(let n=1;n<=6;n++)for(const lane of ledges[n-1].lanes){
    const p=point(n,lane),g=group(p.x,p.y,p.z);
    platform(g,n,lane);
    const face=part(g,new T.CylinderGeometry(.84,.86,.10,9),'#a9ad96',0,-.05,0,1,1,.95);walkingSurfaces.push(face);
    const ring=new T.Group();g.add(ring);for(const radius of [.64,.76]){
      const band=part(ring,new T.TorusGeometry(radius,.022,7,45),'#e4c47a',0,.027,0);band.rotation.x=-Math.PI/2;}
    const mark=part(g,box,'#e8d9b8',0,.031,0,.34,.033,.34);mark.rotation.y=Math.PI/4;
    stairs.push({n,lane,face,ring,mark});
  }
  const lamp3=lantern(-.59,point(3).y,point(3).z-.2);
  stoneRibbon(-1.75,1.4,top.z-1.2,top.z+1.2,()=>top.y,.7);
  stoneRibbon(1.4,10.65,top.z-1.2,top.z+1.2,x=>down(x),1.15);
  stoneRibbon(10.65,12.52,top.z-1.2,top.z+1.2,x=>down(x),1.15);
  const descent=atelier('Worn downhill paving');
  for(let i=0;i<24;i++){
    const a=1.4+i*9.25/24+.008,b=a+9.25/24-.018,w=.86+.063*Math.cos(i*2);
    descent.face([[a,down(a)+.022,top.z-w],[a,down(a)+.022,top.z+w],[b,down(b)+.022,top.z+w],[b,down(b)+.022,top.z-w]],
      ['#a3a18a','#b0a98e','#b4ac92'][i%3]);
  }
  descent.finish();
  // A stone arch springs across the torrent to the inn's shuttered water gate.
  const pos=[],idx=[];for(let j=0;j<=32;j++){const z=-15.4+13.25*j/32,h=arc(z),under=-.3+2.53*Math.sqrt(Math.max(0,1-((z+10)/4.35)**2));
    for(const [x,y] of [[10.48,under],[10.48,h],[12.55,h],[12.55,under]])pos.push(x,y,z);
    if(j)for(let i=0;i<4;i++){const a=(j-1)*4+i,b=(j-1)*4+(i+1)%4;idx.push(a,a+4,b,b,a+4,b+4);}
  }
  walkingSurfaces.push(part(world,geometry(pos,idx),sand,0,0,0));
  const masonry=atelier('Torrent bridge arch ring and coping');
  for(const x of [10.465,12.565]){
    for(let j=0;j<17;j++){
      const a=j*Math.PI/17+.004,b=(j+1)*Math.PI/17-.004;
      const key=(t,d)=>[x,-.3+(2.53+d)*Math.sin(t),-10+(4.35+d)*Math.cos(t)];
      masonry.face([key(a,0),key(a,.31),key(b,.31),key(b,0)],j%3?hue.stone:'#aba48b');
    }
    const joints=[-15.35,-13.0,-10.04,-7.4,-4.48,-2.34];
    joints.forEach((z,i)=>{
      masonry.block(x,arc(z)+.28,z,.17,.62,.20,hue.foot);
      if(i) masonry.rod([x,arc(joints[i-1])+.49,joints[i-1]],[x,arc(z)+.49,z],.06,hue.stone,true);
    });
  }
  masonry.finish();
  const {bell,mallet}=bellHouse(),setGate=postHouse();
  const vapor=texture(96,96,g=>{const q=g.createRadialGradient(48,48,1,48,48,47);q.addColorStop(0,'#fffdf2');q.addColorStop(.5,'#edeedab0');q.addColorStop(1,'#fffdf200');g.fillStyle=q;g.fillRect(0,0,96,96);});
  const veils=[];for(let i=0;i<23;i++){const m=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,opacity:.54,depthWrite:false}));world.add(m);veils.push(m);}
  // Pale threads on the flank drop into a deep cleft below the viewing ledge.
  crag(7.35,-6.3,2.25,1.7,9.65);
  const water=[];for(let i=0;i<12;i++){const x=6.75+i*.09,g=group(x,0,-5.27);
    const curve=new T.CatmullRomCurve3([[0,7.75,-.63],[.02,6.82,.17],[-.12,4.09,.54],[-.26,.05,.94]].map(a=>new T.Vector3(...a)));
    const m=part(g,new T.TubeGeometry(curve,18,.042,5,false),'#dae4d9',0,0,0);m.material.transparent=true;water.push(m);}
  flush();
  let clearAt=null,wasRung=null;
  return {time,update(s,run,t,clearBellWater=false){
    const reduced=isReduced();
    const r=run?.r,beat=run?.beat(),next=r?.level+1,clock=reduced?0:t;
    lamp.g.visible=!s.lamp;lamp3.flame.material.emissive.set(s.stone?'#ceb465':'#191e19');lamp3.flame.material.emissiveIntensity=s.stone?.78:.1;
    for(const m of stairs){const current=m.n===next&&r.status==='steps',correct=m.lane===ledges[m.n-1].solid;
      const solid=current&&correct&&beat==='open';m.face.material.color.set(solid?'#d8dfb9':current&&beat==='closed'?'#738984':'#a4ab96');
      m.ring.visible=!!solid;m.mark.visible=!!(current&&correct&&beat!=='closed');if(m.ring.visible)m.ring.scale.setScalar(.97+.04*Math.cos(clock*5));}
    veils.forEach((m,i)=>{if(i<18){const n=1+Math.floor(i/3),p=point(n),q=(i%3)-1;
      m.position.set(q*2.25+Math.sin(clock*.30+i)*.37,p.y+.29+.15*(i%2),p.z+.31);m.scale.set(4.0,1.75,1);
      m.material.opacity=s.rung?.035:next===n?(beat==='open'?.035:beat==='gather'?.26:.60):.33;
    }else{m.position.set(-5+(i-18)*3.2+Math.sin(clock*.15+i)*1.12,10.8+.62*(i%3),-20+i%2);m.scale.set(9.6,4.3,1);m.material.opacity=s.rung?.064:.57;}});
    if(s.rung&&wasRung===false)clearAt=t;wasRung=s.rung;
    if(clearBellWater)veils.forEach((m,i)=>{if(i>=15)m.material.opacity*=.09;});
    const elapsed=clearAt===null||reduced?9:Math.max(0,t-clearAt),opening=s.rung?Math.min(1,elapsed/1.35):0;
    world.fog.density=.018-opening*.0085;setGate(opening);
    bell.rotation.z=s.rung&&!reduced&&elapsed<4?.085*Math.sin(elapsed*7)*Math.exp(-elapsed*1.5):0;
    mallet.rotation.z=s.rung&&!reduced&&elapsed<.5?-.15*Math.sin(elapsed/.5*Math.PI):0;
    water.forEach((m,i)=>m.material.opacity=.35+.12*Math.sin(clock*4+i));
  }};
}
import {isReduced} from '../shared/presentation.js';
