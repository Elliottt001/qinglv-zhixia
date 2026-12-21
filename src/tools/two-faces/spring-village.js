import * as T from 'three';
import {ground} from '../first-scroll/ground.js';

export const places = {
  'SEC-02': {spawn:[-6.3,-16.4,0],exit:[7.04,-18.94],exitName:'西岸栈头 · 往烟村',waypoints:[[-6.3,-19.25]]},
  'SEC-01': {spawn:[1.05,22.35,0],exit:[-6.78,-10.0],exitName:'水榭渡口 · 往清湾',
    waypoints:[[0,8.35],[0,-12.95],[-6.8,-13.26],[-6.8,-9.15]],
    seekSpawn:[-6.8,-9.3,Math.PI],fishWater:[-7.9,-3.55],leafBank:[-4.91,-7.12],postBank:[-8.58,-8.7]},
};

const unitBox = new T.BoxGeometry(), peg = new T.CylinderGeometry(1,1,1,9);
const bead = new T.IcosahedronGeometry(1,0), loop = new T.TorusGeometry(1,.028,5,44);
const up = new T.Vector3(0,1,0);
function material(color,opacity=1){
  return new T.MeshLambertMaterial({color,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1});
}
function node(parent,name,geometry,mat,x=0,y=0,z=0){
  const o=geometry?new T.Mesh(geometry,mat):new T.Group();
  o.name=name;o.position.set(x,y,z);parent.add(o);return o;
}
function stick(parent,name,a,b,r,mat){
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a));
  const o=node(parent,name,peg,mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  o.scale.set(r,dir.length(),r);o.quaternion.setFromUnitVectors(up,dir.normalize());return o;
}
function block(parent,name,mat,pos,dims){
  const o=node(parent,name,unitBox,mat,...pos);o.scale.set(...dims);return o;
}
// A strip with a fixed topology. Current control points also drive the stitches,
// rope sag and reflections, so the object's endpoints really move on selection.
function strip(parent,name,count,mat){
  const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(count*6),3),indices=[];
  pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);
  for(let i=1;i<count;i++){const k=2*i;indices.push(k-2,k,k-1,k-1,k,k+1);}
  geo.setIndex(indices);
  const m=node(parent,name,geo,mat);m.frustumCulled=false;
  return {m,set(fn){for(let i=0;i<count;i++)for(let s=0;s<2;s++){
    const [x,y,z]=fn(i/(count-1),s*2-1);pos.setXYZ(i*2+s,x,y,z);
  }pos.needsUpdate=true;geo.computeVertexNormals();}};
}
function ring(parent,name,mat,x,y,z){
  const r=node(parent,name,loop,mat,x,y,z);r.rotation.x=-Math.PI/2;return r;
}
const mix=T.MathUtils.lerp, clamp=T.MathUtils.clamp;
const forms = {
  falls:{phase:1.5},smoke:{phase:3.2},rope:{phase:.1},
};
function faces(id,t,s){
  if(s.done||s.completing)return {front:true,back:false};
  const phase=(t+forms[id].phase)%6.4;
  const back=(phase>3.2&&phase<3.56)||(phase>3.99&&phase<4.66);
  if(s.view==='front'||s.view==='back')return {front:s.view==='front',back:s.view==='back'};
  if(s.still)return {front:true,back:true};
  return {front:!back,back};
}
import {fallsWork,ferryWork} from './fieldwork.js';
import {household} from './house.js';
function falls({world}){
  const g=node(world,'falls-site'),cloth=node(g,'falls-laundry'),front=node(g,'falls-water');
  const wet=material('#bddbd1',.86),foam=material('#e7ecda',.92),rock=material('#495f59');
  const flax=material('#ded5b9'),hem=material('#c5b48e'),bamboo=material('#ad8551');
  const original=world.getObjectByName('stepped-fall'),thread=world.getObjectByName('source-trickle');
  const pool=world.getObjectByName('tea-water'),oldSpout=world.getObjectByName('tea-spout');
  const basin=[6.78,4.438,-21.45],notch=[4.22,6.88,-22.41];
  // Pin the crease to the shared rock silhouette. The ring is a sewn eyelet.
  const pins=[[3.52,6.92,-22.24],[4.25,6.96,-22.31],[4.97,6.98,-22.29]];
  for(const [i,[x,y,z]] of pins.entries()){
    stick(cloth,'falls-pin-'+i,[x,y-.055,z-.30],[x,y+.025,z+.12],.067,bamboo);
    const hole=ring(cloth,'falls-eyelet-'+i,hem,x,y-.06,z+.024);
    hole.rotation.set(0,0,0);hole.scale.setScalar(.072);
    stick(cloth,'falls-pin-binding-'+i,[x-.075,y+.007,z+.082],[x+.072,y+.01,z+.082],.019,rock);
  }
  stick(cloth,'falls-line',[3.37,6.92,-22.27],[5.06,6.98,-22.27],.021,hem);
  for(const side of [-1,1]){
    const o=node(g,'falls-forked-rock',bead,rock,notch[0]+side*.185,notch[1]-.06,notch[2]-.17);
    o.scale.set(.21,.19,.26);o.rotation.z=side*.33;
  }
  const cloths=pins.map((_,i)=>strip(cloth,'falls-linen-'+i,22,flax));
  const hems=pins.flatMap((_,i)=>[-1,1].map(side=>({i,side,strip:strip(cloth,'falls-linen-edge',22,hem)})));
  const bundles=node(cloth,'falls-laundry-bundles');
  for(const [x,z] of [[3.42,-22.02],[3.70,-22.04]]){
    const bundle=stick(bundles,'rolled-linen',[x-.18,5.87,z],[x+.18,5.88,z],.123,flax);
    bundle.castShadow=true;
  }
  const flow=strip(front,'falls-water-course',40,wet);
  const streams=Array.from({length:4},(_,i)=>strip(front,'falls-water-thread-'+i,40,foam));
  const spray=Array.from({length:16},(_,i)=>node(front,'falls-impact-spray-'+i,bead,foam));
  const ripple=Array.from({length:3},()=>ring(g,'falls-pond-ripple',foam,...basin));
  const preview=strip(g,'falls-a-traced-current',28,material('#e3c88d',.85));
  const guide=ring(g,'falls-ink-end',hem,...notch);
  const points=[notch,[4.25,5.86,-22.19],[4.34,5.69,-21.78],[4.31,4.99,-21.37],[4.43,4.956,-21.15],[6.26,4.86,-21.13],basin];
  const times=[0,.33,.48,.63,.70,.91,1];
  function current(u,k=0){
    let i=1;while(i<times.length-1&&u>times[i])i++;
    const f=(u-times[i-1])/(times[i]-times[i-1]),[x,y,z]=points[i-1].map((v,j)=>mix(v,points[i][j],f));
    const cross=T.MathUtils.smoothstep(u,.69,.75);
    return [x+k*.24*(1-cross),y+.026,z+k*.12*cross];
  }
  return (clock,s)=>{
    const t=s.still?0:clock,f=faces('falls',clock,s),restored=s.done||s.completing,partial=s.stage>0;
    const lift=partial&&!restored&&(f.back||s.wrong);
    const gust=s.still?.78:.49+.4*Math.sin(t*2.25)+.11*Math.sin(t*4.17);
    const reach=s.completing?clamp(s.progress*1.39,0,1):1;
    cloth.visible=f.back||Boolean(lift)||(s.site==='work'&&partial&&!restored&&s.selected===0);
    cloth.position.x=f.front&&f.back?-.20:0;
    front.visible=f.front||partial||s.wrong;
    if(original)original.visible=false;
    if(thread)thread.visible=false;
    if(oldSpout)oldSpout.visible=false;
    if(pool){pool.visible=true;pool.position.y=4.423;}
    function linen(i,u,h){
      const [x,y,z]=pins[i],flared=u**1.8;
      const width=.10+.206*Math.min(1,u*4);
      return [x+h*width+.17*flared*gust,
        y-1.57*u+(1.27*gust+.18*Math.sin(t*3.1-u*6+i))*flared,
        z+.10+flared*(.53+.51*gust)+u*.095*Math.cos(h*5+i)+u*.08*Math.sin(u*8-t*2)];
    }
    if(cloth.visible){
      cloths.forEach((band,i)=>band.set((u,h)=>linen(i,u,h)));
      hems.forEach(({i,side,strip:edge})=>edge.set((u,h)=>linen(i,u,side*(.96+.05*h))));
    }
    const trace=(u,k,upturn=lift)=>{const line=current(u,k);if(upturn){
      const k=clamp((u-.59)/.41,0,1);
      line[0]=mix(line[0],4.90,k);line[1]+=1.10*k*k;line[2]+=.56*k;
    }return line;};
    flow.set((u,h)=>trace(u*reach,h));
    streams.forEach((band,i)=>band.set((u,h)=>{
      const at=trace((.015*i+u*(1-.015*i))*reach,(i-1.5)*.49+h*.051);
      at[1]+=.016;at[2]+=.019+.010*Math.cos(u*21-t*6+i);return at;
    }));
    const hits=front.visible&&!lift&&reach>.995;
    spray.forEach((o,i)=>{
      const u=(t*.95+i/16)%1,angle=i*2.39996,r=.075+.39*u;
      o.visible=hits;o.position.set(basin[0]+Math.cos(angle)*r,basin[1]+.61*u*(1-u),basin[2]+.63*Math.sin(angle)*r);
      const size=.024*(1-.65*u);o.scale.set(size,size*1.65,size);
    });
    ripple.forEach((o,i)=>{
      const u=(t*.71+i/3)%1;
      o.visible=hits;o.scale.set(.09+.32*u,.06+.21*u,1);
    });
    const drawing=s.site==='work'&&!restored;
    preview.m.visible=drawing;guide.visible=drawing;
    const end=partial?(s.selected?basin:linen(2,1,1)):(s.selected?pins[2]:notch);
    guide.position.set(...end);guide.position.y+=.045;guide.scale.setScalar(.133);
    if(drawing)preview.set((u,h)=>{
      if(partial&&s.selected){const at=current(.56+.44*u,h*.19);at[1]+=.055;at[2]+=.045;return at;}
      const start=partial?current(.57):[4.43,6.77,-22.11];
      return [mix(start[0],end[0],u)+h*.027,mix(start[1],end[1],u)+.045,mix(start[2],end[2],u)+.09];
    });
  };
}

