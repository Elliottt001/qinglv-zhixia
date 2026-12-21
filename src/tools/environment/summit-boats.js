import {atelier,hue} from './summit-workshop.js';

function awning(b,start,end,width,high){
  const bow=(x,t)=>[x,.44+high*Math.sin(t),width*Math.cos(t)];
  for(let j=0;j<12;j++){
    const a=j*Math.PI/12,c=(j+1)*Math.PI/12;
    b.face([bow(start,a),bow(end,a),bow(end,c),bow(start,c)],['#777862','#808169','#86846c','#777964'][j%4]);
  }
  for(const x of [start,(start+end)*.5,end])
    b.line(Array.from({length:13},(_,j)=>bow(x,j*Math.PI/12)),.025,'#ae9672');
}
function sail(b,h){
  const mast=.38;
  b.rod([mast,.30,0],[mast+.07,h+.19,0],.045,hue.beam);
  const at=(u,t)=>[mast+.04*t+(u-.26)*(1.59-.64*t),.83+t*(h-.83)+.15*u,
    .04+.17*Math.sin(Math.PI*u)*(.55+.45*Math.sin(Math.PI*t))+.20*u];
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const a=i/5,u=(i+1)/5,t=j/5,v=(j+1)/5;
    b.face([at(a,t),at(u,t),at(u,v),at(a,v)],['#cbbb96','#c8b793','#cdbe9e'][Math.floor(i*.55)%3]);
  }
  for(const t of [0,.29,.64,1])b.line(Array.from({length:6},(_,i)=>at(i/5,t)),.018,hue.straw);
  b.line([[mast+.07,h+.18,0],at(.26,1)],.015,hue.cord);
  b.rod([mast+.07,h+.13,0],[-1.36,.49,-.26],.012,hue.cord);
  b.line([at(1,0),[1.15,.65,.31],[1.38,.48,.20]],.014,hue.cord);
}
export function vessel(kind,x,y,z){
  const b=atelier('River vessel: '+kind,x,y,z),cargo=kind==='barge',ferry=kind==='ferry';
  const l=cargo?2.65:ferry?1.65:1.48,w=cargo?.82:ferry?.56:.48,h=cargo?.55:.36;
  const stations=[-1,-.86,-.62,-.25,.23,.61,.84,1];
  const station=(t,level,side)=>{
    const breadth=.075+.925*Math.max(0,1-Math.abs(t)**2.5)**.68;
    return [t*l,[-.13,.02,h*.64,h][level]+(.13+.16*(t>0))*Math.abs(t)**3,
      side*w*breadth*[.52,.82,.97,1][level]];
  };
  for(const side of [-1,1]){
    for(let i=1;i<stations.length;i++)for(let j=0;j<3;j++){
      const a=stations[i-1],t=stations[i];
      b.face([station(a,j,side),station(t,j,side),station(t,j+1,side),station(a,j+1,side)],
        [hue.soot,'#77634f',cargo?'#887456':'#997c59'][j]);
    }
    b.line(stations.map(t=>station(t,3,side)),.036,hue.end);
    if(cargo)b.line(stations.map(t=>station(t,2,side)),.024,hue.beam);
  }
  for(const t of [-1,1])b.face([station(t,0,-1),station(t,0,1),station(t,3,1),station(t,3,-1)],hue.beam);
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],t=stations[i];
    b.face([station(a,3,-1),station(a,3,1),station(t,3,1),station(t,3,-1)],i%3?'#a78c69':'#aa916c');
  }
  if(cargo){
    awning(b,-1.63,.1,.72,.94);b.block(.83,.78,0,.84,.46,.92,'#ab9c79');
    for(const u of [.54,1.11])b.line([[u,.54,-.49],[u,1.03,-.45],[u,1.03,.45],[u,.54,.49]],.026,hue.cord);
    b.rod([1.62,.55,0],[1.54,2.17,0],.047,hue.beam);
    b.line([[1.54,2.12,0],[1.07,1.80,.09],[.12,1.48,.41]],.018,hue.cord);
    b.block(1.88,.74,-.18,.14,.36,.14,hue.beam);
    b.rod([1.74,.82,-.18],[2.02,.82,-.18],.043,hue.end);
  }else if(kind==='sail')sail(b,2.78);
  else if(!ferry)awning(b,-.76,.49,.43,.68);
  if(ferry){
    b.block(-.95,.47,0,.19,.12,.79,hue.timber);
    b.rod([-.94,.50,-.38],[.94,.45,-.39],.025,hue.straw);
    b.block(1.04,.46,.12,.45,.15,.45,hue.beam);
  }
  // The yuloh is shipped along the gunwale, clear of the rider's deck.
  b.rod([-l+.05,h+.15,w*.52],[-l-.38,h+.34,w],.032,hue.beam);
  b.rod([-l-.36,h+.34,w],[-l-.71,h+.20,w*1.18],.052,hue.end,true);
  return b.finish();
}
