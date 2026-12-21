import * as T from 'three';
import {sculpt} from './figurine.js';

// All measurements are in local game units. +Z faces the visitor.
// coat, shadow cloth, facing, sash, skin, hair; shoulder, hem height, jaw, head lean.
const cast={
  axun:   ['#596864','#414b47','#c6b38a','#6e543c','#bd916e','#bcb5a1',.231,.62,1.04,.075],
  shen:   ['#79978c','#465f59','#e1d4ad','#827050','#cda986','#51453c',.206,.25,.94,.005],
  luan:   ['#9a6244','#484a44','#c3a076','#574537','#b88b68','#72695a',.266,.61,1.12,.03],
  alan:   ['#82aa99','#416869','#e6dbb9','#985e48','#d6aa88','#312e2c',.199,.37,.92,.02],
  zhou:   ['#486e83','#334953','#bed0bb','#ad754e','#c89c76','#38342f',.197,.64,.91,.028],
  jing:   ['#b2ada0','#787466','#ded7be','#775747','#c7a27e','#786653',.218,.23,1.03,.035],
  wang:   ['#a6c4bb','#63888b','#e8e1c8','#506164','#dab695','#302e2b',.198,.24,.91,.077],
  walker: ['#9b8061','#565a50','#cfbc97','#565448','#c29f7c','#423b35',.21,.51,1,.008],
};
const grips={
  axun:[[.32,1.03,.20],[-.22,.82,.17]],shen:[[.25,1.02,.22],[-.12,.95,.22]],
  luan:[[.31,.82,.19],[-.27,.78,.16]],alan:[[.215,.94,.22],[-.215,.94,.22]],
  zhou:[[.24,1.19,.15],[-.17,.84,.17]],jing:[[.30,1.03,.17],[-.12,.99,.225]],
  wang:[[.12,1.09,.35],[-.17,.91,.28]],walker:[[.19,1.02,.16],[-.24,.75,.02]],
};
function face(s,id,skin,hair,jaw,z){
  const old=['axun','luan','jing'].includes(id),y=1.41,ink='#44362e';
  const rings=[[-.145,.027,.045,.025],[-.12,.073,.072,.019],[-.084,.102,.092,.009],
    [-.038,.122,.107,.002],[.011,.129,.115,0],[.064,.126,.114,-.003],[.109,.113,.105,-.009],
    [.145,.084,.078,-.009],[.165,.031,.032,-.008],[.169,.001,.001,-.008]];
  s.loft(rings.map(([h,w,d,f])=>[y+h,w*jaw,d,0,z+f]),skin);
  for(const k of [-1,1]){
    s.oval(k*.126*jaw,y-.01,z,.026,.043,.023,skin);
    s.oval(k*.133*jaw,y-.01,z+.014,.012,.022,.009,'#b5886d');
    const e=k*.054*jaw;
    s.oval(e,y+.008,z+.105,.023,old?.005:.008,.011,'#e6ceac');
    s.oval(e,y+.009,z+.115,.008,.006,.003,ink);
    s.sweep([[e-k*.024,y+.006,z+.112],[e,y+.016,z+.116],[e+k*.026,y+.011,z+.096]],[.0015,.003,.001],ink,.56);
    s.sweep([[e-k*.027,y+.035,z+.114],[e,y+.041,z+.112],[e+k*.034,y+.036,z+.090]],[.004,old?.007:.005,.001],hair,.65);
    if(old)s.cord([[k*.065,y-.038,z+.10],[k*.079,y-.054,z+.089],[k*.082,y-.065,z+.08]],.0029,'#99765d');
  }
  s.loft([[y-.037,.019,.013,0,z+.107],[y-.026,.027,.021,0,z+.120],[y-.014,.018,.023,0,z+.122],
    [y+.025,.013,.012,0,z+.105],[y+.038,.009,.006,0,z+.105]],skin);
  s.sweep([[-.032,y-.071,z+.100],[0,y-.074,z+.109],[.033,y-.069,z+.098]],[.002,.005,.002],'#946d5a',.65);
  if(id==='axun'||id==='shen'||id==='luan'){
    const len=id==='axun'?.111:id==='shen'?.068:.027;
    s.loft([[y-.122-len,.005,.006,0,z+.069],[y-.118,.062,.04,0,z+.059],[y-.092,.075,.044,0,z+.054]],hair,.06);
    for(const k of [-1,1])s.sweep([[k*.006,y-.049,z+.119],[k*.03,y-.052,z+.11],[k*.058,y-.069,z+.093]],[.008,.011,.004],hair);
  }
  if(id==='jing')return;
  // Wrap the scalp to the actual head sections instead of intersecting an ellipsoid.
  const scalp=(a,t)=>{
    const start=-.015+.089*Math.cos(a)+.012*Math.sin(2*a+.55),h=start+(.173-start)*t;
    const j=rings.findIndex(row=>row[0]>=h),b=rings[j<0?rings.length-1:j],a0=rings[Math.max(0,(j<0?rings.length-1:j)-1)];
    const u=T.MathUtils.clamp((h-a0[0])/(b[0]-a0[0]),0,1),v=k=>a0[k]+(b[k]-a0[k])*u;
    return [(v(1)+.006)*jaw*Math.sin(a),y+h+.002,z+v(3)+(v(2)+.008)*Math.cos(a)];
  };
  const hairColor=id==='axun'?'#74736a':hair;
  s.rows(Array.from({length:12},(_,j)=>Array.from({length:40},(_,i)=>scalp(i*Math.PI/20,j/11))),hairColor);
  if(id==='alan'||id==='zhou'||id==='walker'){
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,path=Array.from({length:7},(_,j)=>scalp(a+.23*j/6,.03+.79*j/6));
      s.sweep(path,[.001,.002,.0025,.0025,.002,.002,.001],'#55483c',.65,5);
    }
  }
}
function sleeve(s,id,p,k,hand){
  const [coat,,edge,,skin,,, , ,lean]=p,w=p[6];
  const [x,y,z]=hand,el=[k*(w+.063),(1.18+y)/2-.065,z*.32];
  const cuff=[x+k*.009,y+.006,z-.04],r=['shen','wang','jing'].includes(id)?.089:.066;
  s.sweep([[k*(w-.065),1.173,lean*.4],[k*(w+.010),1.151,lean*.34],el,cuff],[.098,.105,r*.96,r],coat,1.12,18);
  s.sweep([[cuff[0],cuff[1],cuff[2]-.017],cuff],[r*1.02,r*1.03],edge,1.12,18);
  s.oval(x,y,z,.039,.044,.052,skin);
  for(let f=0;f<4;f++){
    const fy=y+.022-f*.015;
    s.sweep([[x+k*.022,fy,z+.020],[x+k*.019,fy-.007,z+.042],[x-k*(.006-f*.002),fy-.011,z+.046]],
      [.009,.009,.007],skin,.88,8);
  }
  s.sweep([[x-k*.021,y+.029,z+.006],[x-k*.037,y+.015,z+.030],[x-k*.025,y+.008,z+.048]],
    [.015,.014,.011],skin,.89);
}
function clothes(s,id,p,{legSurface,handPose=grips[id],splitArms=false}={}){
  const [coat,trouser,edge,belt,skin,hair,w,hem,jaw,lean]=p;
  for(const k of [-1,1]){
    const leg=legSurface?legSurface(k):s,x=k*(id==='luan'?.132:.105),toe=legSurface?0:k*(id==='walker'?.095:.035);
    leg.loft([[.015,.079,.141,x,toe+.038],[.042,.085,.153,x,toe+.047],[.085,.079,.132,x,toe+.032],[.136,.058,.066,x,toe]],'#474741');
    leg.loft([[.115,.051,.064,x,toe],[.18,.062,.067,x,toe],[.28,.073,.081,x,toe*.6],
      [.43,.099,.096,x,toe*.3],[.62,.11,.106,k*.094,0],[.77,.10,.107,k*.09,0]],trouser,.055);
    if(hem>.49)for(const h of [.166,.200,.234])leg.loft([[h,.067,.075,x,toe],[h+.019,.069,.076,x,toe]],edge);
  }
  const hw=w*(hem<.5?1.23:1.06);
  s.loft([[hem,.95*hw,.158,0,-.012],[hem+.027,hw,.165,0,-.012],[hem+.13,.96*hw,.16,0,-.008],
    [.79,w*.84,.146],[.90,w*.75,.125],[1.016,w*.87,.146,0,lean*.30],[1.134,w,.142,0,lean*.40],
    [1.208,w*.87,.116,0,lean*.56],[1.251,.107,.083,0,lean*.67],[1.25,.06,.055,0,lean*.7]],coat,.052,42);
  s.loft([[hem+.012,hw,.167,0,-.012],[hem+.035,hw*1.007,.168,0,-.012]],edge,.034,42);
  s.loft([[1.20,.071,.065,0,lean*.6],[1.32,.067,.069,0,lean]],skin);
  const band=(points,width,col)=>s.rows(points.map(([x,y,z],i)=>[[x-width,y,z-.005],[x,y+.004,z+.002],[x+width,y,z-.005]]),col,false);
  band([[-.062,1.263,.057+lean*.65],[-.084,1.224,.095+lean*.55],[-.043,1.171,.149+lean*.38],[.035,1.092,.155+lean*.34],[.12,1.00,.125+lean*.20],[.14,.934,.091]],.025,edge);
  band([[.065,1.261,.057+lean*.65],[.091,1.214,.11+lean*.45],[.076,1.167,.144+lean*.38],[.014,1.109,.155+lean*.34]],.024,edge);
  s.loft([[.873,w*.805,.14],[.899,w*.803,.141],[.929,w*.797,.139]],belt);
  const shade='#'+new T.Color(coat).multiplyScalar(.76).getHexString();
  for(const k of [-1,1]){
    s.sweep([[k*w*.64,.867,.09],[k*w*.70,.784,.107],[k*hw*.72,hem+.12,.115],[k*hw*.77,hem+.046,.104]],
      [.001,.012,.008,.001],shade,.43,8);
  }
  if(id==='alan'||id==='luan'||id==='jing'){
    const apron=id==='alan'?'#e6dcc2':id==='jing'?'#97836b':'#70523e';
    const ys=id==='jing'?[[.21,.214,.16],[.67,.204,.161],[.95,.159,.146],[1.20,.07,.141]]:[[hem+.045,hw*.80,.165],[.63,hw*.77,.164],[.875,w*.67,.141]];
    s.rows(ys.map(([y,r,d],j)=>Array.from({length:17},(_,i)=>{
      const a=(i/16-.5)*2.4;return [(id==='jing'?-.04*j:0)+r*Math.sin(a),y+.013*Math.sin(a*2),.018+d*Math.cos(a)+.005*Math.cos(a*11)];
    })),apron,false);
  }
  if(!splitArms)for(const [i,k] of [1,-1].entries())sleeve(s,id,p,k,handPose[i]);
  face(s,id,skin,hair,jaw,lean);
}
// The carrier is tailored on the bridge carpenter's patterns, not a separate
// character scale. The two leg panels can pivot without deforming his jacket.
export function porterClothes(body,legs){
  const palette=[...cast.luan];palette[0]='#4f7167';palette[2]='#b5aa8b';
  const s=sculpt(body,'Crossed collar and working apron'),panels=legs.map(g=>sculpt(g,'Bound leg and cloth shoe'));
  clothes(s,'luan',palette,{legSurface:k=>panels[k<0?0:1],handPose:[[.205,1.205,.235],[-.284,.80,.112]]});
  s.finish();panels.forEach(panel=>panel.finish().geometry.translate(0,-.73,0));
}
function accessories(s,id,p){
  const [, ,edge,belt,,hair,,, ,z]=p, straw='#b49a65',wood='#856440',gold='#b69b62';
  const knot=(x,y,zz,r)=>s.oval(x,y,z+zz,r,r*1.1,r*.91,hair);
  if(id==='axun'){
    s.loft([[1.49,.333,.308,0,z],[1.508,.341,.313,0,z],[1.55,.266,.247,0,z],[1.60,.159,.153,0,z],[1.67,.048,.044,0,z],[1.678,.003,.003,0,z]],straw,.012,48);
    for(let i=0;i<24;i++){const a=i*Math.PI/12;s.cord([[.045*Math.sin(a),1.67,z+.042*Math.cos(a)],[.337*Math.sin(a),1.511,z+.309*Math.cos(a)]],.0036,'#89724b',5);}
    s.loft([[.881,.294,.194],[1.026,.276,.182],[1.177,.243,.153],[1.255,.106,.099,0,z*.55]],'#95845c',.065,42);
    for(let i=0;i<50;i++){const a=i*2*Math.PI/50;s.sweep([[.114*Math.sin(a),1.245,.09*Math.cos(a)+z*.5],[.26*Math.sin(a),1.09,.174*Math.cos(a)],[.305*Math.sin(a),.847+.04*Math.sin(7*a),.203*Math.cos(a)]],[.012,.014,.001],i%3?straw:'#7c7356',.65,5);}
    s.cord([[.37,.015,.23],[.32,1.03,.20],[.268,1.98,.17]],.018,wood);
  }else if(id==='shen'){
    s.loft([[1.478,.135,.12,0,z],[1.515,.139,.125,0,z],[1.558,.121,.103,0,z],[1.606,.082,.08,-.018,z-.027],[1.619,.004,.005,-.023,z-.03]],'#d2ccb0',.033);
    s.sweep([[.113,1.51,z-.05],[.14,1.40,z-.09],[.151,1.31,z-.11]],[.033,.032,.017],edge,.35);
    s.cord([[.18,.93,.18],[.25,1.02,.22],[.426,1.22,.26]],.014,wood);
    s.loft([[1.195,.014,.019,.432,.26],[1.209,.054,.07,.432,.26],[1.25,.075,.087,.432,.26],[1.255,.065,.076,.432,.26],[1.222,.025,.035,.432,.26]],straw);
    s.sweep([[-.16,.69,-.058],[-.18,.835,-.058]],[.042,.042],wood);
  }else if(id==='luan'){
    s.loft([[1.48,.144,.127,0,z],[1.524,.143,.128,0,z],[1.534,.132,.121,0,z]],'#6d7165');
    s.cord([[-.18,.69,-.15],[.245,1.466,-.145],[.015,1.592,-.145]],.028,straw,4);
    s.cord([[.31,.76,.19],[.31,.99,.23]],.019,wood);
    s.sweep([[.22,.984,.229],[.401,.984,.229]],[.052,.057],wood,1,8);
    s.oval(-.27,.732,.165,.077,.05,.056,belt);
  }else if(id==='alan'){
    knot(0,1.603,-.066,.083);s.cord([[-.108,1.595,z-.05],[.111,1.629,z-.071]],.008,straw);
  }else if(id==='zhou'){
    for(const k of [-1,1])knot(k*.094,1.563,-.036,.062);
    s.loft([[1.476,.132,.12,0,z],[1.502,.135,.121,0,z]],belt);
    s.cord([[-.32,.58,.175],[.24,1.19,.15],[.43,1.40,.139]],.018,wood);
    s.sweep([[.397,1.36,.14],[.452,1.43,.137],[.56,1.55,.131],[.586,1.58,.130]],[.019,.047,.062,.034],straw,.29);
  }else if(id==='jing'){
    s.cord([[.32,.01,.17],[.30,1.03,.17],[.28,1.80,.17]],.018,wood);
    for(const [x,y,r] of [[.28,1.86,.069],[.224,1.795,.042],[.337,1.795,.042]])s.cord(Array.from({length:25},(_,i)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12),.17]),.008,gold);
    for(let i=0;i<15;i++){const a=i*2*Math.PI/15;s.oval(-.12+.043*Math.cos(a),.918+.072*Math.sin(a),.235,.012,.012,.012,belt);}
  }else if(id==='wang'){
    s.loft([[1.472,.132,.122,0,z],[1.51,.136,.125,0,z],[1.562,.12,.108,0,z],[1.619,.088,.075,0,z-.025],[1.624,.002,.002,0,z-.025]],'#404544',.018);
    for(const k of [-1,1])s.sweep([[k*.095,1.527,z-.065],[k*.165,1.528,z-.105],[k*.222,1.502,z-.136]],[.022,.021,.009],'#404544',.46);
  }else{
    knot(0,1.586,-.043,.063);s.oval(-.04,1.04,-.175,.19,.182,.105,'#777450');
    s.cord([[.16,.845,.10],[.09,1.04,.16],[-.145,1.223,.098],[-.163,1.221,-.10]],.021,straw);
  }
}
export function riverFolk(parent,id,x,y,z,{deskPose=false}={}){
  const p=cast[id],g=new T.Group();g.name='npc-'+id;g.position.set(x,y,z);parent.add(g);
  const s=sculpt(g,'painted-figure');clothes(s,id,p,{splitArms:deskPose});accessories(s,id,p);s.finish();
  if(id==='alan'){
    const rim=new T.Group();rim.name='sieve';rim.position.set(0,.927,.248);g.add(rim);
    const a=sculpt(rim,'woven-bamboo');a.loft([[-.047,.152,.133],[-.023,.203,.173],[.011,.224,.19],[.022,.226,.192],[.025,.213,.18],[.002,.201,.168],[-.03,.145,.127]],'#b18d55');
    for(let i=-6;i<=6;i++){const v=i*.021,e=Math.sqrt(.143**2-v*v);
      a.cord([[v,-.032,-e*.89],[v,-.032,e*.89]],.005,'#b49a69',5);
      a.cord([[-e,-.034,v*.89],[e,-.034,v*.89]],.005,'#937548',5);}
    a.finish();
  }else if(id==='wang'){
    const brush=new T.Group();brush.name='brush';brush.position.set(...grips.wang[0]);brush.rotation.x=-.36;g.add(brush);
    const a=sculpt(brush,'writing-brush');a.cord([[0,-.18,0],[0,.17,0]],.009,'#7e6045');
    a.sweep([[0,-.17,0],[0,-.197,0],[.006,-.233,0]],[.012,.011,.001],'#354846');a.finish();
  }
  if(deskPose){
    const brush=g.getObjectByName('brush'),arms=[];
    const away=[[.245,.89,.128],[-.284,.76,.070]];
    for(const [i,side] of [1,-1].entries()){
      const first=grips.wang[i],rest=away[i];
      const arm=sculpt(g,side>0?'希孟执笔手':'希孟压绢角的手');
      sleeve(arm,'wang',p,side,first);
      const moving=arm.finish();
      const draft=new T.Group(),other=sculpt(draft,'释放姿势');
      sleeve(other,'wang',p,side,rest);
      const target=other.finish();
      moving.geometry.morphAttributes.position=[target.geometry.attributes.position];
      moving.geometry.morphAttributes.normal=[target.geometry.attributes.normal];
      moving.updateMorphTargets();
      target.material.dispose();target.geometry.dispose();
      arms.push(moving);
    }
    const awayBrushPosition=new T.Vector3(...away[0]);
    g.userData.poseAtDesk=(t,r)=>{
      const bend=T.MathUtils.smoothstep(r,0,.74),step=T.MathUtils.smoothstep(r,.33,1);
      arms[1].morphTargetInfluences[0]=bend;
      const hover=r?bend:.12+.09*Math.sin(t*2.9);
      arms[0].morphTargetInfluences[0]=hover;
      brush.position.set(...grips.wang[0]).lerp(awayBrushPosition,hover);
      brush.rotation.set(-.43+.31*bend,0,.105*Math.sin(t*2.9)*(1-bend));
      g.position.z=z-.40*step;g.rotation.y=.24-.48*step;
    };
  }
  return g;
}

export {face as quayFace};
