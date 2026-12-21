import {lostHousehold} from './later-work.js';
import {T,shape,joint,ink,reed,silk,seal,clamp,smooth,paper,impression} from './late-ink.js';

const radius=1.12;
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const marked=2;
const cord='#937b56',red='#af4938',pale='#d9c995';

function movingCord(parent,name,count,color){
  const line=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshLambertMaterial({color}),count);
  line.name=name;
  line.instanceMatrix.setUsage(T.DynamicDrawUsage);
  line.frustumCulled=false;
  parent.add(line);
  const up=new T.Vector3(0,1,0),direction=new T.Vector3(),pose=new T.Object3D();
  return (i,a,b,width)=>{
    direction.subVectors(b,a);
    pose.scale.set(width,direction.length(),width);
    pose.quaternion.setFromUnitVectors(up,direction.normalize());
    pose.position.copy(a).lerp(b,.5);
    pose.updateMatrix();
    line.setMatrixAt(i,pose.matrix);
    line.instanceMatrix.needsUpdate=true;
  };
}

function knot(parent,stopped){
  const color=stopped?red:reed;
  const body=shape(parent,stopped?'Vermilion dead knot binding the marked corner':'Running eye around the corner cord',0,0,0,a=>{
    if(stopped){
      // The return bites over its own standing end, then continues onto the
      // neighboring edge. The coils enclose the actual seam and the sling.
      const weave=Array.from({length:49},(_,i)=>{const t=i*Math.PI/24;return [.114*Math.sin(t)+.066*Math.sin(2*t),.069*Math.sin(3*t),.103*Math.cos(t)-.069*Math.cos(2*t)];});
      a.line([[-.42,0,0],...weave,[.036,.021,-.24],[.032,-.04,-.44]],.035,color);
      a.line([[0,.36,0],[.02,.14,.03],[.114,.048,.08],[.099,-.072,-.01],[-.045,-.048,-.045],[-.14,.025,.039]],.030,reed);
    }else{
      a.line([[-.14,0,0],[-.06,.06,.026],[.06,.073,.031],[.11,.012,.026],
        [.05,-.043,.011],[-.058,-.04,-.009],[-.075,.018,-.019],[.014,.04,-.027]],.024,color);
    }
  });
  if(stopped)return body;
  return shape(body,'Free end of a running knot',0,0,0,a=>{
    a.line([[-.05,.025,0],[.04,.022,.01],[.15,-.018,.035],[.30,-.10,.072]],.021,pale);
  });
}

