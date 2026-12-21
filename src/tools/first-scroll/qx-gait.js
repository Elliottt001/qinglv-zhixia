import {MathUtils,Quaternion,Vector3} from 'three';
import timing from '../../art-assets/qing-xiaomo-v6-gait/gait-timing.json';

const {clamp,lerp,smoothstep}=MathUtils, up=new Vector3(0,1,0),identity=new Quaternion();
export const gaits=Object.keys(timing);
const bands=[[1.02,1.65],[1.99,2.86],[3.88,9.80]];

export function gaitBlend(speed,weights){
  weights.fill(0);
  for(let i=0;i<bands.length;i++){
    const [lo,hi]=bands[i];
    if(speed<=hi){
      const t=smoothstep(speed,lo,hi);
      weights[i]=1-t;weights[i+1]=t;return;
    }
  }
  weights[weights.length-1]=1;
}

export function gaitTiming(weights){
  let stride=0,duty=0,period=0,best=0;
  gaits.forEach((name,i)=>{
    const w=weights[i],g=timing[name];
    stride+=w*g.stride;duty+=w*g.duty;period+=w*g.stride/g.speed;
    if(w>weights[best])best=i;
  });
  return {stride,duty,period,name:gaits[best]};
}

// Bottom samples from the delivered sole mesh. Sample at the edges as well as
// under the ankle so a pitched shoe can contact at its heel or its toe.
function soleIndices(mesh){
  const p=mesh.geometry.attributes.position;
  return [1,-1].map(side=>{
    const buckets=new Map();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(side*x<=0||y>.012)continue;
      const key=Math.floor(z/.043)+'/'+(Math.abs(x)>.108);
      if(!buckets.has(key)||y<p.getY(buckets.get(key)))buckets.set(key,i);
    }
    return [...buckets.values()];
  });
}

