import {atelier,hue} from '../environment/summit-workshop.js';
import {walkingSurfaces} from '../first-scroll/palette.js';
import {ferryPose} from '../shared/berthing.mjs';

const clamp=u=>Math.max(0,Math.min(1,u));
const plankHeight=x=>.49+.59*clamp((x-10.16)/1.15);
const stairHeight=z=>4.8+5.52*clamp((-3.4-z)/12.8);

export const places={
  'SEC-04':{spawn:[16,18.4,0],exit:[15.55,3.9],exitName:'随小舟赴古刹'},
  'SEC-05':{spawn:[0,9,0],exit:[11.55,-3.85],exitName:'过驿馆水门赴孤屿'},
  'SEC-06':{spawn:[0,17.2,0],exit:[0,-24.65],exitName:'拜访画案前的王希孟',crossings:[]}
};
function quay(world){
  const build=atelier('Grain lighter boarding boards',0,0,0,world);
  for(let i=0;i<13;i++){
    const x=10.13+i*.104;
    build.block(x,plankHeight(x)-.052,6.75,.114,.09,.67,i%3?hue.timber:hue.end,0,0,.45);
  }
  for(const z of [6.48,7.02])build.rod([10.10,.36,z],[11.4,.95,z],.054,hue.beam,true);
  for(let i=0;i<6;i++)build.block(9.58+i*.102,.452,6.75,.105,.076,.67,i%2?hue.timber:hue.end);
  walkingSurfaces.push(...build.finish().children);
}
function steps(world){
  const bridge=atelier('Monastery work stair over mist ledges',0,0,0,world);
  for(let i=0;i<49;i++){
    const z=-3.45-i*.266;
    bridge.block(0,stairHeight(z)-.07,z,1.29,.135,.28,i%6?hue.stone:hue.foot);
    if(i%8===0)for(const x of [-.71,.71]){
      bridge.rod([x,stairHeight(z)-.52,z],[x,stairHeight(z)+.68,z],.045,hue.beam);
      if(i<48)bridge.rod([x,stairHeight(z)+.62,z],[x,stairHeight(z-2.128)+.62,z-2.128],.032,hue.cord);
    }
  }
  for(const x of [-.42,.42])bridge.rod([x,4.44,-3.35],[x,10.02,-16.35],.11,hue.timber,true);
  walkingSurfaces.push(...bridge.finish().children);
}
function ferries(world){
  const boat=world.getObjectByName('River vessel: ferry');
  const north=[0,15.45,Math.PI],islandNorth=[0,6,0],islandSouth=[0,-3.85,Math.PI],south=[0,-14.15,0];
  function crossing(from,to,long,reverse,label){
    return {at:from.slice(0,2),to,label,ride(progress){
      const pose=ferryPose(reverse?1-progress:progress,long),y=.08+.02*Math.sin(progress*Math.PI*4);
      if(boat){boat.position.set(pose.x,y,pose.z);boat.rotation.y=pose.yaw;}
      return [pose.x,pose.z,y+.34];
    }};
  }
  places['SEC-06'].crossings=[
    crossing(north,islandNorth,false,false,'乘舟到东滩'),crossing(islandNorth,north,false,true,'乘舟回书院岸'),
    crossing(islandSouth,south,true,false,'渡江去松桥'),crossing(south,islandSouth,true,true,'渡江回西村')
  ];
}
export function wrapLateRoad(section,world,originalFloor,originalAdvance){
  if(section==='SEC-06'){ferries(world);return {floor:originalFloor,advance:originalAdvance};}
  if(!['SEC-04','SEC-05'].includes(section))return {floor:originalFloor,advance:originalAdvance};
  const bay=section==='SEC-04';
  if(bay)quay(world);else steps(world);
  function floor(x,z){
    if(bay&&Math.abs(z-6.75)<.33&&x>=9.59&&x<=11.5)return {kind:'bridge',y:plankHeight(x)};
    if(!bay&&Math.abs(x)<.64&&z<=-3.35&&z>=-16.38)return {kind:'path',y:stairHeight(z)};
    return originalFloor(x,z);
  }
  const extension=(x,z)=>bay?x<11.62&&Math.abs(z-6.75)<.52:z<-3.24;
  function advance(p,dx,dz){
    if(!extension(p.x,p.z)&&!extension(p.x+dx,p.z+dz))return originalAdvance(p,dx,dz);
    function trial(x,z){
      const f=floor(x,z);
      for(const [a,b] of [[.115,0],[-.115,0],[0,.115],[0,-.115]]){
        if(['ledge','water','ravine'].includes(floor(x+a,z+b).kind))return false;
      }
      if(['ledge','water','ravine'].includes(f.kind)||Math.abs(f.y-p.y)>.13)return false;
      Object.assign(p,{x,z,y:f.y});return true;
    }
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
    for(let i=0;i<n;i++)if(!trial(p.x+dx/n,p.z+dz/n)){trial(p.x+dx/n,p.z);trial(p.x,p.z+dz/n);}
  }
  return {floor,advance,ground:(x,z)=>floor(x,z).y};
}