function squareNet(basket){
  const divisions=11,samples=[];
  // Each eye is a tied diamond, not two intersecting straight grid lines.
  for(let i=0;i<divisions;i++)for(let j=0;j<divisions;j++){
    const a=-1+(2*i+1)/divisions,b=-1+(2*j+1)/divisions,r=1/divisions;
    if(i>=8&&j>=8&&i<=9&&j<=9)continue;
    const eye=[[a-r,b],[a,b-r],[a+r,b],[a,b+r],[a-r,b]];
    for(let k=0;k<4;k++)samples.push(eye[k],eye[k+1]);
  }
  const torn=[[.46,.46],[.82,.46],[.82,.82],[.46,.82]];
  const binding=movingCord(basket,'单户漏眼的折边与断麻头',12,pale);
  const positions=new T.Float32BufferAttribute(new Float32Array(samples.length*3),3);
  positions.setUsage(T.DynamicDrawUsage);
  const threads=new T.LineSegments(new T.BufferGeometry().setAttribute('position',positions),
    new T.LineBasicMaterial({color:'#847153'}));
  threads.name='Woven square net with four deforming corners';
  threads.frustumCulled=false;
  basket.add(threads);

  const edgeSegments=8;
  const rim=movingCord(basket,'Hemp square rim and four load-bearing suspension lines',1+4*(3+edgeSegments),cord);
  const lead=movingCord(basket,'Hauling end feeding through the near running eye',2,pale);
  const finish=new T.Vector3(0,1.78,0),apex=new T.Vector3(0,1.37,0);
  const from=new T.Vector3(),to=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3();
  const knots=corners.map(([x,z],i)=>{
    const root=joint(basket,x*radius,0,z*radius,i===marked?'Marked corner of the physical net':'Running corner of the physical net');
    const tail=knot(root,i===marked);
    if(i!==marked) root.rotation.y=(i-marked)*Math.PI/2;
    return {root,tail};
  });
  return (dip,tension,feed)=>{
    const height=(u,v)=>-.46*(1-u*u)*(1-v*v)-dip*(u+1)*(v+1)*.25;
    const point=(p,u,v)=>p.set(radius*u,height(u,v),radius*v);
    torn.forEach(([u,v],i)=>{
      const [x,z]=torn[(i+1)%4],m=(x+u)/2,n=(z+v)/2;
      binding(3*i,point(from,u,v),point(to,m,n),.017);
      binding(3*i+1,point(from,m,n),point(to,x,z),.017);
      binding(3*i+2,point(from,m,n),point(to,m+(.63-m)*.32,n+(.63-n)*.32),.013);
    });
    samples.forEach(([u,v],i)=>positions.setXYZ(i,radius*u,height(u,v),radius*v));
    positions.needsUpdate=true;
    let index=0;
    rim(index++,apex,finish,.024);
    corners.forEach(([u,v],i)=>{
      const [u2,v2]=corners[(i+1)%corners.length];
      const {root,tail}=knots[i];
      point(root.position,u,v);
      elbow.copy(apex).lerp(root.position,.42);
      elbow.y+=.14-.07*tension;
      wrist.copy(apex).lerp(root.position,.80);
      wrist.y+=.14-.07*tension;
      rim(index++,apex,elbow,.023);rim(index++,elbow,wrist,.023);rim(index++,wrist,root.position,.021);
      for(let j=0;j<edgeSegments;j++){
        const q=j/edgeSegments,r=(j+1)/edgeSegments;
        rim(index++,point(from,u+(u2-u)*q,v+(v2-v)*q),point(to,u+(u2-u)*r,v+(v2-v)*r),.018);
      }
      if(i!==marked){
        tail.rotation.y=.9-.82*tension+(i%2?.22:-.22);
        tail.rotation.z=-.7+.68*tension;
        tail.scale.x=.64+.52*tension;
      }
    });
    from.set(-.47,-dip*.29,radius+.025);
    elbow.set(-.69-.41*feed,-.16+.18*feed,radius+.13-.095*feed);
    to.set(-.86-.43*feed,-.25+.24*feed,radius+.21-.14*feed);
    lead(0,from,elbow,.022);lead(1,elbow,to,.022);
  };
}

function fisherPull(world,boom){
  const fisher=world.getObjectByName('npc-axun');
  const rope=movingCord(world,'Hauling rope joining Axun’s hand to the balance arm',3,cord);
  const hand=new T.Vector3(),lever=new T.Vector3(),middle=new T.Vector3(),tail=new T.Vector3();
  return (pull,tension)=>{
    fisher.rotation.set(.025+.13*pull,-1.03-.16*pull,-.04-.17*pull);
    fisher.position.x=-1.27+.09*pull;
    hand.set(.305,1.031,.223);
    fisher.localToWorld(hand);
    lever.set(.97,-.045,.045);
    boom.localToWorld(lever);
    middle.copy(lever).lerp(hand,.57);
    middle.y-=.25-.22*tension;
    tail.copy(hand);tail.y-=.36;tail.z+=.08;
    rope(0,lever,middle,.025);rope(1,middle,hand,.025);rope(2,hand,tail,.021);
  };
}