export function makeGroundSolver(legs,surface,model,shoe){
  const a=new Vector3(),k=a.clone(),f=a.clone(),axis=a.clone(),bend=a.clone(),joint=a.clone(),d0=a.clone(),d1=a.clone();
  const upSlope=a.clone(),point=a.clone(),offset=a.clone();
  const parent=new Quaternion(),old=parent.clone(),arc=parent.clone(),incline=parent.clone();
  const rows=soleIndices(shoe).map((indices,i)=>({
    samples:indices.map(()=>a.clone()),indices,bones:legs[i],saved:legs[i].slice(0,3).map(()=>parent.clone()),
    anchor:a.clone(),ankle:a.clone(),goal:a.clone(),rotation:parent.clone(),latched:false,lengths:null,
  }));
  let applied=false,drop=0;
  function aim(b,from,to){
    b.getWorldQuaternion(old);b.parent.getWorldQuaternion(parent);
    arc.setFromUnitVectors(from.normalize(),to.normalize());
    b.quaternion.copy(parent.invert()).multiply(arc).multiply(old);b.updateWorldMatrix(false,false);
  }
  function height(x,z,y){
    const ground=surface(x,z),value=ground.soleY??ground.y;
    return Number.isFinite(value)?y+clamp(value-y,-.18,.18):y;
  }
  function measure(row,y){
    let min=Infinity;
    for(const i of row.indices){
      shoe.getVertexPosition(i,point).applyMatrix4(shoe.matrixWorld);
      min=Math.min(min,point.y-height(point.x,point.z,y));
    }
    return min;
  }
  function solve(row){
    const [thigh,shin,foot]=row.bones;
    thigh.getWorldPosition(a);shin.getWorldPosition(k);foot.getWorldPosition(f);
    const [l,m]=row.lengths;
    axis.subVectors(row.goal,a);
    const d=clamp(axis.length(),Math.abs(l-m)+.002,l+m-.004);
    axis.normalize();
    bend.subVectors(k,a);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    const h=(l*l-m*m+d*d)/(2*d);
    joint.copy(a).addScaledVector(axis,h).addScaledVector(bend,Math.sqrt(Math.max(0,l*l-h*h)));
    aim(thigh,d0.subVectors(k,a),d1.subVectors(joint,a));
    shin.getWorldPosition(k);foot.getWorldPosition(d0);d0.sub(k);
    joint.copy(a).addScaledVector(axis,d);
    aim(shin,d0,d1.subVectors(joint,k));
    shin.getWorldQuaternion(parent);
    foot.quaternion.copy(parent.invert()).multiply(row.rotation);
  }
  return {
    restore(){
      if(!applied)return;
      for(const row of rows)row.saved.forEach((q,j)=>row.bones[j].quaternion.copy(q));
      applied=false;
    },
    reset(){drop=0;for(const row of rows)row.latched=false;},
    apply(y,phase,duty,motion,dt,turn){
      applied=true;shoe.updateMatrixWorld(true);
      let requiredDrop=0;
      rows.forEach((row,i)=>{
        const [thigh,shin,foot]=row.bones;
        row.saved.forEach((q,j)=>q.copy(row.bones[j].quaternion));
        foot.getWorldPosition(row.ankle);
        const ankle=row.ankle,cycle=(phase+i*.5)%1,progress=cycle/duty;
        let authored=Infinity;
        row.indices.forEach((index,j)=>{
          shoe.getVertexPosition(index,row.samples[j]).applyMatrix4(shoe.matrixWorld);
          authored=Math.min(authored,row.samples[j].y-y);
        });
        const bearing=1-smoothstep(progress,.90,1.12);
        const contact=(1-motion)+motion*bearing;
        const near=1-smoothstep(authored,.012,.082);
        const start=duty>.43?.29:.21,end=duty>.43?.70:.83;
        const lockIn=smoothstep(progress,start,start+.13),lockOut=1-smoothstep(progress,end-.14,end);
        const canLock=motion>.42&&progress>=start&&progress<end&&Math.abs(turn)<1.35;
        if(!canLock)row.latched=false;
        else if(!row.latched){row.anchor.copy(ankle);row.latched=true;}
        row.goal.copy(ankle);
        if(row.latched){
          offset.subVectors(row.anchor,ankle);offset.y=0;
          row.goal.addScaledVector(offset,lockIn*lockOut*motion*near*(1-smoothstep(offset.length(),.085,.21)));
        }
        const x=row.goal.x,z=row.goal.z,span=.095;
        upSlope.set((height(x-span,z,y)-height(x+span,z,y))/(2*span),1,
          (height(x,z-span,y)-height(x,z+span,y))/(2*span)).normalize();
        incline.setFromUnitVectors(up,upSlope);
        incline.slerp(identity,1-near*contact*.77);
        foot.getWorldQuaternion(row.rotation).premultiply(incline);
        let gap=Infinity;
        for(const sample of row.samples){
          point.subVectors(sample,ankle).applyQuaternion(incline).add(row.goal);
          gap=Math.min(gap,point.y-height(point.x,point.z,y));
        }
        // Keep authored swing in the air; only intervene outside support if the
        // uphill surface would bury the sole. Never chase the downhill ground.
        const clearance=lerp(.002,Math.max(.008,authored),1-contact*near);
        const guard=clamp(Math.max(.008,authored*.74)-gap,0,.18);
        const correction=lerp(guard,clamp(clearance-gap,-.18,.18),contact*near);
        row.goal.y+=correction;
        thigh.getWorldPosition(a);shin.getWorldPosition(k);
        row.lengths??=[a.distanceTo(k),k.distanceTo(ankle)];
        const ext=row.goal.distanceTo(a)-row.lengths[0]-row.lengths[1]+.005;
        if(contact*near>.12)requiredDrop=Math.min(requiredDrop,-clamp(ext*1.29,0,.095)*contact*near);
      });
      drop=lerp(drop,requiredDrop,1-Math.exp(-dt*(requiredDrop<drop?30:12)));
      model.position.y=drop;model.updateWorldMatrix(false,false);
      for(const row of rows){
        if(Math.abs(drop)>.0001||row.goal.distanceToSquared(row.ankle)>1e-8||
           row.rotation.angleTo(row.bones[2].getWorldQuaternion(parent))>.0002)solve(row);
      }
      shoe.updateMatrixWorld(true);
      return rows.map(row=>measure(row,y));
    },
  };
}
