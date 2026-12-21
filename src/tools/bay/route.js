export const lanes=['外道','中道','内道'];
// One obstruction per cross-section. The narrowest gap between events still
// leaves more than three seconds to cross two lanes at full sail.
const vortex=(at,lane)=>({at,lane,name:'深墨漩涡'});
const barge=(at,lane)=>({at,lane,name:'货船'});
export const winds=[{from:.035,to:.16,lane:0},{from:.34,to:.49,lane:2},{from:.73,to:.89,lane:0}];
export const route={duration:60,
  hazards:[vortex(.14,1),barge(.235,2),vortex(.33,0),vortex(.46,1),barge(.58,0),vortex(.71,2),vortex(.855,1)],
  lights:[{at:.19,lane:2},{at:.405,lane:0},{at:.78,lane:2}],
  eddies:[{at:.08,lane:0},{at:.38,lane:2},{at:.79,lane:0}],
  wind(b,hold){
    const band=winds.find(w=>b.u>=w.from&&b.u<=w.to);
    b.band=band?.lane??-1;b.sailing=!!(hold&&band&&Math.abs(b.lane-band.lane)<.62);
    b.wind=Math.sin(b.clock*Math.PI/4);
    return b.sailing?0:b.wind*(b.style==='gentle'?.23:.46);
  }};
export function position(u,lane){
  const fade=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
  const fan=fade(u/.12)*fade((1-u)/.13);
  return [16-42*u+1.86*fade((u-.90)/.10),.70-3.5*Math.sin(Math.PI*u)-1.65*u+(lane-1)*2.65*fan];
}

// On a hit the rules still apply the original stability loss. The hull
// glances along the channel-facing side instead of sailing through the barge.
export function sailingPosition(u,lane){
  const p=position(u,lane);
  for(const h of route.hazards)if(h.name==='货船'){
    const [x,z]=position(h.at,h.lane),gap=Math.abs(p[0]-x);
    if(gap>=5.3)continue;
    const sign=h.lane===0?1:-1,inside=(p[1]-z)*sign;
    const t=Math.max(0,Math.min(1,(5.3-gap)/1.65));
    if(inside<1.16)p[1]+=(1.16-inside)*sign*t*t*(3-2*t);
  }
  return p;
}