function smoke({world}){
  const g=node(world,'smoke-site'),back=node(g,'smoke-sealed-house'),front=node(g,'smoke-cooking'),hearthGroup=node(g,'smoke-standing-hearth');
  const y=ground(3.53,16.4),fireX=-.62,fireZ=20.60,fireY=ground(fireX,fireZ);
  const hearth=material('#615c4a'),firewood=material('#75553a'),embers=material('#b07746');
  const flax=material('#c7b798'),ochre=material('#b0986d'),ink=material('#654b37');
  const seal=block(back,'smoke-seal-paper',flax,[1.906,y+1.21,15.88],[.052,.52,.36]);
  // The existing hut's doorway faces west. Write directly on its pasted paper.
  const paper=document.createElement('canvas');paper.width=96;paper.height=160;
  const pen=paper.getContext('2d');pen.fillStyle='#d9c7a2';pen.fillRect(0,0,96,160);
  pen.font='37px serif';pen.fillStyle='#574335';pen.textAlign='center';
  ['已','归','户'].forEach((c,i)=>pen.fillText(c,48,42+i*46));
  const label=node(back,'smoke-household-inscription',new T.PlaneGeometry(.34,.49),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(paper)}),seal.position.x-.031,seal.position.y,seal.position.z);
  label.rotation.y=-Math.PI/2;
  for(const z of [15.47,16.24])node(back,'smoke-wax-seal',bead,material('#865c44'),1.846,y+1.20,z).scale.set(.046,.060,.059);
  stick(back,'smoke-intact-seal-thread',[1.83,y+1.21,15.47],[1.83,y+1.15,15.85],.029,ink);
  stick(back,'smoke-intact-seal-thread',[1.83,y+1.15,15.85],[1.83,y+1.21,16.24],.029,ink);
  for(let i=0;i<7;i++){const a=i*2*Math.PI/7;
    const rock=node(hearthGroup,'smoke-firestone-'+i,bead,hearth,fireX+.32*Math.cos(a),fireY+.10,fireZ+.28*Math.sin(a));
    rock.scale.set(.19,.16,.14);}
  for(let i=0;i<3;i++)stick(hearthGroup,'smoke-last-kindling-'+i,[fireX-.31,fireY+.07,fireZ+.11*i-.12],[fireX+.29,fireY+.13,fireZ-.09*i+.09],.045,firewood);
  const coals=node(hearthGroup,'smoke-coals',bead,embers,fireX,fireY+.12,fireZ);coals.scale.set(.20,.09,.17);
  const roofAt=[4.28,y+3.63,17.4],fireAt=[fireX,fireY+.22,fireZ];
  block(g,'smoke-vent',hearth,[roofAt[0],roofAt[1]-.21,roofAt[2]],[.29,.41,.29]);
  block(g,'smoke-vent-rim',flax,[roofAt[0],roofAt[1]-.018,roofAt[2]],[.36,.077,.34]);
  const rim=ring(hearthGroup,'smoke-dark-coal-ring',hearth,fireX,fireY+.10,fireZ);
  rim.scale.setScalar(.33);
  // Keep the original house mesh in the collision field. Only the index list
  // for the weather-side roof tiles changes at a face transition.
  const house=world.getObjectByName('smoke-house'),roof=house?.geometry;
  const completeRoof=roof?.index;
  let tornRoof;
  if(completeRoof){
    const verts=roof.attributes.position,keep=[];
    for(let j=0;j<completeRoof.count;j+=3){
      const ids=[completeRoof.getX(j),completeRoof.getX(j+1),completeRoof.getX(j+2)];
      const mean=(axis)=>ids.reduce((sum,i)=>sum+verts[axis](i),0)/3;
      if(mean('getY')>2.23&&mean('getX')<-.42&&Math.abs(mean('getZ'))<1.45)continue;
      keep.push(...ids);
    }
    tornRoof=new T.Uint32BufferAttribute(keep,1);
  }
  for(const dz of [-.62,.49])stick(back,'smoke-bare-rafter',[3.53,y+3.19,16.4+dz],[1.69,y+2.14,16.4+dz],.054,firewood);
  function plume(parent,name,col){
    const map=document.createElement('canvas');map.width=map.height=64;
    const ctx=map.getContext('2d'),wash=ctx.createRadialGradient(32,32,1,32,32,32);
    wash.addColorStop(0,'#ffffff');wash.addColorStop(.46,'#ffffff95');wash.addColorStop(1,'#ffffff00');
    ctx.fillStyle=wash;ctx.fillRect(0,0,64,64);
    const mat=new T.SpriteMaterial({color:col,map:new T.CanvasTexture(map),transparent:true,opacity:.83,depthWrite:false});
    return Array.from({length:18},(_,i)=>{const puff=new T.Sprite(mat);puff.name=name+i;parent.add(puff);return puff;});
  }
  const wisps=plume(front,'smoke-chimney-wisp-','#d5c9ac'),ash=plume(g,'smoke-field-wisp-','#8c806f');
  const ridge=stick(g,'smoke-roof-joint',[3.53,y+3.60,15.96],[3.53,y+3.68,16.40],.04,ochre);
  const brush=ring(g,'smoke-brush-at-root',ochre,0,0,0);brush.scale.setScalar(.28);
  const traceLine=strip(g,'smoke-prospective-drift',24,material('#ccb888',.73));
  function driftPoint(root,u,t,hearthSmoke){
    const rise=hearthSmoke?3.2:1.78;
    const eddy=Math.sin(t*.9+u*5)*.14*u;
    return [root[0]-.92*u*u+eddy,root[1]+rise*u,root[2]+.75*u*u+eddy*.27];
  }
  function drift(puffs,root,t,hearthSmoke){
    puffs.forEach((p,i)=>{
      const u=i===0?.017:(t*.28+i/puffs.length)%1;
      p.position.set(...driftPoint(root,u,t,hearthSmoke));
      p.scale.set(.19+.54*u,.37+.62*u,1);
    });
  }
  return (clock,s)=>{
    const t=s.still?0:clock,f=faces('smoke',clock,s),steady=s.done||s.completing,stage=s.stage;
    back.visible=f.back||Boolean(s.wrong);
    front.visible=true;
    if(roof&&completeRoof){const indices=(f.back&&!f.front&&stage===0||s.wrong)?tornRoof:completeRoof;
      if(roof.index!==indices)roof.setIndex(indices);}
    const leak=[2.70,y+2.38,16.13];
    const fromWrongFlue=Boolean(s.wrong)&&stage>0;
    const badRoot=stage===0&&f.back||fromWrongFlue;
    const smokeRoot=badRoot?leak:fireAt;
    drift(wisps,roofAt,t,false);drift(ash,smokeRoot,t+.19,true);
    ash.forEach((p,i)=>{p.visible=!s.completing||i/ash.length<s.progress*1.3;});
    ridge.visible=true;
    const drawing=s.site==='work'&&!steady;
    brush.visible=drawing;traceLine.m.visible=drawing;
    const target=stage===0?(s.selected===1?ridge.position:seal.position):
      (s.selected===1?new T.Vector3(...leak):new T.Vector3(...fireAt));
    brush.position.copy(target);brush.position.y+=.06;
    if(drawing)traceLine.set((u,h)=>{
      if(stage>0){
        const v=driftPoint(target.toArray(),u*.78,t,true);v[0]+=h*.035;return v;
      }
      return [target.x+h*.026,target.y+.025+.24*Math.sin(u*Math.PI),target.z+.66*u];
    });
  };
}

