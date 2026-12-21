import {T,world} from '../first-scroll/palette.js';

// Glitter now belongs to the organza shader. Only the hull drives the wake.
export function riverSheen(surface){
  const u=surface.material.uniforms;
  let hull,previous=-1;
  const last=new T.Vector3(),point=new T.Vector3(),forward=new T.Vector2();
  return t=>{
    u.time.value=t;
    if(hull===undefined){hull=null;world.traverse(o=>{if(o.userData.riverWakeHull)hull=o;});}
    if(!hull)return;
    hull.getWorldPosition(point);
    const dt=t-previous,dx=point.x-last.x,dz=point.z-last.z,d=Math.hypot(dx,dz);
    if(dt>0&&previous>=0&&d>1e-5&&d<dt*14+.02){
      forward.set(dx/d,dz/d);u.trail.value.set(point.x,point.z,forward.x,forward.y);
      u.wakeStrength.value=T.MathUtils.lerp(u.wakeStrength.value,Math.min(1,d/dt),1.-Math.exp(-dt*6));
    }else u.wakeStrength.value*=dt>0&&previous>=0&&d<.01?Math.exp(-dt*3):0;
    previous=t;last.copy(point);
  };
}
