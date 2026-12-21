export const CENTERS=[400,240,80,-80,-240,-400];
export const ANGLES=[0,.04,-.06,0,.03,-.04];
function check(i,p){if(!Number.isInteger(i)||i<0||i>5||p.length!==3||!p.every(Number.isFinite))throw Error('Invalid panorama position');}
export function toWorld(i,p){check(i,p);const c=Math.cos(ANGLES[i]),s=Math.sin(ANGLES[i]);return [CENTERS[i]+p[0]*c+p[2]*s,p[1],p[2]*c-p[0]*s];}
export function toLocal(i,p){check(i,p);const x=p[0]-CENTERS[i],c=Math.cos(ANGLES[i]),s=Math.sin(ANGLES[i]);return [x*c-p[2]*s,p[1],p[2]*c+x*s];}
export function fitDistance(a,b,d,fov,aspect){if(![a,b,d,fov,aspect].every(Number.isFinite)||a<0||b<0||d<0||a+b===0||fov<=0||fov>=179||aspect<=0)throw Error('Invalid panorama bounds');
  const v=Math.tan(fov*Math.PI/360);return d+1.08*Math.max(a/(v*aspect),b/v);}
export const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
