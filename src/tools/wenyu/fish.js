import * as T from 'three';
import {chars, glyphGeometry} from './glyphs/index.js';
import {createSeal} from './seal.js';

// Dimensions are in scene metres. Stations run from the snout toward the tail.
// The positive Z flank faces the reader in the lateral shot.
export const fishTuning = {
  lengthScale: 1.04, bellyHeight: .76, girth: .78, glyphSize: 1,
  innerStations: 17, thickness: .033, tailBeat: .48, opening: 1.30,
  spine: [
    // x, centre height, half height, half width
    [-1.25,.028,.055,.058],[-1.13,.018,.145,.142],[-.95,.025,.247,.219],
    [-.70,.026,.327,.268],[-.36,.009,.370,.299],[-.04,.018,.357,.272],
    [.26,.027,.307,.214],[.54,.040,.208,.129],[.76,.065,.116,.076],
    [.94,.069,.071,.042],[1.04,.073,.064,.036]
  ]
};

const ink = ['#314c4d','#456561','#62857a','#8b9e80'];
const belly = ['#a8905e','#b69e74','#53746a','#829884'];
const mainInk = ['#163c43','#21464b','#234d4d','#31564d'];
const finInk = ['#47665e','#65795f','#94855e'];
const clamp = T.MathUtils.clamp;
function hull(x,p) {
  const s=p.spine;
  let i=1;
  while(i<s.length-1 && x>s[i][0]) i++;
  const a=s[i-1], b=s[i], f=clamp((x-a[0])/(b[0]-a[0]),0,1);
  return [T.MathUtils.lerp(a[1],b[1],f),T.MathUtils.lerp(a[2],b[2],f)*p.bellyHeight,
    T.MathUtils.lerp(a[3],b[3],f)*p.girth];
}

