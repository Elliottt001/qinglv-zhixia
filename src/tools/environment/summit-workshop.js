import {T,world,wood,beam,stamp} from '../first-scroll/palette.js';
import {splitTrunk,barkMat,trunkContact} from '../first-scroll/botany.js';
import {plantCrown,treeBark} from './ink-trees.js';

// One coloured mesh per stationary assembly or moving joint. No scene-global batch:
// the boom, its bindings and counterweight can share a real pivot.
const cube=new T.BoxGeometry(), pin=new T.CylinderGeometry(1,1,1,10);
const up=new T.Vector3(0,1,0), v=p=>new T.Vector3(...p);
export const hue={
  tile:'#52676a', lip:'#788888', soot:'#46483e', timber:'#805b40', end:'#ba9165',
  beam:'#664e3c', wall:'#cabea4', lime:'#d8cbb1', stone:'#999c8a', foot:'#727d75',
  moss:'#828e78', straw:'#b5a07a', cord:'#ad926a', bronze:'#817449'
};
export function joint(parent,x,y,z,name){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
export function atelier(name,x=0,y=0,z=0,parent=world){
  const g=joint(parent,x,y,z,name),p=[],n=[],c=[],uv=[],ix=[],tones=new Map();
  const color=s=>{if(!tones.has(s))tones.set(s,new T.Color(s));return tones.get(s);};
  // Sample the existing offline wood grain along each member's long axis. The
  // fixed UV leaves stone, lime, tile and painted silk free of directional streaks.
  const put=(pt,no,s,u=0,v=0)=>{p.push(pt.x,pt.y,pt.z);n.push(no.x,no.y,no.z);uv.push(u,v);
    const a=color(s);c.push(a.r,a.g,a.b);};
  function face(points,s){
    const a=points.map(v),normal=a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(),k=p.length/3;
    for(const pt of a)put(pt,normal,s);
    for(let i=2;i<a.length;i++)ix.push(k,k+i-1,k+i);
  }
  function solid(geo,center,q,scale,s){
    const mat=new T.Matrix4().compose(v(center),q,v(scale)),norm=new T.Matrix3().getNormalMatrix(mat);
    const k=p.length/3,pt=new T.Vector3(),no=new T.Vector3();
    const long=scale.indexOf(Math.max(...scale)),grain=[hue.timber,hue.beam,hue.end].includes(s);
    for(let i=0;i<geo.attributes.position.count;i++){
      pt.fromBufferAttribute(geo.attributes.position,i);
      const u=grain?pt.getComponent(long)+.5:0,v=grain?.5+.45*(pt.getComponent((long+1)%3)+pt.getComponent((long+2)%3)):0;
      put(pt.applyMatrix4(mat),no.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(norm),s,u,v);
    }
    for(const i of geo.index.array)ix.push(k+i);
  }
  function block(x,y,z,w,h,d,s=hue.timber,rx=0,ry=0,rz=0){
    solid(cube,[x,y,z],new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),[w,h,d],s);
  }
  function rod(a,b,r,s=hue.timber,square=false){
    const delta=v(b).sub(v(a)),len=delta.length();if(len<.00001)return;
    solid(square?cube:pin,v(a).lerp(v(b),.5).toArray(),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),
      [square?2*r:r,len,square?2*r:r],s);
  }
  function line(points,r,s,square=false){for(let j=1;j<points.length;j++)rod(points[j-1],points[j],r,s,square);}
  function finish(){
    const geo=new T.BufferGeometry();
    for(const [key,val] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(val,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);geo.computeBoundingSphere();
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:wood.map});
    material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= vec3(1.0 - 0.32 * (1.0 - texture2D(map,vMapUv).r)) ;');};
    const m=new T.Mesh(geo,material);
    m.castShadow=m.receiveShadow=true;g.add(m);return g;
  }
  return {g,face,block,rod,line,finish};
}

