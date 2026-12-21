import {carvedTablet,flangedBell,commandRuin} from './later-work.js';
import {T,shape,joint,hue,ink,seal,jade,clamp,smooth,paper,impression,faces,ring} from './late-ink.js';
import {sound} from '../shared/sound.js';
import {riverFolk} from '../characters/river-folk.js';

// Incise the old hand into the same stone surface. The V walls have
// different normals across a cut, with a little pigment left in the bottom.
export const famineCuts=[
  [[.49,.94],[.49,.73]],[[.20,.87],[.20,.71],[.78,.71],[.80,.87]],
  [[.39,.66],[.15,.32]],[[.45,.56],[.80,.56],[.65,.25],[.31,.065]],
  [[.39,.46],[.62,.30]],
  [[1.30,.93],[1.14,.69],[1.03,.61]],[[1.16,.73],[1.40,.73],[1.34,.61]],
  [[1.23,.60],[1.23,.17],[1.40,.30]],[[1.39,.16],[1.49,.34],[1.51,.79],[1.75,.79],[1.76,.22],[1.81,.17],[1.91,.17],[1.95,.34]],
];
function engravedFace(parent){
  const segments=famineCuts.flatMap(hand=>hand.slice(1).map((b,i)=>{
    const a=hand[i];return {a,dx:b[0]-a[0],dy:b[1]-a[1]};
  }));
  const geo=new T.PlaneGeometry(1.52,.73,132,68);
  const pos=geo.attributes.position,colors=[];
  const pale=new T.Color('#b1b4a0'),dark=new T.Color('#494b40'),color=new T.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),u=(x/.76+1)*.99,v=y/.73+.5;
    let distance=1;
    for(const {a,dx,dy} of segments){
      const f=clamp(((u-a[0])*dx+(v-a[1])*dy)/(dx*dx+dy*dy));
      distance=Math.min(distance,Math.hypot((u-a[0]-dx*f)*.768,(v-a[1]-dy*f)*.73));
    }
    const cut=1-smooth(distance/.027);
    const grain=.002*Math.sin(x*64+y*29)*Math.sin(y*71-x*9);
    pos.setZ(i,-.043*cut+grain);
    color.copy(pale).lerp(dark,cut*.85+.067*Math.sin(x*23+y*17)**2).toArray(colors,3*i);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const slab=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  slab.name='Incised V grooves of the famine account';slab.position.set(0,.984,.175);parent.add(slab);
  return slab;
}

