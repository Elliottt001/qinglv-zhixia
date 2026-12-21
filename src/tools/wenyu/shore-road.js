// Two short spurs off the existing routes. Their floor is shared with the
// visible treads; no teleport or cross-volume transfer is needed to reach water.
export const toes={'SEC-05':[-4.29,10.46,-16.4],'SEC-06':[-4.72,.045,-21.38]};
export function shoreHeight(id,x){const [left,y]=toes[id],t=Math.max(0,Math.min(1,(x-left)/(id==='SEC-05'?2.60:1.78)));
 return y+.075+t*(id==='SEC-05'?10.32-y-.075:1.54);}
export function waterApproach(id,road){
 if(!toes[id])return road;const [left,,z]=toes[id],right=id==='SEC-05'?-1.39:-2.72;
 const on=(x,p)=>x>=left-.19&&x<right&&Math.abs(p-(z-.48))<=.44;
 const floor=(x,p)=>on(x,p)?{kind:'bank',y:shoreHeight(id,x)}:road.floor(x,p);
 return {...road,floor,advance(p,dx,dz){
   if(!on(p.x,p.z)&&!on(p.x+dx,p.z+dz))return road.advance(p,dx,dz);
   const n=Math.ceil(Math.hypot(dx,dz)/.055)||1;
   for(let i=0;i<n;i++){const x=p.x+dx/n,z2=p.z+dz/n;
     if(on(x,z2)){p.x=x;p.z=z2;p.y=shoreHeight(id,x);}
     else if(x>=right-.001)road.advance(p,dx/n,dz/n);
   }
 }};
}