function rope({world}){
  const g=node(world,'rope-site'),haunt=node(g,'rope-ferry-shadow'),reed=node(g,'rope-reeds');
  const hull=world.getObjectByName('river-skiff'),timber=material('#81694a'),gold=material('#c1a16b'),
    tight=material('#807254'),reflection=material('#677b66',.82),bone=material('#b8b39a');
  const shore=[-5.30,.86,-4.52],far=[-11.58,.85,-3.88];
  const knotMaterial=material('#a28655');
  for(const [i,p] of [shore,far].entries()){
    const r=i?.15:.12;
    stick(g,'rope-old-pile-'+i,[p[0],-.40,p[2]],[p[0]-.06,p[1]+(i?.22:.32),p[2]],r,timber);
    for(let j=0;j<(i?2:4);j++){
      const tie=ring(g,'rope-worn-binding-'+i+'-'+j,i?tight:gold,p[0]-.045,p[1]-.05+.031*j,p[2]);
      tie.scale.setScalar(r+.012);
    }
    const scar=block(g,'rope-pile-scar',knotMaterial,[p[0]+(i?.05:-.065),p[1]+.148,p[2]+r*.78],[.059,.14,.046]);
    scar.rotation.z=i?.46:-.42;
  }
  for(let i=0;i<13;i++){
    const x=-5.14+.16*i,z=-4.26+.21*Math.sin(i*3);
    stick(reed,'rope-reed-'+i,[x,-.12,z],[x+.16,.49+.31*Math.sin(i*6.5),z-.05],.019,reflection);
    stick(reed,'rope-reed-reflection-'+i,[x,.021,z],[x-.10,.016,z+.36],.013,reflection);
  }
  for(let i=0;i<3;i++){
    const u=(i+1)/4,x=mix(shore[0],far[0],u),z=mix(shore[2],far[2],u);
    const arm=node(haunt,'rope-submerged-arm-'+i,null,null,x,0,z);
    stick(arm,'rope-forearm-'+i,[-.32,-.14,.04],[0,.42,0],.067,bone);
    stick(arm,'rope-wrist-'+i,[0,.40,0],[.12,.55,0],.072,bone);
    for(let j=0;j<4;j++)stick(arm,'rope-finger-'+i+'-'+j,[.032*j,.45,-.064+.033*j],[.045*j,.57+.023*Math.sin(j),-.09+.04*j],.017,bone);
    stick(arm,'rope-thumb-'+i,[-.014,.41,0],[-.086,.49,.046],.024,bone);
  }
  const moor=strip(g,'rope-bow-painter',30,gold),haul=strip(g,'rope-taut-haul',30,tight);
  const fibre=strip(g,'rope-strand-in-the-light',30,material('#c8b18a'));
  const mirror=strip(g,'rope-reflected-line',30,reflection);
  const preview=strip(g,'rope-wet-ink-preview',32,material('#c8b47a',.88));
  const bowKnot=node(hull||g,'rope-bow-wrapped-cleat');
  for(let i=0;i<4;i++){
    const tie=ring(bowKnot,'bow-cleat-tie',gold,.966+i*.026,.53,.15);
    tie.rotation.set(.1,Math.PI/2,0);tie.scale.setScalar(.067);
  }
  const seal=flag(g,'rope-custody-slip',1.16,.26,'收画一轴，付狱吏守之。');
  seal.position.set(-11.45,.18,-3.84);seal.rotation.set(-.42,.26,-.12);
  return (clock,s)=>{
    const t=s.still?0:clock,f=faces('rope',clock,s),steady=s.done||s.completing,partial=s.stage>0;
    const p=s.completing?clamp(s.progress,0,1):s.done?1:0;
    const shift=p*p*(3-2*p);
    const snag=steady||s.still||s.view?0:(s.wrong?.65:.19)*(1-Math.cos(t*(s.wrong?3.4:1.5)));
    const x=-7.30-6.75*shift-snag,z=-4.24+1.55*shift+.16*snag;
    const heading=.16*shift;
    if(hull){hull.position.set(x,.048+.022*Math.sin(t*2),z);hull.rotation.z=.022*Math.sin(t*1.7);hull.rotation.y=heading;}
    const bow=[x+1.07,.57+.026*Math.sin(t*1.7),z+.15-heading],tie=shore;
    const slack=!s.wrong&&(!f.back||partial)||steady;
    const sag=slack?.31+.073*Math.sin(t*1.84):.014;
    const tied=s.wrong&&!partial?far:bow;
    function line(end,sag,u,h){
      return [mix(tie[0],end[0],u),mix(tie[1],end[1],u)-sag*Math.sin(Math.PI*u)+h*.029,
        mix(tie[2],end[2],u)+sag*.29*Math.sin(u*Math.PI)];
    }
    moor.m.visible=!steady||p<.13;
    const released=p>.008?[mix(bow[0],shore[0]+.23,p*7.1),mix(bow[1],.23,p*7.1),mix(bow[2],shore[2]+.08,p*7.1)]:tied;
    moor.set((u,h)=>line(released,sag,u,h));
    fibre.m.visible=moor.m.visible;
    fibre.set((u,h)=>{const at=line(released,sag,u,.49+.20*Math.sin(32*u)+h*.25);at[2]+=.021;return at;});
    haul.m.visible=!steady&&(f.back||s.wrong||s.still&&!s.view);
    const pulled=partial&&s.wrong?bow:far;
    haul.set((u,h)=>line(pulled,.022,u,h));
    haunt.visible=haul.m.visible;
    haunt.children.forEach((arm,i)=>{
      const u=(i+1)/4;
      arm.position.x=mix(shore[0],pulled[0],u);
      arm.position.z=mix(shore[2],pulled[2],u);
      arm.position.y=.034*Math.sin(t*1.8+i);
      arm.rotation.z=-.22;
    });
    mirror.m.visible=!steady;
    mirror.set((u,h)=>{const at=line(haul.m.visible?pulled:released,haul.m.visible?.02:sag,u,h);at[1]=.034;at[2]+=.09+h*.033;return at;});
    preview.m.visible=s.site==='work'&&!steady;
    const candidate=s.selected?far:bow;
    if(preview.m.visible)preview.set((u,h)=>{
      const at=line(candidate,!partial&&!s.selected?.31:0,u,h);at[1]+=.068;at[2]+=.088;return at;
    });
    seal.visible=Boolean(s.completing)&&p>.87;
    if(seal.visible)seal.position.set(-11.25-p*.19,.11+.78*(p-.87)/.13,-3.78);
  };
}

