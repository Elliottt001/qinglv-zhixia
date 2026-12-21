// All dimensions are in metres. Y is up and the bridge runs along Z.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export function smooth(a,b,v){let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);}
export const bridgeEnd=7.6, px=-6.8, floorY=1.78, radius=.23;
export const obstacles=[], barriers=[], volumes=[];
export function segment(x,z,ax,az,bx,bz){
  let dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x-ax-dx*t,z-az-dz*t);
}
export function bankEdge(x,side){
  return 5.5+smooth(.8,6,Math.abs(x))*(1.2*Math.sin(.35*x+side)+.9*Math.sin(.61*x)+ (side<0?2.6:0));
}
function raw(x,z){
  const side=z<0?-1:1, d=Math.min(Math.abs(z)-bankEdge(x,side),30+3*Math.sin(x*.29)-Math.abs(z),
    18.5+2.2*Math.sin(z*.42)-Math.abs(x));
  const roll=.5*Math.sin(x*.45+z*.23)+.34*Math.sin(z*.62-x*.24)+.17*Math.sin(x*1.35-z*.61);
  let y=-1.45+2.98*smooth(-2.8,3.5,d)+roll*(.2+.8*smooth(.3,5,d))+
    1.9*smooth(2,12,d)*smooth(3,11,Math.abs(x));
  const approach=(1-smooth(1.35,3.2,Math.abs(x)))*(1-smooth(1.2,4,Math.abs(Math.abs(z)-bridgeEnd)));
  y=mix(y,1.38,approach);
  const gate=(1-smooth(1.05,2.5,Math.abs(x-px)))*(1-smooth(.9,2.5,Math.abs(z+13)));
  y=mix(y,1.42,gate);
  if(Math.abs(x-px)<2.7&&z>=-13&&z< -5.65){
    const under=z< -10.7?mix(1.42,1.57,(z+13)/2.3):1.57;
    y=Math.min(y,under);
  }
  return y;
}
export const step=.4, half=38, n=191;
export const heights=new Float32Array(n*n);
for(let j=0;j<n;j++)for(let i=0;i<n;i++)heights[j*n+i]=raw(-half+i*step,-half+j*step);
export function ground(x,z){
  if(Math.max(Math.abs(x),Math.abs(z))>=half-.01)return -1.45;
  const u=(x+half)/step,v=(z+half)/step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+j*n;
  // Diagonal from (1,0) to (0,1), identical to the visible mesh.
  return a+b<=1?heights[k]*(1-a-b)+heights[k+1]*a+heights[k+n]*b:
    heights[k+n+1]*(a+b-1)+heights[k+n]*(1-a)+heights[k+1]*(1-b);
}
export function deck(z){return 1.38+.36*(1-Math.abs(z)/bridgeEnd);}
export function pathDist(x,z){
  return Math.min(segment(x,z,0,7.2,1.6,21),segment(x,z,0,-7.6,0,-11.5),
    segment(x,z,0,-11.5,-2,-13),segment(x,z,-2,-13,px,-13));
}
export function floor(x,z){
  const isle=Math.hypot((x+34.6)/3.45,z/2.95);
  if(isle<.91)return {y:1.02,kind:'island'};
  if(x>=-32.7&&x<=-30.05&&Math.abs(z)<.81)return {y:1.02,kind:'landing'};
  if(Math.abs(x)<1.23&&Math.abs(z)<=bridgeEnd)return {y:deck(z),kind:'bridge'};
  if(Math.abs(x-px)<=2.58&&z>=-10.7&&z<=-5.9)return {y:floorY,kind:'pavilion'};
  if(Math.abs(x-px)<1.04&&z>=-13&&z< -10.7)return {y:mix(1.42,floorY,(z+13)/2.3),kind:'ramp'};
  return {y:ground(x,z),kind:'bank'};
}
export function allowed(x,z,oldY){
  const f=floor(x,z);
  if(f.y<.45||Math.abs(f.y-oldY)>.15)return false;
  for(const [a,b,r] of obstacles)if(Math.hypot(x-a,z-b)<radius+r)return false;
  for(const [ax,az,bx,bz,r] of barriers)if(segment(x,z,ax,az,bx,bz)<radius+r)return false;
  if(f.kind==='bank'){
    for(const [dx,dz] of [[radius,0],[-radius,0],[0,radius],[0,-radius]])
      if(ground(x+dx,z+dz)<.37)return false;
  }
  return true;
}
export function advance(p,dx,dz){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
  function tryStep(x,z){if(!allowed(x,z,p.y))return false;p.x=x;p.z=z;p.y=floor(x,z).y;return true;}
  for(let i=0;i<steps;i++){
    const a=dx/steps,b=dz/steps;
    if(!tryStep(p.x+a,p.z+b)){
      if(a)tryStep(p.x+a,p.z);
      if(b)tryStep(p.x,p.z+b);
    }
  }
}