export function buildStone({world}){
  const shrine=joint(world,-3.35,4.80,-1.32,'Inscribed stone in the original open side gallery');
  shape(shrine,'Tablet with a broken right shoulder',0,0,0,a=>{
    a.block(0,.09,0,1.68,.19,.59,hue.foot);
    for(let i=0;i<8;i++){
      const x=-.79+i*.198,h=i<6?1.54:1.54-(i-5)*.093;
      a.block(x+.099,.15+(h-.15)/2,-.005,.198,h-.15,.277,'#839184');
      a.rod([x,h,.12],[x+.197,h,.12],.029,'#a6aa97',true);}
    a.line([[-.76,.53,.16],[.18,.53,.16],[.68,.50,.16]],.024,'#9f9f8b');
    a.rod([-.70,.26,.148],[-.75,.71,.158],.016,'#aaa98f');
  });
  const carving=carvedTablet(shrine);
  const sideLight=new T.DirectionalLight(0xffe5ba,.97);sideLight.position.set(-1.1,6.05,1.5);
  sideLight.target.position.set(-3.35,5.85,-1.15);world.add(sideLight,sideLight.target);
  // The piece is pasted across the cut: its fixed edge stays on the left,
  // and the right edge turns away in depth, retaining part of the old print.
  const overlay=joint(shrine,-.77,1.30,.214,'Rubbing with a free right edge');
  const upper=paper(overlay,'Rubbing pasted over the famine account','丰岁　安民',1.47,.385,.745,-.135,.012,'#c4af85','#594b39');
  upper.geometry.dispose();upper.geometry=new T.PlaneGeometry(1.47,.385,32,6);const fibre=upper.geometry.attributes.position;
  for(let i=0;i<fibre.count;i++){
    const u=fibre.getX(i)/1.47+.5,v=fibre.getY(i)/.385+.5,corner=Math.max(0,u+.58*v-1.06);
    fibre.setXYZ(i,fibre.getX(i)-corner*.14,fibre.getY(i)-corner*.048,.079*u*u+.031*Math.sin(18*u)*u+.67*corner*corner);
  }upper.geometry.computeVertexNormals();
  shape(overlay,'Frayed fibers at the rubbing edge',0,0,0,a=>{
    for(let i=0;i<9;i++)a.rod([1.465,-.29+i*.034,.014],[1.498+i%3*.008,-.30+i*.034,.029],.008,'#ad946b');
  });
  const extension=shape(shrine,'Horizontal ink beyond the broken edge',.66,.81,.09,a=>{
    for(let i=0;i<11;i++){const x=i*.137,z=-x*.12,w=.063+.037*Math.sin(i*.33);
      a.face([[x,-w,z],[x+.14,-w*.86,z-.016],[x+.14,w*.72,z-.016],[x,w,z]],'#55493a');
      if(i%3===1)a.rod([x,-.42,z],[x,w,z],.034,hue.beam,true);}
  });
  shape(shrine,'Pine path behind the tablet',0,.029,-.59,a=>{
    a.face([[-1.58,-.012,.27],[2.86,-.012,-.04],[2.49,-.012,-.51],[-1.48,-.012,-.28]],'#ad9c77');
    for(const z of [-.31,.21])a.line([[-1.5,.01,z],[.25,.01,z-.075],[2.80,.01,z-.27]],.022,'#897f60');
    for(let i=0;i<9;i++){
      const x=-1.25+i*.46;a.block(x,.013,-.085+.04*Math.sin(i*2),.35,.047,.31,i%2?'#908e79':'#a7a189',0,.13*Math.sin(i));
    }
  });
  const walker=riverFolk(shrine,'walker',1.9,0,-.59);walker.scale.setScalar(.72);walker.rotation.y=-Math.PI/2;
  const guide=[
    shape(overlay,'Selectable free edge',.72,-.30,.028,a=>a.line([[.45,.02,0],[.70,.02,0],[.77,.12,0]],.027,'#dec38a')),
    shape(shrine,'Selectable groove under the rubbing',0,.55,.181,a=>a.line([[-.57,.19,0],[-.12,.125,0],[.16,.20,0]],.027,'#dec38a')),
    shape(shrine,'Selectable direction extending over the road',.65,.85,.196,a=>a.line([[0,0,0],[.64,0,0],[1.30,.02,-.11]],.024,'#dec38a')),
    shape(shrine,'Selectable return at the broken end',.65,.86,.196,a=>a.line([[.24,0,0],[0,0,0],[-.26,-.035,0],[-.40,-.16,0]],.023,'#dec38a'))
  ];
  return (t,s)=>{
    const f=faces(t,s,3.3),u=s.completing?smooth(s.progress):0;
    const clock=s.still?0:t;
    const restore=s.done?1:s.completing?smooth(s.progress*2.5):0;
    const reveal=s.done?1:s.stage>0?.83:s.side?.59:f.back?.18:.34;
    const crease=s.wrong&&s.stage===0?.025:.04*Math.sin(clock*2);
    overlay.rotation.y=-(reveal*1.64+crease);
    overlay.position.z=.215+(s.site==='b'?.03:0);
    upper.visible=true;
    extension.visible=!s.done&&restore<.998&&Boolean(f.back||s.stage>0||s.wrong||s.completing);
    extension.scale.x=Math.max(.025,1-restore);
    const gait=s.completing?s.progress:t%6.6/6.6;
    const x=s.done?-1.32:s.completing?2.11-3.43*u:f.back||s.wrong?1.33+.39*Math.abs(Math.sin(gait*6.3)):1.92-3.13*gait;
    walker.position.set(x,.028+(s.done||s.still?0:.038*Math.abs(Math.sin(gait*39))),-.61+.065*Math.sin(x));
    walker.rotation.z=s.still?0:.04*Math.sin(gait*37);
    const selected=s.stage===0?s.selected:2+s.selected;
    guide.forEach((o,i)=>{o.visible=!s.done&&!s.completing&&s.site==='work'&&selected===i;});
    carving.material.color.set(s.site==='b'?'#ffffff':'#e0e2d9');
  };
}

