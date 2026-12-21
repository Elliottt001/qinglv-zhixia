import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {sheet} from '../environment/wharf-forms.js';
import {femur,ribs,skull} from './ridge-ossuary.js';

const V=(...v)=>new T.Vector3(...v),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const timber='#857058',end='#a18b6b',deep='#655745',wall='#b4a98d',breaks='#95876e',tile='#556664';
function wornWall(g,points,depth,dir){
  // A genuinely extruded jagged profile: the reveals have their own faces.
  const shape=new T.Shape(points.map(([u,y])=>new T.Vector2(u,y)));
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
  const paint=new T.MeshLambertMaterial({color:wall}),edge=new T.MeshLambertMaterial({color:breaks});
  const m=new T.Mesh(geo,[paint,edge]);m.rotation.y=dir[3]||0;m.position.set(...dir.slice(0,3));
  m.castShadow=m.receiveShadow=true;g.add(m);
}
function spar(a,from,to,w,h,color){
  const axis=V(...to).sub(V(...from)).normalize();
  const side=axis.clone().cross(Math.abs(axis.y)>.9?V(0,0,1):V(0,1,0)).normalize().multiplyScalar(w/2);
  const up=axis.clone().cross(side).normalize().multiplyScalar(h/2);
  const corners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>V(...p).addScaledVector(side,u).addScaledVector(up,v).toArray());
  const f=corners(from),t=corners(to);a.face(f,end);a.face(t,end);
  for(let j=0;j<4;j++)a.face([f[j],t[j],t[(j+1)%4],f[(j+1)%4]],color,.93+.035*j);
}
function web(a,hub,rim,rings,size,seed){
  const color='#afa998',old='#918d80';
  const strands=rim.map((p,i)=>Array.from({length:rings+1},(_,j)=>{
    const f=j/rings,q=mix(hub,p,f);q[1]-=.045*size*Math.sin(Math.PI*f)*(1+.55*Math.sin(seed+i));q[2]+=.021*size*Math.sin(Math.PI*f);return q;
  }));
  for(let i=0;i<strands.length;i++)a.path(strands[i],size*(i%3?.0053:.008),i%2?color:old,4);
  for(let j=1;j<=rings;j++)for(let i=1;i<rim.length;i++){
    if((i+3*j+seed)%9===0||i===2&&j>=rings-1)continue;
    const p=strands[i-1][j],q=strands[i][j],mid=mix(p,q,.55);mid[1]-=.018*size*(1+j/rings);
    a.path([p,mid,q],size*.0048, i%3?color:old,4);
  }
}
function seated(parent){
  // One articulated pose; the horizontal spine of the mountain rib-vault
  // becomes a human sternum-to-pelvis axis here.
  const body=new T.Group();body.name='Resting against a broken wall';body.position.set(-.04,.60,.22);
  body.rotation.y=-.57;parent.add(body);
  const parts=[],long=femur(),rib=ribs(),head=skull();
  function add(g){parts.push(g.index?g.toNonIndexed():g);}
  const link=(a,b,r)=>{
    const delta=V(...b).sub(V(...a)),l=delta.length(),rot=new T.Quaternion().setFromUnitVectors(V(1,0,0),delta.normalize());
    add(long.clone().scale(l/3.1,r,r).applyQuaternion(rot).translate(...mix(a,b,.5)));
  };
  add(head.scale(.195,.205,.19).rotateZ(-.17).rotateX(.20).translate(-.045,.922,-.112));
  add(rib.scale(.168,.185,.218).rotateZ(Math.PI/2-.075).rotateX(-.17).translate(.008,.57,-.052));
  for(let i=0;i<9;i++){
    const f=i/8;
    add(new T.IcosahedronGeometry(1,0).scale(.050,.038,.046).translate(.023*f,.20+.61*f,-.10-.10*f));
  }
  const curve=pts=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),11,.030,6,false);
  for(const k of [-1,1]){
    add(curve([[0,.245,-.07],[k*.12,.30,-.076],[k*.162,.247,-.02],[k*.125,.162,.065],[k*.04,.16,.064]]));
    const hip=[k*.113,.20,.016],knee=[k*(k<0?.235:.18),k<0?.18:.31,k<0?.37:.41],ankle=[k*(k<0?.39:.22),.044,k<0?.62:.74];
    link(hip,knee,.19);link(knee,ankle,.155);link(ankle,[ankle[0]+k*.083,.024,ankle[2]+.105],.11);
    const shoulder=[k*.17,.713,-.08],elbow=[k*(k<0?.31:.26),k<0?.378:.395,k<0?.06:-.006],
      hand=k<0?[-.23,.185,.31]:[.293,.044,.15];
    link([0,.744,-.094],shoulder,.14);link(shoulder,elbow,.145);link(elbow,hand,.126);
    link(hand,[hand[0]+k*.026,hand[1]-.014,hand[2]+.08],.095);
  }
  parts.forEach(g=>g.deleteAttribute('uv'));
  const m=new T.Mesh(mergeVertices(mergeGeometries(parts)),new T.MeshLambertMaterial({color:'#d2c8ab'}));
  m.name='Jaw, ribs, spine, hips and folded limbs';m.castShadow=m.receiveShadow=true;body.add(m);
}
export function ruinedStall(hy){
  const g=new T.Group();g.name='East stall reverse';g.position.set(3.45,hy,17.1);
  const a=sheet(),silk=sheet();
  // Same platform, stroke direction and far ridge end as the original ink stall.
  a.block(0,.52,0,2.10,.15,2.35,'#a08b6a');
  for(const [x,z,h] of [[-.90,-.95,2.45],[.90,-.95,2.45],[.9,.95,1.36],[-.90,.95,.82]])
    a.rod([x,-.35,z],[x,h,z],.071,timber,.061,8);
  a.block(0,.62,1.01,1.98,.13,.12,end);
  a.block(0,2.28,-.88,2.18,.14,.16,timber);
  const slope=(x,z)=>2.35+.77*(1-Math.min(1,Math.abs(x)/1.44))**1.55+.11*Math.pow(Math.abs(x)/1.44,3)*Math.pow(Math.abs(z)/1.69,2);
  for(const sign of [-1,1])for(let j=0;j<7;j++){
    const x0=1.44*sign*j/7,x1=1.44*sign*(j+1)/7;
    const tip=j===0?-.12:sign<0?-.16-j*.072+.12*Math.sin(j*3):.32+j*.074+.14*Math.cos(j*2);
    for(let i=0;i<8;i++){
      const z0=-1.68+(tip+1.68)*i/8,z1=-1.68+(tip+1.68)*(i+1)/8;
      const pts=[[x0,slope(x0,z0),z0],[x1,slope(x1,z0),z0],[x1,slope(x1,z1),z1],[x0,slope(x0,z1),z1]];
      a.face(pts,tile,1-.025*((i+j)%4));
      if(i===7||j===6){const e=i===7?2:1,f=(e+1)%4,p=pts[e],q=pts[f];a.face([p,q,[q[0],q[1]-.073,q[2]],[p[0],p[1]-.076,p[2]]],'#505651');}
    }
  }
  a.rod([0,3.12,-1.18],[0,3.12,-.12],.071,'#7a8174',.058,9);
  const beamA=[-.90,2.37,-.95],beamB=[-.51,.72,.79];
  spar(a,beamA,beamB,.16,.18,deep);
  spar(a,[.90,2.39,-.95],[.56,2.05,.92],.13,.17,timber);
  for(const [z,r,l] of [[-.57,1.32,1.38],[-.04,1.09,.90],[.38,.66,.61],[.76,.35,.52]]){
    const ridgeY=3.04-Math.max(0,z+.14)*.77;
    for(const [s,length] of [[-1,l],[1,r]]){
      const e=[s*length,ridgeY-.52*length-.12,z+.08*s];spar(a,[0,ridgeY,z],e,.068,.10,'#937a59');
      a.rod(e,[e[0]+s*.13,e[1]-.09,e[2]+.023],.036,end,.006,4);
    }
  }
  // A standing back wall, a thick window reveal and two separate front piers.
  const rear=[0,0,-1.02];
  wornWall(g,[[-1.02,.60],[1.02,.60],[1.02,1.31],[-1.02,1.31]],.12,rear);
  wornWall(g,[[-1.02,1.30],[-.90,1.30],[-.90,2.22],[-1.02,2.25]],.12,rear);
  wornWall(g,[[-.30,1.30],[1.02,1.30],[1.02,2.19],[.62,2.26],[.47,2.13],[.30,2.25],[-.30,2.24]],.12,rear);
  wornWall(g,[[-.90,2.17],[-.30,2.17],[-.30,2.24],[-.90,2.24]],.12,rear);
  wornWall(g,[[-.31,.60],[.43,.60],[.43,1.13],[.26,1.09],[.22,1.23],[.08,1.30],[-.04,1.23],[-.14,1.05],[-.31,1.01]],.10,[.06,0,-.02]);
  wornWall(g,[[-.99,.60],[1.01,.60],[1.01,1.43],[.78,1.41],[.65,1.58],[.39,1.47],[.24,1.68],[-.12,1.62],[-.32,2.2],[-.99,2.25]],.13,[.84,0,0,-Math.PI/2]);
  wornWall(g,[[-.98,.62],[-.54,.62],[-.58,.82],[-.73,.92],[-.69,1.10],[-.82,1.16],[-.80,1.34],[-.98,1.43]],.14,[0,0,.90]);
  wornWall(g,[[.58,.62],[1.01,.62],[1.01,1.50],[.90,1.53],[.81,1.25],[.68,1.28],[.70,1.04],[.60,1.03]],.14,[0,0,.90]);
  for(const x of [-.90,-.30])a.block(x,1.75,-.90,.057,.88,.058,end);
  for(const y of [1.32,2.17])a.block(-.60,y,-.90,.65,.055,.065,timber);
  for(const [x,y,h] of [[-.74,1.75,.83],[-.58,1.53,.37],[-.42,1.96,.40]])a.block(x,y,-.89,.022,h,.025,timber);
  a.block(-.66,1.86,-.88,.37,.024,.031,timber);
  const door=new T.Group();g.add(door);door.position.set(.52,.63,1.04);door.rotation.set(-.56,.19,.19);
  const planks=sheet();for(let i=0;i<4;i++)planks.block(i*.091,.56,0,.082,1.12-.046*(i%2),.062,i%2?end:timber);
  for(const y of [.21,.87])planks.block(.135,y,.046,.38,.076,.048,deep);
  planks.finish('Leaning shutter',door);
  const lintelA=[-.72,1.98,.87],lintelB=[.64,1.80,.88];
  spar(a,lintelA,lintelB,.10,.09,timber);spar(a,lintelB,[.90,1.32,.95],.077,.075,deep);
  spar(a,lintelA,[-.90,.81,.95],.082,.075,timber);
  for(let i=0;i<16;i++){
    const x=.18+Math.sin(i*2.37)*.72,z=.79+.38*Math.cos(i*1.71),y=.64+.044*(i%3);
    const p=[x-.10,y,z-.085],q=[x+.11,y+.015,z-.07],r=[x+.052,y+.034,z+.092];
    a.face([p,q,r],i%2?tile:'#74817a');a.face([p,r,[r[0],r[1]-.033,r[2]],[p[0],p[1]-.03,p[2]]],deep);
  }
  a.finish('Broken roof, frame and fallen tiles',g);
  web(silk,mix(beamA,beamB,.45),[[-.86,2.27,-.93],[-.68,2.27,-.93],[-.39,2.27,-.93],[-.10,2.27,-.93],[.20,2.27,-.93],[.53,2.27,-.93]],6,1.34,2);
  web(silk,[-.30,2.17,-.86],[[-.88,2.17,-.87],[-.90,1.92,-.87],[-.90,1.64,-.87],[-.90,1.32,-.87],[-.62,1.32,-.87]],5,.75,5);
  web(silk,[-.74,1.85,-.86],[[-.45,2.17,-.85],[-.30,1.97,-.86],[-.30,1.67,-.86],[-.42,1.35,-.87]],3,.64,1);
  web(silk,mix(lintelA,lintelB,.48),[lintelB,mix(lintelB,[.90,1.32,.95],.38),mix(lintelB,[.90,1.32,.95],.74),[.90,1.32,.95],[.76,1.22,1.02]],5,.97,3);
  silk.path([mix(lintelA,lintelB,.58),[.10,1.63,.90],[.087,1.47,.90]],.005,'#afab9f',4);
  for(const [s,z] of [[-1,-.75],[1,-.65],[1,-.24]]){
    web(silk,[s*.69,slope(.69,z)-.035,z],[[s*1.02,slope(1.02,z)-.04,z],[s*1.28,slope(1.28,z)-.04,z],[s*.90,2.38,-.95]],3,.68,s+4);}
  silk.finish('Anchored broken webs',g);seated(g);
  const bowl=new T.Mesh(new T.LatheGeometry([[.02,0],[.085,.01],[.15,.102],[.141,.111],[.074,.041],[.014,.035]].map(p=>new T.Vector2(...p)),14),
    new T.MeshLambertMaterial({color:'#968976',side:T.DoubleSide}));bowl.position.set(-.60,.704,.62);bowl.rotation.z=.98;g.add(bowl);
  return g;
}

export {seated};