// Lower hipped skirt meets the upright gable beneath the upper two slopes.
// Fine pan-and-cover tiles are modelled into the sheet, not individual meshes.
export function tiledRoof(b,rx,rz,h,y){
  const ridge=rx-Math.min(rx*.48,rz*.59),shoulder=.50;
  const span=t=>ridge+(rx-ridge)*Math.max(0,(t-shoulder)/(1-shoulder));
  const ht=(t,u)=>y+h*(1-t)**1.62+.11*rz*Math.abs(u)**5*t*t;
  const pt=(u,t,side,lift=0)=>[span(t)*u,ht(t,u)+lift,side*rz*t];
  const slate=['#596e70','#65787a','#5b6f72','#607477'];
  for(const side of [-1,1]){
    const count=Math.max(6,Math.round(rx*9)),rows=8;
    for(let i=0;i<count;i++){
      const lanes=[i,i+.77,i+.89,i+1].map(k=>2*k/count-1),lift=[0,0,.022,0];
      for(let l=0;l<3;l++)for(let j=0;j<rows;j++){
        const a=j/rows,t=(j+1)/rows,u=lanes[l],v=lanes[l+1];
        b.face([pt(u,a,side,lift[l]),pt(v,a,side,lift[l+1]),pt(v,t,side,lift[l+1]),pt(u,t,side,lift[l])],
          l===2?hue.tile:slate[(i*7+Math.floor(j/3)+Math.floor(i/4))%4]);
      }
      const a=pt(lanes[0],1,side),d=pt(lanes[3],1,side);
      b.face([a,d,[d[0],d[1]-.10,d[2]],[a[0],a[1]-.10,a[2]]],hue.soot);
    }
  }
  for(const sign of [-1,1]){
    const cap=(t,u)=>[sign*span(t),ht(t,Math.abs(u)),u*rz*t];
    for(let j=0;j<4;j++)for(let k=0;k<10;k++){
      const a=shoulder+j/8,t=a+1/8,u=k/5-1,v=u+.2;
      b.face([cap(a,u),cap(a,v),cap(t,v),cap(t,u)],slate[(k+j%2)%4]);
    }
    const edge=Array.from({length:9},(_,k)=>pt(sign,k/8,1));
    for(const side of [-1,1]){
      const rake=edge.map(([x,y,z])=>[x,y+.025,side*z]);
      b.line(rake,.045,hue.lip);
      const gable=[...rake.slice(0,5).map(([x,y,z])=>[x,y-.04,z]),[sign*ridge,ht(shoulder,0)-.045,0]];
      b.face(gable,hue.wall);
    }
    b.rod([sign*ridge,ht(shoulder,0),0],[sign*ridge,y+h-.035,0],.043,hue.beam,true);
    b.line(Array.from({length:9},(_,k)=>cap(1,k/4-1)),.058,hue.soot);
  }
  b.block(0,y-.075,0,rx*1.83,.11,rz*1.79,hue.beam);
  b.rod([-ridge-.09,y+h+.025,0],[ridge+.09,y+h+.025,0],.072,hue.lip);
}
export function column(b,x,z,h,base=0,k=1){
  b.block(x,base+.09*k,z,.36*k,.18*k,.34*k,hue.foot);
  b.rod([x,base+.16*k,z],[x,h-.22*k,z],.108*k);
  b.block(x,h-.23*k,z,.28*k,.19*k,.28*k,hue.end);
  b.block(x,h-.12*k,z,.49*k,.12*k,.23*k,hue.beam);
  b.block(x,h-.03*k,z,.25*k,.12*k,.49*k,hue.timber);
}
export function lightBay(b,x,y,z,w,h){
  b.block(x,y,z,w,h,.07,hue.beam);
  b.block(x,y,z+.04,w-.085,h-.082,.037,'#b6ae91');
  for(const u of [-.24,.24])b.block(x+u*w,y,z+.076,.029,h-.05,.027,hue.timber);
  b.block(x,y+h*.13,z+.075,w-.04,.034,.029,hue.timber);
  b.block(x,y-h*.51,z+.03,w+.09,.063,.185,hue.end);
}
export function hall(name,x,y,z,rx,rz,h,style){
  const b=atelier(name,x,y,z),w=rx*.80,d=rz*.72;
  b.block(0,-.21,0,2*w+.22,.49,2*d+.22,hue.foot);
  b.block(0,.04,0,2*w+.27,.13,2*d+.28,hue.stone);
  b.block(0,h*.50,-.10*d,2*w-.06,h,1.78*d,style==='store'?'#ab9e83':hue.wall);
  for(const u of [-w,w])for(const v of [-d,d])column(b,u,v,h,0,.84);
  for(const sign of [-1,1]){
    b.block(0,h-.10,sign*d,2*w+.29,.19,.16,hue.timber);
    b.block(sign*w,h-.12,0,.15,.15,2*d+.29,hue.end);
  }
  const front=d*.81;
  for(const side of [-1,1]){
    b.block(side*w,h*.14,-.07*d,.09,.085,1.83*d,hue.end);
    b.block(side*w,h*.78,-.07*d,.085,.085,1.84*d,hue.timber);
  }
  // The bridge approaches the inn from its rear, not its street elevation.
  if(style==='store'||style==='temple'){
    const back=-d;
    for(const side of [-1,1]){
      b.block(side*w*.52,h*.60,back,w*.68,h*.48,.085,hue.beam);
      b.block(side*w*.52,h*.60,back-.047,w*.55,h*.38,.045,'#abac91');
      b.block(side*w*.52,h*.60,back-.084,.041,h*.40,.045,hue.timber);
      b.block(side*w*.52,h*.65,back-.087,w*.55,.039,.049,hue.timber);
    }
    b.block(0,h*.30,back,1.91*w,.10,.13,hue.timber);
  }
  if(style==='store'){
    b.block(-w*.3,h*.40,front,1.06*w,h*.72,.09,hue.beam);
    b.rod([-w*.80,h*.22,front+.065],[w*.16,h*.54,front+.065],.042,hue.end,true);
    lightBay(b,w*.54,h*.62,front,.53*w,.34*h);
  }else{
    b.block(0,h*.36,front,.41*w,.72*h,.10,hue.beam);
    for(const side of [-1,1]){
      b.block(side*w*.102,h*.36,front+.063,.18*w,.66*h,.030,hue.timber);
      b.block(side*w*.12,h*.38,front+.085,.028,.085,.03,hue.end);
    }
    for(const sign of [-1,1])lightBay(b,sign*.62*w,h*.57,front,.58*w,.37*h);
    if(style==='academy'||style==='temple')b.block(0,h*.82,front+.08,w*.59,.20,.09,'#53655b');
  }
  tiledRoof(b,rx,rz,style==='temple'?1.14:Math.min(.97,h*.47),h+.02);
  return b.finish();
}

// A bent leader, forked scaffold limbs and overlapping needle sprays. Only the
// pines on the built shores use these instances; no changes to the distant ranges.
export function cliffPines(){
  return (x,y,z,k)=>{
    const lean=Math.sign(x)*(.40+.10*Math.sin(z)),at=(u,h,w)=>[x+u*k,y+h*k,z+w*k];
    const a=at(0,-.08,0),b=at(-lean*.27,.89,.08),c=at(lean*.71,1.63,-.02),d=at(lean*.76,2.25,.06),e=at(lean*1.21,3.0,-.13);
    const limb=(p,q,r,mat=barkMat)=>beam(p,q,r*k,treeBark.pine[2],r*k,splitTrunk,mat);
    limb(a,b,.15);limb(b,c,.133);limb(c,d,.10,trunkContact);
    plantCrown('pine',...c,k*1.05,k,x<0?Math.PI+.22:-.34);
  };
}