function inscription(p) {
  const pieces=[];
  function put(id,kind,letter,x,y,z,w,h,rx=0,ry=0,rz=0,color=ink[0]){
    const piece={id,kind,letter,x,y,z,w:w*p.glyphSize,h:h*p.glyphSize,rx,ry,rz,color,edgeLift:0};
    pieces.push(piece);
    return piece;
  }
  function flank(id,kind,index,x,latitude,side,w,h,slant,color,depth=1){
    const [centre,height,radius]=hull(x,p);
    const cross=Math.sqrt(1-latitude*latitude);
    const nose=(hull(x+.025,p)[2]-hull(x-.025,p)[2])/.05;
    const y=centre+height*latitude, z=side*radius*cross*depth;
    return put(id,kind,chars[index%chars.length],x,y,z,w,h,
      -Math.atan2(latitude*radius,cross*height)*side,
      (side<0?Math.PI:0)-side*Math.atan(nose)*.84,slant*side,color);
  }
  for(const side of [1,-1]){
    const name=side===1?'near':'far';
    // A tapered mouth and a raked gill cover. The upper cheek leaves room for the paired eyes.
    flank(name+'-lip','head',7,-1.225,-.17,side,.135,.095,-.14,ink[0]);
    for(const [i,x,lat,w,h] of [[3,-1.13,.46,.134,.124],[5,-1.12,-.50,.139,.123],
      [0,-1.015,-.70,.15,.14],[6,-.988,.72,.15,.15],
      [2,-.94,-.17,.17,.18],[5,-.865,.49,.15,.18],[7,-.839,-.65,.16,.15]]){
      flank(name+'-head-'+i+'-'+x,'head',i,x,lat,side,w,h,-.13,i===4?'#102e35':ink[i%4]);
    }
    const xs=[-.72,-.421,-.102,.213,.497,.720,.902];
    xs.forEach((x,i)=>{
      const w=[.283,.315,.318,.305,.244,.178,.138][i];
      const letter=flank(name+'-line-'+i,i>4?'peduncle':'flank',i,x,.025,side,w,w*(i>4?.72:.89),
        [.066,.018,-.04,-.055,-.016,.04,.06][i],mainInk[i%4],1.08);
      // The large 綠 sits on a longer hinge between two shorter flank plates.
      letter.edgeLift=[.06,.12,.57,.0,.14,.07,.04][i];
    });
    for(const sign of [1,-1]){
      // Broken offset rows follow the dorsal ridge and belly, converging
      // onto a single narrow run at the caudal peduncle.
      const row=[-.785,-.565,-.308,-.044,.205,.433,.627];
      row.forEach((x,i)=>{
        const size=[.176,.239,.252,.249,.222,.17,.139][i];
        const lat=sign*([.69,.71,.73,.73,.72,.70,.64][i]);
        const n=(i*3+(sign>0?2:5)+(side<0?1:0))%8;
        flank(name+'-row-'+sign+'-'+i,'flank',n,x+(sign<0?.041:0),lat,side,size,size*.85,
          sign*(.12-i*.024), (sign>0?ink:belly)[i%4]);
      });
    }
    const finPalette=['#244f50','#537968','#927b4b'];
    // Each ray is one tapered column of type. Its base samples the spine
    // at the insertion point; only the distal letters sweep through water.
    for(const [kind,baseX,lat,length,drop,reach] of [
      ['pectoral',-.72,-.29,.48,.39,.43],
      ['pelvic',.06,-.60,.29,.26,.21]
    ]){
      for(let ray=0;ray<4;ray++){
        const u=ray/3,rootX=baseX+u*.11,[cy,h,r]=hull(rootX,p);
        for(let k=0;k<3;k++){
          const t=(k+.5)/3;
          const q=put(name+'-'+kind+'-'+ray+'-'+k,kind,chars[(k+ray*3)%8],
            rootX,cy+lat*h,side*r*Math.sqrt(1-lat*lat),
            (.091-.022*t)*(kind==='pelvic'?.72:1),(.18-.035*t)*(kind==='pelvic'?.73:1),
            -.23*side,side<0?Math.PI:0,side*(.24+.88*u),finPalette[ray%3]);
          q.finId=name+kind;q.ray=ray;q.step=k;
          q.finOffset=[t*length*(.28+.72*u),-t*drop*(1-.54*u),side*t*reach*(1-.25*u)];
        }
      }
    }
  }
  // Sample the whole elliptical section. Each station has a printed core
  // and an offset helical ring, so adjacent letters interleave in depth.
  for(let i=0;i<p.innerStations;i++){
    const x=-1.12+2.12*i/Math.max(1,p.innerStations-1);
    const [cy,height,radius]=hull(x,p);
    const count=Math.max(3,Math.round(22*height));
    const size=Math.min(.152,height*.82);
    put('core-'+i,'inner',chars[i%8],x,cy,0,size,size,.24,1.10*Math.sin(i*1.7),.08,ink[1]);
    for(let k=0;k<count;k++){
      const angle=2*Math.PI*k/count+i*2.40;
      const depth=.59+.13*Math.cos(i+2*k);
      put('inner-'+i+'-'+k,'inner',chars[(3*i+k)%8],
        x+.026*Math.sin(angle),cy+height*depth*Math.sin(angle),radius*depth*Math.cos(angle),
        size,size*.94,.38*Math.sin(angle),.98*Math.cos(angle+.6),.12*Math.sin(i+k),
        ['#526f69','#677f71','#819584'][k%3]);
    }
  }
  for(let i=0;i<9;i++){
    const x=-1.06+.23*i,[cy,height]=hull(x,p);
    for(const sign of [-1,1])
      put('seam-'+i+'-'+sign,'seam',chars[(i+3)%8],x,cy+sign*height*.93,0,
        Math.min(.197,height),Math.min(.16,height),-sign*1.10,.04,.02,sign>0?ink[1]:belly[1]);
  }
  // The high leading ray and descending free edge break the dorsal silhouette.
  for(const [kind,baseX,baseWidth,height,direction] of [
    ['dorsal',-.43,.61,.32,1],['anal',.47,.25,.17,-1]
  ]){
    for(let ray=0;ray<6;ray++){
      const u=ray/5,x=baseX+baseWidth*u,[cy,h]=hull(x,p);
      const rayHeight=height*(1-.78*u);
      for(let k=0;k<3;k++){
        const t=(k+.5)/3;
        const q=put(kind+'-'+ray+'-'+k,kind,chars[(2*ray+k)%8],
          x,cy+direction*h*.94,0,(kind==='dorsal'?.146:.082)*(1-.40*t),
          rayHeight*.49,.03,0,-direction*(.38+.42*u),ray%3===0?'#254b49':finInk[ray%3]);
        q.finId=kind;q.ray=ray;q.step=k;
        q.finOffset=[t*(kind==='dorsal'?.20:.14),direction*t*rayHeight,0];
      }
    }
  }
  // The caudal joint is narrow but continuous, even when one inscribed face
  // turns edge-on. These three staggered letters end where the fork opens.
  for(const [i,x,y,w,tilt] of [[5,.93,.067,.152,.12],[0,1.027,.071,.155,-.10],[4,1.124,.073,.16,.06],[3,1.197,.076,.126,.04]]){
    put('caudal-'+i,'peduncle',chars[i],x,y,-.025,w,.097,.19,-.3,tilt,ink[1]);
  }
  // Two separate fans, each with an outer ray and a shorter inner ray.
  // The central water cleft grows wider beyond x=1.17.
  for(const sign of [1,-1]){
    const rays=[[1.025,.068,.165,.119],[1.137,.135,.183,.138],[1.269,.215,.211,.168],
      [1.411,.303,.223,.167],[1.547,.393,.179,.107],
      [1.155,.055,.166,.109],[1.295,.103,.18,.121],[1.427,.187,.154,.099],
      [1.362,.203,.162,.112]];
    rays.forEach(([x,y,w,h],i)=>{
      put('tail-'+sign+'-'+i,'tail',chars[(i+(sign>0?1:4))%8],
        x+Math.max(0,x-1.04)*.16,.072+sign*y*(sign>0?.83:.72),.009*Math.sin(i*1.3),w,h,
        sign*.12,.10*Math.sin(i),sign*(.40+.052*i),finInk[i%3]);
    });
  }
  return pieces;
}

