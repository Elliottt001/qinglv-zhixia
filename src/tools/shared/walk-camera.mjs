export function walkingCamera(distance){
  let close=false,clearTime=0,mix=0,reach=distance;
  const pose={x:0,y:0,z:0,reach,tilt:0,hideActor:false};
  function reset(){close=false;clearTime=mix=0;reach=distance;}
  function solve(dt,yaw,pitch,focus,p,pad,blocked){
    const cos=Math.cos(pitch),dy=Math.sin(pitch),dx=Math.sin(yaw)*cos,dz=Math.cos(yaw)*cos;
    const chest=p.y+1.03,safe=1.15+pad;
    function clearance(x,y,z){
      if(blocked(x,y,z,pad))return 0;
      for(let d=.12;;d+=.16){
        const t=Math.min(distance,d);
        if(blocked(x+dx*t,y+dy*t,z+dz*t,pad))return Math.max(0,t-.17);
        if(t===distance)return distance;
      }
    }
    // Don't start a boom on the far side of a wall if the follow focus lags behind.
    let x=focus.x,y=focus.y,z=focus.z;
    const lag=Math.hypot(x-p.x,y-chest,z-p.z);
    for(let d=Math.min(.12,lag);d<=lag&&lag>0;d=Math.min(d+.16,lag)){
      const k=d/lag;
      if(blocked(p.x+(x-p.x)*k,chest+(y-chest)*k,p.z+(z-p.z)*k,pad)){
        x=p.x;y=chest;z=p.z;break;
      }
      if(d===lag)break;
    }
    let free=clearance(x,y,z);
    const ox=x-p.x,oy=y-chest,oz=z-p.z,dot=ox*dx+oy*dy+oz*dz;
    const disc=dot*dot+safe*safe-ox*ox-oy*oy-oz*oz;
    const minimum=Math.max(1.35,disc>=0?Math.sqrt(disc)-dot+.015:0);
    if(free<minimum){close=true;clearTime=0;}
    else if(close){
      clearTime=free>minimum+.45?clearTime+dt:0;
      if(clearTime>=.22)close=false;
    }
    const ease=1-Math.exp(-7*dt);
    mix+=((close?1:0)-mix)*ease;
    if(!close&&mix<.001)mix=0;
    if(mix){
      // Move toward eye height only as far as the ceiling allows.
      const lift=.40*mix;
      x+=(p.x-x)*mix;y+=(chest-y)*mix;z+=(p.z-z)*mix;
      let rise=0;
      for(let d=Math.min(.08,lift);;d=Math.min(lift,d+.08)){
        if(blocked(x,y+d,z,pad))break;
        rise=d;if(d===lift)break;
      }
      y+=rise;
      free=clearance(x,y,z);
    }
    const goal=close?0:free;
    reach=Math.min(free,reach+(goal-reach)*ease);
    pose.x=x+dx*reach;pose.y=y+dy*reach;pose.z=z+dz*reach;pose.reach=reach;
    pose.hideActor=Math.hypot(pose.x-p.x,pose.y-chest,pose.z-p.z)<=safe+.015;
    // Preserve the existing open-field lookAt composition. At zero boom length
    // the eyes still point along the input yaw/pitch (never lookAt the eye itself).
    const orbitTilt=Math.atan2(dy-Math.min(.055,.26/Math.max(.001,reach)),
      cos+Math.min(.22,1.5/Math.max(.001,reach)));
    pose.tilt=orbitTilt+(pitch-orbitTilt)*mix;
    return pose;
  }
  return {solve,reset};
}
