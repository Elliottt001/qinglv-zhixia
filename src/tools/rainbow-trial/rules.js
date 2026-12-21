// This trial has no persistence and grants no campaign rewards.
export function journey(s={line:false,met:false,repaired:false,crossed:false,wedge:false,alan:false,gate:0,seal:false,misses:0,looks:[]}){
  return {s,takeLine(){s.line=true;},meet(){s.met=true;},canMend:()=>s.met&&s.line&&!s.repaired,
    repair(run){if(s.line&&s.met&&run.joints===5)s.repaired=true;},
    cross(z){if(s.repaired&&z<=-13.5)s.crossed=true;},
    takeWedge(){if(s.crossed)s.wedge=true;},deliver(){if(s.wedge)s.alan=true;},
    lift(dt){if(!s.alan||s.seal)return false;s.gate=Math.min(10,s.gate+dt);
      if(s.gate<10)return false;s.seal=true;return true;}};
}
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v));
export function joinery(mode='normal'){
  const gentle=mode==='gentle',auto=mode==='paint';
  const r={mode,joints:0,spare:gentle?6:4,x:0,age:0,beat:0,period:12,width:gentle?.44:.28,round:0,cool:0,last:'随江风稳住垂线',status:'active'};
  function setJoint(){r.joints++;r.round=0;r.beat=0;r.period=12+r.joints*.85;if(r.joints===5)r.status='complete';}
  r.move=dx=>{if(r.status==='active'&&!auto)r.x=clamp(r.x+dx,-1,1);};
  r.tick=(dt,d=0)=>{
    if(r.status!=='active')return;r.age+=dt;r.round+=dt;r.cool=Math.max(0,r.cool-dt);
    if(auto){if(r.round>=.8)setJoint();return;}
    r.beat=(r.round%r.period)/r.period;
    r.move(dt*(1.1*d+.33*Math.sin(r.age*1.6+.5)+.17*Math.cos(r.age*2.2)));
  };
  r.ready=()=>Math.abs(r.x)<=r.width&&Math.abs(r.beat-.78)<(gentle?.19:.13);
  r.strike=()=>{if(auto||r.status!=='active'||r.cool>0)return;r.cool=.32;
    if(r.ready()){r.last=Math.abs(r.beat-.78)<.05&&Math.abs(r.x)<r.width*.5?'妙合 · 正中墨心':'合榫 · 木纹齐平';setJoint();}
    else{r.last=Math.abs(r.x)>r.width?'榫头弹回 · 把垂珠移入绿窗':'榫头弹回 · 等光圈与铜钉重合';
      if(--r.spare<=0)r.status='failed';}
  };return r;
}
