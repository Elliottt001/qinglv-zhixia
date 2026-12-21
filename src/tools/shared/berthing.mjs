const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));

// The two landings face opposite banks. Moor broadside, ease into the
// channel before turning the 3.3 m hull, and reverse that turn on approach.
export function ferryPose(u,long){
  const from=long?-4.75:14.7,to=long?-13:6.8;
  const phase=smooth(u/.34)*smooth((1-u)/.34);
  const yaw=phase*Math.PI/2;
  // Bounding support of the hull along Z, at its current heading.
  const reach=1.65*Math.sin(yaw)+.56*Math.cos(yaw);
  const z=(1-u)*(from-.86)+u*(to+.86);
  return {x:.30*Math.sin(2*Math.PI*u),z:Math.min(from-.30-reach,Math.max(to+.30+reach,z)),yaw};
}