function flag(parent,name,w,h,words){
  const canvas=document.createElement('canvas');canvas.width=420;canvas.height=100;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#d7c8a3';ctx.fillRect(0,0,420,100);
  ctx.strokeStyle='#8a785e';ctx.lineWidth=3;ctx.strokeRect(8,10,404,80);
  ctx.font='34px serif';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.fillStyle='#463d31';ctx.fillText(words,210,53);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return node(parent,name,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));

}

export function villageMat(world, floor){
  const x=1.97,z=10.7,y=floor(x,z).y+.027;
  const group=node(world,'village-empty-reed-mat',null,null,x,y,z);
  group.rotation.y=.32;
  const straw=material('#9f9068'),cord=material('#7a7358'),cloth=material('#a99b81');
  const bone=material('#9f9a87'),shadow=material('#77756a');
  block(group,'woven-reed-mat',straw,[0,.025,0],[.81,.048,1.60]);
  for(const side of [-1,1])stick(group,'mat-selvedge',[side*.39,.057,-.78],[side*.39,.057,.78],.021,cord);
  for(let i=0;i<23;i++)stick(group,'reed-weft',[-.38,.055,-.75+i*.067],[.38,.055,-.75+i*.067],.011,i%4?straw:cord);
  block(group,'folded-sleeve',cloth,[.22,.061,.48],[.27,.075,.37]);
  const trace=node(group,'village-reed-mat-shadow');
  const skull=node(trace,'weathered-skull',bead,bone,-.09,.123,-.53);skull.scale.set(.100,.094,.127);
  const torso=node(trace,'folded-threadbare-robe',bead,shadow,.03,.096,-.15);torso.scale.set(.23,.080,.33);
  for(const i of [-1,1]){
    stick(trace,'still-forearm',[i*.156,.1,-.31],[i*.26,.09,-.01],.024,bone);
    stick(trace,'still-shin',[i*.078,.085,.14],[i*.15,.08,.57],.024,bone);
  }
  trace.visible=false;
  return (t,{quiet,stable})=>{
    const phase=(t+1.41)%8.7;
    trace.visible=!stable&&!quiet&&phase>6.0&&phase<6.64;
  };
}

