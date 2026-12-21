// Normalised positions along the bay. Middle, outer, inner are distinct courses.
export const shoals=[{at:.18,lane:1},{at:.40,lane:0},{at:.63,lane:2},{at:.84,lane:1}];
export const lights=[{at:.29,lane:0},{at:.51,lane:2},{at:.74,lane:0}];
export const eddies=[{at:.10,lane:0},{at:.34,lane:2},{at:.56,lane:1},{at:.79,lane:0}];
const shallow={hazards:shoals,lights,eddies,duration:38};
export function voyage(style='normal',route=shallow){
  const soft=style==='gentle',auto=style==='paint';
  const b={style,u:0,lane:1,target:1,hp:soft?5:3,max:soft?5:3,clock:0,boost:0,cool:0,slow:0,bump:0,hits:0,lamps:0,
    passed:0,outcome:'',last:'离岸',burst:0};
  const seen=new Set();
  b.steer=d=>{if(!auto)b.target=Math.max(0,Math.min(2,b.target+d));};
  b.pole=()=>{if(!b.outcome&&b.cool<=0){b.boost=.72;b.cool=.9;b.burst++;b.last='竹篙入水 · 加速';return true;}return false;};
  b.tick=(dt,hold=false)=>{
    if(b.outcome)return;
    const before=b.u;b.clock+=dt;b.cool=Math.max(0,b.cool-dt);b.boost=Math.max(0,b.boost-dt);
    b.slow=Math.max(0,b.slow-dt);b.bump=Math.max(0,b.bump-dt);
    if(auto){const next=route.hazards[b.passed];b.target=next?(next.lane===0?1:0):1;if(b.cool===0)b.pole();}
    const drift=route.wind?.(b,hold||auto)||0;
    const aim=Math.max(0,Math.min(2,b.target+drift));
    b.lane+=(aim-b.lane)*(1-Math.exp(-(auto?15:5)*dt));
    b.u=Math.min(1,b.u+dt*(auto?.25:(b.slow>0?.51:1)*(b.sailing?1.58:b.boost>0?1.45:1)/route.duration));
    function cross(list,fn){list.forEach((h,i)=>{if(before<h.at&&b.u>=h.at&&!seen.has(h)){seen.add(h);fn(h,i);}});}
    cross(route.eddies,h=>{if(Math.abs(b.lane-h.lane)<(soft?.69:.46)){b.cool=0;b.boost=.78;b.last='金纹借力 · 竹篙已备';}});
    cross(route.lights,h=>{if(Math.abs(b.lane-h.lane)<.63){b.lamps++;b.last='引航灯已亮';}});
    cross(route.hazards,h=>{b.passed++;if(!auto&&Math.abs(b.lane-h.lane)<(soft?.34:.51)){
      b.hp--;b.hits++;b.slow=soft?.7:1;b.bump=.8;b.last='擦过'+(h.name||'暗沙')+' · 舟稳减一';
    }else b.last='已绕过'+(h.name||'暗沙');});
    if(b.hp<=0)b.outcome='fail';else if(b.u>=1)b.outcome='win';
  };
  return b;
}