function figure(a,x,y,z,k=1,color=ink){
  a.rod([x,y+.13*k,z],[x,y+.23*k,z],.048*k,color);
  a.line([[x-.13*k,y-.05*k,z],[x,y+.11*k,z],[x+.13*k,y-.05*k,z]],.025*k,color);
  a.face([[x,y+.14*k,z],[x-.086*k,y-.13*k,z],[x+.093*k,y-.13*k,z]],color);
  a.rod([x-.048*k,y-.12*k,z],[x-.066*k,y-.22*k,z],.019*k,color);
  a.rod([x+.048*k,y-.12*k,z],[x+.067*k,y-.22*k,z],.019*k,color);
}

function reflectedRegister(world){
  const reflection=joint(world,-6.06,.062,4.32,'Square net mirrored in the river below the academy bank');
  const page=joint(reflection,0,0,0,'Reflected household register at the same marked cord');
  page.rotation.x=-Math.PI/2;
  const width=1.48,depth=.86,cols=4,rows=3,dx=2*width/cols,dy=2*depth/rows;
  const grid=shape(page,'Household grid under broken waterlines',0,0,0,a=>{
    const water='#55756d',bright='#d1c5a0';
    for(const [y,drift] of [[-.89,-.10],[-.68,-.08],[-.39,0],[.16,.12],[.55,.16],[.91,.24]]){
      a.line([[-1.80,y,0],[-1.48,y-.017,0],[-.83,y+.035,0],[.01,y,0],[.94,y-.028,0],
        [1.57+drift,y,0],[1.71+drift,y+.016,0]],.019,water);
    }
    for(let i=0;i<=cols;i++)a.rod([-width+i*dx,-depth,.008],[-width+i*dx,depth,.008],.022,bright);
    for(let i=0;i<=rows;i++)a.rod([-width,-depth+i*dy,.008],[width,-depth+i*dy,.008],.023,bright);
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      if(row===0&&col===3)continue;
      figure(a,-width+(col+.5)*dx,-depth+(row+.5)*dy,.048,.87,'#2c5752');
    }
    // The reflected right-front seam kinks exactly where the red binding
    // crosses the actual net. The empty cell stays bordered after the figure goes.
    a.line([[width-.53,-depth,.032],[width-.13,-depth,.032],[width-.025,-depth+.067,.032],
      [width+.06,-depth-.026,.032],[width-.012,-depth-.092,.032],
      [width-.076,-depth-.011,.032],[width+.026,-depth+.034,.032],[width,-depth+.38,.032]],.038,red);
    a.line([[width-.67,-depth+dy,.026],[width,-depth+dy,.026],[width,-depth,.026],
      [width-dx,-depth,.026],[width-dx,-depth+dy,.026]],.019,'#a76751');
  });
  const missing=shape(page,'One figure leaving the reflected outer household cell',0,0,.045,
    a=>figure(a,0,0,0,.98,'#263f3a'));
  for(const group of [grid,missing]){
    const mesh=group.children[0];
    mesh.material.dispose();
    mesh.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
      opacity:group===grid?.76:.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    mesh.castShadow=false;
  }
  return (visible,slip,shift)=>{
    reflection.visible=visible;
    grid.position.x=shift;
    missing.position.x=width-dx*.5+.48*slip+shift;
    missing.position.y=-depth+dy*.5-.78*slip;
    missing.rotation.z=-1.12*slip;
    missing.scale.setScalar(1-.25*slip);
  };
}

