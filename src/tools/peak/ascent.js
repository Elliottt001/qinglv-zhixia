// Lanes are ordered as seen from behind the traveller, looking up the stairs.
export const ledges=[
  {lanes:[-1,1],solid:-1},{lanes:[-1,0,1],solid:1},{lanes:[-1,0,1],solid:0},
  {lanes:[-1,1],solid:1},{lanes:[-1,0,1],solid:-1},{lanes:[-1,0,1],solid:0}
];
export const point=(n,lane=n?ledges[n-1].solid:0)=>({x:lane*1.85,y:4.8+n*.92,z:-3-n*2.25});
export const laneName=i=>['左','中','右'][i+1];
const gather=1.35,closed=1.1,flight=.57;
export function ascent(checkpoint=0,style='normal'){
  const span=style==='gentle'?1.65:1.10;
  const r={level:checkpoint===3?3:0,hp:4,clock:0,style,selected:0,motion:null,status:'steps',message:''};
  const row=()=>ledges[r.level];
  const cycle=()=>{r.clock=0;r.selected=row()?.lanes.includes(0)?0:row()?.lanes[0]??0;};
  cycle();
  function beat(){return r.clock<gather?'gather':r.clock<gather+span?'open':'closed';}
  function select(lane){if(r.status==='steps'&&!r.motion&&row().lanes.includes(lane))r.selected=lane;}
  function steer(d){if(r.status!=='steps')return;const a=row().lanes;select(a[Math.max(0,Math.min(a.length-1,a.indexOf(r.selected)+d))]);}
  function step(){
    if(r.status!=='steps'||r.motion)return;
    const hit=beat()==='open'&&r.selected===row().solid;
    r.motion={hit,elapsed:0,from:point(r.level),to:point(r.level+1,r.selected)};
    if(!hit){r.hp--;r.message=beat()!=='open'?'未在雾隙内起步':'落点未显影';}else r.message='踏入显影青阶';
  }
  function tick(dt){
    if(r.status!=='steps')return;
    if(!r.motion){
      r.clock=(r.clock+dt)%(gather+span+closed);
      if(style==='paint'&&beat()==='open'){select(row().solid);step();}
      return;
    }
    r.motion.elapsed+=dt;if(r.motion.elapsed<flight)return;
    const hit=r.motion.hit;r.motion=null;
    if(hit){r.level++;r.message=r.level===3?'石灯已亮 · 此后从第三台继续':'落脚已稳';}
    if(!r.hp)r.status='failed';else if(r.level===6)r.status='bell';
    cycle();return hit?'land':'return';
  }
  function pose(reduced=false){
    if(!r.motion)return point(r.level);
    const {from:a,to:b,hit,elapsed}=r.motion,u=Math.min(1,elapsed/flight);
    const k=hit?u*u*(3-2*u):Math.sin(u*Math.PI)*.42;
    return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,y:a.y+(b.y-a.y)*k+(reduced?0:.32*Math.sin(u*Math.PI))};
  }
  function ring(){if(r.status!=='bell')return false;r.status='rung';return true;}
  return {r,row,beat,select,steer,step,tick,pose,ring,span};
}
