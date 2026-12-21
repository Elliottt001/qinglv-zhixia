import {ground,clamp,obstacles} from '../first-scroll/ground.js';
export const end=13.4,stop=5.65;
export function deck(x,z){const u=Math.min(1,Math.abs(z)/end),edge=clamp((u-.77)/.23,0,1);
  return (2.03+1.24*(1-u*u))*(1-edge)+ground(x,z)*edge;}
export const millY=1.72;
export const sites={line:[1.9,16.65],luan:[-.96,14.85],repair:[0,5.98],pavilion:[0,0],wedge:[-.75,-14.85],alan:[-6.5,-13.6],sluice:[-6.7,-11.15],mill:[-7,-12.4]};
export function road(state,passable=()=>state.repaired,shore){
  function floor(x,z){
    if(Math.abs(x)<=1.77&&Math.abs(z)<=end)return {kind:'bridge',y:deck(x,z)};
    if(x< -4.8&&x> -8.4&&z> -15.6&&z< -9.7){
      const t=clamp((z+15.6)/1.55,0,1)*(z< -13.4?clamp(Math.min(-4.8-x,x+8.4)/.7,0,1):1);
      return {kind:'wharf',y:ground(x,z)*(1-t)+millY*t};}
    return {kind:'bank',y:shore?shore.ground(x,z):ground(x,z)};
  }
  function permitted(x,z,last){
    if(((Math.abs(x)>10||z>23)&&!shore?.walkable(x,z))||z< -20||(!passable()&&z<stop))return false;
    const f=floor(x,z);if(Math.abs(f.y-last)>.16||f.y<.55)return false;
    if(f.kind==='bridge')return Math.abs(x)<1.45;
    if(f.kind==='wharf')return z<=-13.4||(x> -8.12&&x< -5.08&&z< -10.04);
    if(Math.abs(z)<end)return false;
    if(x>2.5&&x<4.8&&z>15.6&&z<18.3)return false;
    return !obstacles.some(([ox,oz,r])=>Math.hypot(x-ox,z-oz)<r+.20);
  }
  function advance(p,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07));
    const step=(x,z)=>{if(!permitted(x,z,p.y))return false;p.x=x;p.z=z;p.y=floor(x,z).y;return true;};
    for(let i=0;i<n;i++){const x=dx/n,z=dz/n;if(!step(p.x+x,p.z+z)){if(x)step(p.x+x,p.z);if(z)step(p.x,p.z+z);}}
  }return {floor,advance};
}