function silverCatch(basket){
  const schools=[];
  for(const [x,y,z,slant] of [[-.42,-.25,.27,.28],[.36,-.28,.37,-.37],[-.11,-.33,-.28,-.47],[.52,-.23,-.31,.44]]){
    const fish=shape(basket,'Silver fish inside the lift-net',x,y,z,a=>{
      const p=(u,v,w)=>[u,v,w+u*slant];
      const nose=p(-.29,0,0),tail=p(.19,.02,0),spine=p(-.027,.102,0),belly=p(-.015,-.07,0);
      for(const side of [-1,1]){
        const flank=p(-.03,.025,.085*side);
        a.face([nose,spine,tail,flank],side>0?'#f4e8ba':'#d6d9c5');
        a.face([nose,flank,tail,belly],'#aabcb5');
        a.line([nose,spine,tail],.01,'#698482');
        a.rod(p(-.18,.034,.047*side),p(-.18,.034,.065*side),.018,ink);
        a.face([p(.022,.005,.058*side),p(.129,-.072,.11*side),p(.14,.004,.043*side)],'#8da69c');
      }
      a.face([tail,p(.32,.104,-.057),p(.285,.012,0),p(.32,-.076,.06)],'#8fa49c');
    });
    schools.push({fish,x,y,z});
  }
  return (time,caught,still)=>{
    for(const [i,{fish,x,y,z}] of schools.entries()){
      fish.visible=true;
      const flick=still?0:Math.sin(time*7+i*3.1);
      fish.position.set(x,y+.055+.11*caught+.025*flick,z);
      fish.rotation.x=.30*flick;
      fish.rotation.y=(i%2?.6:-.4)+.18*flick;
      fish.scale.setScalar(.88+.12*caught);
    }
  };
}