export const puzzles=[
  {id:'falls',section:'SEC-02',title:'循白痕，上下看',
    a:[6.8,-18.14],b:[3.15,-20.45],work:[5.28,-19.58],


    steps:[{prompt:'套准上沿',choices:['扣住岩缺','扣住竹钉'],correct:0,wrong:'钉随布响，岩缺却错开半寸。'},
      {prompt:'从缺口分开下沿',choices:['顺着翻起的布脚','顺石落入潭纹'],correct:1,wrong:'水落到半途，尾端仍被风提起。'}],
    success:'水落潭心，布动崖头。',evidence:[],build:fallsWork},
  {id:'smoke',section:'SEC-01',title:'隔岸寻烟根',
    a:[-2.9,22.2],b:[-.55,18.4],work:[1.32,16.0],
    settle:2.8,
    steps:[{prompt:'套合两面屋形',choices:['对在门上覆纸','对在屋脊折角'],correct:1,wrong:'纸角被风掀起，屋脊仍有两个。'},
      {prompt:'把穿瓦的灰烟引回',choices:['屋后的野灶','瓦上的烟口'],correct:0,wrong:'灰烟又穿过了瓦片，封门下仍有两根烟。'}],
    success:'封丝未断，门上却写着人已归。',evidence:['household'],build:household},
  {id:'rope',section:'SEC-01',title:'依桩分渡绳',
    a:[-4.91,-7.12],b:[-8.54,-6.85],work:[-7,-6.45],settle:5.2,
    steps:[{prompt:'接回留松的一股',choices:['系回舟首','拉到旧桩'],correct:0,wrong:'舟头一动，松圈被硬生生扯直。'},
      {prompt:'在倒影里续上紧线',choices:['挽住舟首','沿两根旧桩'],correct:1,wrong:'舟走了，水下的手影却还被船拖着走。'}],
    success:'渡舟过湾，连续的芦影浮在水面。绢缝露出半行封签：“收画一轴，付狱吏守之。”',evidence:['custody'],build:ferryWork},
];
