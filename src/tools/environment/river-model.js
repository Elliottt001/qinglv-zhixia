import {T} from '../first-scroll/palette.js';

// Local XY for Reflector (rotated onto XZ). Spend samples on navigable water,
// not on the 320 m square at the horizon. All three silk sheets share this mesh.
export function riverModel(shallows){
  const n=192,geo=new T.PlaneGeometry(320,320,n,n);
  const p=geo.attributes.position,bank=new Float32Array(p.count);
  const axis=i=>Math.sign(i)*(.625*Math.min(Math.abs(i),80)+
    (Math.abs(i)>80?Math.expm1((Math.abs(i)-80)*.18)*110/Math.expm1(16*.18):0));
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=axis(i-n/2),z=axis(j-n/2),k=j*(n+1)+i;
    p.setXYZ(k,x,-z,0);
    bank[k]=T.MathUtils.clamp(shallows(x,z),0,1);
  }
  geo.setAttribute('shallow',new T.BufferAttribute(bank,1));
  geo.computeBoundingSphere();
  return geo;
}
