// Only name the next walkable place, never a brush choice or a clue.
export function fieldDirection(p,yaw,legs) {
  if(!legs.length)return '';
  const [[x,z,label]]=legs,dx=x-p.x,dz=z-p.z;
  const bearing=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
  const side=['前方','右前方','右方','右后方','后方','左后方','左方','左前方'][(Math.round(bearing/(Math.PI/4))+8)%8];
  return side+' · '+label+' · '+Math.max(1,Math.round(Math.hypot(dx,dz)))+' 米';
}
