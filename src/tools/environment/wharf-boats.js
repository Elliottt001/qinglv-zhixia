import {T,world} from '../first-scroll/palette.js';
import {sheet,mix,tone as c} from './wharf-forms.js';

// Built around the original X-long hull convention. Mast, standing rigging
// and deck cargo stay fixed when the battened cloth lowers onto its boom.
export function lugRig(parent,{height=2.64,breadth=1.24,canvas='#d9cdab',offset=.09,trim=0}={}){
  const spars=sheet(),mast=.67,foot=.88,top=[mast+.06,height+.15,0];
  spars.rod([mast,.25,0],top,.056,c.beam,.032,9);
  spars.path([top,[.99,1.29,.14],[1.34,.41,.08]],.015,c.hemp);
  spars.path([top,[-.23,1.37,-.25],[-1.23,.43,-.19]],.014,'#8c7857');
  spars.block(mast,.35,0,.22,.16,.44,c.dark);
  spars.path([[mast+.07,foot+.05,offset],[mast,foot+.01,0],[mast-.06,foot-.08,-.04]],.027,c.hemp);
  spars.finish('mast-shrouds-and-step',parent);
  const cloth=new T.Group();cloth.name='battened-lug-sail';cloth.position.y=foot;parent.add(cloth);
  const a=sheet(),H=height-foot;
  function uv(u,v){
    const width=breadth*(.97+.14*Math.sin(Math.PI*v)-.20*v*v);
    return [mast+.11-u*width*Math.cos(trim)-.09*v,H*v-.12*u+.27*u*v+.034*Math.sin(u*Math.PI),
      offset+u*width*Math.sin(trim)+.17*Math.sin(Math.PI*u)*(.45+.55*Math.sin(Math.PI*v))+.07*u];
  }
  const bands=[0,.23,.49,.76,1];
  for(let j=1;j<bands.length;j++){
    const lo=bands[j-1],hi=bands[j];
    for(let i=0;i<8;i++){
      const u=i/8,v=(i+1)/8;
      a.face([uv(u,lo),uv(v,lo),uv(v,hi),uv(u,hi)],canvas,
        .94+.055*((i===2||i===5)?0:1)+.025*Math.sin(j+i*.7));
    }
  }
  for(const v of bands){
    const edge=Array.from({length:6},(_,i)=>uv(i/5,v).map((n,k)=>k===2?n+.016:n));
    a.path(edge,v===0||v===1?.025:.016,'#9d845e');
  }
  a.path(bands.map(v=>uv(1,v)),.014,c.hemp);
  a.finish('sail-panels-and-battens',cloth);return cloth;
}

export function cargoHull(parent=world,style='covered'){
  const g=new T.Group();g.name='bay-'+style+'-hull';parent.add(g);
  const a=sheet(),L=style==='lighter'?1.43:1.60,W=style==='lighter'?.40:.48;
  const station=t=>{
    const k=2*t-1,curve=Math.max(0,Math.sin(Math.PI*t));
    const w=W*(.13+.87*curve**.63),y=.30+.28*Math.abs(k)**2.4+(t<.5?.075*Math.abs(k):0),x=L*k;
    return [[x,y,-w],[x,.13+(y-.30)*.69,-w*.86],[x,.025+(y-.30)*.65,-w*.59],
      [x,.025+(y-.30)*.65,w*.59],[x,.13+(y-.30)*.69,w*.86],[x,y,w]];
  };
  const planks=['#b48d64','#876448','#665342','#81634e','#b49069'];
  for(let i=0;i<16;i++){
    const p=station(i/16),q=station((i+1)/16);
    for(let j=0;j<5;j++)a.face([p[j],q[j],q[j+1],p[j+1]],planks[j],.99+.03*Math.cos(i*1.2));
    for(const j of [0,5]){
      a.rod(p[j],q[j],.032,c.dark);
      if(i%2===0)a.rod(p[j],p[j===0?2:3],.024,c.end);
    }
    const cross=(v,j)=>[v[j][0],v[0][1]-.105,v[j][2]*.87];
    a.face([cross(p,0),cross(q,0),cross(q,5),cross(p,5)],i%5?'#a88a64':'#9b7e5a');
  }
  for(const t of [0,1])a.face(station(t),c.beam);
  for(const x of [-1.36,1.26])a.block(x,.43,0,.12,.14,.30,c.beam);
  if(style!=='lighter'){
    const x0=style==='barge'?-.97:-1.08,x1=style==='barge'?.39:.18;
    const arch=(u,v)=>[x0+(x1-x0)*u,.33+.51*Math.sin(v*Math.PI)+.035*Math.cos(u*Math.PI),.427*Math.cos(v*Math.PI)];
    for(let j=0;j<3;j++)for(let i=0;i<12;i++)
      a.face([arch(j/3,i/12),arch(j/3,(i+1)/12),arch((j+1)/3,(i+1)/12),arch((j+1)/3,i/12)],
        style==='reed'?'#ab946d':'#726f5e',.95+.045*Math.sin(i*.67+j));
    for(const u of [0,.45,1])a.path(Array.from({length:11},(_,i)=>arch(u,i/10)),.024,c.end);
    for(const side of [-.42,.42])a.block((x1+x0)/2,.31,side,x1-x0,.12,.06,c.dark);
  }else{
    for(const x of [-.80,.36])a.block(x,.31,0,.19,.073,.65,c.end);
    for(let j=0;j<3;j++)a.rod([-.42,.27,-.15+j*.10],[.58,.31,-.14+j*.10],.05,'#a99369');
  }
  for(const [x,z,r] of [[.61,-.13,.17],[.91,.06,.15]]){
    a.rod([x,.25,z],[x,.46,z],r,'#ad916e',r*.92,10);
    a.rod([x,.46,z],[x,.50,z],r*.94,c.hemp,r*.61,10);
  }
  a.finish('clinker-strakes-deck-and-freight',g);return g;
}

export function mooringLine(parent,post,bow){
  const a=sheet(),sag=mix(post,bow,.55);sag[1]-=.21;
  a.path([post,mix(post,sag,.56),sag,bow],.022,c.hemp);
  return a.finish('tied-painter',parent);
}

export function eddyMark(g){
  const a=sheet(),polar=(r,t,y)=>[r*Math.cos(t),y,r*Math.sin(t)];
  for(let i=0;i<60;i++){
    const t=i*Math.PI/30,q=(i+1)*Math.PI/30;
    a.face([[0,.047,0],polar(.76,q,.047),polar(.76,t,.047)],'#47615c');
    for(const [r,w,color] of [[.82,.035,'#c5c6ac'],[1.015,.021,'#e0d7b6']]){
      a.face([polar(r,t,.066),polar(r,q,.066),polar(r-w,q,.066),polar(r-w,t,.066)],color);
    }
  }
  for(let arm=0;arm<3;arm++){
    const curl=(u,edge)=>{
      const r=.772*(1-u)+.07*u,w=.01+.075*Math.sin(Math.PI*u)**.68;
      return polar(r+w*edge,arm*2*Math.PI/3+u*4,.074+.008*u);
    };
    for(let i=0;i<28;i++)a.face([curl(i/28,0),curl(i/28,1),curl((i+1)/28,1),curl((i+1)/28,0)],arm===1?'#94a294':'#2e4544');
  }
  const m=a.finish('ink-vortex-double-rim',g);m.castShadow=m.receiveShadow=false;
}
