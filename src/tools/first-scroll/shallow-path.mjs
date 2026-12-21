import {shoals} from './crossing.js';
export function shallowPoint(u,lane){
  const fan=Math.min(1,u*8,(1-u)*9);
  return [-7.15-21.27*u,-4.55*(1-Math.min(1,u/.34))+(lane-1)*1.63*fan];
}
// Choose the passing side on approach. Do not flip across a rock when the
// player changes lanes mid-contact. Only the hull pose changes, not HP/events.
export function shallowPilot(){
  const sides=new Map();
  return (u,lane)=>{
    const p=shallowPoint(u,lane);
    for(let i=0;i<shoals.length;i++){
      const h=shoals[i],[x,z]=shallowPoint(h.at,h.lane),gap=Math.abs(p[0]-x);
      const halfGap=21.27*.5*Math.min(h.at-(shoals[i-1]?.at??-.2),(shoals[i+1]?.at??1.2)-h.at);
      if(gap>=halfGap){sides.delete(i);continue;}
      if(!sides.has(i))sides.set(i,h.lane===0?1:h.lane===2?-1:p[1]>z?1:-1);
      const side=sides.get(i),t=Math.max(0,Math.min(1,(halfGap-gap)/(halfGap-2.02))),offset=(p[1]-z)*side;
      if(offset<1.13)p[1]+=(1.13-offset)*side*t*t*(3-2*t);
      return p;
    }
    return p;
  };
}
