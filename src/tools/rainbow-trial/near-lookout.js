import {T,world,geometry,pigments} from '../first-scroll/palette.js';
import {ground,heights,n,half,step,smooth,clamp} from '../first-scroll/ground.js';

// Negative X is left when standing at the old east checkpoint facing the bridge.
const top=[-10.8,32],toe=[.05,14.8];
const length=Math.hypot(toe[0]-top[0],toe[1]-top[1]);
const ux=(toe[0]-top[0])/length,uz=(toe[1]-top[1])/length;
export const lookoutStart=[...top,Math.atan2(-ux,-uz)];
const along=(x,z)=>(x-top[0])*ux+(z-top[1])*uz;
const across=(x,z)=>(z-top[1])*ux-(x-top[0])*uz;
const bend=d=>.52*Math.sin(Math.PI*clamp(d/length,0,1)*2);
const pathDist=(x,z)=>Math.abs(across(x,z)-bend(along(x,z)));
const trail=(x,z,w)=>{const d=along(x,z);return d>=-2.5&&d<=length+.8&&pathDist(x,z)<w;};
const green=new T.Color('#718875'),cliff=new T.Color('#84938a'),earth=new T.Color('#b5a581');
let cached;
export function nearLookout(){
  if(cached)return cached;
  const h=heights.slice();
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i*step-half,z=j*step-half,d=along(x,z),v=across(x,z),k=j*n+i;
    const side=v<0?7.7:6.2,r=Math.abs(v-bend(d))/side;
    if(d< -7.2||d>=length||r>=1||z<12)continue;
    // Feather out before the old east checkpoint, stall and bridge abutment.
    const w=(1-smooth(.18,1,r))*smooth(-7.2,-1.2,d)*smooth(12,14,z)*smooth(.25,1.95,-x);
    const slope=7.7*(1-clamp((d+.6)/(length+.6),0,1));
    const base=1.40+slope*(1-.48*smooth(length*.3,length*.8,d))+(.28*Math.sin(z*.86)+.18*Math.cos(x*1.22))*smooth(1.05,3.5,pathDist(x,z));
    h[k]+=Math.max(0,base-h[k])*w;
  }
  function sample(x,z){
    if(Math.max(Math.abs(x),Math.abs(z))>=half-.01)return ground(x,z);
    const u=(x+half)/step,v=(z+half)/step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+n*j;
    return a+b<=1?h[k]*(1-a-b)+h[k+1]*a+h[k+n]*b:h[k+n+1]*(a+b-1)+h[k+n]*(1-a)+h[k+1]*(1-b);
  }
  cached={heights:h,ground:sample,onPath:trail,
    walkable:(x,z)=>trail(x,z,2.15)||Math.hypot(x-top[0],z-top[1])<2.65,
    clear:(x,z,r=0)=>trail(x,z,2.05+r)||Math.hypot(x-top[0],z-top[1])<4+r||
      (sample(x,z)>ground(x,z)+.4&&across(x,z)<0&&trail(x,z,4.25+r)),
    paint(c,x,z){
      const d=pathDist(x,z),p=.47+.19*Math.cos(x*.9-z*.45)+.16*Math.sin(z*2.7+x*.7);
      c.lerp(green,.56).lerp(cliff,p*smooth(1.4,4.3,d)).lerp(earth,.90*(1-smooth(.64,1.22,d)));
    }};
  return cached;
}

// Flush-set, weathered patches, not collision boxes or stairs. They follow the
// same triangle sampler down to the old path and have no effect on walking.
export function trailStones(shore){
  const pos=[],idx=[],colors=[];
  for(let i=0;i<18;i++){
    const d=1+i*(length-2)/18,offset=bend(d)+.25*Math.sin(i*2.3);
    const a=top[0]+ux*d-uz*offset,b=top[1]+uz*d+ux*offset;
    const count=i%3===0?2:1;
    for(let j=0;j<count;j++){
      const lateral=count===2?(j-.5)*.72:0;
      const cx=a-uz*lateral,cz=b+ux*lateral,k=pos.length/3;
      const w=count===2?.35:.43+.22*Math.sin(i*.8)**2,dep=.14+.08*Math.cos(i*1.3)**2;
      const color=new T.Color(['#a59d81','#a9a28b','#9f9a82','#b4a68b'][i%4]);
      pos.push(cx,shore.ground(cx,cz)+.037,cz);colors.push(color.r,color.g,color.b);
      for(let e=0;e<8;e++){
        const t=e*Math.PI/4+.11*Math.sin(e+i),sx=Math.cos(t)*w,sz=Math.sin(t)*dep;
        const x=cx-uz*sx+ux*sz,z=cz+ux*sx+uz*sz,m=.91+.07*Math.sin(e*2+i);
        pos.push(x,shore.ground(x,z)+.021,z);colors.push(color.r*m,color.g*m,color.b*m);
        idx.push(k,k+1+(e+1)%8,k+1+e);
      }
    }
  }
  const tread=new T.Mesh(geometry(pos,idx,colors),pigments(true));tread.material.side=T.DoubleSide;
  tread.name='Left bank worn trail';tread.receiveShadow=true;world.add(tread);
}