export function buildNet({world}){
  const basket=world.getObjectByName('Suspended square net');
  const boom=world.getObjectByName('Lift-net pivot and balance stone');
  for(const child of basket.children)child.visible=false;
  const missing=lostHousehold(basket),mesh=squareNet(basket),fish=silverCatch(basket),reflect=reflectedRegister(world);
  const pull=fisherPull(world,boom);
  const leaf=joint(basket,.51,.08,radius,'Caught register with a sealed verso');
  const cover=paper(leaf,'Overwritten front of the household register','归户足粮',1.46,.81,0,0,.015,'#d7c09a');
  const back=paper(leaf,'Sealed imperial instruction',['奉诏 · 荒年改录丰年','原户：沈禾'].join('\n'),1.46,.81,0,0,-.016,'#e5d1a7','#483c30');
  back.rotation.y=Math.PI;
  shape(leaf,'Stitched silk spine and stepped torn fore-edge',0,0,0,a=>{
    for(let i=0;i<5;i++)a.block(-.73,.32-i*.16,0,.049,.114,.052,i%2?reed:silk);
    for(let i=0;i<3;i++)a.line([[-.69,.26-i*.25,.03],[-.755,.24-i*.25,0],[-.69,.22-i*.25,-.04]],.015,cord);});
  const stamp=shape(leaf,'Vermilion authentication on the verso',.59,-.29,-.026,
    a=>impression(a,0,0,0,.36));
  const ties=shape(leaf,'Page binding crossing the same marked corner',0,0,.027,a=>{
    a.line([[.58,.40,0],[.48,.21,.018],[.47,-.17,0],[.61,-.37,0]],.021,red);
    a.line([[.67,.395,0],[.719,.26,.012],[.66,.08,0],[.47,.035,.01]],.016,red);
    a.block(.52,.20,.021,.14,.13,.031,seal,0,0,.15);
  });
  const guide=joint(basket,0,0,0,'Physical preview made with the bell-tower rubbing');
  paper(guide,'Translucent silk rubbing from the bell tower','',.56,.51,0,0,0,silk);
  shape(guide,'Earlier broken-corner seal on the rubbing',0,0,.012,a=>impression(a,0,0,0,1.0));
  const falling=shape(basket,'Last household slipping below the sagging mesh',0,0,0,a=>{
    a.block(0,0,0,.44,.48,.025,'#d0b78b');
    a.line([[-.18,-.20,.018],[.18,-.20,.018],[.18,.20,.018],[.075,.20,.018],
      [.075,.145,.018],[-.18,.145,.018],[-.18,-.20,.018]],.018,seal);
    figure(a,0,-.008,.023,.66);
  });
  const ledge=shape(world,'Shore trestle peg for the freed household register',-3.58,1.08,2.88,a=>{
    a.rod([-.33,-.08,-.13],[-.20,.55,-.16],.032,cord,true);
    a.rod([.27,-.08,-.13],[.14,.55,-.16],.032,cord,true);
    a.rod([-.43,.23,-.15],[.40,.23,-.15],.039,cord,true);
  });

  let stroke='',started=0,turn=0,startTurn=0,press=0,startPress=0;
  return (t,s)=>{
    missing(t,s);
    const state=[s.stage,s.selected,+s.wrong].join(':');
    if(state!==stroke){stroke=state;started=t;startTurn=turn;startPress=press;}
    const elapsed=t-started,reduced=s.still;
    const work=s.site==='work'||s.stage>0||!!s.completing;
    const cycle=reduced?(s.view==='front'?.14:.55):(t%3.5)/3.5;
    const haul=Math.sin(Math.PI*cycle)**2;
    const settleStroke=reduced?1:smooth(elapsed/.48);
    press=T.MathUtils.lerp(startPress,Number(s.wrong),settleStroke);
    const alternate=work&&!s.wrong&&s.stage===2&&s.selected===1;
    const reel=s.done?1:s.completing?smooth(s.progress/.38):0;
    const finish=s.done?1:s.completing?smooth((s.progress-.42)/.44):0;
    const lift=s.done||s.completing?.44+.56*reel:.25+.29*(work?.72+.17*haul:haul)+.10*press;
    const theta=.22-.56*lift;
    boom.rotation.z=theta;
    basket.position.set(-2.89-2.60*Math.cos(theta),2.52-2.60*Math.sin(theta)-1.78,2.10);
    const dip=s.done||s.completing?0:press*(.47+.11*haul)+(alternate?.16:0);
    const tension=s.done||s.completing?reel:clamp(haul*.78+(work&&s.stage===2&&!alternate?.30:0));
    const feed=s.done||s.completing?reel:work&&s.stage===2&&!alternate?.83:0;
    mesh(dip,tension,feed);
    pull(s.done?.44:s.completing?reel:haul,tension);
    fish(t,s.done?1:s.completing?smooth((s.progress-.19)/.19):0,reduced);

    const onBack=s.side;
    const loss=reduced?1:smooth((cycle-.33)/.36);
    reflect(onBack&&s.view!=='front'&&!s.done,loss,reduced?0:.028*Math.sin(t*2.8));
    falling.visible=press>0&&!s.completing;
    const fall=s.wrong?(reduced?1:smooth((elapsed-.09)/.60)):press;
    falling.position.set(1.04-.84*fall,-.05-dip+.085*fall,1.20+.11*fall);
    falling.rotation.set(-.36-.4*fall,.32,-.62*fall);

    guide.visible=work&&s.stage<2&&!s.completing&&!s.done;
    const align=s.stage>=1||s.selected===1;
    guide.position.set(align?1.04:-.15,-.05-dip*(align?1:.55),1.25);
    guide.rotation.set(-.22,.58,align?.04:-.45-.26*press);
    guide.position.z+=(!align&&s.wrong?.24*press:0);

    leaf.visible=(work&&s.stage>0)||s.done;
    const open=s.stage>=2?1:s.stage===1&&s.selected===1&&!s.wrong?.43:0;
    turn=T.MathUtils.lerp(startTurn,open,settleStroke);
    leaf.position.set(.43+1.45*finish,.12-dip*.82+.28*turn-.63*finish,radius+.01-.41*finish);
    leaf.rotation.set(-.43+.34*turn-.16*Number(alternate)-.26*finish,.91+Math.PI*turn-.21*finish,.19*Number(alternate)-.14*press-.12*finish);
    leaf.scale.setScalar(1.18);
    cover.visible=turn<.5;
    ties.visible=cover.visible;
    back.visible=!cover.visible;
    stamp.visible=back.visible;
    ledge.visible=finish>.28;
  };
}