// Ink rim, ochre iris and pupil are concentric on a shallow convex eye.
function createEyes(){
  const positions=[],colors=[],indices=[];
  const rings=[[1,0,'#172d2c'],[.84,.10,'#172d2c'],[.83,.11,'#e4c686'],
    [.54,.25,'#b69354'],[.53,.26,'#101c20'],[.20,.34,'#101c20'],[0,.36,'#101c20']];
  for(const [i,[r,z,color]] of rings.entries()){
    const dye=new T.Color(color);
    for(let j=0;j<32;j++){
      const angle=j*Math.PI/16;
      positions.push(r*Math.cos(angle),r*Math.sin(angle),z);
      colors.push(dye.r,dye.g,dye.b);
      if(i>0){
        const a=(i-1)*32+j,b=(i-1)*32+(j+1)%32;
        indices.push(a,b,a+32,b,b+32,a+32);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const eyes=new T.Group(),material=new T.MeshStandardMaterial({vertexColors:true,roughness:.40});
  for(const side of [-1,1]){
    const eye=new T.Mesh(geo,material);
    eye.name='墨睛';eye.rotation.y=side>0?-.20:Math.PI+.20;
    eye.position.set(0,.083,side*.168);
    eye.scale.set(.065,.056,.054);
    eyes.add(eye);
  }
  return eyes;
}

// Slender ink rays connect the columns of type. The thin web is inset
// from the free tips, which keeps the silken edge broken in silhouette.
function makeFinWebs(pieces,glyphs){
  const webIndices=[],rayIndices=[];
  let vertices=0;
  for(const q of pieces){
    if(!q.finId)continue;
    q.webVertex=vertices;
    if(q.step<2){
      const v=vertices;
      rayIndices.push(v,v+1,v+2,v+1,v+3,v+2);
      if(q.ray>0)webIndices.push(v-6,v,v+2,v-6,v+2,v-4);
    }
    vertices+=2;
  }
  const attribute=new T.BufferAttribute(new Float32Array(vertices*3),3).setUsage(T.DynamicDrawUsage);
  const add=(name,indices,material)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',attribute);geo.setIndex(indices);
    const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.frustumCulled=false;
    glyphs.add(mesh);
  };
  add('鳍脉',rayIndices,new T.MeshBasicMaterial({color:0x385650,side:T.DoubleSide}));
  add('薄鳍膜',webIndices,new T.MeshBasicMaterial({color:0x638372,transparent:true,opacity:.54,
    side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
  return attribute;
}

export function createFish(overrides={}){
  const p={...fishTuning,...overrides}, pieces=inscription(p);
  const group=new T.Group(), glyphs=new T.Group(), jade=createSeal(), head=new T.Group();
  group.name='水經注文魚'; glyphs.name='全部活字'; head.name='額心';group.add(glyphs,head);head.add(jade.group);
  jade.group.position.set(.082,.192*p.bellyHeight,.036*p.girth);
  jade.group.scale.setScalar(1.32);
  jade.group.rotation.set(-.62,-.85,.02,'YXZ');
  const eyes=createEyes();glyphs.add(eyes);
  const web=makeFinWebs(pieces,glyphs);
  const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});
  const matte=new T.MeshStandardMaterial({color:0x67726e,roughness:1});
  const byChar=new Map(), rig=new T.Object3D(), dye=new T.Color();
  for(const ch of new Set(pieces.map(q=>q.letter))){
    const members=pieces.filter(q=>q.letter===ch), geo=glyphGeometry(ch,p.thickness);
    const batch=new T.InstancedMesh(geo,material,members.length);
    batch.name=ch; batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;
    members.forEach((q,i)=>{q.batch=batch;q.slot=i;batch.setColorAt(i,dye.set(q.color));});
    byChar.set(ch,{batch,colors:batch.instanceColor});glyphs.add(batch);
  }
  // The centreline is rebuilt from tangents of fixed-length segments.
  // Labels and the seal sample it; it has no triangles in the scene.
  const start=-1.25,end=1.70,N=50,dx=(end-start)/N;
  const X=new Float64Array(N+1), Z=new Float64Array(N+1), A=new Float64Array(N+1);
  const O=new Float64Array(N+1);
  for(const q of pieces){
    const u=clamp((q.x-start)/dx,0,N-.00001);
    q.j=Math.floor(u);q.f=u-q.j;
  }
  const ry=new T.Quaternion(), orient=new T.Euler(0,0,0,'YXZ'), axis=new T.Vector3(0,1,0);
  const tracked=['near-line-2','near-line-3','inner-3-1','far-line-2','tail-1-4'];
  const points=tracked.map(id=>pieces.find(q=>q.id===id));
  const pointMatrix=new T.Matrix4(),pointNormal=new T.Vector3();
  function update(t,{turn=0,turnRate=0,headingAt,speed=.65,beat=t,driveAt=()=>speed,arch=0,fit=0,showRing=false}={}){
    for(let j=0;j<=N;j++){
      const s=j/N;
      const aft=T.MathUtils.smoothstep(s,.21,.975),delay=.91*s**1.28;
      const angle=headingAt?headingAt(delay):turn-turnRate*delay;
      const phase=beat*6.9-s*8.2;
      A[j]=angle+p.tailBeat*(.05+.95*aft)*(.08+.92*driveAt(delay*.55))*Math.sin(phase);
      // A differential between two poses of this same segment identifies
      // the outside of a bend. It also propagates through the caudal fan.
      const earlier=headingAt?headingAt(delay+.19):angle-turnRate*.19;
      O[j]=clamp(Math.atan2(Math.sin(angle-earlier),Math.cos(angle-earlier))/.21,-1.35,1.35);
      if(j===0){X[j]=start*Math.cos(turn);Z[j]=-start*Math.sin(turn);}
      else {const a=A[j-1]+.5*Math.atan2(Math.sin(A[j]-A[j-1]),Math.cos(A[j]-A[j-1]));
        X[j]=X[j-1]+dx*Math.cos(a);Z[j]=Z[j-1]-dx*Math.sin(a);}
    }
    for(const q of pieces){
      const {j,f}=q,s=(j+f)/N;
      const a=A[j]+f*Math.atan2(Math.sin(A[j+1]-A[j]),Math.cos(A[j+1]-A[j]));
      const curve=T.MathUtils.lerp(O[j],O[j+1],f);
      const side=Math.sign(q.z), isHead=q.kind==='head', isTail=q.kind==='tail';
      // Belly plates open visibly. The narrow caudal joint flexes as a unit.
      const flex=isHead?.12:q.kind==='peduncle'?.16:isTail?.20:q.kind==='seam'?.35:q.kind==='inner'?.42:1;
      const breathe=.035*Math.sin(beat*3.0-7*s+q.y*3);
      const spread=clamp(p.opening*(q.finOffset ? .10 : flex)*(-side*curve+breathe),-.73,1.10);
      let finX=0,finY=0,finZ=0,fold=0;
      if(q.finOffset){
        const [x,y,z]=q.finOffset;
        if(z){
          fold=side*(.22*Math.sin(beat*3.6+(side+1)*.49)+.20*speed+.15*side*curve);
        }else{
          fold=.17*Math.sin(beat*4.2-4*s)+.14*curve;
        }
        finX=x;finY=y*Math.cos(fold)-z*Math.sin(fold);finZ=y*Math.sin(fold)+z*Math.cos(fold);
      }
      const tail=isTail?p.tailBeat*(.12+.88*driveAt(.55))*Math.sin(beat*6.9-8.2*s-.75)*T.MathUtils.smoothstep(q.x,1,1.55):0;
      const z=q.z*(1+.49*spread)+finZ;
      // Rotate each letter about a different leading edge. The longer strokes
      // in the mid-flank lift furthest; their neighbours reveal the inner row.
      const hinge=.42+.48*s+q.edgeLift;
      const fan=side*spread*hinge;
      // The outer row fans away from its gill hinge. Increasing displacement
      // toward the rear separates neighbouring columns during the same bend.
      const x=finX+.34*spread*s+.5*q.w*(1-Math.cos(fan)), y=finY+q.y*(1+.12*spread)+arch*s*s+tail*.067*Math.sign(q.y-.072);
      const sn=Math.sin(a),cs=Math.cos(a);
      rig.position.set(T.MathUtils.lerp(X[j],X[j+1],f)+cs*x+sn*z,y,T.MathUtils.lerp(Z[j],Z[j+1],f)-sn*x+cs*z);
      if(q.finOffset){
        const half=q.step===2?.0025:.0065,v=q.webVertex;
        const {x,y,z}=rig.position;
        web.setXYZ(v,x-cs*half,y,z+sn*half);
        web.setXYZ(v+1,x+cs*half,y,z-sn*half);
      }
      rig.quaternion.setFromAxisAngle(axis,a);
      orient.set(q.rx+fold+tail*.39,q.ry-fan+tail*.55,q.rz+spread*q.y*.28,'YXZ');
      rig.quaternion.multiply(ry.setFromEuler(orient));
      rig.scale.set(q.w,q.h,Math.sqrt(q.w*q.h));rig.updateMatrix();q.batch.setMatrixAt(q.slot,rig.matrix);
      q.spread=spread;
    }
    for(const {batch} of byChar.values())batch.instanceMatrix.needsUpdate=true;
    web.needsUpdate=true;
    eyes.position.set(X[4],0,Z[4]);eyes.rotation.y=A[4];
    head.position.set(X[2],.026,Z[2]);head.rotation.y=A[2];jade.setFit(fit,showRing);
    group.scale.x=p.lengthScale;
  }
  function setMatte(on){
    for(const eye of eyes.children){eye.userData.inkMaterial??=eye.material;eye.material=on?matte:eye.userData.inkMaterial;}
    for(const {batch,colors} of byChar.values()){batch.material=on?matte:material;batch.instanceColor=on?null:colors;}
  }
  const triangles=[...byChar.values()].reduce((n,{batch:b})=>n+(b.geometry.index?.count??b.geometry.attributes.position.count)*b.count/3,0);
  // Readback is opt-in. Regular animation writes only instance transforms.
  function inspect(){
    return Object.fromEntries(points.map(q=>{
      q.batch.getMatrixAt(q.slot,pointMatrix);
      const position=pointNormal.setFromMatrixPosition(pointMatrix).toArray();
      const normal=pointNormal.set(0,0,1).transformDirection(pointMatrix).toArray();
      return [q.id,{id:q.id,char:q.letter,position,normal,spread:q.spread}];
    }));
  }
  update(0);
  return {group,glyphs,seal:head,update,setMatte,stats:{unique:byChar.size,instances:pieces.length,glyphTriangles:triangles},inspect};
}