export const bellCycle=7.6;
export const bellMoments=[1.22,3.63,4.99,5.78];
export function buildBell({world,floor}){
  const bell=world.getObjectByName('Hanging bronze bell'),hammer=world.getObjectByName('Slung timber striker');
  const gate=world.getObjectByName('Vertical water gate shutter'),gateRopes=world.getObjectByName('Water gate lifting cords');
  flangedBell(bell,hammer);const tone=sound();
  const flags=joint(world,5.56,floor(5.56,-16.5).y,-17.60,'Command banner beside the lower cloister');
  shape(flags,'Banner standard',0,0,0,a=>{a.rod([0,-.08,0],[0,2.04,0],.060,hue.timber);a.rod([-.11,1.90,0],[.94,1.90,0],.039,hue.end);});
  const flag=joint(flags,.02,1.88,0,'Flag cloth tied to the springy standard');
  const fly=shape(flag,'Forked tail and original paper seal',0,0,0,a=>{
    const hem=j=>-.98+.46*Math.max(0,1-Math.abs(j-8)/3);
    for(let j=0;j<12;j++){const x=j*.09,next=x+.09,z=.11*Math.sin(j*.55),zn=.11*Math.sin((j+1)*.55);
      a.face([[x,0,z],[next,0,zn],[next,hem(j+1),zn+.02],[x,hem(j),z+.02]],j%4?'#a56e4c':'#ad8055');
      a.rod([x,hem(j),z+.02],[next,hem(j+1),zn+.02],.016,hue.end);}
    a.rod([.02,-.05,.024],[.06,-.46,.03],.017,'#dbc59c');
    impression(a,.46,-.38,.049,.99);
  });
  const shadow=shape(world,'Missing-corner order above the door lintel',0,0,0,a=>{
    a.block(0,0,-.022,.85,.71,.042,'#b79b75');impression(a,0,0,.008,1.58);
  });
  const doors=[];
  for(let i=0;i<3;i++){
    const x=2.92+i*1.76,y=floor(x,-16.5).y-.30,z=-18.04;
    const house=shape(world,'Cliff village doorway '+i,x,y,z,a=>{
      a.block(0,.025,0,1.46,.22,.95,hue.stone);a.block(0,.68,-.18,1.35,1.21,.65,'#c5b99c');
      a.block(0,.58,.174,.88,1.02,.034,'#343e37');
      a.block(0,1.15,.29,1.15,.11,.19,hue.end);
      a.block(0,1.34,-.18,1.67,.19,1.02,hue.tile,-.09);
      a.block(0,1.46,-.28,1.33,.13,.76,hue.tile,-.1);
      for(const u of [-.54,.54]){
        a.rod([u,-.98,.25],[u,1.06,.25],.071,hue.beam);
        a.block(u,.82,.315,.056,.20,.062,'#cca879');
      }
    });
    doors.push({x,y,z,house,leaf:[-1,1].map(side=>shape(house,'Double door leaf',side*.42,.10,.205,a=>{
      for(let plank=0;plank<4;plank++)a.block(-side*(.052+.101*plank),.48,.017,.096,.96,.065,plank%2?hue.end:'#ac845e');
      a.rod([-side*.045,.12,.063],[-side*.35,.85,.063],.024,hue.beam,true);
      for(const h of [.12,.67])a.block(-side*.20,h,.061,.39,.042,.048,hue.beam);
      a.block(-side*.30,.56,.070,.05,.065,.038,'#544e43');
      a.block(-side*.22,.41,.088,.37,.07,.068,hue.beam);
      for(const x of [.12,.27])a.block(-side*x,.41,.114,.039,.114,.074,'#82775c');
    }))});
  }
  const waves=['#e0e7c9','#668e81'].map((c,i)=>Array.from({length:3},(_,j)=>{
    const m=ring(world,'Bell ripple '+i+' '+j,.54,c);
    m.material.transparent=true;m.material.depthWrite=false;m.material.opacity=.9;
    return m;
  }));
  const cord=shape(hammer,'Clapper rope that stays with the striker',0,0,0,a=>a.line([[.4,-.84,.08],[.47,-1.2,.12],[.45,-1.61,.18]],.025,'#c2ab75'));
  const preview=ring(world,'Selected echo or flag shadow',.40,'#ccb885');
  const sand=shape(world,'Half buried traces beside the monastery road',1.72,floor(1.72,8.92).y+.05,8.92,a=>{
    a.rod([-.20,.025,.08],[.09,.03,-.06],.032,'#b6ab8e');a.rod([.10,.023,-.11],[.24,.025,-.25],.030,'#b8ad93');
    a.rod([-.25,.035,.20],[-.06,.034,.14],.034,hue.timber);
    a.face([[-.07,.033,.09],[.04,.033,.18],[.27,.033,-.11],[.15,.033,-.07]],'#797b6d');
  });
  const revealRoom=commandRuin(world,doors[1].house);
  let previous=0,lastEvent='',origin=0;
  const strike=1.13,echo=3.10,flagAt=4.55,closeAt=5.21;
  const bellPoint=[bell.position.x,bell.position.y-1.02,bell.position.z+.53];
  return (t,s)=>{
    const key=s.completing?'settle':s.wrong?'wrong':s.view?'view':'';
    if(key!==lastEvent){lastEvent=key;origin=t;previous=0;}
    const p=s.completing?s.progress*bellCycle:
      s.sample!==undefined?s.sample:s.still?s.wrong?5.75:3.53:(t-origin)%bellCycle;
    revealRoom(p,s);
    const complete=s.done||s.completing,misread=Boolean(s.wrong),linked=s.stage>0;
    const hit=smooth((p-.69)/.44)-smooth((p-strike)/.50);
    const after=Math.max(0,p-strike);
    const shake=p>=strike?.12*Math.sin(after*12)*Math.exp(-after*3):0;
    hammer.rotation.z=s.done?0:-.205*hit;
    bell.rotation.z=s.done?0:shake;
    cord.rotation.z=.10*hit;
    if(!s.still&&!s.done&&s.sample===undefined&&p>=strike&&previous<strike)tone(false,146.83,'bell');
    if(!s.still&&!s.done&&s.sample===undefined&&p>=echo&&previous<echo)tone(false,98,'echo');
    previous=p;
    const flagTurn=smooth((p-flagAt)/.41);
    fly.rotation.set(-.53*flagTurn,flagTurn*1.69,.08*Math.sin(p*2.1)+flagTurn*.46);
    const stampT=smooth((p-(misread?echo+.2:flagAt+.32))/.75);
    shadow.visible=!complete&&p>(misread?echo:flagAt)&&p<6.4;
    const order=misread&&!linked?bellPoint:[5.98,flags.position.y+1.44,-17.48];
    shadow.position.set(order[0]+.34*stampT,order[1]-.63*stampT,order[2]+.38*stampT);
    shadow.rotation.z=-.18+.13*stampT;
    for(const [i,d] of doors.entries()){
      const arrival=1.66+i*.36,opening=smooth((p-arrival)/.46);
      let gap=s.done?1:opening;
      if(misread&&i===1)gap*=1-smooth((p-3.52)/.34);
      else if(!complete&&!misread)gap*=1-smooth((p-closeAt)/.39);
      d.leaf.forEach((leaf,j)=>{leaf.rotation.y=(j?1:-1)*gap*1.36;});
    }
    for(let kind=0;kind<waves.length;kind++){
      const begin=kind?echo:strike;
      for(const [j,m] of waves[kind].entries()){
        const u=(p-begin-j*.19)/(kind?1.31:1.70),a=clamp(u);
        m.visible=!s.done&&u>=0&&u<=1;
        const x=T.MathUtils.lerp(bellPoint[0],7.10,kind?Math.sqrt(a):a);
        const height=floor(x,-16.5).y+.97;
        m.position.set(x,T.MathUtils.lerp(bellPoint[1],height,smooth(a*3.4)),-16.84+.11*j);
        m.rotation.set(-.06,-.09,.10);m.scale.setScalar(.52+.72*a);
        m.material.opacity=(1-.43*a)*(kind?.90:.98);
      }
    }
    preview.visible=!complete&&s.site==='work';
    if(s.stage===0)preview.position.set(...(s.selected?[5.95,flags.position.y+1.47,-17.44]:bellPoint));
    else preview.position.set(s.selected?5.5:2.76,s.selected?8.54:9.75,-17.27);
    preview.scale.setScalar(1+.08*Math.sin(p*6));
    sand.visible=!complete&&!s.still&&!s.site&&!s.view&&(t+1.45)%8.7<.52;
    const release=s.done?1:s.completing?smooth((p-4.2)/2.6):0;
    gate.position.y=2.35+2.6*release;gateRopes.scale.y=2.9-2.6*release;
  };
}
